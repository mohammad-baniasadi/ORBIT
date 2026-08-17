import { useMemo, useState } from 'react'
import { stars, getStarById } from '../data/stars'
import { SectionHeading } from './ui/SectionHeading'
import { Tag } from './ui/Tag'
import { useLanguage } from '../i18n/LanguageContext'

// Deterministic pseudo-random so positions are stable across renders/SSR.
function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

const SPIRAL_ARMS = 3
const TURNS = 2.2

function spiralPositions(count, center = 50) {
  const positions = []
  for (let i = 0; i < count; i++) {
    const arm = i % SPIRAL_ARMS
    const armIndex = Math.floor(i / SPIRAL_ARMS)
    const totalInArm = Math.ceil(count / SPIRAL_ARMS)
    const t = (armIndex + 0.5) / totalInArm
    const angle = (arm / SPIRAL_ARMS) * Math.PI * 2 + t * Math.PI * 2 * TURNS
    const radius = 8 + t * 42
    const jitter = seeded(i)
    const r = radius + (jitter - 0.5) * 6
    positions.push({
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r * 0.55,
      size: 6 + (1 - t) * 6 + jitter * 3,
    })
  }
  return positions
}

export function MilkyWayMap({ className = '' }) {
  const [activeId, setActiveId] = useState('sun')
  const { t, nameOf, data } = useLanguage()
  const starData = data().stars || {}

  const layout = useMemo(() => spiralPositions(stars.length), [])
  const active = getStarById(activeId)
  const activeName = nameOf('milky_way', active.name)
  const activeProfile = starData[active.id] || {}

  return (
    <section className={`section milkyway ${className}`} id="milkyway">
      <div className="container">
        <SectionHeading
          eyebrow={t('milkyWayEyebrow')}
          title={
            <>
              {t('starsOf')}
            </>
          }
          meta={t('milkyWayMeta')}
        />

        <div className="milkyway__map" role="group" aria-label={t('mapLabel')}>
          <span className="milkyway__galaxy" aria-hidden="true" />
          {stars.map((star, i) => {
            const pos = layout[i]
            const isActive = star.id === activeId
            const localName = nameOf('milky_way', star.name)
            return (
              <button
                key={star.id}
                type="button"
                className={`milkyway__star ${isActive ? 'is-active' : ''}`}
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  '--star-color': star.color,
                  '--star-size': `${pos.size}px`,
                }}
                onClick={() => setActiveId(star.id)}
                aria-pressed={isActive}
                aria-label={`${localName}: ${starData[star.id]?.type || star.type}`}
                title={localName}
              >
                <span className="visually-hidden">{localName}</span>
              </button>
            )
          })}
        </div>

        <div className="milkyway__detail" aria-live="polite">
          <div className="milkyway__detail-head">
            <Tag tone={active.type.includes('cluster') ? 'soft' : 'primary'}>
              {activeProfile.type || active.type}
            </Tag>
            <span className="milkyway__distance mono">{active.distance}</span>
          </div>
          <h3 className="milkyway__detail-name">{activeName}</h3>
          <p className="milkyway__detail-desc">{activeProfile.desc || active.description}</p>
          <div className="milkyway__detail-meta">
            <span className="mono">
              <b>{t('radius')}</b> {active.radiusLabel}
            </span>
            <span className="mono">
              <b>{t('temp')}</b> {active.tempLabel}
            </span>
          </div>
          <p className="milkyway__fact">
            <span className="mono">{t('fieldNote')}</span>
            {activeProfile.fact || active.fact}
          </p>
        </div>
      </div>
    </section>
  )
}