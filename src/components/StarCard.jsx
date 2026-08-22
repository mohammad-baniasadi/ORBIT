import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { SUN_EXPLORE_ROUTE } from '../data/sun'
import { StarOrb } from './ui/StarOrb'

export function StarCard({ star, isFavorite, onToggleFavorite }) {
  const { t, nameOf, data } = useLanguage()
  const profile = (data().stars && data().stars[star.id]) || {}
  const localName = nameOf('milky_way', star.name)
  const type = profile.type || star.type
  const subtitle = profile.subtitle || star.subtitle

  return (
    <article className="card">
      <span className="card__orbit" aria-hidden="true" />

      <div className="card__top">
        <span className="card__type">{type}</span>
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
        <StarOrb star={star} className="card__orb" />
      </div>

      <h3 className="card__name">{localName}</h3>
      <p className="card__subtitle">{subtitle}</p>

      <div className="card__stats">
        <span className="card__stat">
          <span className="card__stat-value mono">{star.distance}</span>
          <span className="card__stat-label">{t('distance')}</span>
        </span>
        <span className="card__stat">
          <span className="card__stat-value mono">{star.tempLabel}</span>
          <span className="card__stat-label">{t('temp')}</span>
        </span>
      </div>

      <Link
        to={star.id === 'sun' ? SUN_EXPLORE_ROUTE : `/stars/${star.id}`}
        className="card__link"
      >
        {t('explore')}
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  )
}