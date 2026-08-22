// Unified compare catalog: every object that can take part in a comparison.
// Planets and moons share a flat namespace (their ids never collide), and each
// entry carries a `kind` so compare logic can branch on type-specific fields.
import { planets } from './planets'
import { moons } from './moons'

export const CELESTIAL_OBJECTS = [
  ...planets
    .filter((planet) => planet.type !== 'moon')
    .map((planet) => ({ ...planet, kind: 'planet' })),
  ...moons.map((moon) => ({ ...moon, kind: 'moon' })),
]

export function getCelestialById(id) {
  return CELESTIAL_OBJECTS.find((object) => object.id === id) || null
}