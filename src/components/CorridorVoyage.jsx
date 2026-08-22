import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Line } from '@react-three/drei'
import { planets, getStarById } from '../data'
import { PlanetOrb } from './ui/PlanetOrb'
import { StarOrb } from './ui/StarOrb'
import { useSmoothScroll, prefersReducedMotion } from '../hooks/useSmoothScroll'
import { getPlanetCanvas, hexToRgb } from '../utils/planetTextures'
import { useLanguage } from '../i18n/LanguageContext'

gsap.registerPlugin(ScrollTrigger)

const pad = (n) => String(n).padStart(2, '0')

const X_OFFSETS = [4.2, -3.5, 2.6, -1.8, 5.5, -6, 4.5, -3.4, 5.2]
const Y_OFFSETS = [0.4, -0.6, 0.2, -0.3, 0.5, -0.4, 0.6, -0.2, 0.3]

const scaleRadius = (km) => {
  const r = Math.pow(km / 6371, 1 / 3)
  return Math.min(2.3, Math.max(0.5, r))
}

const PLANET_ORDER = [
  'mercury',
  'venus',
  'earth',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
]

const PLANET_STOPS = PLANET_ORDER.map((id) => planets.find((p) => p.id === id)).filter(Boolean)

// The Sun is the opening stop of the corridor. Its canonical values come from
// ./data/sun.js so edits there are reflected here, in the star grid and in
// every Sun dossier.
const SUN_STAR = getStarById('sun')

// Moons that ride along with their parent planet instead of being separate stops.
// moonId â†’ planetId (the moon must exist in the planets catalog for its texture).
const MOON_ORBITS = {
  earth: { moonId: 'moon', radius: 0.3, distance: 2.05, speed: 0.5, tilt: 0.14, phase: 0 },
  jupiter: { moonId: 'europa', radius: 0.24, distance: 2.6, speed: 0.62, tilt: 0.16, phase: 2.1 },
  saturn: { moonId: 'titan', radius: 0.28, distance: 3.1, speed: 0.44, tilt: 0.18, phase: 4.3 },
}

const STOPS = [
  {
    id: 'sun',
    planet: null,
    star: SUN_STAR,
    kicker: 'PROLOGUE Â· IGNITION',
    title: SUN_STAR.name,
    body: SUN_STAR.description,
    color: SUN_STAR.color,
    radius: 2.4,
    position: [0, 0, 0],
    atmo: false,
    rings: false,
    camPos: [0, 1.6, 9.5],
    camLook: [0, 0, 0],
  },
  ...PLANET_STOPS.map((planet, i) => ({
    id: planet.id,
    planet,
    kicker: `STOP ${pad(i + 1)} Â· ${planet.type.toUpperCase()}`,
    title: planet.name,
    body: planet.description,
    radius: scaleRadius(planet.radiusKm),
    position: [X_OFFSETS[i], Y_OFFSETS[i], -(i + 1) * 9],
    atmo: Boolean(planet.atmo),
    rings: Boolean(planet.ring),
    camPos: [X_OFFSETS[i] * 0.65, Y_OFFSETS[i] + 1.15, -(i + 1) * 9 + 5.8],
    camLook: [X_OFFSETS[i], Y_OFFSETS[i], -(i + 1) * 9],
  })),
]

const V_TMP = new THREE.Vector3()
const V_POS = new THREE.Vector3()
const V_LOOK = new THREE.Vector3()

function smoothstep(t) {
  return t * t * (3 - 2 * t)
}

function mix3(a, b, t) {
  return V_TMP.set(
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  )
}

/* ---------- procedural planet textures ---------- */

function makeRingTexture(id) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }
  const h = 512
  const w = 64
  const stops =
    id === 'uranus'
      ? [
          [0.0, 0],
          [0.08, 0.25],
          [0.2, 0.5],
          [0.3, 0.4],
          [0.42, 0.12],
          [0.55, 0.05],
          [1, 0],
        ]
      : [
          [0.0, 0],
          [0.04, 0.3],
          [0.1, 0.9],
          [0.16, 0.95],
          [0.2, 0.15],
          [0.24, 0.03],
          [0.27, 0.55],
          [0.34, 0.8],
          [0.42, 0.65],
          [0.5, 0.2],
          [0.62, 0.09],
          [1, 0],
        ]
  const color = id === 'uranus' ? '#cfeef7' : '#e8d3a2'
  const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const r = 1 - y / (h - 1)
    let a = 0
    for (let i = 0; i < stops.length - 1; i++) {
      const [r0, a0] = stops[i]
      const [r1, a1] = stops[i + 1]
      if (r >= r0 && r <= r1) {
        const f = (r1 - r0) > 0 ? (r - r0) / (r1 - r0) : 0
        a = a0 + (a1 - a0) * f
      }
    }
    const [cr, cg, cb] = hexToRgb(color)
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4
      img.data[idx] = cr
      img.data[idx + 1] = cg
      img.data[idx + 2] = cb
      img.data[idx + 3] = Math.round(a * 255)
    }
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeGlowTexture(hex) {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }
  const [r, g, b] = hexToRgb(hex)
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, `rgba(${r},${g},${b},0)`)
  grad.addColorStop(0.5, `rgba(${r},${g},${b},0.03)`)
  grad.addColorStop(0.78, `rgba(${r},${g},${b},0.2)`)
  grad.addColorStop(0.9, `rgba(${r},${g},${b},0.6)`)
  grad.addColorStop(0.97, `rgba(${r},${g},${b},0.3)`)
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

