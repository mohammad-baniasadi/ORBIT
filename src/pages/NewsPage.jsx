import { news } from '../data'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Tag } from '../components/ui/Tag'
import { Reveal } from '../components/ui/Reveal'
import { ApodFeature } from '../components/ApodFeature'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

export function NewsPage() {
  const { t, fmt, formatDay, data } = useLanguage()
  const newsData = data().news || []

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow={t('signalRoom')}
            title={
              <>
                {t('news')} & <span className="title-accent">{t('newsUpdates')}</span>
              </>
            }
            meta={fmt(t('recentTransmissions'), { count: news.length })}
          />
        </Reveal>

        <Reveal>
          <div className="news-preview__apod">
            <ApodFeature />
          </div>
        </Reveal>

        <ol className="news-list">
          {(newsData.length ? newsData : news).map((entry, index) => {
            const original = news[index]
            const item = {
              ...(original || entry),
              title: entry.title || (original && original.title),
              summary: entry.summary || (original && original.summary),
            }
            return (
              <Reveal as="li" key={item.id || item.title} className="news-item">
                <span className="timeline__index mono">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="news-item__body">
                  <div className="news-item__meta">
                    <Tag tone="soft">{item.tag}</Tag>
                    <span className="news-item__date mono">{formatDay(item.date)}</span>
                  </div>
                  <h3 className="news-item__title">{item.title}</h3>
                  <p className="news-item__summary">{item.summary}</p>
                </div>
                <Link
                  to="/about"
                  className="news-item__link"
                  aria-label={fmt(t('readMoreAbout'), { title: item.title })}
                >
                  →
                </Link>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}