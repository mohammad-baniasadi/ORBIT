import { useId } from 'react'

function seedFromId(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 10000
  }
  return hash
}

const CRATERS = [
  [30, 42, 7],
  [55, 30, 5],
  [44, 64, 4],
  [66, 52, 3.5],
  [26, 62, 3],
  [58, 68, 2.5],
]

const MOON_LINES = [
  [46, 22, 12, 16],
  [26, 44, 10, 14],
  [60, 44, 11, 12],
  [70, 30, 9, 13],
]

export function PlanetOrb({ planet, className = '', style }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const seed = seedFromId(planet.id)

  const isBanded = planet.type === 'gas' || planet.type === 'ice'
  const isMoon = planet.type === 'moon'
  const isDwarf = planet.type === 'dwarf'
  const hasCraters = isMoon || isDwarf
  const hasAtmo = Boolean(planet.atmo)

  const tones = [planet.light, planet.glow, planet.core]
  const bandCount = planet.bands || 0
  const bands = []
  for (let i = 0; i < bandCount; i++) {
    const y = ((i + 0.5) / bandCount) * 100
    bands.push(
      <ellipse
        key={i}
        cx="50"
        cy={y}
        rx="49"
        ry={100 / bandCount + 1.6}
        fill={tones[i % 3]}
        opacity={0.28}
      />
    )
  }

  const ringRadii = planet.ring === 'thin' ? [46, 49.5] : [45, 48, 51, 55, 58.5]
  const ringRyRatio = planet.ring === 'thin' ? 0.13 : 0.3
  const drawRings = (front) =>
    ringRadii.map((rx, i) => (
      <ellipse
        key={i}
        cx="50"
        cy="50"
        rx={rx}
        ry={rx * ringRyRatio}
        fill="none"
        stroke={planet.light}
        strokeWidth={front ? 1.7 : 1.4}
        opacity={front ? 0.95 : 0.6}
      />
    ))

  return (
    <svg
      className={`orb ${planet.ring ? 'orb--ringed' : ''} ${className}`}
      viewBox="0 0 100 100"
      style={{ '--p-glow': planet.glow, ...style }}
      role="img"
      aria-label={`${planet.name} — ${planet.subtitle}`}
    >
      <title>{`${planet.name}: ${planet.subtitle}`}</title>

      <defs>
        <radialGradient id={`${uid}-ball`} cx="35%" cy="30%" r="85%">
          <stop offset="0%" stopColor={planet.light} />
          <stop offset="48%" stopColor={planet.glow} />
          <stop offset="100%" stopColor={planet.core} />
        </radialGradient>

        <radialGradient id={`${uid}-shade`} cx="68%" cy="74%" r="88%">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="52%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.82" />
        </radialGradient>

        <radialGradient id={`${uid}-rim`} cx="30%" cy="24%" r="62%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="58%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        {hasAtmo && (
          <radialGradient id={`${uid}-atmo`} cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor={planet.atmo} stopOpacity="0" />
            <stop offset="100%" stopColor={planet.atmo} stopOpacity="0.6" />
          </radialGradient>
        )}

        <filter id={`${uid}-tex`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={isBanded ? '0.05 1.2' : '0.85 0.9'}
            numOctaves="4"
            seed={seed}
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0.10  0 0 0 0 0.11  0 0 0 0 0.14  0 0 0 0.55 0"
          />
        </filter>

        <clipPath id={`${uid}-ballclip`}>
          <circle cx="50" cy="50" r="48" />
        </clipPath>

        {planet.ring && (
          <clipPath id={`${uid}-frontclip`}>
            <rect x="0" y="50" width="100" height="50" />
          </clipPath>
        )}
      </defs>

      {planet.ring && (
        <g transform="rotate(-7 50 50)">{drawRings(false)}</g>
      )}

      <g clipPath={`url(#${uid}-ballclip)`}>
        <circle cx="50" cy="50" r="48" fill={`url(#${uid}-ball)`} />

        {isBanded && <g>{bands}</g>}

        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          filter={`url(#${uid}-tex)`}
          opacity={isBanded ? 0.6 : 0.42}
          style={{ mixBlendMode: 'overlay' }}
        />

        {planet.spot && planet.type === 'gas' && (
          <ellipse cx="39" cy="62" rx="8" ry="5" fill="#c0593a" opacity="0.85" />
        )}
        {planet.spot && planet.type === 'ice' && (
          <ellipse cx="55" cy="42" rx="5.5" ry="3.2" fill="#0b0f2a" opacity="0.75" />
        )}

        {hasCraters &&
          CRATERS.map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill={planet.core} opacity="0.55" />
              <circle
                cx={cx - r * 0.32}
                cy={cy - r * 0.32}
                r={r * 0.55}
                fill={planet.light}
                opacity="0.4"
              />
            </g>
          ))}

        {isMoon &&
          MOON_LINES.map(([x1, y1, x2, y2], i) => (
            <path
              key={i}
              d={`M ${x1} ${y1} C ${x1 + 8} ${y1 - 4}, ${x1 + 4} ${y2 - 6}, ${x2} ${y2}`}
              fill="none"
              stroke={planet.core}
              strokeWidth="1"
              opacity="0.5"
            />
          ))}

        <circle cx="50" cy="50" r="48" fill={`url(#${uid}-shade)`} />
        <circle cx="50" cy="50" r="48" fill={`url(#${uid}-rim)`} />
      </g>

      {planet.ring && (
        <g transform="rotate(-7 50 50)">
          <g clipPath={`url(#${uid}-frontclip)`}>{drawRings(true)}</g>
        </g>
      )}

      {hasAtmo && (
        <circle
          cx="50"
          cy="50"
          r="49"
          fill={`url(#${uid}-atmo)`}
          pointerEvents="none"
        />
      )}
    </svg>
  )
}