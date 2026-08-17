import { Link } from 'react-router-dom'
import { getPlanetById } from '../data'
import { PlanetCanvas } from './ui/PlanetCanvas'
import { Tag } from './ui/Tag'
import { useLanguage } from '../i18n/LanguageContext'

export function missionFavKey(id) {
  return `m:${id}`
}

export function MissionCard({ mission, favorites, onToggleFavorite }) {
  const { t, nameOf, statusLabel, missionTypeLabel } = useLanguage()
  const destination = getPlanetById(mission.destination)
  const saved = favorites.includes(missionFavKey(mission.id))
  const destName = destination ? nameOf('planets', destination.name) : mission.destination

  return (
    <article className="mission-card">
      <div className="mission-card__top">
        <span className="card__type">{missionTypeLabel(mission.type)}</span>
        <span className="mission-card__code mono">{mission.code}</span>
      </div>

      <div className="mission-card__visual">
        {destination ? (
          <PlanetCanvas planet={destination} className="mission-card__orb" />
        ) : null}
      </div>

      <h3 className="mission-card__name">{mission.name}</h3>
      <p className="mission-card__tagline">{mission.tagline}</p>

      <div className="mission-card__meta">
        <span className="mission-card__meta-item">
          <span className="mission-card__meta-label">{t('destLabel')}</span>
          <span className="mission-card__meta-value mono">{destName}</span>
        </span>
        <span className="mission-card__meta-item">
          <span className="mission-card__meta-label">{t('yearLabel')}</span>
          <span className="mission-card__meta-value mono">{mission.year}</span>
        </span>
        <span className="mission-card__meta-item">
          <span className="mission-card__meta-label">{t('agencyLabel')}</span>
          <span className="mission-card__meta-value mono">{mission.agency}</span>
        </span>
      </div>

      <div className="mission-card__foot">
        <span className={`mission-card__status is-${mission.status.toLowerCase().replace(' ', '-')}`}>
          {statusLabel(mission.status)}
        </span>
        <div className="mission-card__actions">
          <button
            type="button"
            className={`card__save ${saved ? 'is-fav' : ''}`}
            aria-pressed={saved}
            aria-label={`${saved ? t('unsave') : t('save')} ${mission.name}`}
            onClick={() => onToggleFavorite(missionFavKey(mission.id))}
          >
            <span className="card__save-heart" aria-hidden="true">
              {saved ? '♥' : '♡'}
            </span>
            <span className="card__save-label">{saved ? t('saved') : t('save')}</span>
          </button>
          <Link to={`/missions/${mission.id}`} className="mission-card__link">
            {t('dossier')}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  )
}