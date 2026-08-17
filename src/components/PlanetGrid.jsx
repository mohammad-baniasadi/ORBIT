import { PlanetCard } from './PlanetCard'
import { useInView } from '../hooks/useInView'

export function PlanetGrid({ planets, favorites, onToggleFavorite }) {
  const [ref, inView] = useInView({ threshold: 0.06 })

  return (
    <ul className={`grid ${inView ? 'is-in' : ''}`} ref={ref}>
      {planets.map((planet, index) => (
        <li key={planet.id} className="grid__item" style={{ '--i': index }}>
          <PlanetCard
            planet={planet}
            isFavorite={favorites.includes(planet.id)}
            onToggleFavorite={() => onToggleFavorite(planet.id)}
          />
        </li>
      ))}
    </ul>
  )
}