import { useEffect, useState } from 'react'
import config from '../../site.config.json'
import { useLang } from '../i18n.js'
import { wakeServer } from '../api.js'
import { pickupOptions } from '../time.js'
import LangSwitch from './LangSwitch.jsx'
import Art from './Art.jsx'
import OrderSheet from './OrderSheet.jsx'
import MadeBy from './MadeBy.jsx'

const known = new Map(config.products.map((p) => [p.id, p]))

function savedCart() {
  try {
    const cart = JSON.parse(localStorage.getItem('cart')) ?? {}
    return Object.fromEntries(Object.entries(cart).filter(([id, n]) => known.has(id) && n > 0 && n <= 20))
  } catch {
    return {}
  }
}

export default function Shop() {
  const { t, pick, money } = useLang()
  const [cart, setCart] = useState(savedCart)
  const [category, setCategory] = useState(config.categories[0].id)
  const [sheetOpen, setSheetOpen] = useState(false)
  const { isOpen } = pickupOptions(config.hours)
  const { brand, contact, hours } = config

  useEffect(() => { wakeServer() }, [])
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])

  const change = (id, delta) =>
    setCart((current) => {
      const next = { ...current, [id]: Math.min(20, (current[id] ?? 0) + delta) }
      if (next[id] <= 0) delete next[id]
      return next
    })

  const lines = Object.entries(cart).map(([id, quantity]) => ({ product: known.get(id), quantity }))
  const count = lines.reduce((sum, l) => sum + l.quantity, 0)
  const total = lines.reduce((sum, l) => sum + l.quantity * l.product.price, 0)

  return (
    <div className={count ? 'shop has-bar' : 'shop'}>

      <header className="hero">
        <div className="wrap">
          <div className="top">
            <span className="brand"><img src={brand.logo} alt="" width="34" height="34" />{brand.name}</span>
            <LangSwitch />
          </div>
          <p className={isOpen ? 'status open' : 'status'}>
            {isOpen ? t('openNow', { time: hours.close }) : t('closedNow')}
          </p>
          <h1>{pick(config.texts.headline)}</h1>
          <p className="subline">{pick(config.texts.subline)}</p>
          <a className="button primary" href="#menu" onClick={(e) => { e.preventDefault(); document.getElementById('menu').scrollIntoView() }}>
            {t('orderNow')}
          </a>
          <div className="hero-art" aria-hidden="true"><Art name="/photos/cappuccino.webp" /></div>
        </div>
      </header>
      <div className="zellige" aria-hidden="true" />

      <main>
        <section id="menu" className="wrap">
          <h2>{t('menu')}</h2>
          <div className="tabs" role="group" aria-label={t('menu')}>
            {config.categories.map((c) => (
              <button key={c.id} type="button" aria-pressed={c.id === category} onClick={() => setCategory(c.id)}>
                {pick(c.name)}
              </button>
            ))}
          </div>
          <ul className="products">
            {config.products.filter((p) => p.category === category).map((p) => (
              <li key={p.id} className="product">
                <span className="thumb"><Art name={p.image} /></span>
                <span className="info">
                  <h3>{pick(p.name)}</h3>
                  <span className="muted">{pick(p.description)}</span>
                  <strong>{money(p.price)}</strong>
                </span>
                <span className="stepper">
                  {cart[p.id] > 0 && (
                    <>
                      <button type="button" className="minus" aria-label={t('remove', { name: pick(p.name) })} onClick={() => change(p.id, -1)}>−</button>
                      <span className="quantity" aria-live="polite">{cart[p.id]}<span className="sr-only"> {t('inCart')}</span></span>
                    </>
                  )}
                  <button type="button" className="plus" aria-label={t('add', { name: pick(p.name) })} onClick={() => change(p.id, 1)}>+</button>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="how">
          <div className="wrap">
            <h2>{t('howTitle')}</h2>
            <ol>
              <li>{t('how1')}</li>
              <li>{t('how2')}</li>
              <li>{t('how3')}</li>
            </ol>
          </div>
        </section>

        <section className="wrap visit">
          <h2>{t('visit')}</h2>
          <p>{pick(contact.address)}</p>
          <p>{t('hours', { open: hours.open, close: hours.close })}</p>
          <p className="actions">
            <a className="button dark" href={`tel:${contact.phone.replaceAll(' ', '')}`}>{t('call')} <bdi dir="ltr">{contact.phone}</bdi></a>
            {contact.mapUrl && <a className="button outline" href={contact.mapUrl} target="_blank" rel="noreferrer">{t('directions')}</a>}
          </p>
        </section>
      </main>

      <footer>
        <p>{brand.name}</p>
        <a href="#admin">{t('staff')}</a>
      <MadeBy /></footer>

      {count > 0 && (
        <button type="button" className="cartbar" onClick={() => setSheetOpen(true)}>
          <span>{t('viewOrder')} ({count})</span>
          <span>{money(total)}</span>
        </button>
      )}

      {sheetOpen && (
        <OrderSheet lines={lines} total={total} change={change} clear={() => setCart({})} onClose={() => setSheetOpen(false)} />
      )}
    </div>
  )
}
