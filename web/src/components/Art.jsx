// Original drawings, one per product. To use a real photo instead, set "image" to a file path
// such as "/photos/latte.webp" in site.config.json.

const cream = '#fcf7f0'
const coffee = '#7a4a2e'
const dark = '#3b2218'
const milk = '#e9d3b8'
const caramel = '#c98d55'

const cup = (inside, extra) => (
  <>
    <ellipse cx="40" cy="62" rx="28" ry="7" fill={cream} />
    <path d="M55 34h4a9 9 0 010 18h-6" fill="none" stroke={cream} strokeWidth="5" />
    <path d="M20 30h38v14a19 17 0 01-38 0z" fill={cream} />
    <ellipse cx="39" cy="31" rx="17" ry="5" fill={inside} />
    {extra}
  </>
)

const glass = (children) => (
  <>
    {children}
    <path d="M24 14h32l-4 54H28z" fill="none" stroke={cream} strokeWidth="3.5" strokeLinejoin="round" />
  </>
)

const art = {
  espresso: (
    <>
      <ellipse cx="40" cy="60" rx="24" ry="6" fill={cream} />
      <path d="M52 40h4a7 7 0 010 14h-6" fill="none" stroke={cream} strokeWidth="4" />
      <path d="M26 36h28v10a14 13 0 01-28 0z" fill={cream} />
      <ellipse cx="40" cy="37" rx="12" ry="4" fill={dark} />
      <path d="M36 28c-5-6 4-8 0-14M46 28c-5-6 4-8 0-14" fill="none" stroke={cream} strokeWidth="2.5" strokeLinecap="round" opacity=".7" />
    </>
  ),
  layered: glass(<><path d="M27 52h26l-1 15H28z" fill={milk} /><path d="M26 36h28l-1 16H27z" fill={caramel} /><path d="M25 22h30l-1 14H26z" fill={coffee} /></>),
  cappuccino: cup(milk, <path d="M33 31c4 3 8 3 12 0" fill="none" stroke={coffee} strokeWidth="2.5" strokeLinecap="round" />),
  latte: cup(caramel, <path d="M39 35c-12-4-5-9 0-4 5-5 12 0 0 4z" fill={cream} />),
  iced: glass(<><path d="M26 30h28l-3 37H29z" fill={caramel} /><g fill={cream} opacity=".75"><rect x="30" y="33" width="10" height="10" rx="2" transform="rotate(-12 35 38)" /><rect x="40" y="44" width="10" height="10" rx="2" transform="rotate(14 45 49)" /></g><path d="M45 34L56 6" stroke="#f2ab8f" strokeWidth="4" strokeLinecap="round" /></>),
  tea: glass(<><path d="M26 30h28l-3 37H29z" fill="#d9a23e" /><g fill="#4f7d45"><path d="M40 46c-11-2-10-13-10-13s11 0 10 13z" /><path d="M40 40c9-1 11-11 11-11s-11-1-11 11z" /><path d="M40 62V30" stroke="#4f7d45" strokeWidth="2" /></g></>),
  juice: glass(<><path d="M26 28h28l-3 39H29z" fill="#f29a38" /><circle cx="55" cy="18" r="11" fill="#f29a38" stroke={cream} strokeWidth="3" /><path d="M55 8v20M45 18h20" stroke={cream} strokeWidth="1.5" /></>),
  msemen: (
    <>
      <ellipse cx="40" cy="58" rx="32" ry="10" fill={cream} />
      <path d="M17 36l40-9 8 25-39 9z" fill="#e2ab62" stroke="#b97a3c" strokeWidth="2" strokeLinejoin="round" />
      <path d="M26 40l30-7M30 50l28-7" stroke="#b97a3c" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 37c8 8 14-6 22 2s12-4 17-2" fill="none" stroke="#f4c35a" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  croissant: (
    <>
      <ellipse cx="40" cy="58" rx="32" ry="10" fill={cream} />
      <path d="M11 55c1-20 16-31 29-31s28 11 29 31c-7-7-10-8-14-7-4-9-9-11-15-11s-11 2-15 11c-4-1-7 0-14 7z" fill="#dc9a4c" />
      <path d="M26 46l6-17M54 46l-6-17M40 37V25" stroke="#a8682f" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  cake: (
    <>
      <ellipse cx="40" cy="62" rx="31" ry="8" fill={cream} />
      <path d="M14 36l52-8v28l-52 4z" fill={coffee} />
      <path d="M14 47l52-6" stroke={milk} strokeWidth="4" />
      <path d="M14 36l52-8-20-10z" fill={dark} />
      <circle cx="46" cy="18" r="5" fill="#c4452f" />
    </>
  ),
}

export default function Art({ name }) {
  if (name.startsWith('/')) return <img className="art" src={name} alt="" loading="lazy" width="80" height="80" />
  return (
    <svg className="art" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      {art[name] ?? art.espresso}
    </svg>
  )
}
