import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import {
  CELESTIAL_OBJECTS,
  getCelestialById,
  comparisons,
  getComparisonById,
  COMPARISON_METRICS,
  formatMetric,
} from '../data'
import { PlanetCanvas } from '../components/ui/PlanetCanvas'
import { MoonCanvas } from '../components/ui/MoonCanvas'
import { CelestialPicker, objectName, objectProfilePath, objectTypeLabel } from '../components/CelestialPicker'
import { SectionHeading } from '../components/ui/SectionHeading'
import { Reveal } from '../components/ui/Reveal'
import { useLanguage } from '../i18n/LanguageContext'

function bar(value, mode, max) {
  if (mode === 'log') {
    return (Math.log10(value + 1) / Math.log10(max + 1)) * 100
  }
  return (value / max) * 100
}

function ObjectOrb({ object, className }) {
  return object.kind === 'moon' ? (
    <MoonCanvas moon={object} className={className} />
  ) : (
    <PlanetCanvas planet={object} className={className} />
  )
}

export function ComparePage() {
  const [params, setParams] = useSearchParams()
  const { t, label, nameOf, typeLabel, data } = useLanguage()
  const comparisonsData = data().comparisons || {}

  const fallback = comparisons[0]
  const queryA = params.get('a')
  const queryB = params.get('b')

  const [aId, setAId] = useState(
    queryA && getCelestialById(queryA) ? queryA : fallback.a
  )
  const [bId, setBId] = useState(
    queryB && getCelestialById(queryB) ? queryB : fallback.b
  )

  const setPair = (nextA, nextB, applyToUrl = false) => {
    setAId(nextA)
    setBId(nextB)
    if (applyToUrl) {
      setParams({ a: nextA, b: nextB })
    }
  }

  const a = getCelestialById(aId)
  const b = getCelestialById(bId)

  const rows = useMemo(() => {
    return COMPARISON_METRICS.map((metric) => {
      const aRaw = metric.get ? metric.get(a, a.kind) : a[metric.key]
      const bRaw = metric.get ? metric.get(b, b.kind) : b[metric.key]
      const row = {
        key: metric.key,
        label: label(metric.labelKey),
        a: formatMetric(a, a.kind, metric, { typeLabel }),
        b: formatMetric(b, b.kind, metric, { typeLabel }),
      }
      const mode = metric.bar
      if (mode && typeof aRaw === 'number' && typeof bRaw === 'number' && aRaw > 0 && bRaw > 0) {
        const max = Math.max(aRaw, bRaw)
        row.barA = bar(aRaw, mode, max)
        row.barB = bar(bRaw, mode, max)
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
            as="h1"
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
            const ca = getCelestialById(c.a)
            const cb = getCelestialById(c.b)
            return (
              <button
                key={c.id}
                type="button"
                className={`segmented__btn ${matched && matched.id === c.id ? 'is-active' : ''}`}
                aria-pressed={matched && matched.id === c.id}
                onClick={() => switchPreset(c.id)}
              >
                {objectName(ca, nameOf)} × {objectName(cb, nameOf)}
              </button>
            )
          })}
        </div>

        <p className="compare-blurb">{blurb}</p>

        <div className="compare-picker">
          <CelestialPicker
            label={t('contenderA')}
            value={aId}
            objects={CELESTIAL_OBJECTS}
            onChange={(next) => setPair(next, bId, true)}
          />
          <span className="compare-picker__vs mono">{t('vs')}</span>
          <CelestialPicker
            label={t('contenderB')}
            value={bId}
            objects={CELESTIAL_OBJECTS}
            onChange={(next) => setPair(aId, next, true)}
          />
        </div>

        <Reveal className="compare-card">
          <div className="compare-head">
            <div className="compare-contender">
              <ObjectOrb object={a} className="compare-contender__orb" />
              <p className="compare-contender__name">{objectName(a, nameOf)}</p>
              <p className="compare-contender__type mono">{objectTypeLabel(a, typeLabel)}</p>
              <Link to={objectProfilePath(a)} className="fact-list__link">
                {t('fullProfile')}
              </Link>
            </div>
            <div className="compare-contender compare-contender--b">
              <ObjectOrb object={b} className="compare-contender__orb" />
              <p className="compare-contender__name">{objectName(b, nameOf)}</p>
              <p className="compare-contender__type mono">{objectTypeLabel(b, typeLabel)}</p>
              <Link to={objectProfilePath(b)} className="fact-list__link">
                {t('fullProfile')}
              </Link>
            </div>
          </div>

          <dl className="compare-table">
            {rows.map((row) => (
              <div key={row.key} className="compare-row">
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