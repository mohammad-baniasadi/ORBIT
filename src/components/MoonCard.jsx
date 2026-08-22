import { Link } from 'react-router-dom'
import { getPlanetById } from '../data'
import { MoonCanvas } from './ui/MoonCanvas'
import { useLanguage } from '../i18n/LanguageContext'

export function formatDiameter(m) {
  if (!m.diameterKm && !m.radiusKm) return null
  const km = m.diameterKm || Math.round(m.radiusKm * 2)
  if (km >= 1000) return `${km.toLocaleString()} km`
  return `${Math.round(km)} km`
}

export function moonOrbSize(m) {
  if (!m.radiusKm) return 36
  return Math.max(30, Math.min(96, 14 + Math.log10(m.radiusKm + 1) * 24))
}

export function MoonCard({ moon, index = 0 }) {
  const { t, fmt, nameOf, data } = useLanguage()
  const parent = getPlanetById(moon.planetId)
  const diameter = formatDiameter(moon)
  const hasProfile = Boolean(moon.subtitle)
  const localName = nameOf('moons', moon.name)
  const parentName = parent ? nameOf('planets', parent.name) : moon.planet
  const profiles = data()
  const profile = (profiles.moons && profiles.moons[moon.id]) || null
  const subtitle = hasProfile
    ? (profile && profile.subtitle) || moon.subtitle
    : moon.designation || fmt((profiles.moonOf || t('moonOfWorld')), { planet: parentName })

  return (
    <li className="moon-card" style={{ '--i': index }}>
      <Link to={`/moons/${moon.id}`} className="moon-card__link">
        <div className="moon-card__visual">
          <MoonCanvas moon={moon} style={{ '--size': `${moonOrbSize(moon)}px` }} />
          <span className="moon-card__numeral mono">
            {moon.numeral ? `${moon.numeral} · ` : ''}
            {parentName}
          </span>
        </div>

        <div className="moon-card__body">
          <h3 className="moon-card__name">{localName}</h3>
          <p className="moon-card__tagline">{subtitle}</p>
        </div>

        <dl className="moon-card__meta">
          <div>
            <dt>{t('diameter')}</dt>
            <dd className="mono">{diameter || '—'}</dd>
          </div>
          <div>
            <dt>{t('discovered')}</dt>
            <dd className="mono">{moon.discoveryYear || '—'}</dd>
          </div>
        </dl>

        <span className="moon-card__open" aria-hidden="true">
          {t('dossier')} →
        </span>
      </Link>
    </li>
  )
}