import { stars } from '../data'
import { SectionHeading } from './ui/SectionHeading'
import { StarCard } from './StarCard'
import { useInView } from '../hooks/useInView'
import { useLanguage } from '../i18n/LanguageContext'

export function StarsSection({ favorites, onToggleFavorite }) {
  const { t } = useLanguage()
  const [ref, inView] = useInView({ threshold: 0.06 })

  return (
    <section className="section stars" id="milkyway">
      <div className="container">
        <SectionHeading
          eyebrow={t('milkyWayEyebrow')}
          title={<>{t('starsOf')}</>}
          meta={t('starsGridMeta')}
        />
        <ul className={`grid stars-grid ${inView ? 'is-in' : ''}`} ref={ref}>
          {stars.map((star, index) => (
            <li key={star.id} className="grid__item" style={{ '--i': index }}>
              <StarCard
                star={star}
                isFavorite={favorites.includes(star.id)}
                onToggleFavorite={() => onToggleFavorite(star.id)}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}