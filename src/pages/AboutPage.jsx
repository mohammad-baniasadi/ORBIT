import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Reveal } from '../components/ui/Reveal'
import { missions, planets } from '../data'
import { useLanguage } from '../i18n/LanguageContext'

export function AboutPage() {
  const { t, data } = useLanguage()
  const about = data().about || {}
  const SUBJECTS = [
    t('subjectIdea'),
    t('subjectGlitch'),
    t('subjectPartnership'),
    t('subjectHello'),
  ]

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: SUBJECTS[0],
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const validate = (formData) => {
    const next = {}
    if (formData.name.trim().length < 2) next.name = t('nameError')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      next.email = t('emailError')
    }
    if (formData.message.trim().length < 12) {
      next.message = t('messageError')
    }
    return next
  }

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
    setSent(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).some((key) => nextErrors[key])) {
      setSent(false)
      return
    }
    setSent(true)
    setForm((prev) => ({ ...prev, message: '', name: '' }))
  }

  const whyText = about.whyText || ''
  const whereText = about.whereText || ''

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow={t('missionStatement')}
            title={
              <>
                {t('about')} <span className="title-accent">ORBIT</span>
              </>
            }
            meta={t('aboutMeta')}
          />
        </Reveal>

        <div className="about-grid">
          <div className="about-copy">
            <Reveal>
              <h2 className="dossier-body__sub">{t('whyOrbitExists')}</h2>
              <p className="dossier-body__outcome">{whyText}</p>
            </Reveal>
            <Reveal>
              <h2 className="dossier-body__sub">{t('whatItTracks')}</h2>
              <div className="about-stats">
                <div className="about-stat">
                  <span className="about-stat__value mono">{planets.length}</span>
                  <span className="about-stat__label">{t('worldsMappedCap')}</span>
                </div>
                <div className="about-stat">
                  <span className="about-stat__value mono">{missions.length}</span>
                  <span className="about-stat__label">{t('flightDossiers')}</span>
                </div>
                <div className="about-stat">
                  <span className="about-stat__value mono">
                    {planets.reduce((n, p) => n + p.moons, 0)}
                  </span>
                  <span className="about-stat__label">{t('moonsTrackedCap')}</span>
                </div>
              </div>
            </Reveal>
            <Reveal>
              <h2 className="dossier-body__sub">{t('whereItsGoing')}</h2>
              <p className="dossier-body__outcome">{whereText}</p>
              <div className="about-links">
                <Link to="/timeline" className="article-card__link">
                  {t('readTimelineLink')}
                </Link>
                <Link to="/missions" className="article-card__link">
                  {t('openFlightArchiveLink')}
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="panel contact" id="contact">
            <p className="panel__label">{t('contactTransmission')}</p>
            <form onSubmit={handleSubmit} noValidate>
              <label className="field">
                <span className="field__label">{t('yourName')}</span>
                <input
                  className="field__input"
                  type="text"
                  autoComplete="name"
                  placeholder={t('namePlaceholder')}
                  value={form.name}
                  onChange={(event) => setField('name', event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name ? <span className="field__error">{errors.name}</span> : null}
              </label>

              <label className="field">
                <span className="field__label">{t('email')}</span>
                <input
                  className="field__input"
                  type="email"
                  autoComplete="email"
                  placeholder={t('emailPlaceholder')}
                  value={form.email}
                  onChange={(event) => setField('email', event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email ? <span className="field__error">{errors.email}</span> : null}
              </label>

              <label className="field">
                <span className="field__label">{t('subject')}</span>
                <span className="field__select">
                  <select
                    value={form.subject}
                    onChange={(event) => setField('subject', event.target.value)}
                  >
                    {SUBJECTS.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <label className="field">
                <span className="field__label">{t('message')}</span>
                <textarea
                  className="field__input field__input--area"
                  rows={5}
                  placeholder={t('messagePlaceholder')}
                  value={form.message}
                  onChange={(event) => setField('message', event.target.value)}
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message ? (
                  <span className="field__error">{errors.message}</span>
                ) : null}
              </label>

              <button type="submit" className="btn btn--accent contact__submit">
                {t('sendSignal')}
                <span className="btn__arrow" aria-hidden="true">
                  →
                </span>
              </button>

              {sent ? (
                <p className="mission__toast" role="status">
                  {t('signalReceived')}
                </p>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}