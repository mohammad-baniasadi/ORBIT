import { useEffect, useState } from 'react'
import { planets } from '../data'
import { PlanetCanvas } from '../components/ui/PlanetCanvas'
import { useLanguage } from '../i18n/LanguageContext'

const STORAGE_KEY = 'orbit:missions'
const YEARS = Array.from({ length: 14 }, (_, i) => 2030 + i)
const TYPES = [
  { id: 'crew', labelKey: 'missionCrew' },
  { id: 'robotic', labelKey: 'missionRobotic' },
  { id: 'survey', labelKey: 'missionSurvey' },
]

function loadMissions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function MissionPage() {
  const { t, nameOf, typeLabel } = useLanguage()
  const [form, setForm] = useState({
    destination: 'mars',
    name: '',
    crew: 4,
    year: '2035',
    type: 'crew',
  })
  const [missions, setMissions] = useState(loadMissions)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const validate = (formData) => {
    const next = {}
    if (formData.name.trim().length < 2) next.name = t('nameRequired')
    if (formData.crew < 2 || formData.crew > 12) next.crew = t('crewRange')
    return next
  }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(missions))
    } catch {
      // storage unavailable — manifest lives in memory
    }
  }, [missions])

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    )
    setSubmitted(false)
  }

  const stepCrew = (delta) =>
    setField('crew', Math.min(12, Math.max(1, form.crew + delta)))

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).some((key) => nextErrors[key])) {
      setSubmitted(false)
      return
    }

    const code = `MSSN-${String(missions.length + 1).padStart(3, '0')}`
    setMissions((prev) => [
      ...prev,
      { code, ...form, name: form.name.trim(), status: 'ON MANIFEST' },
    ])
    setForm((prev) => ({ ...prev, name: '', crew: 4 }))
    setSubmitted(true)
  }

  return (
    <section className="section page mission">
      <div className="container mission__grid">
        <header className="mission__header">
          <p className="section-eyebrow">
            <span className="section-eyebrow__ring" aria-hidden="true" />
            {t('missionControl')}
          </p>
          <h1 className="section-title">
            {t('planAMission')} <span className="title-accent">Mission</span>
          </h1>
          <p className="mission__intro">{t('missionIntro')}</p>
        </header>

        <form className="panel" onSubmit={handleSubmit} noValidate>
          <p className="panel__label">{t('flightDesignation')}</p>

          <label className="field">
            <span className="field__label">{t('destinationLabel')}</span>
            <span className="field__select">
              <select
                value={form.destination}
                onChange={(event) => setField('destination', event.target.value)}
              >
                {planets.map((planet) => (
                  <option key={planet.id} value={planet.id}>
                    {nameOf('planets', planet.name)}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <label className="field">
            <span className="field__label">{t('missionName')}</span>
            <input
              className="field__input"
              type="text"
              placeholder={t('missionNamePlaceholder')}
              value={form.name}
              onChange={(event) => setField('name', event.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? (
              <span className="field__error">{errors.name}</span>
            ) : null}
          </label>

          <fieldset className="field">
            <legend className="field__label">{t('missionType')}</legend>
            <div className="segmented">
              {TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  className={`segmented__btn ${
                    form.type === type.id ? 'is-active' : ''
                  }`}
                  aria-pressed={form.type === type.id}
                  onClick={() => setField('type', type.id)}
                >
                  {t(type.labelKey)}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <span className="field__label">{t('crewSize')}</span>
            <div className={`stepper ${errors.crew ? 'has-error' : ''}`}>
              <button
                type="button"
                className="stepper__btn"
                aria-label={t('decreaseCrew')}
                onClick={() => stepCrew(-1)}
              >
                −
              </button>
              <span className="stepper__value mono">
                {String(form.crew).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="stepper__btn"
                aria-label={t('increaseCrew')}
                onClick={() => stepCrew(1)}
              >
                +
              </button>
            </div>
            {errors.crew ? (
              <span className="field__error">{errors.crew}</span>
            ) : null}
          </div>

          <label className="field">
            <span className="field__label">{t('launchYear')}</span>
            <span className="field__select">
              <select
                value={form.year}
                onChange={(event) => setField('year', event.target.value)}
              >
                {YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </span>
          </label>

          <button type="submit" className="btn btn--accent mission__submit">
            {t('createMission')}
            <span className="btn__arrow" aria-hidden="true">
              →
            </span>
          </button>

          {submitted ? (
            <p className="mission__toast" role="status">
              {t('flightAdded')}
            </p>
          ) : null}
        </form>

        <div className="manifest">
          <div className="manifest__head">
            <div>
              <p className="panel__label">{t('activeManifest')}</p>
              <p className="manifest__count mono">
                {missions.length} {t('filed')}
              </p>
            </div>
          </div>

          {missions.length ? (
            <ul className="manifest__list">
              {missions.map((mission) => {
                const planet = planets.find(
                  (p) => p.id === mission.destination
                )
                return (
                  <li key={mission.code} className="manifest__card">
                    {planet ? (
                      <PlanetCanvas planet={planet} className="manifest__orb" />
                    ) : null}
                    <div className="manifest__info">
                      <p className="manifest__code mono">{mission.code}</p>
                      <p className="manifest__name">
                        {mission.name || t('untitledFlight')}
                      </p>
                      <p className="manifest__meta">
                        <span>{planet ? nameOf('planets', planet.name) : mission.destination}</span>
                        <span className="mono">
                          {planet ? typeLabel(planet.type) : ''}
                        </span>
                        <span className="mono">
                          {t('crewLabel')} {String(mission.crew).padStart(2, '0')}
                        </span>
                        <span className="mono">{mission.year}</span>
                      </p>
                    </div>
                    <span className="manifest__status">{mission.status}</span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="manifest__empty">
              <p className="empty__code">{t('manifestEmpty')}</p>
              <p className="manifest__empty-text">{t('manifestEmptyText')}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}