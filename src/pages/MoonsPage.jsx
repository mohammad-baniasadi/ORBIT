import { useMemo, useState } from 'react'
import { moons, getPlanetById } from '../data'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Reveal } from '../components/ui/Reveal'
import { SearchBar } from '../components/SearchBar'
import { EmptyState } from '../components/EmptyState'
import { MoonCard } from '../components/MoonCard'
import { useLanguage } from '../i18n/LanguageContext'
import { buildSearchIndex, searchIndex } from '../utils/search'

const GROUPS = ['all', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']

export function MoonsPage() {
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('all')
  const { t, fmt, nameOf, code, groupLabel, data } = useLanguage()

  const planetGroupLabel = (gid) =>
    gid === 'all'
      ? t('allMoons')
      : nameOf('planets', getPlanetById(gid).name)

  const moonIndex = useMemo(() => {
    const profiles = data().moons || {}
    return buildSearchIndex(moons, (moon) => {
      const parent = getPlanetById(moon.planetId)
      return [
        nameOf('moons', moon.name),
        moon.name,
        moon.planet,
        parent ? nameOf('planets', parent.name) : '',
        moon.designation,
        moon.discoverer,
        moon.numeral,
        groupLabel(moon.group),
        profiles[moon.id]?.subtitle,
        profiles[moon.id]?.desc,
        profiles[moon.id]?.fact,
      ]
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const visible = useMemo(() => {
    const ids = searchIndex(moonIndex, search)
    return moons
      .filter((m) => group === 'all' || m.planetId === group)
      .filter((m) => ids.includes(m.id))
  }, [search, group, moonIndex])

  const counts = useMemo(() => {
    const acc = { all: moons.length }
    for (const m of moons) acc[m.planetId] = (acc[m.planetId] || 0) + 1
    return acc
  }, [])

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow={t('satelliteRegistry')}
            title={
              <>
                {t('every')} <span className="title-accent">{t('moonRecord')}</span>
              </>
            }
            meta={fmt(t('moonsMeta'), { count: moons.length })}
          />
        </Reveal>

        <div className="explore__toolbar">
          <div className="segmented segmented--auto" role="group" aria-label={t('filterByPlanet')}>
            {GROUPS.map((gid) => (
              <button
                key={gid}
                type="button"
                className={`segmented__btn ${group === gid ? 'is-active' : ''}`}
                aria-pressed={group === gid}
                onClick={() => setGroup(gid)}
              >
                {planetGroupLabel(gid)}
                <span className="segmented__count mono">{counts[gid] || 0}</span>
              </button>
            ))}
          </div>
          <SearchBar value={search} onChange={setSearch} />
        </div>

        {visible.length ? (
          <ul className="grid moons-grid">
            {visible.map((moon, index) => (
              <MoonCard key={moon.id} moon={moon} index={index} />
            ))}
          </ul>
        ) : (
          <EmptyState
            query={search}
            code={t('emptyMoonsCode')}
            title={t('emptyMoonsTitle')}
            text={t('emptyMoonsText')}
            buttonLabel={t('resetRegistry')}
            onReset={() => {
              setSearch('')
              setGroup('all')
            }}
          />
        )}

        <p className="moons-page__source">
          <span className="mono">{t('source')}</span> {t('sourceText')}
        </p>
      </div>
    </section>
  )
}