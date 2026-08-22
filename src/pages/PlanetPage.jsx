import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getPlanetById, missionsForWorld, planets, moonsForPlanet } from '../data'
import { PlanetCanvas } from '../components/ui/PlanetCanvas'
import { StatBlock } from '../components/ui/StatBlock'
import { Tag } from '../components/ui/Tag'
import { SectionHeading } from '../components/ui/SectionHeading'
import { PlanetGrid } from '../components/PlanetGrid'
import { MoonCard } from '../components/MoonCard'
import { Reveal } from '../components/ui/Reveal'
import { useLanguage } from '../i18n/LanguageContext'

function SignalSearching() {
  const { t } = useLanguage()
  return (
    <div className="signal">
      <span className="signal__radar" aria-hidden="true">
        <i className="signal__sweep" />
        <i className="signal__ring signal__ring--1" />
        <i className="signal__ring signal__ring--2" />
        <i className="signal__blip" />
      </span>
      <p className="signal__title">{t('establishingConnection')}</p>
      <p className="signal__text">{t('receivingData')}</p>
    </div>
  )
}

function SignalLost({ onReconnect }) {
  const { t } = useLanguage()
  return (
    <div className="empty">
      <span className="empty__orb" aria-hidden="true">
        <i className="empty__sat" />
        <i className="empty__orbit empty__orbit--1" />
        <i className="empty__orbit empty__orbit--2" />
      </span>
      <p className="empty__code">{t('signalLost')}</p>
      <h2 className="empty__title">{t('worldUnknown')}</h2>
      <p className="empty__text">{t('notInCatalog')}</p>
      <button type="button" className="btn btn--ghost" onClick={onReconnect}>
        {t('reconnect')}
      </button>
    </div>
  )
}

