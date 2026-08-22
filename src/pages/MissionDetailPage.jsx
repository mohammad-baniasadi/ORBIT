import { Link, useParams } from 'react-router-dom'
import {
  getMissionById,
  getPlanetById,
  missions,
  timeline,
} from '../data'
import { PlanetCanvas } from '../components/ui/PlanetCanvas'
import { Tag } from '../components/ui/Tag'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Reveal } from '../components/ui/Reveal'
import { MissionCard } from '../components/MissionCard'
import { missionFavKey } from '../components/MissionCard'
import { useLanguage } from '../i18n/LanguageContext'

function DossierMissing() {
  const { t } = useLanguage()
  return (
    <section className="section page page--centered">
      <div className="container">
        <div className="empty">
          <span className="empty__orb" aria-hidden="true">
            <i className="empty__sat" />
            <i className="empty__orbit empty__orbit--1" />
            <i className="empty__orbit empty__orbit--2" />
          </span>
          <p className="empty__code">{t('archiveMissing')}</p>
          <h2 className="empty__title">{t('dossierNotFound')}</h2>
          <p className="empty__text">{t('notInArchive')}</p>
          <Link to="/missions" className="btn btn--ghost">
            {t('openArchive')}
          </Link>
        </div>
      </div>
    </section>
  )
}

export function MissionDetailPage({ favorites, onToggleFavorite }) {
  const { id } = useParams()
  const mission = getMissionById(id)
  const { t, fmt, nameOf, missionTypeLabel, statusLabel, data } = useLanguage()
  const missionsData = data().missions || {}

  if (!mission) return <DossierMissing />

  const profile = missionsData[mission.id] || {}
  const destination = getPlanetById(mission.destination)
  const destName = destination ? nameOf('planets', destination.name) : mission.destination
  const saved = favorites.includes(missionFavKey(mission.id))
  const timelineEntry = timeline.find((entry) => entry.mission === mission.id)
  const fleet = missions
    .filter((m) => m.destination === mission.destination && m.id !== mission.id)
    .slice(0, 3)
  const displayTagline = profile.tagline || mission.tagline
  const summary = profile.summary || mission.summary
  const highlights = profile.highlights || mission.highlights
  const outcome = profile.outcome || mission.outcome
  const typeName = missionTypeLabel(mission.type)

  return (
    <>
      <section className="section dossier-hero">
        <div className="container dossier-hero__inner">
          <div className="dossier-hero__scene">
            <span className="planet-hero__orbit planet-hero__orbit--a" aria-hidden="true" />
            <span className="planet-hero__orbit planet-hero__orbit--b" aria-hidden="true" />
            {destination ? (
              <PlanetCanvas planet={destination} className="planet-hero__orb" />
            ) : null}
          </div>

          <div className="dossier-hero__copy">
            <p className="section-eyebrow">
              <span className="section-eyebrow__ring" aria-hidden="true" />
              {fmt(t('flightFile'), { code: mission.code })}
            </p>
            <h1 className="dossier-hero__name">{mission.name}</h1>
            <p className="dossier-hero__tagline">{displayTagline}</p>

            <div className="planet-hero__tags">
              <Tag tone="soft">{typeName}</Tag>
              <Tag tone="soft">{mission.agency}</Tag>
              <span
                className={`mission-card__status is-${mission.status
                  .toLowerCase()
                  .replace(' ', '-')}`}
              >
                {statusLabel(mission.status)}
              </span>
            </div>

            <div className="dossier-hero__actions">
              <button
                type="button"
                className={`btn ${saved ? 'btn--accent' : 'btn--ghost'}`}
                aria-pressed={saved}
                onClick={() => onToggleFavorite(missionFavKey(mission.id))}
              >
                <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
                {saved ? t('savedFlight') : t('saveFlight')}
              </button>
              <Link to="/missions" className="btn btn--ghost">
                {t('allMissions')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container dossier-body">
          <div className="dossier-body__main">
            <Reveal>
              <SectionHeading
                eyebrow={t('missionBrief')}
                title={
                  <>
                    {t('flight')} <span className="title-accent">{t('flightSummary')}</span>
                  </>
                }
              />
              <p className="dossier-body__summary">{summary}</p>
            </Reveal>

            <Reveal>
              <h3 className="dossier-body__sub">{t('keyAchievements')}</h3>
              <ul className="dossier-body__list">
                {highlights.map((item) => (
                  <li key={item}>
                    <span className="mission-list__year mono">▸</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal>
              <h3 className="dossier-body__sub">{t('outcome')}</h3>
              <p className="dossier-body__outcome">{outcome}</p>
            </Reveal>
          </div>

          <aside className="dossier-body__facts">
            <p className="panel__label">{t('flightData')}</p>
            <dl className="fact-list">
              <div className="fact-list__row">
                <dt>{t('code')}</dt>
                <dd className="mono">{mission.code}</dd>
              </div>
              <div className="fact-list__row">
                <dt>{t('agency')}</dt>
                <dd>{mission.agency}</dd>
              </div>
              <div className="fact-list__row">
                <dt>{t('type')}</dt>
                <dd>{typeName}</dd>
              </div>
              <div className="fact-list__row">
                <dt>{t('year')}</dt>
                <dd className="mono">{mission.year}</dd>
              </div>
              <div className="fact-list__row">
                <dt>{t('craft')}</dt>
                <dd>{mission.craft}</dd>
              </div>
              {destination ? (
                <div className="fact-list__row">
                  <dt>{t('destination')}</dt>
                  <dd>
                    <Link to={`/planets/${destination.id}`} className="fact-list__link">
                      {destName} →
                    </Link>
                  </dd>
                </div>
              ) : null}
              {timelineEntry ? (
                <div className="fact-list__row">
                  <dt>{t('timeline')}</dt>
                  <dd>
                    <Link to="/timeline" className="fact-list__link">
                      {timelineEntry.year} · {timelineEntry.title} →
                    </Link>
                  </dd>
                </div>
              ) : null}
            </dl>
          </aside>
        </div>
      </section>

      {fleet.length > 0 && (
        <section className="section related-section">
          <div className="container">
            <SectionHeading
              eyebrow={t('sameDestination')}
              title={t('fleetToSameWorld')}
              meta={
                destination
                  ? fmt(t('otherFlightsVisited'), { name: destName })
                  : undefined
              }
            />
            <div className="mission-grid">
              {fleet.map((related) => (
                <MissionCard
                  key={related.id}
                  mission={related}
                  favorites={favorites}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}