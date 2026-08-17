export const comparisons = [
  {
    id: 'earth-mars',
    title: 'Home port vs frontier',
    kicker: 'The great debate',
    blurb:
      'The two rocky worlds closest to the edge of habitability. Both have seasons, polar caps and days of nearly equal length — one is warm and wet, the other dry and thin, and one keeps calling the other.',
    a: 'earth',
    b: 'mars',
  },
  {
    id: 'jupiter-saturn',
    title: 'Two kings of the gas giants',
    kicker: 'Volume vs style',
    blurb:
      'Jupiter has the mass of 317 Earths; Saturn is a near twin in material but lighter than water. One wears a single great storm, the other the solar system’s crown jewels.',
    a: 'jupiter',
    b: 'saturn',
  },
  {
    id: 'venus-earths',
    title: 'The evil twin',
    kicker: 'What greenhouse gets you',
    blurb:
      'Venus and Earth are nearly the same size, mass and distance from the Sun — then the similarities end. A runaway greenhouse turned one into a scorching acid oven while the other stayed blue.',
    a: 'earth',
    b: 'venus',
  },
  {
    id: 'titan-mars',
    title: 'The two most Earth-like places',
    kicker: 'Very different Earths',
    blurb:
      'Mars is a cold desert with rusted dirt; Titan is a haze-shrouded moon where liquid methane climbs mountains like water does on Earth. Both are candidates for the next boots to leave home.',
    a: 'mars',
    b: 'titan',
  },
]

export function getComparisonById(id) {
  return comparisons.find((comparison) => comparison.id === id) || comparisons[0]
}

export const COMPARISON_METRICS = [
  { key: 'distanceLabel', label: 'Distance from Sun' },
  { key: 'temperature', label: 'Temperature' },
  { key: 'radiusKm', label: 'Radius', suffix: ' km' },
  { key: 'massEarth', label: 'Mass (× Earth)' },
  { key: 'gravityMs', label: 'Gravity', suffix: ' m/s²' },
  { key: 'dayLabel', label: 'Day length' },
  { key: 'moons', label: 'Moons' },
]

export function formatMetric(planet, metric) {
  const value = planet[metric.key]
  if (metric.key === 'massEarth') return `${value} ×`
  if (metric.key === 'moons') return String(value)
  return `${value}${metric.suffix || ''}`
}