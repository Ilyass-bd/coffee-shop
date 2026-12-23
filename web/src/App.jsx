import { useEffect, useState } from 'react'
import { LangContext, dictionaries } from './i18n.js'
import Shop from './components/Shop.jsx'
import Admin from './components/Admin.jsx'

function initialLang() {
  const wanted = new URLSearchParams(location.search).get('lang') ?? localStorage.getItem('lang') ?? navigator.language.slice(0, 2)
  return wanted in dictionaries ? wanted : 'fr'
}

export default function App() {
  const [lang, setLang] = useState(initialLang)
  const [page, setPage] = useState(location.hash)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('lang', lang)
  }, [lang])

  useEffect(() => {
    const onHash = () => setPage(location.hash)
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {page === '#admin' ? <Admin /> : <Shop />}
    </LangContext.Provider>
  )
}
