/** The clock at the café, whatever the visitor's own time zone. */
export function cafeNow(timeZone, date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(date).map((p) => [p.type, p.value]),
  )
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: +parts.hour * 60 + +parts.minute }
}

const toMinutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))
const toClock = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
const nextDay = (date) => new Date(Date.parse(`${date}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10)

/** Opening status and the pickup times the customer may choose (same rules as the server). */
export function pickupOptions(hours, now = cafeNow(hours.timeZone)) {
  const open = toMinutes(hours.open)
  const close = toMinutes(hours.close)
  const earliest = now.minutes + hours.prepMinutes
  const slots = (date, from) => {
    const list = []
    for (let m = open; m <= close; m += hours.slotMinutes)
      if (m >= from) list.push({ value: `${date}T${toClock(m)}`, time: toClock(m) })
    return list
  }
  const today = slots(now.date, earliest)
  return {
    isOpen: now.minutes >= open && now.minutes < close,
    asap: now.minutes >= open && earliest <= close,
    day: today.length ? 'today' : 'tomorrow',
    slots: today.length ? today : slots(nextDay(now.date), open),
  }
}
