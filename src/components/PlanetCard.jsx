import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { PlanetCanvas } from './ui/PlanetCanvas'

export function PlanetCard({ planet, isFavorite, onToggleFavorite }) {
  const { t, nameOf, typeLabel } = useLanguage()
  const localName = nameOf('planets', planet.name)

  return (
    <article className="card">
      <span className="card__orbit" aria-hidden="true" />

      <div className="card__top">
        <span className="card__type">{typeLabel(planet.type)}</span>
        <button
          type="button"
          className={`card__save ${isFavorite ? 'is-fav' : ''}`}
          aria-pressed={isFavorite}
          aria-label={`${isFavorite ? t('removeWorld') : t('saveWorld')} ${localName}`}
          onClick={onToggleFavorite}
        >
          <span className="card__save-heart" aria-hidden="true">
            {isFavorite ? '♥' : '♡'}
          </span>
          <span className="card__save-label">
            {isFavorite ? t('saved') : t('saveWorld')}
          </span>
        </button>
      </div>

      <div className="card__visual">
        <PlanetCanvas planet={planet} className="card__orb" />
      </div>

      <h3 className="card__name">{localName}</h3>
      <p className="card__subtitle">{planet.subtitle}</p>

      <div className="card__stats">
        <span className="card__stat">
          <span className="card__stat-value mono">{planet.distanceLabel}</span>
          <span className="card__stat-label">{t('distance')}</span>
        </span>
        <span className="card__stat">
          <span className="card__stat-value mono">{planet.temperature}</span>
          <span className="card__stat-label">{t('temp')}</span>
        </span>
      </div>

      <Link to={`/planets/${planet.id}`} className="card__link">
        {t('explore')}
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  )
}