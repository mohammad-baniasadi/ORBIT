import { Button } from './ui/Button'
import { useLanguage } from '../i18n/LanguageContext'
import { HeroPlanet } from './HeroPlanet'

export function Hero() {
  const { t, hero } = useLanguage()
  return (
    <section className="hero">
      <div className="hero__glow hero__glow--a" aria-hidden="true" />
      <div className="hero__glow hero__glow--b" aria-hidden="true" />
      <div className="hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span className="hero__pulse" aria-hidden="true" />
            {t('heroEyebrow')}
          </p>
          <h1 className="hero__title">
            <span>{hero()}</span>
          </h1>
          <p className="hero__lede">{t('homeIntro')}</p>
          <div className="hero__actions">
            <Button href="#explore">
              {t('exploreWorlds')}
              <span className="btn__arrow" aria-hidden="true">
                →
              </span>
            </Button>
            <Button to="/mission" variant="ghost">
              {t('planAMission')}
            </Button>
          </div>
        </div>
        <div className="hero__scene" aria-hidden="true">
          <span className="hero__stars" />
          <span className="hero__orbit hero__orbit--outer" />
          <span className="hero__orbit" />
          <HeroPlanet />
        </div>
      </div>
    </section>
  )
}
