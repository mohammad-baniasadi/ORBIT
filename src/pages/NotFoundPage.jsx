import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

export function NotFoundPage() {
  const { t } = useLanguage()
  return (
    <section className="section page page--centered">
      <div className="container">
        <div className="empty notfound">
          <span className="empty__orb" aria-hidden="true">
            <i className="empty__sat" />
            <i className="empty__orbit empty__orbit--1" />
            <i className="empty__orbit empty__orbit--2" />
          </span>
          <p className="empty__code">{t('trackingLost')}</p>
          <h1 className="notfound__code mono">{t('error404')}</h1>
          <h2 className="empty__title">{t('transmissionMisrouted')}</h2>
          <p className="empty__text">{t('notFoundText')}</p>
          <div className="notfound__actions">
            <Link to="/" className="btn btn--accent">
              {t('returnToMap')}
            </Link>
            <Link to="/missions" className="btn btn--ghost">
              {t('openFlightArchive')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}