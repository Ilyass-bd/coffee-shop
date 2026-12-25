// The order rules, kept free of web and database code so they are easy to test and explain.
export const statuses = ['New', 'Ready', 'Done', 'Cancelled']

const pad = (n) => String(n).padStart(2, '0')
const toMinutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))
const minute = 60_000

/** The café's clock, written as if it were UTC so that plain arithmetic works. */
export function cafeTime(timeZone, now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    .formatToParts(now).map((x) => [x.type, x.value]))
  return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`)
}

const dateOf = (t) => new Date(t).toISOString().slice(0, 10)
const clockOf = (t) => new Date(t).getUTCHours() * 60 + new Date(t).getUTCMinutes()
const write = (t) => new Date(t).toISOString().slice(0, 19)

/** No requested time means "as soon as possible", only while open. A chosen time is today or tomorrow, inside opening hours. */
export function pickup(requested, hours, now) {
  const open = toMinutes(hours.open)
  const close = toMinutes(hours.close)
  const earliest = now + hours.prepMinutes * minute
  if (!requested) {
    const ok = clockOf(now) >= open && clockOf(earliest) <= close && dateOf(earliest) === dateOf(now)
    return ok ? { pickupAt: write(earliest) } : { error: 'closed_now' }
  }
  const found = String(requested).match(/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
  const at = found ? Date.parse(`${requested}Z`) : NaN
  if (Number.isNaN(at) || clockOf(at) < open || clockOf(at) > close) return { error: 'outside_hours' }
  // One minute of tolerance for the time spent filling in the form.
  if (at < earliest - minute) return { error: 'too_soon' }
  if (dateOf(at) > dateOf(now + 1440 * minute)) return { error: 'too_far' }
  return { pickupAt: write(at) }
}

/** Returns { order } or { error }, a short code that the website translates. */
export function buildOrder(config, body, now) {
  const name = String(body?.name ?? '').trim()
  if (name.length < 2 || name.length > 60) return { error: 'bad_name' }
  const phone = String(body.phone ?? '').replace(/[\s.\-()]/g, '')
  if (!/^(\+212|00212|0)[5-7]\d{8}$/.test(phone)) return { error: 'bad_phone' }
  const note = String(body.note ?? '').trim()
  if (note.length > 200) return { error: 'bad_note' }
  const requestId = String(body.requestId ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(requestId)) return { error: 'bad_request' }
  if (!Array.isArray(body.lines) || !body.lines.length) return { error: 'empty_cart' }
  if (body.lines.length > 30) return { error: 'bad_quantity' }

  const quantities = new Map()
  for (const line of body.lines) {
    if (!config.products.some((p) => p.id === line?.productId)) return { error: 'unknown_product' }
    if (!Number.isInteger(line.quantity) || line.quantity < 1) return { error: 'bad_quantity' }
    quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + line.quantity)
  }
  if ([...quantities.values()].some((q) => q > 20)) return { error: 'bad_quantity' }
  // The price always comes from the server, never from the browser.
  const lines = [...quantities].map(([productId, quantity], i) => ({ id: i + 1, productId, quantity, unitPrice: config.products.find((p) => p.id === productId).price }))

  const { pickupAt, error } = pickup(body.pickupAt, config.hours, cafeTime(config.hours.timeZone, now))
  if (error) return { error }
  return { order: { requestId, customerName: name, phone, note, pickupAt, lines, total: lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0) } }
}
