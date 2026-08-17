import { Link, useParams } from 'react-router-dom'
import { getArticleById, articles } from '../data'
import { Tag } from '../components/ui/Tag'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Reveal } from '../components/ui/Reveal'
import { useLanguage } from '../i18n/LanguageContext'

function ReadMissing() {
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
          <p className="empty__code">{t('libraryGap')}</p>
          <h2 className="empty__title">{t('guideNotFound')}</h2>
          <p className="empty__text">{t('notInLibrary')}</p>
          <Link to="/learn" className="btn btn--ghost">
            {t('browseLibrary')}
          </Link>
        </div>
      </div>
    </section>
  )
}

export function ArticlePage() {
  const { id } = useParams()
  const article = getArticleById(id)
  const { t, fmt, categoryLabel, data } = useLanguage()
  const articlesData = data().articles || {}
  const profile = articlesData[article?.id] || {}

  if (!article) return <ReadMissing />

  const related = articles
    .filter((entry) => article.related.includes(entry.id))
    .slice(0, 2)

  const title = profile.title || article.title
  const kicker = profile.kicker || article.kicker
  const summary = profile.summary || article.summary
  const intro = profile.intro || article.intro
  const sections = profile.sections || article.sections
  const takeaways = profile.takeaways || article.takeaways

  return (
    <article className="article-page-main">
      <section className="section article-hero">
        <div className="container article-hero__inner">
          <Reveal>
            <p className="section-eyebrow">
              <span className="section-eyebrow__ring" aria-hidden="true" />
              {kicker}
            </p>
            <h1 className="article-hero__title">{title}</h1>
            <div className="article-hero__meta">
              <Tag tone="soft">{categoryLabel(article.category)}</Tag>
              <span className="article-hero__meta-item mono">
                {fmt(t('minRead'), { time: article.readTime })}
              </span>
              <span className="article-hero__meta-item mono">{article.date}</span>
            </div>
            <p className="article-hero__lede">{summary}</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container article-body">
          <Reveal>
            <p className="article-body__intro">{intro}</p>
          </Reveal>

          {sections.map((section) => (
            <Reveal key={section.heading} className="article-body__section">
              <h2 className="article-body__h2">{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)} className="article-body__p">
                  {paragraph}
                </p>
              ))}
            </Reveal>
          ))}

          <Reveal className="article-body__takeaways">
            <p className="panel__label">{t('forTheLogbook')}</p>
            <ul className="dossier-body__list">
              {takeaways.map((takeaway) => (
                <li key={takeaway}>
                  <span className="mission-list__year mono">▸</span>
                  <span>{takeaway}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal>
            <Link to="/learn" className="btn btn--ghost">
              {t('backToLibrary')}
            </Link>
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section related-section">
          <div className="container">
            <SectionHeading
              eyebrow={t('keepReading')}
              title={t('nextFieldGuide')}
            />
            <div className="article-grid">
              {related.map((entry, index) => {
                const relProfile = articlesData[entry.id] || {}
                return (
                  <Reveal
                    as="article"
                    key={entry.id}
                    className="article-card"
                    style={{ '--i': index }}
                  >
                    <div className="article-card__top">
                      <Tag tone="soft">{categoryLabel(entry.category)}</Tag>
                      <span className="article-card__time mono">
                        {fmt(t('minRead'), { time: entry.readTime })}
                      </span>
                    </div>
                    <h3 className="article-card__title">
                      <Link to={`/learn/${entry.id}`}>
                        {relProfile.title || entry.title}
                      </Link>
                    </h3>
                    <p className="article-card__summary">
                      {relProfile.summary || entry.summary}
                    </p>
                    <div className="article-card__foot">
                      <span className="article-card__date mono">{entry.date}</span>
                      <Link to={`/learn/${entry.id}`} className="article-card__link">
                        {t('read')} →
                      </Link>
                    </div>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}