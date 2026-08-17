// Lightweight static orb for moons — sized by diameter, toned by parent planet.
const PARENT_TONES = {
  earth: { c: '#d7dae2', h: '#ffffff', s: '#8ea0b8' },
  mars: { c: '#cfa98a', h: '#ffdfc0', s: '#7a4a33' },
  jupiter: { c: '#e2c9a0', h: '#fff2da', s: '#9c6f3f' },
  saturn: { c: '#f0dfb4', h: '#fff6df', s: '#a87c3e' },
  uranus: { c: '#c7e8ef', h: '#f0fbff', s: '#7fb9c8' },
  neptune: { c: '#a9c9ee', h: '#eaf3ff', s: '#5f83bd' },
  pluto: { c: '#d8c7ad', h: '#f7ecd8', s: '#8a6f52' },
}

function toneFor(moon) {
  return PARENT_TONES[moon.planetId] || PARENT_TONES.earth
}

export function MoonOrb({ moon, className = '' }) {
  const tone = toneFor(moon)
  const r = moon.radiusKm
  // log-scale the dot so Ganymede isn't gigantic and S/2003 J12 isn't invisible
  const size = r ? Math.max(18, Math.min(96, 14 + Math.log10(r + 1) * 24)) : 26
  const style = {
    width: `${size}px`,
    height: `${size}px`,
    background: `radial-gradient(circle at 32% 28%, ${tone.h} 0%, ${tone.c} 55%, ${tone.s} 100%)`,
  }
  return (
    <span
      className={`moon-orb ${className}`}
      style={style}
      role="img"
      aria-label={moon.name}
    >
      <i className="moon-orb__shade" aria-hidden="true" />
    </span>
  )
}