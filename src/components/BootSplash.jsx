import { useEffect, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function BootSplash({ onDone }) {
  const [leaving, setLeaving] = useState(false)
  const { t } = useLanguage()

  useEffect(() => {
    let seen
    try {
      seen = sessionStorage.getItem('orbit:booted')
    } catch {
      seen = null
    }
    if (seen || prefersReducedMotion()) {
      onDone()
      return
    }
    try {
      sessionStorage.setItem('orbit:booted', '1')
    } catch {
      // storage unavailable — splash simply shows every visit
    }
    const hide = setTimeout(() => setLeaving(true), 900)
    const remove = setTimeout(onDone, 1500)
    return () => {
      clearTimeout(hide)
      clearTimeout(remove)
    }
  }, [onDone])

  return (
    <div
      className={`boot ${leaving ? 'is-leaving' : ''}`}
      role="status"
      aria-label={t('bootInitializing')}
    >
      <div className="boot__mark" aria-hidden="true">
        <span className="boot__ring" />
        <span className="boot__dot" />
      </div>
      <p className="boot__word">ORBIT</p>
      <p className="boot__status">{t('establishingSignal')}</p>
      <div className="boot__bar" aria-hidden="true">
        <i />
      </div>
    </div>
  )
}