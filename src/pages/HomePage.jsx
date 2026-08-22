import { PlanetExplorer } from '../components/PlanetExplorer'
import { Hero } from '../components/Hero'
import { MissionStats } from '../components/MissionStats'
import { FeaturedMission } from '../components/FeaturedMission'
import { SpaceTimeline } from '../components/SpaceTimeline'
import { Button } from '../components/ui/Button'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Tag } from '../components/ui/Tag'
import { ApodFeature } from '../components/ApodFeature'
import { StarsSection } from '../components/StarsSection'
import { MoonCard } from '../components/MoonCard'
import { Link } from 'react-router-dom'
import { faq, news, moons } from '../data'
import { useLanguage } from '../i18n/LanguageContext'

export function HomePage({ favorites, onToggleFavorite }) {
  const { t, fmt, formatDay, data } = useLanguage()
  const faqData = data().faq || []
  const newsData = data().news || []

  return (
    <>
      <Hero />
      <PlanetExplorer
        favorites={favorites}
        onToggleFavorite={onToggleFavorite}
      />
      <FeaturedMission />
      <MissionStats />
      <StarsSection favorites={favorites} onToggleFavorite={onToggleFavorite} />

      <section className="section moons-preview" id="moons">
        <div className="container">
          <SectionHeading
            eyebrow={t('satelliteRegistry')}
            title={
              <>
                {t('everyMoon')}
              </>
            }
            meta={`${moons.length} ${t('satelliteRegistry')}`}
          />
          <ul className="grid moons-grid moons-grid--preview">
            {[
              'moon-earth',
              'phobos-mars',
              'io-jupiter',
              'europa-jupiter',
              'ganymede-jupiter',
              'titan-saturn',
              'enceladus-saturn',
              'triton-neptune',
            ]
              .map((id) => moons.find((m) => m.id === id))
              .filter(Boolean)
              .map((moon, index) => (
                <MoonCard key={moon.id} moon={moon} index={index} />
              ))}
          </ul>
          <div className="moons-preview__more">
            <Button to="/moons" variant="ghost">
              {t('openRegistry')}
            </Button>
          </div>
        </div>
      </section>

      <SpaceTimeline />

      <section className="section faq-section" id="faq">
        <div className="container">
          <SectionHeading
            eyebrow={t('groundControl')}
            title={
              <>
                {t('questions')}{' '}
                <span className="title-accent">{t('questionsAnswered')}</span>
              </>
            }
            meta={t('faqMeta')}
          />
          <div className="faq-list">
            {(faqData.length ? faqData : faq).map((item) => (
              <details key={item.q} className="faq-item">
                <summary className="faq-item__q">
                  <span>{item.q}</span>
                  <i aria-hidden="true" />
                </summary>
                <p className="faq-item__a">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section news-preview" id="news">
        <div className="container">
          <SectionHeading
            eyebrow={t('signalRoom')}
            title={
              <>
                {t('latest')}{' '}
                <span className="title-accent">{t('latestTransmissions')}</span>
              </>
            }
            meta={t('newsMeta')}
          />
          <div className="news-preview__apod">
            <ApodFeature />
          </div>
          <ol className="news-list news-list--preview">
            {(newsData.length ? newsData : news).slice(0, 3).map((entry, index) => {
              const original = news[index]
              const item = {
                ...(original || entry),
                title: entry.title || (original && original.title),
                summary: entry.summary || (original && original.summary),
              }
              return (
                <li key={item.id || item.title} className="news-item">
                  <span className="timeline__index mono">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="news-item__body">
                    <div className="news-item__meta">
                      <Tag tone="soft">{item.tag}</Tag>
                      <span className="news-item__date mono">
                        {formatDay(item.date)}
                      </span>
                    </div>
                    <h3 className="news-item__title">{item.title}</h3>
                    <p className="news-item__summary">{item.summary}</p>
                  </div>
                  <Link to="/news" className="news-item__link" aria-label={item.title}>
                    →
                  </Link>
                </li>
              )
            })}
          </ol>
          <div className="news-preview__more">
            <Button to="/news" variant="ghost">
              {t('allTransmissions')}
            </Button>
          </div>
        </div>
      </section>

      <section className="section join" id="join">
        <div className="container">
          <div className="join__card">
            <span className="join__glow" aria-hidden="true" />
            <p className="section-eyebrow">{t('transmissionOpen')}</p>
            <h2 className="join__title">{t('beyondEarthAwaits')}</h2>
            <p className="join__text">{t('joinText')}</p>
            <div className="join__actions">
              <Button to="/mission" variant="accent">
                {t('openMissionControl')}
                <span className="btn__arrow" aria-hidden="true">
                  →
                </span>
              </Button>
              <Button to="/learn" variant="ghost">
                {t('readFieldGuides')}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}