import { useMemo, useState } from 'react'
import { missions, getPlanetById } from '../data'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Reveal } from '../components/ui/Reveal'
import { SearchBar } from '../components/SearchBar'
import { MissionCard } from '../components/MissionCard'
import { EmptyState } from '../components/EmptyState'
import { useLanguage } from '../i18n/LanguageContext'
import { buildSearchIndex, searchIndex } from '../utils/search'

const GROUPS = [
  { id: 'all', labelKey: 'allFlights', test: () => true },
  {
    id: 'crewed',
    labelKey: 'crewedGroup',
    test: (type) => type === 'crewed',
  },
  {
    id: 'planetary',
    labelKey: 'planetaryGroup',
    test: (type) => ['rover', 'orbiter', 'flyby', 'lander', 'probe'].includes(type),
  },
  {
    id: 'telescope',
    labelKey: 'telescopesGroup',
    test: (type) => type === 'telescope',
  },
]

export function MissionsPage({ favorites, onToggleFavorite }) {
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState('all')
  const { t, fmt, code, nameOf, statusLabel, missionTypeLabel, data } = useLanguage()

  const missionIndex = useMemo(() => {
    const profiles = data().missions || {}
    return buildSearchIndex(missions, (mission) => {
      const destination = getPlanetById(mission.destination)
      return [
        mission.name,
        mission.code,
        mission.agency,
        mission.craft,
        String(mission.year),
        statusLabel(mission.status),
        missionTypeLabel(mission.type),
        destination ? nameOf('planets', destination.name) : mission.destination,
        mission.tagline,
        mission.summary,
        profiles[mission.id]?.tagline,
        profiles[mission.id]?.summary,
      ]
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const visible = useMemo(() => {
    const ids = searchIndex(missionIndex, search)
    const active = GROUPS.find((g) => g.id === group)
    return missions
      .filter((mission) => active.test(mission.type))
      .filter((mission) => ids.includes(mission.id))
      .slice()
      .sort((a, b) => b.year - a.year)
  }, [search, group, missionIndex])

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow={t('flightArchive')}
            title={
              <>
                {t('mission')} <span className="title-accent">{t('missionDossiers')}</span>
              </>
            }
            meta={fmt(t('ofFlightsOnRecord'), {
              shown: visible.length,
              total: missions.length,
            })}
          />
        </Reveal>

        <div className="explore__toolbar">
          <div className="segmented segmented--auto" role="group" aria-label={t('filterMissions')}>
            {GROUPS.map((groupDef) => (
              <button
                key={groupDef.id}
                type="button"
                className={`segmented__btn ${
                  group === groupDef.id ? 'is-active' : ''
                }`}
                aria-pressed={group === groupDef.id}
                onClick={() => setGroup(groupDef.id)}
              >
                {t(groupDef.labelKey)}
              </button>
            ))}
          </div>
          <SearchBar value={search} onChange={setSearch} />
        </div>

        {visible.length ? (
          <div className="mission-grid">
            {visible.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                favorites={favorites}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            query={search}
            code={t('emptyMissionsCode')}
            title={t('emptyMissionsTitle')}
            text={t('emptyMissionsText')}
            buttonLabel={t('resetManifest')}
            onReset={() => {
              setSearch('')
              setGroup('all')
            }}
          />
        )}
      </div>
    </section>
  )
}