import { useState, useEffect, useRef } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

export function LanguageSwitcher() {
  const { code, setCode, locales } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const current = locales.find((l) => l.code === code) || locales[0]

  return (
    <div className="lang" ref={ref}>
      <button
        type="button"
        className="lang__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="lang__flag" aria-hidden="true">
          {current.flag}
        </span>
        <span className="lang__code mono">{code}</span>
        <span className="lang__caret" aria-hidden="true" />
      </button>

      {open && (
        <ul className="lang__menu" role="listbox" aria-label="Choose language">
          {locales.map((locale) => (
            <li key={locale.code} role="option" aria-selected={locale.code === code}>
              <button
                type="button"
                className={`lang__opt ${locale.code === code ? 'is-active' : ''}`}
                onClick={() => {
                  setCode(locale.code)
                  setOpen(false)
                }}
              >
                <span className="lang__flag" aria-hidden="true">
                  {locale.flag}
                </span>
                <span className="lang__name">{locale.name}</span>
                <span className="lang__code mono">{locale.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}