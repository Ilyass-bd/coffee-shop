import { useEffect, useRef, useState } from 'react'
import config from '../../site.config.json'
import { useLang } from '../i18n.js'
import { api, newId } from '../api.js'
import { pickupOptions } from '../time.js'

const timeErrors = ['closed_now', 'too_soon', 'too_far', 'outside_hours']

const savedContact = () => {
  try { return JSON.parse(localStorage.getItem('contact')) ?? {} } catch { return {} }
}

export default function OrderSheet({ lines, total, change, clear, onClose }) {
  const { t, pick, money } = useLang()
  const dialog = useRef(null)
  const attempt = useRef({})
  const [form, setForm] = useState({ name: '', phone: '', note: '', pickupAt: '', ...savedContact() })
  const [state, setState] = useState({ step: 'edit' })
  const [slow, setSlow] = useState(false)
  const options = pickupOptions(config.hours)

  // "As soon as possible" when open; otherwise the first free time.
  const choices = options.slots.map((s) => s.value)
  const pickupAt = choices.includes(form.pickupAt) || (form.pickupAt === '' && options.asap) ? form.pickupAt : (options.asap ? '' : choices[0])

  useEffect(() => { dialog.current.showModal() }, [])

  useEffect(() => {
    if (state.step !== 'sending') return
    const timer = setTimeout(() => setSlow(true), 4000)
    return () => { clearTimeout(timer); setSlow(false) }
  }, [state.step])

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  })

  async function submit(event) {
    event.preventDefault()
    setState({ step: 'sending' })
    const order = {
      name: form.name,
      phone: form.phone,
      note: form.note,
      pickupAt: pickupAt || null,
      lines: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
    }
    // Retrying the same order reuses the id, so it is never saved twice. A changed order gets a new one.
    const content = JSON.stringify(order)
    if (attempt.current.content !== content) attempt.current = { content, requestId: newId() }
    try {
      const receipt = await api('/api/coffee/orders', { method: 'POST', body: { ...order, requestId: attempt.current.requestId } })
      localStorage.setItem('contact', JSON.stringify({ name: form.name, phone: form.phone }))
      setState({ step: 'done', receipt })
      clear()
    } catch (error) {
      const code = timeErrors.includes(error.code) ? 'time' : error.code
      setState({ step: 'edit', error: code })
    }
  }

  const when = (value) => {
    const [date, time] = value.split('T')
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: config.hours.timeZone }).format(new Date())
    return `${t(date === today ? 'today' : 'tomorrow')} ${time.slice(0, 5)}`
  }

  const errorId = state.error ? 'order-error' : undefined

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      <div className="sheet-body">
        <div className="sheet-head">
          <h2 id="sheet-title">{state.step === 'done' ? t('successTitle') : t('yourOrder')}</h2>
          <button type="button" className="close" aria-label={t('close')} onClick={() => dialog.current.close()}>×</button>
        </div>

        {state.step === 'done' ? (
          <div className="success" role="status">
            <p className="code"><bdi dir="ltr">{state.receipt.code}</bdi></p>
            <p>{t('successText')}</p>
            <p><strong>{t('pickupAt', { when: when(state.receipt.pickupAt) })}</strong></p>
            <p>{t('total')} {money(state.receipt.total)}. {t('payAtCounter')}</p>
            <button type="button" className="button dark" onClick={() => dialog.current.close()}>{t('newOrder')}</button>
          </div>
        ) : lines.length === 0 ? (
          <div className="success">
            <p>{t('emptyCart')}</p>
            <button type="button" className="button dark" onClick={() => dialog.current.close()}>{t('browse')}</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <ul className="lines">
              {lines.map(({ product, quantity }) => (
                <li key={product.id}>
                  <span className="line-name">{pick(product.name)}<span className="muted">{money(product.price * quantity)}</span></span>
                  <span className="stepper">
                    <button type="button" className="minus" aria-label={t('remove', { name: pick(product.name) })} onClick={() => change(product.id, -1)}>−</button>
                    <span className="quantity">{quantity}</span>
                    <button type="button" className="plus" aria-label={t('add', { name: pick(product.name) })} onClick={() => change(product.id, 1)}>+</button>
                  </span>
                </li>
              ))}
            </ul>
            <p className="total"><span>{t('total')}</span><span>{money(total)}</span></p>

            <label>{t('name')}
              <input {...field('name')} required minLength={2} maxLength={60} autoComplete="given-name" />
            </label>
            <label>{t('phone')}
              <input {...field('phone')} required type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={20} aria-describedby="phone-hint" />
              <span id="phone-hint" className="hint">{t('phoneHint')}</span>
            </label>
            <label>{t('pickup')}
              <select {...field('pickupAt')} value={pickupAt}>
                {options.asap && <option value="">{t('asap', { minutes: config.hours.prepMinutes })}</option>}
                {options.slots.map((s) => <option key={s.value} value={s.value}>{t(options.day)} {s.time}</option>)}
              </select>
            </label>
            <label>{t('note')}
              <textarea {...field('note')} maxLength={200} rows={2} placeholder={t('notePlaceholder')} />
            </label>

            {state.error && <p id={errorId} className="error" role="alert">{t(`err_${state.error}`)}</p>}
            {slow && <p className="notice" role="status">{t('waking')}</p>}
            <button type="submit" className="button primary wide" disabled={state.step === 'sending'} aria-describedby={errorId}>
              {state.step === 'sending' ? <><span className="spinner" aria-hidden="true" />{t('sending')}</> : t('confirm')}
            </button>
            <p className="muted center">{t('payAtCounter')}</p>
          </form>
        )}
      </div>
    </dialog>
  )
}
