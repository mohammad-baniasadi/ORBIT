import { planets, missions, stars } from '../data'
import { PlanetGrid } from '../components/PlanetGrid'
import { StarCard } from '../components/StarCard'
import { MissionCard, missionFavKey } from '../components/MissionCard'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Button } from '../components/ui/Button'
import { useLanguage } from '../i18n/LanguageContext'

export function FavoritesPage({ favorites, onToggleFavorite }) {
  const { t, fmt } = useLanguage()
  const savedPlanets = planets.filter((planet) =>
    favorites.includes(planet.id)
  )
  const savedMissions = missions.filter((mission) =>
    favorites.includes(missionFavKey(mission.id))
  )
  const savedStars = stars.filter((star) => favorites.includes(star.id))
  const total = savedPlanets.length + savedMissions.length + savedStars.length

  return (
    <section className="section page">
      <div className="container">
        <SectionHeading
          as="h1"
          eyebrow={t('yourStars')}
          title={
            <>
              {t('saved')} <span className="title-accent">{t('savedObjects')}</span>
            </>
          }
          meta={
            total
              ? fmt(total === 1 ? t('itemPinned') : t('itemsPinned'), {
                  count: total,
                })
              : undefined
          }
        />

        {total ? (
          <>
            {savedPlanets.length ? (
              <>
                <h2 className="fav-block-title">{t('worldsBlock')}</h2>
                <PlanetGrid
                  planets={savedPlanets}
                  favorites={favorites}
                  onToggleFavorite={onToggleFavorite}
                />
              </>
            ) : null}

            {savedStars.length ? (
              <>
                <h2 className="fav-block-title">{t('starsBlock')}</h2>
                <ul className="grid stars-grid">
                  {savedStars.map((star, index) => (
                    <li key={star.id} className="grid__item" style={{ '--i': index }}>
                      <StarCard
                        star={star}
                        isFavorite
                        onToggleFavorite={() => onToggleFavorite(star.id)}
                      />
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {savedMissions.length ? (
              <>
                <h2 className="fav-block-title">{t('flightsBlock')}</h2>
                <div className="mission-grid">
                  {savedMissions.map((mission) => (
                    <MissionCard
                      key={mission.id}
                      mission={mission}
                      favorites={favorites}
                      onToggleFavorite={onToggleFavorite}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </>
        ) : (
          <div className="empty">
            <span className="empty__orb" aria-hidden="true">
              <i className="empty__sat" />
              <i className="empty__orbit empty__orbit--1" />
              <i className="empty__orbit empty__orbit--2" />
            </span>
            <p className="empty__code">{t('radarEmpty')}</p>
            <h3 className="empty__title">{t('nothingPinned')}</h3>
            <p className="empty__text">{t('savePrompt')}</p>
            <div className="notfound__actions">
              <Button to="/" variant="ghost">
                {t('browseWorlds')}
              </Button>
              <Button to="/missions" variant="ghost">
                {t('browseMissions')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}