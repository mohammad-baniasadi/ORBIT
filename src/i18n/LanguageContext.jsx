import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { LOCALES, DEFAULT_LOCALE, isRtl } from './locales'
import { t, ui, labelOf, monthsOf, dataOf, formatTemplate, nameOf, sectionTitle, typeLabel, missionTypeLabel, statusLabel, filterLabel, tagLabel, categoryLabel, groupLabel, metricLabel, formatDay, ensureLocale, isLocaleLoaded } from './index'

const STORAGE_KEY = 'orbit-locale'

const LanguageContext = createContext(null)

function readInitial() {
  if (typeof window === 'undefined') return DEFAULT_LOCALE
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved && LOCALES.some((l) => l.code === saved)) return saved
  } catch {
    /* ignore */
  }
  const nav = navigator.language || DEFAULT_LOCALE
  if (LOCALES.some((l) => l.code === nav)) return nav
  return DEFAULT_LOCALE
}

export function LanguageProvider({ children }) {
  const [code, setCode] = useState(readInitial)
  const [localeTick, setLocaleTick] = useState(0)

  useEffect(() => {
    if (!isLocaleLoaded(code)) {
      ensureLocale(code).then(() => setLocaleTick((n) => n + 1))
    }
  }, [code])

  useEffect(() => {
    const locale = t(code)
    const html = document.documentElement
    html.lang = code
    html.dir = isRtl(code) ? 'rtl' : 'ltr'
    const title = locale && locale.title ? locale.title : 'ORBIT'
    document.title = title
    try {
      window.localStorage.setItem(STORAGE_KEY, code)
    } catch {
      /* ignore */
    }
  }, [code, localeTick])

  const value = useMemo(
    () => ({
      code,
      setCode,
      locales: LOCALES,
      isRtl: isRtl(code),
      t: (key) => ui(code, key),
      label: (key) => labelOf(code, key),
      months: () => monthsOf(code),
      data: () => dataOf(code),
      fmt: (template, vars) => formatTemplate(template, vars),
      nameOf: (kind, englishName) => nameOf(code, kind, englishName),
      sectionTitle: (kind) => sectionTitle(code, kind),
      hero: () => (t(code).hero || ''),
      typeLabel: (type) => typeLabel(code, type),
      missionTypeLabel: (type) => missionTypeLabel(code, type),
      statusLabel: (status) => statusLabel(code, status),
      filterLabel: (id) => filterLabel(code, id),
      tagLabel: (tag) => tagLabel(code, tag),
      categoryLabel: (category) => categoryLabel(code, category),
      groupLabel: (group) => groupLabel(code, group),
      metricLabel: (key) => metricLabel(code, key),
      formatDay: (date) => formatDay(code, date),
    }),
    // localeTick: re-render once an async-loaded locale lands
    [code, localeTick]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}