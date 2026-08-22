import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { articles } from '../data'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Tag } from '../components/ui/Tag'
import { Reveal } from '../components/ui/Reveal'
import { SearchBar } from '../components/SearchBar'
import { EmptyState } from '../components/EmptyState'
import { useLanguage } from '../i18n/LanguageContext'
import { buildSearchIndex, searchIndex } from '../utils/search'

export function LearnPage() {
  const [search, setSearch] = useState('')
  const { t, fmt, categoryLabel, code, data } = useLanguage()
  const articlesData = data().articles || {}

  const articleIndex = useMemo(() => {
    return buildSearchIndex(articles, (article) => [
      article.title,
      article.kicker,
      article.summary,
      article.intro,
      categoryLabel(article.category),
      articlesData[article.id]?.title,
      articlesData[article.id]?.summary,
      articlesData[article.id]?.kicker,
      articlesData[article.id]?.intro,
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const visible = useMemo(() => {
    const ids = searchIndex(articleIndex, search)
    return articles.filter((article) => ids.includes(article.id))
  }, [search, articleIndex])

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow={t('fieldGuides')}
            title={
              <>
                {t('learnThe')} <span className="title-accent">{t('basicsAccent')}</span>
              </>
            }
            meta={fmt(t('plainLanguageGuides'), { count: articles.length })}
          />
        </Reveal>

        <div className="explore__toolbar">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        {visible.length ? (
          <div className="article-grid">
            {visible.map((article, index) => {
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
        ) : (
          <EmptyState
            query={search}
            code={t('emptyArticlesCode')}
            title={t('emptyArticlesTitle')}
            text={t('emptyArticlesText')}
            buttonLabel={t('searchClear')}
            onReset={() => setSearch('')}
          />
        )}
      </div>
    </section>
  )
}