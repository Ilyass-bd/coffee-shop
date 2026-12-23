import { languages, useLang } from '../i18n.js'

export default function LangSwitch() {
  const { lang, setLang, t } = useLang()
  return (
    <div className="langs" role="group" aria-label={t('language')}>
      {Object.entries(languages).map(([code, label]) => (
        <button key={code} type="button" lang={code} aria-pressed={code === lang} aria-label={label} onClick={() => setLang(code)}>
          {code === 'ar' ? 'ع' : code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