const TEX_CACHE = {}

// Lens-flare billboard for the Sun: a soft radial bloom crossed by a thin
// horizontal streak, drawn once to a canvas and blended additively.
function makeLensTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }
  const c = size / 2

  const bloom = ctx.createRadialGradient(c, c, 0, c, c, c)
  bloom.addColorStop(0, 'rgba(255,244,214,0.95)')
  bloom.addColorStop(0.1, 'rgba(255,214,140,0.5)')
  bloom.addColorStop(0.24, 'rgba(255,176,84,0.14)')
  bloom.addColorStop(0.55, 'rgba(255,122,58,0.05)')
  bloom.addColorStop(1, 'rgba(255,122,58,0)')
  ctx.fillStyle = bloom
  ctx.fillRect(0, 0, size, size)

  const streak = ctx.createLinearGradient(0, c, size, c)
  streak.addColorStop(0, 'rgba(255,240,200,0)')
  streak.addColorStop(0.5, 'rgba(255,240,200,0.55)')
  streak.addColorStop(1, 'rgba(255,240,200,0)')
  ctx.fillStyle = streak
  ctx.fillRect(0, c - 2, size, 4)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function getPlanetMap(id) {
  if (!TEX_CACHE[id]) {
    const srcCanvas = getPlanetCanvas(id)
    if (!srcCanvas) return null
    const tex = new THREE.CanvasTexture(srcCanvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    TEX_CACHE[id] = tex
  }
  return TEX_CACHE[id]
}

function CameraRig({ progressRef }) {
  const camera = useThree((state) => state.camera)
  const lookTarget = useRef(new THREE.Vector3(0, 1.2, 0))

  useFrame(() => {
    const p = Math.min(1, Math.max(0, progressRef.current))
    const n = STOPS.length - 1
    const f = p * n
    const i0 = Math.min(n - 1, Math.floor(f))
    const i1 = Math.min(n, i0 + 1)
    const t = smoothstep(f - i0)

    const target = mix3(STOPS[i0].camPos, STOPS[i1].camPos, t)
    V_POS.lerp(target, 0.16)
    camera.position.copy(V_POS)

    const look = mix3(STOPS[i0].camLook, STOPS[i1].camLook, t)
    lookTarget.current.lerp(look, 0.28)
    camera.lookAt(lookTarget.current)
  })

  return null
}

function SunMesh({ stop }) {
  const bodyRef = useRef(null)
  const coronaRef = useRef(null)
  const haloRef = useRef(null)
  const flareRef = useRef(null)

  const maps = useMemo(
    () => ({
      body: getPlanetMap('sun'),
      glow: makeGlowTexture('#ffcf6a'),
      lens: makeLensTexture(),
    }),
    []
  )

  useFrame((state, delta) => {
    if (bodyRef.current) bodyRef.current.rotation.y += 0.06 * delta
    const t = state.clock.elapsedTime
    if (coronaRef.current) {
      coronaRef.current.material.opacity = 0.42 + Math.sin(t * 1.3) * 0.08
    }
    if (haloRef.current) {
      haloRef.current.material.opacity = 0.16 + Math.sin(t * 0.9 + 1.3) * 0.05
    }
    if (flareRef.current) {
      flareRef.current.material.opacity = 0.7 + Math.sin(t * 0.6) * 0.12
    }
  })

  return (
    <group position={stop.position}>
      <mesh ref={bodyRef}>
        <sphereGeometry args={[stop.radius, 64, 64]} />
        <meshBasicMaterial map={maps.body} color="#ffffff" />
      </mesh>
      <mesh ref={coronaRef} scale={1.35}>
        <sphereGeometry args={[stop.radius, 48, 48]} />
        <meshBasicMaterial
          map={maps.glow}
          transparent
          opacity={0.42}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={haloRef} scale={1.85}>
        <sphereGeometry args={[stop.radius, 32, 32]} />
        <meshBasicMaterial
          map={maps.glow}
          transparent
          opacity={0.16}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <sprite ref={flareRef} scale={[stop.radius * 11, stop.radius * 11, 1]}>
        <spriteMaterial
          map={maps.lens}
          transparent
          opacity={0.7}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <pointLight position={[0, 0, 0]} intensity={1.1} distance={70} color="#ffcf8a" />
    </group>
  )
}

function PlanetMesh({ stop }) {
  const planet = stop.planet

  if (stop.id === 'sun') return <SunMesh stop={stop} />

  const bodyRef = useRef(null)
  const cloudRef = useRef(null)
  const moonsRef = useRef([])

  const isEarth = planet && planet.id === 'earth'

  const maps = useMemo(() => {
    const id = planet ? planet.id : 'earth'
    return {
      body: getPlanetMap(id),
      clouds: isEarth ? getPlanetMap('earth_clouds') : null,
      ring:
        planet && planet.ring
          ? makeRingTexture(planet.id === 'uranus' ? 'uranus' : 'saturn')
          : null,
      moons: Object.fromEntries(
        Object.entries(MOON_ORBITS).map(([parentId, config]) => [
          parentId,
          getPlanetMap(config.moonId),
        ])
      ),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planet])

  const rocky = planet && ['rocky', 'moon', 'dwarf'].includes(planet.type)
  const roughness = planet ? (rocky ? 0.95 : 0.78) : 0.82
  const spin = planet ? (planet.id === 'jupiter' ? 0.5 : 0.12) : 0.12

  const moonOrbits = MOON_ORBITS[planet ? planet.id : ''] || null

  useFrame((state, delta) => {
    if (bodyRef.current) bodyRef.current.rotation.y += spin * delta
    if (cloudRef.current) cloudRef.current.rotation.y += 0.32 * delta
    if (moonOrbits && moonsRef.current.length) {
      const t = state.clock.elapsedTime
      moonsRef.current.forEach((moon, i) => {
        if (!moon) return
        const angle = t * moonOrbits.speed + moonOrbits.phase + (i * Math.PI * 2) / 3
        moon.position.set(
          Math.cos(angle) * moonOrbits.distance,
          Math.sin(angle) * moonOrbits.distance * moonOrbits.tilt,
          Math.sin(angle) * moonOrbits.distance
        )
      })
    }
  })

  const ringInner = stop.radius * 1.4
  const ringOuter =
    planet && planet.id === 'saturn' ? stop.radius * 2.35 : stop.radius * 2.05
  const ringTilt =
    planet && planet.id === 'uranus'
      ? [-Math.PI / 2.25, 0, 0]
      : [-Math.PI / 2.15, 0, 0]

  return (
    <group position={stop.position}>
      <mesh ref={bodyRef}>
        <sphereGeometry args={[stop.radius, 48, 48]} />
        <meshStandardMaterial
          map={maps.body}
          color="#ffffff"
          emissive={planet.glow}
          emissiveIntensity={0.08}
          roughness={roughness}
          metalness={0}
        />
      </mesh>

      {isEarth && (
        <>
          <mesh ref={cloudRef} scale={1.02}>
            <sphereGeometry args={[stop.radius, 48, 48]} />
            <meshStandardMaterial
              map={maps.clouds}
              transparent
              opacity={0.65}
              depthWrite={false}
              roughness={1}
              metalness={0}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.0, 2.06, 72]} />
            <meshBasicMaterial
              color="#8ecbff"
              transparent
              opacity={0.25}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {moonOrbits && (
        <mesh
          ref={(el) => {
            moonsRef.current[0] = el
          }}
        >
          <sphereGeometry args={[moonOrbits.radius, 24, 24]} />
          <meshStandardMaterial
            map={maps.moons[planet.id]}
            color="#ffffff"
            roughness={1}
            metalness={0}
          />
        </mesh>
      )}

      {stop.atmo && (
        <mesh scale={1.08}>
          <sphereGeometry args={[stop.radius, 48, 48]} />
          <meshBasicMaterial
            color={planet.atmo}
            transparent
            opacity={0.18}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {stop.rings && (
        <mesh rotation={ringTilt}>
          <ringGeometry
            args={[ringInner, ringOuter, 96]}
            onUpdate={(geo) => {
              const pos = geo.attributes.position
              const uv = geo.attributes.uv
              for (let i = 0; i < pos.count; i++) {
                const r = Math.hypot(pos.getX(i), pos.getY(i))
                uv.setXY(i, 0.5, (r - ringInner) / (ringOuter - ringInner))
              }
              uv.needsUpdate = true
            }}
          />
          <meshBasicMaterial
            map={maps.ring}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}

function VoyageScene({ progressRef }) {
  return (
    <>
      <fog attach="fog" args={['#05070d', 26, 180]} />
      <ambientLight intensity={0.65} />
      <directionalLight position={[6, 10, 8]} intensity={1.4} />
      <pointLight position={[0, 0, 4]} intensity={0.9} color="#8ecbff" distance={45} />
      <Stars radius={240} depth={80} count={8000} factor={4} saturation={0} fade speed={0.5} />
      <Line
        points={STOPS.map((s) => s.position)}
        color="#7c5cff"
        lineWidth={1}
        transparent
        opacity={0.4}
        dashed
        dashSize={1}
        gapSize={0.7}
      />
      {STOPS.map((stop) => (
        <PlanetMesh key={stop.id} stop={stop} />
      ))}
      <CameraRig progressRef={progressRef} />
    </>
  )
}

function StoryCard({ stop, index }) {
  const planet = stop.planet
  const { t, fmt, typeLabel, nameOf, data } = useLanguage()
  const profile = (data().planets && data().planets[stop.id]) || {}
  const sunProfile = (data().stars && data().stars.sun) || {}
  const isSun = stop.id === 'sun'
  const sunStar = stop.star
  const sunBody = (data().voyage && data().voyage.sunBody) || stop.body
  const localTitle = isSun ? t('sunTitle') : nameOf('planets', stop.title)
  const localKicker = isSun
    ? t('voyagePrologue')
    : fmt(t('voyageStop'), { n: pad(index), type: typeLabel(planet.type) })
  const localBody = isSun ? sunBody : profile.desc || stop.body
  const localFact = isSun ? null : profile.fact || planet.fact
  const localDay = isSun ? null : profile.day || planet.dayLabel

  return (
    <div className="story-card">
      <p className="story-card__kicker mono">{localKicker}</p>
      <h2 className="story-card__title">{localTitle}</h2>
      <p className="story-card__lead">{localBody}</p>
      {(planet || isSun) && (
        <>
          {planet ? (
            <dl className="story-card__telemetry">
              <div>
                <dt>{t('storyDistance')}</dt>
                <dd className="mono">{planet.distanceLabel}</dd>
              </div>
              <div>
                <dt>{t('storyDay')}</dt>
                <dd className="mono">{localDay}</dd>
              </div>
              <div>
                <dt>{t('storyGravity')}</dt>
                <dd className="mono">{planet.gravity}</dd>
              </div>
              <div>
                <dt>{t('storyMoons')}</dt>
                <dd className="mono">{planet.moons}</dd>
              </div>
              <div>
                <dt>{t('storyTemp')}</dt>
                <dd className="mono">{planet.temperature}</dd>
              </div>
            </dl>
          ) : (
            <dl className="story-card__telemetry story-card__telemetry--sun">
              <div>
                <dt>{t('storyDistance')}</dt>
                <dd className="mono">{sunStar.distance}</dd>
              </div>
              <div>
                <dt>{t('storyTemp')}</dt>
                <dd className="mono">{sunStar.tempLabel}</dd>
              </div>
              <div>
                <dt>{t('mass')}</dt>
                <dd className="mono">{sunStar.massLabel}</dd>
              </div>
            </dl>
          )}
          <p className="story-card__signal">
            <span className="mono">{t('signalLabel')}</span>
            {isSun ? sunProfile.fact || sunStar.fact : localFact}
          </p>
          <Link
            to={isSun ? `/stars/${sunStar.id}` : `/planets/${planet.id}`}
            className="btn btn--ghost"
          >
            {t('openFullDossier')} <span aria-hidden="true">â†’</span>
          </Link>
        </>
      )}
    </div>
  )
}

export function CorridorVoyage() {
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const progressRef = useRef(0)
  const barRef = useRef(null)
  const counterRef = useRef(null)
  const stopsRef = useRef([])
  const lenis = useSmoothScroll()
  const { t } = useLanguage()

  const [activeIndex, setActiveIndex] = useState(0)
  const reduced = prefersReducedMotion()

  const stop = STOPS[activeIndex]
  const tint =
    stop.id === 'sun' ? '#ffb054' : stop.planet ? stop.planet.glow : '#8ecbff'

  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return

    const cleanup = []

    if (prefersReducedMotion()) {
      stopsRef.current.forEach((node, i) => {
        if (!node) return
        cleanup.push(
          ScrollTrigger.create({
            trigger: node,
            start: 'top center',
            end: 'bottom center',
            onToggle: (self) => {
              if (self.isActive) setActiveIndex(i)
            },
          })
        )
      })
    } else {
      const scrub = ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        pin: stage,
        scrub: 0.8,
        onUpdate: (self) => {
          const p = self.progress
          progressRef.current = p
          if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
          setActiveIndex(Math.min(STOPS.length - 1, Math.floor(p * STOPS.length)))
        },
      })
      cleanup.push(scrub)
    }

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    cleanup.push({ kill: () => cancelAnimationFrame(raf) })

    return () => cleanup.forEach((t) => t.kill())
  }, [])

  useEffect(() => {
    const el = counterRef.current
    if (!el) return
    const from = parseInt(el.dataset.val || '1', 10)
    const target = activeIndex + 1
    const state = { v: from }
    if (reduced) {
      el.textContent = pad(target)
      return
    }
    const tween = gsap.to(state, {
      v: target,
      duration: 0.7,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = pad(Math.round(state.v))
      },
    })
    el.dataset.val = String(target)
    return () => tween.kill()
  }, [activeIndex, reduced])

  return (
    <section className="voyage" style={{ '--tint': tint }}>
      <div className="voyage__grain" aria-hidden="true" />
      <div className="voyage__vignette" aria-hidden="true" />

      <div className="voyage__gate">
        <div className="container">
          <p className="voyage__kicker mono">{t('voyageKicker')}</p>
          <h1 className="voyage__gate-title">
            {t('voyageTitle')}
            <br />
            <span className="title-accent">{t('voyageTitleAccent')}</span>
          </h1>
          <p className="voyage__gate-lede">{t('voyageLede')}</p>
          <div className="voyage__cue" aria-hidden="true">
            <span className="mono">{t('scrollToBegin')}</span>
            <i />
          </div>
        </div>
      </div>

      {reduced ? (
        <div className="voyage__stops">
          {STOPS.map((s, i) => (
            <article
              key={s.id}
              ref={(el) => {
                stopsRef.current[i] = el
              }}
              className={i === activeIndex ? 'voyage__stop is-active' : 'voyage__stop'}
              style={{
                '--tint':
                  s.id === 'sun' ? '#ffb054' : s.planet ? s.planet.glow : '#8ecbff',
              }}
            >
              {s.planet ? (
                <div className="voyage__stop-orb">
                  <PlanetOrb planet={s.planet} />
                </div>
              ) : s.star ? (
                <StarOrb star={s.star} className="voyage__sun-orb" />
              ) : null}
              <div className="container">
                <StoryCard stop={s} index={i} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          className="voyage__track"
          ref={trackRef}
          style={{ height: `${STOPS.length * 100}vh` }}
        >
          <div className="voyage__stage" ref={stageRef}>
            <div className="voyage__progress" ref={barRef} aria-hidden="true" />

            <div className="voyage__canvas">
              <Canvas
                camera={{ fov: 42, near: 0.1, far: 300, position: STOPS[0].camPos }}
                dpr={[1, 1.5]}
                gl={{ antialias: true, alpha: false }}
                onCreated={({ gl, scene, camera }) => {
                  gl.setClearColor('#05070d')
                  if (import.meta.env.DEV) window.__orbit = { gl, scene, camera, tex: Object.keys(TEX_CACHE) }
                }}
                style={{ touchAction: 'pan-y' }}
              >
                <VoyageScene progressRef={progressRef} />
              </Canvas>
            </div>

            <div className="voyage__hud">
              <p className="voyage__hud-label mono">{t('voyageHudLabel')}</p>
              <p className="voyage__hud-counter mono">
                {t('sol')} <span ref={counterRef} data-val="1">01</span> /{' '}
                {pad(STOPS.length)}
              </p>
            </div>

            <div className="voyage__story">
              <StoryCard stop={stop} index={activeIndex} />
            </div>

            <p className="voyage__hint mono" aria-hidden="true">
              {t('scrollHint')}
            </p>
          </div>
        </div>
      )}

      <div className="voyage__outro">
        <div className="container">
          <p className="voyage__outro-kicker mono">{t('endOfCorridor')}</p>
          <h2 className="voyage__outro-title">
            {t('journeyA')} <span className="title-accent">{t('journeyContinues')}</span>
          </h2>
          <p className="voyage__outro-text">{t('journeyText')}</p>
          <div className="voyage__outro-actions">
            <Link to="/" className="btn btn--primary">
              {t('exploreAllWorlds')}
            </Link>
            <Link to="/missions" className="btn btn--ghost">
              {t('seeTheMissions')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}