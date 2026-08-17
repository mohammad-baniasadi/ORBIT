import { Link } from 'react-router-dom'
import { planets, missions } from '../data'
import { useLanguage } from '../i18n/LanguageContext'

export function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="footer">
      <div className="footer__inner container">
        <div className="footer__brand">
          <p className="footer__mark">ORBIT</p>
          <p className="footer__tag">{t('footerTag')}</p>
        </div>

        <div className="footer__cols">
          <div className="footer__col">
            <p className="footer__label">{t('footerExplore')}</p>
            <Link to="/" className="footer__link">
              {t('footerWorldCatalog')}
            </Link>
            <Link to="/missions" className="footer__link">
              {t('footerMissionDossiers')}
            </Link>
            <Link to="/compare" className="footer__link">
              {t('footerComparisons')}
            </Link>
          </div>
          <div className="footer__col">
            <p className="footer__label">{t('footerLearn')}</p>
            <Link to="/learn" className="footer__link">
              {t('footerFieldGuides')}
            </Link>
            <Link to="/timeline" className="footer__link">
              {t('footerSpaceTimeline')}
            </Link>
            <Link to="/news" className="footer__link">
              {t('footerNewsUpdates')}
            </Link>
          </div>
          <div className="footer__col">
            <p className="footer__label">{t('footerProject')}</p>
            <Link to="/about" className="footer__link">
              {t('footerAboutContact')}
            </Link>
            <Link to="/favorites" className="footer__link">
              {t('footerSavedObjects')}
            </Link>
            <Link to="/mission" className="footer__link">
              {t('footerMissionControl')}
            </Link>
          </div>
          <div className="footer__col">
            <p className="footer__label">{t('footerFleet')}</p>
            <p className="footer__mono">{planets.length} {t('footerWorldsMapped')}</p>
            <p className="footer__mono">
              {planets.reduce((n, p) => n + p.moons, 0)} {t('footerMoonsTracked')}
            </p>
            <p className="footer__mono">{missions.length} {t('footerFlightDossiers')}</p>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <span className="footer__copy">{t('footerCopy')}</span>
        <span className="footer__legal">
          <Link to="/privacy" className="footer__link footer__link--inline">
            {t('footerPrivacy')}
          </Link>
          <Link to="/terms" className="footer__link footer__link--inline">
            {t('footerTerms')}
          </Link>
        </span>
      </div>
    </footer>
  )
}