import { Link, useParams } from 'react-router-dom'
import { getMoonById, moonsForPlanet, getPlanetById } from '../data'
import { MoonCanvas } from '../components/ui/MoonCanvas'
import { StatBlock } from '../components/ui/StatBlock'
import { Tag } from '../components/ui/Tag'
import { SectionHeading } from '../components/ui/SectionHeading'
import { MoonCard } from '../components/MoonCard'
import { formatDiameter } from '../components/MoonCard'
import { useLanguage } from '../i18n/LanguageContext'

function MoonMissing() {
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
          <p className="empty__code">{t('registryMissing')}</p>
          <h2 className="empty__title">{t('moonNotFound')}</h2>
          <p className="empty__text">{t('moonNotInRegistry')}</p>
          <Link to="/moons" className="btn btn--ghost">
            {t('openTheRegistry')}
          </Link>
        </div>
      </div>
    </section>
  )
}

export function MoonDetailPage() {
  const { id } = useParams()
  const moon = getMoonById(id)
  const { t, fmt, nameOf, groupLabel, data } = useLanguage()
  const profiles = data().moons || {}
  const profile = profiles[moon?.id] || {}

  if (!moon) return <MoonMissing />

  const parent = getPlanetById(moon.planetId)
  const parentName = parent ? nameOf('planets', parent.name) : moon.planet
  const siblings = moonsForPlanet(moon.planetId)
    .filter((m) => m.id !== moon.id)
    .slice(0, 6)
  const diameter = formatDiameter(moon)
  const radiusKm = moon.radiusKm || (moon.diameterKm ? Math.round(moon.diameterKm / 2) : null)
  const radius = radiusKm ? `${radiusKm.toLocaleString()} km` : '—'
  const displayName = nameOf('moons', moon.name)
  const subtitle = profile.subtitle || moon.subtitle || parentName
  const description = profile.desc || moon.description
  const fact = profile.fact || moon.fact
  const density = moon.density ? moon.density.toFixed(2) : '—'
  const magnitude = moon.magnitude ?? '—'

  return (
    <>
      <section className="section moon-hero">
        <div className="container moon-hero__inner">
          <div className="moon-hero__scene">
            <span className="planet-hero__orbit planet-hero__orbit--a" aria-hidden="true" />
            <span className="planet-hero__orbit planet-hero__orbit--b" aria-hidden="true" />
            <MoonCanvas moon={moon} className="moon-hero__orb" />
          </div>

          <div className="moon-hero__copy">
            <p className="section-eyebrow">
              <span className="section-eyebrow__ring" aria-hidden="true" />
              {t('satelliteProfileDeepScan')}
            </p>
            <h1 className="moon-hero__name">{displayName}</h1>
            <p className="moon-hero__subtitle">{subtitle}</p>

            <div className="planet-hero__tags">
              {moon.group ? <Tag tone="soft">{groupLabel(moon.group)}</Tag> : null}
              <Tag tone="soft">
                {fmt(t('moonOfWorld'), { planet: parentName })}
              </Tag>
              {parent ? (
                <Link to={`/planets/${parent.id}`} className="fact-list__link">
                  {fmt(t('visitWorld'), { name: parentName })} →
                </Link>
              ) : null}
            </div>

            <div className="moon-hero__stats">
              <StatBlock value={radius} label={t('radius')} />
              <StatBlock value={diameter || '—'} label={t('diameter')} />
              <StatBlock value={density} unit="g/cm³" label="Density" />
              <StatBlock value={moon.discoveryYear || '—'} label={t('discovered')} />
              <StatBlock value={magnitude} label="Magnitude" />
            </div>

            <div className="planet-hero__actions">
              <Link to="/moons" className="btn btn--ghost">
                {t('backToRegistry')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container moon-body">
          <div className="moon-body__story">
            <SectionHeading
              eyebrow={t('scanData')}
              title={
                <>
                  {t('closerLookA')}{' '}
                  <span className="title-accent">{t('closerLookB')}</span>
                </>
              }
            />
            <p className="moon-body__desc">{description}</p>
            <p className="planet-body__fact">
              <span className="mono">{t('fact')}&nbsp;&nbsp;</span>
              {fact}
            </p>

            <div className="moon-body__details">
              {moon.group ? (
                <div>
                  <span className="mono">{t('group')}</span>
                  <b>{groupLabel(moon.group)}</b>
                </div>
              ) : null}
              {moon.designation ? (
                <div>
                  <span className="mono">{t('designation')}</span>
                  <b>{moon.designation}</b>
                </div>
              ) : null}
              {moon.numeral ? (
                <div>
                  <span className="mono">{t('romanNumeral')}</span>
                  <b>{moon.numeral}</b>
                </div>
              ) : null}
              <div>
                <span className="mono">{t('discoverer')}</span>
                <b>{moon.discoverer || '—'}</b>
              </div>
              {moon.distanceKm ? (
                <div>
                  <span className="mono">{t('semimajorAxis')}</span>
                  <b>{(moon.distanceKm / 1000).toLocaleString()} km</b>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {siblings.length > 0 && (
        <section className="section related-section">
          <div className="container">
            <SectionHeading
              eyebrow={t('siblingOrbits')}
              title={t('sameNeighbourhood')}
              meta={fmt(t('moreSatellitesOf'), { name: parentName })}
            />
            <ul className="grid moons-grid">
              {siblings.map((s, index) => (
                <MoonCard key={s.id} moon={s} index={index} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}