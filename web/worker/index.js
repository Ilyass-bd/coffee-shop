// The server: a Cloudflare Worker with a D1 (SQLite) database. It answers /api/* and /health.
import { guard } from './guard.js'
import config from '../site.config.json' with { type: 'json' }
import { buildOrder, statuses } from './rules.js'

// Demo data: names and phone numbers are erased after this delay.
const retention = 7 * 86_400_000

const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const sha256 = async (value) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
const receipt = ({ code, total, pickupAt }) => ({ code, total, pickupAt })
const newCode = () => 'QL-' + Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[n % 31]).join('')

/** Compares hashes so the answer time does not reveal the password. */
async function matches(given, expected) {
  const [a, b] = await Promise.all([sha256(given), sha256(expected)])
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0
}

const findByRequest = async (env, requestId) => {
  const row = await env.DB.prepare('SELECT data FROM orders WHERE request_id = ?').bind(requestId).first()
  return row && JSON.parse(row.data)
}

async function placeOrder(request, env, now) {
  const raw = await request.text()
  if (raw.length > 16_384) return json({ error: 'bad_request' }, 413)
  let body
  try { body = JSON.parse(raw) } catch { return json({ error: 'bad_request' }, 400) }

  // The browser sends the same id when it retries, so an order is never created twice.
  const earlier = await findByRequest(env, String(body?.requestId ?? ''))
  if (earlier) return json(receipt(earlier))

  const { order, error } = buildOrder(config, body, now)
  if (error) return json({ error }, 400)

  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM orders WHERE phone = ? AND created_at > ?').bind(order.phone, now - 600_000).first()
  if (recent.n >= 5) return json({ error: 'rate_limited' }, 429)

  const saved = { ...order, code: newCode() }
  await env.DB.prepare('DELETE FROM orders WHERE created_at < ?').bind(now - retention).run()
  await env.DB.prepare('INSERT OR IGNORE INTO orders (request_id, created_at, status, phone, data) VALUES (?, ?, ?, ?, ?)')
    .bind(saved.requestId, now, 'New', saved.phone, JSON.stringify(saved)).run()
  return json(receipt(await findByRequest(env, saved.requestId)), 201)
}

export async function handle(request, env, now = Date.now()) {
  const { pathname } = new URL(request.url)
  const route = `${request.method} ${pathname}`
  if (route === 'GET /health') return json({ status: 'ok' })
  if (route === 'POST /api/coffee/orders') return placeOrder(request, env, now)

  if (pathname.startsWith('/api/coffee/admin/')) {
    if (!env.ADMIN_KEY) return json({ error: 'admin_off' }, 503)
    if (!(await matches(request.headers.get('X-Admin-Key') ?? '', env.ADMIN_KEY))) return json({ error: 'password' }, 401)
    if (route === 'GET /api/coffee/admin/orders') {
      const { results } = await env.DB.prepare('SELECT id, created_at, status, data FROM orders ORDER BY id DESC LIMIT 100').all()
      return json(results.map((r) => ({ id: r.id, createdAt: new Date(r.created_at).toISOString(), status: r.status, ...JSON.parse(r.data) })))
    }
    const change = route.match(/^PATCH \/api\/coffee\/admin\/orders\/(\d+)$/)
    if (change) {
      const { status } = await request.json().catch(() => ({}))
      if (!statuses.includes(status)) return json({ error: 'bad_request' }, 400)
      const row = await env.DB.prepare('UPDATE orders SET status = ? WHERE id = ? RETURNING id').bind(status, Number(change[1])).first()
      return row ? new Response(null, { status: 204 }) : json({ error: 'not_found' }, 404)
    }
  }
  return json({ error: 'not_found' }, 404)
}

export default { fetch: (request, env) => guard('coffee-shop', request, env, () => handle(request, env)) }