export function PlanetPage({ favorites, onToggleFavorite }) {
  const { id } = useParams()
  const [attempt, setAttempt] = useState(0)
  const [signal, setSignal] = useState({ state: 'searching', planet: null })
  const { t, fmt, nameOf, typeLabel, metricLabel, statusLabel, data } = useLanguage()
  const profiles = data().planets || {}

  useEffect(() => {
    setSignal({ state: 'searching', planet: null })
    const timer = setTimeout(() => {
      const found = getPlanetById(id)
      setSignal(
        found ? { state: 'online', planet: found } : { state: 'lost', planet: null }
      )
    }, 850)
    return () => clearTimeout(timer)
  }, [id, attempt])

  if (signal.state === 'searching') {
    return (
      <section className="section page page--centered">
        <div className="container">
          <SignalSearching />
        </div>
      </section>
    )
  }

  if (signal.state === 'lost') {
    return (
      <section className="section page page--centered">
        <div className="container">
          <SignalLost onReconnect={() => setAttempt((n) => n + 1)} />
        </div>
      </section>
    )
  }

  const planet = signal.planet
  const profile = profiles[planet.id] || {}
  const missions = missionsForWorld(planet.id)
  const moonsOf = moonsForPlanet(planet.id)
  const related = planets
    .filter((p) => p.type === planet.type && p.id !== planet.id)
    .slice(0, 3)
  const saved = favorites.includes(planet.id)
  const localName = nameOf('planets', planet.name)
  const subtitle = profile.subtitle || planet.subtitle
  const description = profile.desc || planet.description
  const fact = profile.fact || planet.fact
  const atmoNote = profile.atmo || planet.atmosphere.note
  const dayLabel = profile.day || planet.dayLabel
  const typeName = typeLabel(planet.type)

  return (
    <>
      <section className="section planet-hero">
        <div className="container planet-hero__inner">
          <div className="planet-hero__scene">
            <span className="planet-hero__orbit planet-hero__orbit--a" aria-hidden="true" />
            <span className="planet-hero__orbit planet-hero__orbit--b" aria-hidden="true" />
            <PlanetCanvas planet={planet} className="planet-hero__orb" />
          </div>

          <div className="planet-hero__copy">
            <p className="section-eyebrow">
              <span className="section-eyebrow__ring" aria-hidden="true" />
              {t('worldProfileDeepScan')}
            </p>
            <h1 className="planet-hero__name">{localName}</h1>
            <p className="planet-hero__subtitle">{subtitle}</p>

            <div className="planet-hero__tags">
              <Tag tone={planet.type === 'rocky' ? 'rocky' : 'soft'}>
                {typeName}
              </Tag>
              <Tag tone="soft">
                {planet.moons} {t('moonsTag')}
              </Tag>
              <Link to={`/compare?a=${planet.id}&b=earth`} className="fact-list__link">
                {t('compare')} →
              </Link>
            </div>

            <div className="planet-hero__stats">
              <StatBlock value={planet.temperature} label={metricLabel('temperature')} />
              <StatBlock value={dayLabel} label={t('dayLength')} />
              <StatBlock value={planet.massLabel} label={metricLabel('massEarth')} />
              <StatBlock
                value={planet.gravity.split(' ')[0]}
                unit="m/s²"
                label={metricLabel('gravityMs')}
              />
              <StatBlock value={planet.distanceLabel} label={metricLabel('distanceLabel')} />
            </div>

            <div className="planet-hero__actions">
              <button
                type="button"
                className={`btn ${saved ? 'btn--accent' : 'btn--ghost'}`}
                aria-pressed={saved}
                onClick={() => onToggleFavorite(planet.id)}
              >
                <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
                {saved ? t('savedWorld') : t('saveWorld')}
              </button>
              <Link to="/" className="btn btn--ghost">
                {t('backToMap')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container planet-body">
          <div className="planet-body__story">
            <SectionHeading
              eyebrow={t('scanData')}
              title={
                <>
                  {t('closerLookA')} <span className="title-accent">{t('closerLookB')}</span>
                </>
              }
            />
            <Reveal>
              <p className="planet-body__desc">{description}</p>
              <p className="planet-body__fact">
                <span className="mono">{t('fact')}&nbsp;&nbsp;</span>
                {fact}
              </p>
            </Reveal>

            <Reveal className="atmo-block">
              <h3 className="dossier-body__sub">{t('atmosphere')}</h3>
              <p className="atmo-block__note">{atmoNote}</p>
              <ul className="atmo-list">
                {planet.atmosphere.gases.map((gas) => (
                  <li key={gas.name} className="atmo-list__row">
                    <span className="atmo-list__gas mono">{gas.name}</span>
                    <span className="atmo-list__bar" aria-hidden="true">
                      <i style={{ width: `${Math.min(gas.pct, 100)}%` }} />
                    </span>
                    <span className="atmo-list__pct mono">{gas.pct}%</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <div className="planet-body__missions">
            <SectionHeading eyebrow={t('roboticVisits')} title={t('missionHistory')} />
            <ul className="mission-list">
              {missions.length ? (
                missions.map((mission) => (
                  <li
                    key={`${mission.year}-${mission.id}`}
                    className="mission-list__item"
                  >
                    <span className="mission-list__year mono">{mission.year}</span>
                    <Link to={`/missions/${mission.id}`} className="mission-list__name">
                      {mission.name} →
                    </Link>
                    <span className="mission-list__status mono">
                      {statusLabel(mission.status)}
                    </span>
                  </li>
                ))
              ) : (
                <li className="mission-list__item mission-list__item--empty">
                  {t('noMissionsYet')}
                </li>
              )}
            </ul>
            <p className="planet-body__more">
              <Link to="/missions" className="article-card__link">
                {t('browseEveryFlight')}
              </Link>
            </p>
          </div>
        </div>
      </section>

      {moonsOf.length > 0 && (
        <section className="section related-section">
          <div className="container">
            <SectionHeading
              eyebrow={t('satelliteRegistry')}
              title={
                <>
                  {t('moonsOf')} <span className="title-accent">{localName}</span>
                </>
              }
              meta={fmt(t('confirmedInOrbit'), { count: moonsOf.length })}
            />
            <ul className="grid moons-grid">
              {moonsOf.slice(0, 12).map((m, index) => (
                <MoonCard key={m.id} moon={m} index={index} />
              ))}
            </ul>
            {moonsOf.length > 12 && (
              <p className="planet-body__more">
                <Link to="/moons" className="article-card__link">
                  {t('openFullRegistry')}
                </Link>
              </p>
            )}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section related-section">
          <div className="container">
            <SectionHeading
              eyebrow={t('adjacentTargets')}
              title={t('sameNeighborhood')}
              meta={fmt(t('moreWorldsWorthScan'), { type: typeName })}
            />
            <PlanetGrid
              planets={related}
              favorites={favorites}
              onToggleFavorite={onToggleFavorite}
            />
          </div>
        </section>
      )}
    </>
  )
}