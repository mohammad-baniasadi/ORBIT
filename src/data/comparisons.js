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
    b: 'titan-saturn',
  },
]

export function getComparisonById(id) {
  return comparisons.find((comparison) => comparison.id === id) || comparisons[0]
}

// Metric rows are type-aware: each entry extracts its value from a planet or a
// moon (whichever applies) and returns null when the field does not exist, so
// the UI can render a fallback placeholder instead of guessing.
export const COMPARISON_METRICS = [
  {
    key: 'type',
    labelKey: 'metricType',
    get: (object, kind) => (kind === 'moon' ? 'moon' : object.type),
    render: (value, object, kind, ctx) => ctx.typeLabel(value),
  },
  {
    key: 'radiusKm',
    labelKey: 'metricRadius',
    suffix: ' km',
    bar: 'linear',
    get: (object) => object.radiusKm,
  },
  {
    key: 'diameterKm',
    labelKey: 'metricDiameter',
    suffix: ' km',
    bar: 'linear',
    get: (object) =>
      object.diameterKm != null
        ? object.diameterKm
        : object.radiusKm != null
          ? object.radiusKm * 2
          : null,
  },
  {
    key: 'distanceLabel',
    labelKey: 'metricDistance',
    get: (object, kind) => (kind === 'moon' ? null : object.distanceLabel || null),
  },
  {
    key: 'temperature',
    labelKey: 'metricTemperature',
    get: (object, kind) => (kind === 'moon' ? null : object.temperature || null),
  },
  {
    key: 'density',
    labelKey: 'metricDensity',
    suffix: ' g/cm³',
    bar: 'linear',
    get: (object, kind) => (kind === 'moon' ? object.density : null),
  },
  {
    key: 'massEarth',
    labelKey: 'metricMass',
    suffix: ' ×',
    bar: 'log',
    get: (object, kind) => (kind === 'moon' ? null : object.massEarth ?? null),
  },
  {
    key: 'gravityMs',
    labelKey: 'metricGravity',
    suffix: ' m/s²',
    bar: 'linear',
    get: (object, kind) => (kind === 'moon' ? null : object.gravityMs ?? null),
  },
  {
    key: 'magnitude',
    labelKey: 'metricMagnitude',
    bar: 'linear',
    get: (object, kind) => (kind === 'moon' ? object.magnitude : null),
  },
  {
    key: 'moons',
    labelKey: 'metricMoons',
    get: (object, kind) => (kind === 'moon' ? null : object.moons ?? null),
  },
  {
    key: 'dayLabel',
    labelKey: 'metricDay',
    get: (object, kind) => (kind === 'moon' ? null : object.dayLabel || null),
  },
  {
    key: 'discoveryYear',
    labelKey: 'metricDiscovered',
    get: (object, kind) => (kind === 'moon' ? object.discoveryYear : null),
  },
]

export function formatMetric(object, kind, metric, ctx) {
  const raw = metric.get ? metric.get(object, kind) : object[metric.key]
  if (raw == null || raw === '') return '—'
  if (metric.render) return metric.render(raw, object, kind, ctx)
  return `${raw}${metric.suffix || ''}`
}