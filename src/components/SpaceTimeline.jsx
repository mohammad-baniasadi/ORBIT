import { Link } from 'react-router-dom'
import { timeline } from '../data'
import { SectionHeading } from './ui/SectionHeading'
import { useLanguage } from '../i18n/LanguageContext'

const PREVIEW = timeline.slice(0, 7)

export function SpaceTimeline() {
  const { t, fmt, data } = useLanguage()
  const entries = data().timeline || {}

  return (
    <section className="section timeline-section" id="timeline">
      <div className="container">
        <SectionHeading
          eyebrow={t('humanitysPath')}
          title={t('spaceTimeline')}
          meta={fmt(t('waypointsArc'), { count: timeline.length })}
        />

        <ol className="timeline">
          {PREVIEW.map((entry, index) => (
            <li key={entry.year} className="timeline__item">
              <span className="timeline__node" aria-hidden="true">
                <i />
              </span>
              <span className="timeline__lane" aria-hidden="true" />
              <p className="timeline__year mono">{entry.year}</p>
              <h3 className="timeline__title">
                {(entries[entry.year] && entries[entry.year].title) || entry.title}
              </h3>
              <p className="timeline__detail">
                {(entries[entry.year] && entries[entry.year].detail) || entry.detail}
              </p>
              <span className="timeline__index mono">
                {String(index + 1).padStart(2, '0')}
              </span>
            </li>
          ))}
        </ol>

        <div className="timeline-section__more">
          <Link to="/timeline" className="article-card__link">
            {t('openFullTimeline')}
          </Link>
        </div>
      </div>
    </section>
  )
}