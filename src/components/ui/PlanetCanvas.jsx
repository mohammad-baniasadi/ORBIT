import { useEffect, useRef } from 'react'
import { getPlanetTextureData, rgba } from '../../utils/planetTextures'
import { prefersReducedMotion } from '../../hooks/useSmoothScroll'

const TW = 512
const TH = 256

const SPHERE_MAP_CACHE = {}

export function buildSphereMap(size) {
  if (SPHERE_MAP_CACHE[size]) return SPHERE_MAP_CACHE[size]

  const half = size / 2
  const uBase = new Float32Array(size * size)
  const v = new Float32Array(size * size)
  const shade = new Float32Array(size * size)

  const light = { x: -0.45, y: 0.65, z: 0.7 }
  const llen = Math.hypot(light.x, light.y, light.z)
  const lx = light.x / llen
  const ly = light.y / llen
  const lz = light.z / llen

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const dx = (px + 0.5 - half) / half
      const dy = (half - (py + 0.5)) / half
      const idx = py * size + px
      const rr = dx * dx + dy * dy
      if (rr > 1) {
        shade[idx] = -1
        continue
      }
      const dz = Math.sqrt(1 - rr)
      const lon = Math.atan2(dx, dz)
      const lat = Math.asin(dy)
      uBase[idx] = (lon / (2 * Math.PI) + 0.5) % 1
      v[idx] = lat / Math.PI + 0.5

      let diff = dx * lx + dy * ly + dz * lz
      if (diff < 0) diff = 0
      const limb = 0.5 + 0.5 * dz
      shade[idx] = (0.16 + 0.92 * diff) * limb
    }
  }

  SPHERE_MAP_CACHE[size] = { uBase, v, shade }
  return SPHERE_MAP_CACHE[size]
}

const RING_RADII = {
  thin: [46, 49.5],
  wide: [45, 48, 51, 55, 58.5],
}

function drawRingEllipse(ctx, cx, cy, scale, rx, ryRatio, opacity, clipBottom, color) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate((-7 * Math.PI) / 180)
  if (clipBottom) {
    ctx.beginPath()
    ctx.rect(-cx, 0, cx * 2, cy * 2)
    ctx.clip()
  }
  ctx.strokeStyle = color
  ctx.globalAlpha = opacity
  ctx.lineWidth = 1.6 * scale
  ctx.beginPath()
  ctx.ellipse(0, 0, rx * scale, rx * scale * ryRatio, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

export function PlanetCanvas({ planet, className = '', style }) {
  const canvasRef = useRef(null)
  const rotRef = useRef(0)
  const rafRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reduced = prefersReducedMotion()
    const tex = getPlanetTextureData(planet.id)
    if (!tex) return undefined
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const cssSize = Math.round(canvas.clientWidth) || 128
    const size = Math.round(cssSize * dpr)
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    const { uBase, v, shade } = buildSphereMap(size)
    const img = ctx.createImageData(size, size)
    const out = img.data
    const center = size / 2
    const scale = center / 48

    const hasRings = Boolean(planet.ring)
    const radii = planet.ring === 'thin' ? RING_RADII.thin : RING_RADII.wide
    const ryRatio = planet.ring === 'thin' ? 0.13 : 0.3
    const hasAtmo = Boolean(planet.atmo)

    const drawRings = (clipBottom, opacity) => {
      if (!hasRings) return
      for (let i = 0; i < radii.length; i++) {
        drawRingEllipse(
          ctx,
          center,
          center,
          scale,
          radii[i],
          ryRatio,
          opacity,
          clipBottom,
          planet.light
        )
      }
    }

    const draw = (rot) => {
      for (let i = 0; i < shade.length; i++) {
        const s = shade[i]
        const o = i * 4
        if (s < 0) {
          out[o + 3] = 0
          continue
        }
        let u = uBase[i] + rot
        u -= Math.floor(u)
        const tx = Math.min(TW - 1, Math.floor(u * TW))
        const ty = Math.min(TH - 1, Math.floor(v[i] * TH))
        const ti = (ty * TW + tx) * 4
        out[o] = tex[ti] * s
        out[o + 1] = tex[ti + 1] * s
        out[o + 2] = tex[ti + 2] * s
        out[o + 3] = 255
      }
      ctx.putImageData(img, 0, 0)

      drawRings(false, 0.55)

      if (hasAtmo) {
        const g = ctx.createRadialGradient(center, center, center * 0.85, center, center, center * 1.18)
        g.addColorStop(0, rgba(planet.atmo, 0))
        g.addColorStop(0.72, rgba(planet.atmo, 0))
        g.addColorStop(1, rgba(planet.atmo, 0.55))
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(center, center, center * 1.18, 0, Math.PI * 2)
        ctx.fill()
      }

      drawRings(true, 0.9)
    }

    const spin = { jupiter: 0.16, saturn: 0.09, earth: 0.06, venus: 0.035 }[planet.id] || 0.06
    let last = 0
    let raf = 0

    const tick = (now) => {
      if (last) {
        rotRef.current = (rotRef.current + spin * Math.min(0.05, (now - last) / 1000)) % 1
      }
      last = now
      draw(rotRef.current)
      raf = requestAnimationFrame(tick)
    }

    const start = () => {
      if (reduced || raf) return
      last = 0
      raf = requestAnimationFrame(tick)
    }
    const stop = () => {
      if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    draw(rotRef.current)
    if (reduced) return () => undefined

    start()

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const rect = entry.boundingClientRect
          const trulyOutside =
            rect.bottom < 0 || rect.top > (window.innerHeight || document.documentElement.clientHeight)
          if (entry.isIntersecting || !trulyOutside) start()
          else stop()
        })
      },
      { threshold: 0 }
    )
    io.observe(canvas)

    return () => {
      stop()
      io.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planet.id])

  return (
    <canvas
      ref={canvasRef}
      className={`orb ${className}`}
      style={{ '--p-glow': planet.glow, ...style }}
      role="img"
      aria-label={`${planet.name} — ${planet.subtitle}`}
    />
  )
}