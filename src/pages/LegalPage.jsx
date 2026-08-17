import { Reveal } from '../components/ui/Reveal'
import { useLanguage } from '../i18n/LanguageContext'

export function LegalPage({ kind }) {
  const { data } = useLanguage()
  const legal = data().legal || {}
  const content =
    legal[kind] || legal.terms || { eyebrow: '', title: '', body: [] }

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <p className="section-eyebrow">
            <span className="section-eyebrow__ring" aria-hidden="true" />
            {content.eyebrow}
          </p>
          <h1 className="section-title">{content.title}</h1>
        </Reveal>
        <Reveal className="legal-body">
          {content.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="article-body__p">
              {paragraph}
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  )
}