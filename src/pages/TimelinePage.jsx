import { Link } from 'react-router-dom'
import { timeline, getPlanetById, getMissionById } from '../data'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Reveal } from '../components/ui/Reveal'
import { useLanguage } from '../i18n/LanguageContext'

const FIRST = parseInt(timeline[0].year, 10)
const LAST = parseInt(timeline[timeline.length - 1].year, 10)

export function TimelinePage() {
  const { t, fmt, nameOf, data } = useLanguage()
  const timelineData = data().timeline || {}

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow={t('humanitysPath')}
            title={
              <>
                {t('space')} <span className="title-accent">{t('timelineAccent')}</span>
              </>
            }
            meta={`${timeline.length} ${t('waypoints')} · ${FIRST}–${LAST}`}
          />
        </Reveal>

        <div className="timeline-stats" role="group" aria-label={t('timelineSummary')}>
          <div className="timeline-stat">
            <span className="timeline-stat__value mono">{timeline.length}</span>
            <span className="timeline-stat__label">{t('keyEvents')}</span>
          </div>
          <div className="timeline-stat">
            <span className="timeline-stat__value mono">{LAST - FIRST}</span>
            <span className="timeline-stat__label">{t('yearsSpanned')}</span>
          </div>
          <div className="timeline-stat">
            <span className="timeline-stat__value mono">
              {timeline.filter((e) => e.mission).length}
            </span>
            <span className="timeline-stat__label">{t('missionsDocumented')}</span>
          </div>
          <div className="timeline-stat">
            <span className="timeline-stat__value mono">
              {timeline.filter((e) => e.world).length}
            </span>
            <span className="timeline-stat__label">{t('worldsReached')}</span>
          </div>
        </div>

        <ol className="timeline timeline--page">
          {timeline.map((entry, index) => {
            const mission = entry.mission ? getMissionById(entry.mission) : null
            const world = entry.world ? getPlanetById(entry.world) : null
            const localized = timelineData[entry.year] || {}
            return (
              <li
                key={`${entry.year}-${entry.title}`}
                className="timeline__item"
              >
                <span className="timeline__node" aria-hidden="true">
                  <i />
                </span>
                <span className="timeline__lane" aria-hidden="true" />
                <p className="timeline__year mono">{entry.year}</p>
                <div className="timeline__content">
                  <p className="timeline__kicker">
                    {localized.kicker || entry.kicker}
                  </p>
                  <h3 className="timeline__title">
                    {localized.title || entry.title}
                  </h3>
                  <p className="timeline__detail">
                    {localized.detail || entry.detail}
                  </p>
                  <div className="timeline__links">
                    {mission ? (
                      <Link to={`/missions/${mission.id}`} className="timeline__link">
                        {fmt(t('missionLink'), { name: mission.name })}
                      </Link>
                    ) : null}
                    {world ? (
                      <Link to={`/planets/${world.id}`} className="timeline__link">
                        {fmt(t('worldLink'), {
                          name: nameOf('planets', world.name),
                        })}
                      </Link>
                    ) : null}
                  </div>
                </div>
                <span className="timeline__index mono">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}