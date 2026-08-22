// Canonical Sun data — the single source of truth for the star catalog, the
// corridor voyage and every Sun dossier. Edit here and every consumer updates.

export const SUN = {
  id: 'sun',
  name: 'Sun',
  subtitle: 'The Furnace of the System',
  type: 'G-type main-sequence',
  distance: '0 ly',
  radiusLabel: '696,340 km',
  massLabel: '333,000 × Earth',
  tempLabel: '5,505°C',
  luminosity: '1 L☉',
  color: '#ffb054',
  size: 2,
  description:
    'Our own star — the furnace that holds the solar system together. It fuses ~600 million tonnes of hydrogen into helium every second, and its light takes eight minutes to reach Earth.',
  fact: 'The Sun contains 99.8% of all the mass in the solar system.',
}

export function getSun() {
  return SUN
}

// Destination of the Sun card's "Explore" action: the corridor voyage on the
// main Explore section, where the Sun is the opening stop.
export const SUN_EXPLORE_ROUTE = '/explore'
