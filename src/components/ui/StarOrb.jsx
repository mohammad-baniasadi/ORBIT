// Explicit visual variants per star class. Each maps to a `.star-orb--*`
// modifier so motion and glow stay grounded in what the star actually is:
// variable stars pulse, clusters shimmer, dwarfs burn steady and compact.
const TYPE_VARIANTS = {
  'Red supergiant': 'giant variable',
  'Luminous blue variable': 'giant variable',
  'Yellow supergiant': 'variable',
  'Blue supergiant': 'giant',
  'Blue-white supergiant': 'giant',
  'Orange giant': 'giant',
  'Binary · A-type': 'binary',
  'Red dwarf': 'dwarf',
  'Open cluster': 'cluster',
  'Globular cluster': 'cluster',
}

export function StarOrb({ star, className = '', size }) {
  const variants =
    star.id === 'sun' ? ['sun'] : (TYPE_VARIANTS[star.type] || 'main').split(' ')
  const classes = ['star-orb', ...variants.map((v) => `star-orb--${v}`), className]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classes}
      style={{ '--star-color': star.color, ...(size ? { '--size': size } : {}) }}
      role="img"
      aria-label={star.name}
    />
  )
}
