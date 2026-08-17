import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import {
  getPlanetById,
  planets,
  comparisons,
  getComparisonById,
  COMPARISON_METRICS,
  formatMetric,
} from '../data'
import { PlanetCanvas } from '../components/ui/PlanetCanvas'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Reveal } from '../components/ui/Reveal'
import { useLanguage } from '../i18n/LanguageContext'

function bar(value, mode, max) {
  if (mode === 'log') {
    return (Math.log10(value + 1) / Math.log10(max + 1)) * 100
  }
  return (value / max) * 100
}

const BAR_RULES = {
  massEarth: 'log',
  radiusKm: 'linear',
  gravityMs: 'linear',
  moons: 'linear',
}

export function ComparePage() {
  const [params, setParams] = useSearchParams()
  const { t, nameOf, typeLabel, metricLabel, data } = useLanguage()
  const comparisonsData = data().comparisons || {}

  const fallback = comparisons[0]
  const queryA = params.get('a')
  const queryB = params.get('b')

  const [aId, setAId] = useState(
    queryA && getPlanetById(queryA) ? queryA : fallback.a
  )
  const [bId, setBId] = useState(
    queryB && getPlanetById(queryB) ? queryB : fallback.b
  )

  const setPair = (nextA, nextB, applyToUrl = false) => {
    setAId(nextA)
    setBId(nextB)
    if (applyToUrl) {
      setParams({ a: nextA, b: nextB })
    }
  }

  const a = getPlanetById(aId)
  const b = getPlanetById(bId)

  const rows = useMemo(() => {
    return COMPARISON_METRICS.map((metric) => {
      const mode = BAR_RULES[metric.key]
      const av = a[metric.key]
      const bv = b[metric.key]
      const row = {
        label: metricLabel(metric.key),
        a: formatMetric(a, metric),
        b: formatMetric(b, metric),
      }
      if (mode && typeof av === 'number' && typeof bv === 'number') {
        const max = Math.max(av, bv)
        row.barA = bar(av, mode, max)
        row.barB = bar(bv, mode, max)
      }
      return row
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aId, bId])

  const matched =
    comparisons.find(
      (c) => (c.a === aId && c.b === bId) || (c.a === bId && c.b === aId)
    ) || null
  const matchedProfile = matched ? comparisonsData[matched.id] || {} : null

  const switchPreset = (nextId) => {
    const next = getComparisonById(nextId)
    setPair(next.a, next.b, true)
  }

  const blurb = matchedProfile
    ? matchedProfile.blurb || matched.blurb
    : t('twoWorldsOnTable')

  return (
    <section className="section page">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow={t('headToHead')}
            title={
              <>
                {t('weighted')} <span className="title-accent">{t('weightedComparisons')}</span>
              </>
            }
            meta={t('compareMeta')}
          />
        </Reveal>

        <div
          className="segmented segmented--auto compare-presets"
          role="group"
          aria-label={t('pickFavourite')}
        >
          {comparisons.map((c) => {
            const ca = getPlanetById(c.a)
            const cb = getPlanetById(c.b)
            return (
              <button
                key={c.id}
                type="button"
                className={`segmented__btn ${matched && matched.id === c.id ? 'is-active' : ''}`}
                aria-pressed={matched && matched.id === c.id}
                onClick={() => switchPreset(c.id)}
              >
                {nameOf('planets', ca.name)} × {nameOf('planets', cb.name)}
              </button>
            )
          })}
        </div>

        <p className="compare-blurb">{blurb}</p>

        <div className="compare-picker">
          <label className="field">
            <span className="field__label">{t('contenderA')}</span>
            <span className="field__select">
              <select
                value={aId}
                onChange={(event) => setPair(event.target.value, bId, true)}
              >
                {planets.map((planet) => (
                  <option key={planet.id} value={planet.id}>
                    {nameOf('planets', planet.name)}
                  </option>
                ))}
              </select>
            </span>
          </label>
          <span className="compare-picker__vs mono">{t('vs')}</span>
          <label className="field">
            <span className="field__label">{t('contenderB')}</span>
            <span className="field__select">
              <select
                value={bId}
                onChange={(event) => setPair(aId, event.target.value, true)}
              >
                {planets.map((planet) => (
                  <option key={planet.id} value={planet.id}>
                    {nameOf('planets', planet.name)}
                  </option>
                ))}
              </select>
            </span>
          </label>
        </div>

        <Reveal className="compare-card">
          <div className="compare-head">
            <div className="compare-contender">
              <PlanetCanvas planet={a} className="compare-contender__orb" />
              <p className="compare-contender__name">{nameOf('planets', a.name)}</p>
              <p className="compare-contender__type mono">{typeLabel(a.type)}</p>
              <Link to={`/planets/${a.id}`} className="fact-list__link">
                {t('fullProfile')}
              </Link>
            </div>
            <div className="compare-contender compare-contender--b">
              <PlanetCanvas planet={b} className="compare-contender__orb" />
              <p className="compare-contender__name">{nameOf('planets', b.name)}</p>
              <p className="compare-contender__type mono">{typeLabel(b.type)}</p>
              <Link to={`/planets/${b.id}`} className="fact-list__link">
                {t('fullProfile')}
              </Link>
            </div>
          </div>

          <dl className="compare-table">
            {rows.map((row) => (
              <div key={row.label} className="compare-row">
                <span className="compare-row__label">{row.label}</span>
                <span className="compare-row__cells">
                  <span className="compare-row__cell">
                    <span className="compare-row__value mono">{row.a}</span>
                    {row.barA != null ? (
                      <span className="compare-row__bar" aria-hidden="true">
                        <i style={{ width: `${row.barA}%` }} />
                      </span>
                    ) : null}
                  </span>
                  <span className="compare-row__cell compare-row__cell--b">
                    <span className="compare-row__value mono">{row.b}</span>
                    {row.barB != null ? (
                      <span className="compare-row__bar" aria-hidden="true">
                        <i style={{ width: `${row.barB}%` }} />
                      </span>
                    ) : null}
                  </span>
                </span>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}