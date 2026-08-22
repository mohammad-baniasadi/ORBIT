import { useMemo, useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { getPlanetById } from '../data'
import { normalizeSearchText } from '../utils/search'

export function objectName(object, nameOf) {
  return object.kind === 'moon'
    ? nameOf('moons', object.name)
    : nameOf('planets', object.name)
}

export function objectProfilePath(object) {
  return object.kind === 'moon' ? `/moons/${object.id}` : `/planets/${object.id}`
}

export function objectTypeLabel(object, typeLabel) {
  return typeLabel(object.kind === 'moon' ? 'moon' : object.type)
}

export function CelestialPicker({ label, value, objects, onChange }) {
  const { t, nameOf } = useLanguage()
  const [query, setQuery] = useState('')

  const groups = useMemo(() => {
    const q = normalizeSearchText(query)
    const match = (object) => {
      if (!q) return true
      const hay = normalizeSearchText(
        [objectName(object, nameOf), object.name, object.planet, object.group || ''].join(' ')
      )
      return hay.includes(q)
    }

    const planets = objects.filter((object) => object.kind === 'planet' && match(object))

    const moonParents = []
    for (const object of objects) {
      if (object.kind === 'moon' && !moonParents.includes(object.planetId)) {
        moonParents.push(object.planetId)
      }
    }
    const moonGroups = moonParents
      .map((planetId) => {
        const parent = getPlanetById(planetId)
        const moons = objects.filter(
          (object) => object.kind === 'moon' && object.planetId === planetId && match(object)
        )
        return {
          planetId,
          label: parent ? nameOf('planets', parent.name) : planetId,
          moons,
        }
      })
      .filter((group) => group.moons.length)

    return { planets, moonGroups }
  }, [query, objects, nameOf])

  const hasOptions = groups.planets.length > 0 || groups.moonGroups.length > 0

  return (
    <label className="field">
      <span className="field__label">{label}</span>
      <input
        className="field__input"
        type="search"
        placeholder={t('searchPlaceholder')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label={label}
      />
      <span className="field__select">
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          {!hasOptions ? <option value="">—</option> : null}
          {groups.planets.length ? (
            <optgroup label={t('worldCatalog')}>
              {groups.planets.map((planet) => (
                <option key={planet.id} value={planet.id}>
                  {objectName(planet, nameOf)}
                </option>
              ))}
            </optgroup>
          ) : null}
          {groups.moonGroups.map((group) => (
            <optgroup key={group.planetId} label={t('moons') + ' · ' + group.label}>
              {group.moons.map((moon) => (
                <option key={moon.id} value={moon.id}>
                  {objectName(moon, nameOf)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </span>
    </label>
  )
}