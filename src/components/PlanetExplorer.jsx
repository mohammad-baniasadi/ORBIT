import { useMemo, useState } from 'react'
import { planets } from '../data'
import { SectionHeading } from './ui/SectionHeading'
import { SearchBar } from './SearchBar'
import { PlanetFilter } from './PlanetFilter'
import { PlanetGrid } from './PlanetGrid'
import { EmptyState } from './EmptyState'
import { useLanguage } from '../i18n/LanguageContext'
import { buildSearchIndex, searchIndex } from '../utils/search'

const TEMP_RANGES = [
  { id: 'any', label: 'Any temp', test: () => true },
  { id: 'cold', label: '< −100°', test: (c) => c <= -100 },
  { id: 'mild', label: '−100 / +50°', test: (c) => c > -100 && c < 50 },
  { id: 'hot', label: '≥ +50°', test: (c) => c >= 50 },
]

const SORTS = [
  { id: 'sun', label: 'Nearest sun first', fn: (a, b) => a.distance - b.distance },
  { id: 'far', label: 'Farthest first', fn: (a, b) => b.distance - a.distance },
  { id: 'name', label: 'Alphabetical', fn: (a, b) => a.name.localeCompare(b.name) },
  { id: 'moons', label: 'Most moons', fn: (a, b) => b.moons - a.moons },
]

const TEMP_KEYS = { any: 'tempAny', cold: 'tempCold', mild: 'tempMild', hot: 'tempHot' }
const SORT_KEYS = { sun: 'sortNearest', far: 'sortFarthest', name: 'sortAlpha', moons: 'sortMoons' }

export function PlanetExplorer({ favorites, onToggleFavorite }) {
  const { t, code, nameOf, typeLabel, data } = useLanguage()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [temp, setTemp] = useState('any')
  const [sort, setSort] = useState('sun')

  const tempLabel = (id) => t(TEMP_KEYS[id] || 'tempAny')
  const sortLabel = (id) => t(SORT_KEYS[id] || 'sortNearest')

  const counts = useMemo(() => {
    const result = { all: 0 }
    for (const planet of planets) {
      if (planet.type === 'moon') continue
      result.all += 1
      result[planet.type] = (result[planet.type] || 0) + 1
    }
    return result
  }, [])

  const planetIndex = useMemo(() => {
    const profiles = data().planets || {}
    return buildSearchIndex(
      planets.filter((planet) => planet.type !== 'moon'),
      (planet) => [
        nameOf('planets', planet.name),
        planet.name,
        planet.subtitle,
        planet.distanceLabel,
        planet.temperature,
        planet.dayLabel,
        String(planet.moons),
        profiles[planet.id]?.subtitle,
        profiles[planet.id]?.desc,
        profiles[planet.id]?.fact,
        profiles[planet.id]?.atmo,
        profiles[planet.id]?.day,
        typeLabel(planet.type),
      ]
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const visiblePlanets = useMemo(() => {
    const ids = searchIndex(planetIndex, search)
    const range = TEMP_RANGES.find((r) => r.id === temp)
    const sorter = SORTS.find((s) => s.id === sort)
    return planets
      .filter((planet) => ids.includes(planet.id))
      .filter((planet) => {
        if (planet.type === 'moon') return false
        const matchesType = type === 'all' || planet.type === type
        const matchesTemp = range.test(planet.tempC)
        return matchesType && matchesTemp
      })
      .slice()
      .sort(sorter.fn)
  }, [search, type, temp, sort, planetIndex])

  const hasResults = visiblePlanets.length > 0

  return (
    <section className="section explore" id="explore">
      <div className="container">
        <div className="explore__head">
          <SectionHeading
            eyebrow={t('worldCatalog')}
            title={
              <>
                {t('exploreWorlds')}
              </>
            }
            meta={`${visiblePlanets.length} ${t('worldCatalog')}`}
          />
          <SearchBar value={search} onChange={setSearch} />
        </div>

        <PlanetFilter active={type} onChange={setType} counts={counts} />

        <div className="explore__toolbar">
          <div className="segmented segmented--auto" role="group" aria-label={t('filterByTemp')}>
            {TEMP_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                className={`segmented__btn ${
                  temp === range.id ? 'is-active' : ''
                }`}
                aria-pressed={temp === range.id}
                onClick={() => setTemp(range.id)}
              >
                {tempLabel(range.id)}
              </button>
            ))}
          </div>
          <select
            className="explore__sort"
            value={sort}
            aria-label={t('sortWorlds')}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORTS.map((option) => (
              <option key={option.id} value={option.id}>
                {sortLabel(option.id)}
              </option>
            ))}
          </select>
        </div>

        {hasResults ? (
          <PlanetGrid
            planets={visiblePlanets}
            favorites={favorites}
            onToggleFavorite={onToggleFavorite}
          />
        ) : (
          <EmptyState
            query={search}
            onReset={() => {
              setSearch('')
              setType('all')
              setTemp('any')
              setSort('sun')
            }}
          />
        )}
      </div>
    </section>
  )
}