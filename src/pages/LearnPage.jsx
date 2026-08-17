import { Link } from 'react-router-dom'
import { articles } from '../data'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Tag } from '../components/ui/Tag'
import { Reveal } from '../components/ui/Reveal'
import { useLanguage } from '../i18n/LanguageContext'

export function LearnPage() {
  const { t, fmt, categoryLabel, data } = useLanguage()
  const articlesData = data().articles || {}

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={t('fieldGuides')}
            title={
              <>
                {t('learnThe')} <span className="title-accent">{t('basicsAccent')}</span>
              </>
            }
            meta={fmt(t('plainLanguageGuides'), { count: articles.length })}
          />
        </Reveal>

        <div className="article-grid">
          {articles.map((article, index) => {
            const profile = articlesData[article.id] || {}
            return (
              <Reveal
                as="article"
                key={article.id}
                className="article-card"
                style={{ '--i': index }}
              >
                <div className="article-card__top">
                  <Tag tone="soft">{categoryLabel(article.category)}</Tag>
                  <span className="article-card__time mono">
                    {fmt(t('minRead'), { time: article.readTime })}
                  </span>
                </div>
                <h3 className="article-card__title">
                  <Link to={`/learn/${article.id}`}>
                    {profile.title || article.title}
                  </Link>
                </h3>
                <p className="article-card__summary">
                  {profile.summary || article.summary}
                </p>
                <div className="article-card__foot">
                  <span className="article-card__date mono">{article.date}</span>
                  <Link to={`/learn/${article.id}`} className="article-card__link">
                    {t('read')} →
                  </Link>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}