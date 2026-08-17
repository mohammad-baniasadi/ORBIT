import { useEffect, useState } from 'react'
import { planets } from '../data'
import { SectionHeading } from './ui/SectionHeading'
import { useInView } from '../hooks/useInView'
import { useLanguage } from '../i18n/LanguageContext'

function CountUp({ target, active }) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!active) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setValue(target)
      return
    }
    const duration = 1400
    const start = performance.now()
    let raf

    const step = (now) => {
      const t = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(target * eased))
      if (t < 1) raf = requestAnimationFrame(step)
    }

    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [active, target])

  return <>{value}</>
}

export function MissionStats() {
  const [ref, inView] = useInView({ threshold: 0.3 })
  const { t } = useLanguage()

  const worldCount = planets.length
  const moonCount = planets.reduce((sum, p) => sum + p.moons, 0)
  const dwarfCount = planets.filter((p) => p.type === 'dwarf').length

  const stats = [
    { value: worldCount, label: t('worldsMapped') },
    { value: moonCount, label: t('moonsTracked') },
    { value: dwarfCount, label: t('dwarfPlanets') },
  ]

  return (
    <section className="section stats-section">
      <div className="container">
        <div className="stats" ref={ref}>
          {stats.map((stat) => (
            <div key={stat.label} className="stats__cell">
              <p className="stats__value">
                <CountUp target={stat.value} active={inView} />
              </p>
              <p className="stats__label">
                <span className="stats__line" aria-hidden="true" />
                {stat.label}
              </p>
            </div>
          ))}
          <div className="stats__cell">
            <p className="stats__value stats__value--infinity">∞</p>
            <p className="stats__label">
              <span className="stats__line" aria-hidden="true" />
              {t('toExplore')}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}