import { FILTERS } from '../data'
import { useLanguage } from '../i18n/LanguageContext'

export function PlanetFilter({ active, onChange, counts }) {
  const { t, filterLabel } = useLanguage()
  return (
    <div className="filter" role="group" aria-label={t('filterByType')}>
      {FILTERS.map((filter) => {
        const isActive = active === filter.id
        return (
          <button
            key={filter.id}
            type="button"
            className={`filter__btn ${isActive ? 'is-active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onChange(filter.id)}
          >
            <span className="filter__dot" aria-hidden="true" />
            {filterLabel(filter.id)}
            <span className="filter__count">{counts[filter.id]}</span>
          </button>
        )
      })}
    </div>
  )
}