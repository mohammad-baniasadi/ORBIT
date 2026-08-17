import { Link } from 'react-router-dom'
import { featuredMission } from '../data'
import { SectionHeading } from './ui/SectionHeading'
import { useLanguage } from '../i18n/LanguageContext'

export function FeaturedMission() {
  const { code, name, destination, craft, year, status, tagline } =
    featuredMission
  const { t, statusLabel, data } = useLanguage()
  const profile = (data().featured || {})
  const displayStatus = statusLabel(profile.status || status)
  const displayTagline = profile.tagline || tagline

  return (
    <section className="section">
      <div className="container">
        <SectionHeading eyebrow={t('flagshipProgram')} title={t('featuredMission')} />

        <article className={`feature ${year === '2027' ? 'is-live' : ''}`}>
          <div className="feature__grid" aria-hidden="true" />
          <div className="feature__orbit" aria-hidden="true" />

          <div className="feature__head">
            <div>
              <p className="feature__code mono">{code}</p>
              <h3 className="feature__name">{name}</h3>
            </div>
            <span className="feature__status">
              <i className="feature__dot" aria-hidden="true" />
              {displayStatus}
            </span>
          </div>

          <p className="feature__tagline">{displayTagline}</p>

          <dl className="feature__data">
            <div>
              <dt>{t('destinationCap')}</dt>
              <dd>{destination}</dd>
            </div>
            <div>
              <dt>{t('craftCap')}</dt>
              <dd>{craft}</dd>
            </div>
            <div>
              <dt>{t('launch')}</dt>
              <dd className="mono">{year}</dd>
            </div>
          </dl>

          <Link to="/mission" className="btn btn--primary">
            {t('planAMission')}
            <span className="btn__arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </article>
      </div>
    </section>
  )
}