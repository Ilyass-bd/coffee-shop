// Runs the server against a real SQLite database in memory, shaped like Cloudflare D1.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { handle } from './index.js'
import config from '../site.config.json' with { type: 'json' }
import { buildOrder, pickup } from './rules.js'

function env() {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'))
  const prepare = (sql) => {
    let values = []
    const statement = {
      bind: (...v) => { values = v; return statement },
      first: async () => db.prepare(sql).get(...values) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...values) }),
      run: async () => db.prepare(sql).run(...values),
    }
    return statement
  }
  return { DB: { prepare }, ADMIN_KEY: 'test-only-key' }
}

// 12:00 in Morocco, on GMT since 20 September 2026.
const noon = Date.parse('2026-12-23T12:00:00Z')
const call = (e, method, path, body, key, now = noon) => handle(new Request(`http://test${path}`, {
  method, body: body && JSON.stringify(body), headers: key ? { 'X-Admin-Key': key } : {},
}), e, now)
const order = (more) => ({ requestId: crypto.randomUUID(), name: 'Test', phone: '06 00 00 00 00', lines: [{ productId: 'espresso', quantity: 2 }], ...more })
const list = async (e) => (await call(e, 'GET', '/api/coffee/admin/orders', null, 'test-only-key')).json()

test('an order reaches the owner once, with the server price', async () => {
  const e = env()
  const body = order({ lines: [{ productId: 'espresso', quantity: 2, unitPrice: 1 }] })
  const first = await (await call(e, 'POST', '/api/coffee/orders', body)).json()
  const again = await (await call(e, 'POST', '/api/coffee/orders', body)).json()
  assert.deepEqual([first.total, first.pickupAt, again.code], [24, '2026-12-23T12:10:00', first.code])
  const [saved, ...others] = await list(e)
  assert.deepEqual([saved.status, saved.phone, saved.lines[0].quantity, others.length], ['New', '0600000000', 2, 0])
  assert.equal((await call(e, 'PATCH', `/api/coffee/admin/orders/${saved.id}`, { status: 'Ready' }, 'test-only-key')).status, 204)
  assert.equal((await list(e))[0].status, 'Ready')
})

test('the owner area is closed without the right password', async () => {
  const e = env()
  assert.equal((await call(e, 'GET', '/api/coffee/admin/orders')).status, 401)
  assert.equal((await call(e, 'GET', '/api/coffee/admin/orders', null, 'wrong')).status, 401)
  assert.equal((await call({ DB: e.DB }, 'GET', '/api/coffee/admin/orders')).status, 503)
})

test('bad orders are refused and repeats are limited', () => {
  const error = (more) => buildOrder(config, order(more), noon).error
  assert.equal(error({ name: 'A' }), 'bad_name')
  assert.equal(error({ phone: '0112345678' }), 'bad_phone')
  assert.equal(error({ lines: [] }), 'empty_cart')
  assert.equal(error({ lines: [{ productId: 'pizza', quantity: 1 }] }), 'unknown_product')
  assert.equal(error({ lines: [{ productId: 'espresso', quantity: 21 }] }), 'bad_quantity')
  assert.equal(error({ lines: [{ productId: 'espresso', quantity: 0 }] }), 'bad_quantity')
  assert.equal(error({ phone: '+212 7 00 00 00 00' }), undefined)
})

test('pickup times follow the opening hours', () => {
  const at = (time) => Date.parse(`2026-03-10T${time}:00Z`)
  const check = (requested, now) => pickup(requested, config.hours, at(now)).error
  assert.equal(check(null, '07:30'), undefined)
  assert.equal(check(null, '07:29'), 'closed_now')
  assert.equal(check(null, '21:21'), 'closed_now')
  assert.equal(check('2026-03-10T15:00', '12:00'), undefined)
  assert.equal(check('2026-03-11T07:30', '12:00'), undefined)
  assert.equal(check('2026-03-10T12:05', '12:00'), 'too_soon')
  assert.equal(check('2026-03-10T22:00', '12:00'), 'outside_hours')
  assert.equal(check('2026-03-12T09:00', '12:00'), 'too_far')
  assert.equal(check('garbage', '12:00'), 'outside_hours')
})
