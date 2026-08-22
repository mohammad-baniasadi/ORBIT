import { Link, useParams } from 'react-router-dom'
import { getStarById } from '../data'
import { SUN_EXPLORE_ROUTE } from '../data/sun'
import { StarOrb } from '../components/ui/StarOrb'
import { Tag } from '../components/ui/Tag'
import { useLanguage } from '../i18n/LanguageContext'

function StarMissing() {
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
          <p className="empty__code">{t('emptyCode')}</p>
          <h2 className="empty__title">{t('dossierNotFound')}</h2>
          <p className="empty__text">{t('emptyText')}</p>
          <Link to="/" className="btn btn--ghost">
            {t('backToMap')}
          </Link>
        </div>
      </div>
    </section>
  )
}

export function StarDetailPage() {
  const { id } = useParams()
  const star = getStarById(id)
  const { t, nameOf, data } = useLanguage()

  if (!star) return <StarMissing />

  const profile = (data().stars && data().stars[star.id]) || {}
  const localName = nameOf('milky_way', star.name)
  const type = profile.type || star.type
  const subtitle = profile.subtitle || star.subtitle
  const desc = profile.desc || star.description
  const fact = profile.fact || star.fact

  return (
    <>
      <section className="section dossier-hero">
        <div className="container dossier-hero__inner">
          <div className="dossier-hero__scene">
            <span className="planet-hero__orbit planet-hero__orbit--a" aria-hidden="true" />
            <span className="planet-hero__orbit planet-hero__orbit--b" aria-hidden="true" />
            <StarOrb star={star} size="clamp(200px, 34vw, 320px)" />
          </div>

          <div className="dossier-hero__copy">
            <p className="section-eyebrow">
              <span className="section-eyebrow__ring" aria-hidden="true" />
              {t('milkyWayEyebrow')}
            </p>
            <h1 className="dossier-hero__name">{localName}</h1>
            <p className="dossier-hero__tagline">{subtitle}</p>

            <div className="planet-hero__tags">
              <Tag tone="soft">{type}</Tag>
              <span className="mission-card__status mono">{star.distance}</span>
            </div>

            <div className="dossier-hero__actions">
              <Link to="/" className="btn btn--ghost">
                {t('backToMap')}
              </Link>
              {star.id === 'sun' && (
                <Link to={SUN_EXPLORE_ROUTE} className="btn btn--primary">
                  {t('enterVoyage')}
                  <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container dossier-body">
          <div className="dossier-body__main">
            <h3 className="dossier-body__sub">{t('closerLook')}</h3>
            <p className="dossier-body__summary">{desc}</p>

            <h3 className="dossier-body__sub">{t('fieldNote')}</h3>
            <p className="dossier-body__outcome">{fact}</p>
          </div>

          <aside className="dossier-body__facts">
            <p className="panel__label">{t('scanData')}</p>
            <dl className="fact-list">
              <div className="fact-list__row">
                <dt>{t('distance')}</dt>
                <dd className="mono">{star.distance}</dd>
              </div>
              <div className="fact-list__row">
                <dt>{t('radius')}</dt>
                <dd className="mono">{star.radiusLabel}</dd>
              </div>
              {star.massLabel && (
                <div className="fact-list__row">
                  <dt>{t('mass')}</dt>
                  <dd className="mono">{star.massLabel}</dd>
                </div>
              )}
              <div className="fact-list__row">
                <dt>{t('temp')}</dt>
                <dd className="mono">{star.tempLabel}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </>
  )
}