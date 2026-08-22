import { useEffect, useRef } from 'react'
import { buildSphereMap } from './PlanetCanvas'
import { getMoonTextureData } from '../../utils/planetTextures'
import { getPlanetById } from '../../data'
import { prefersReducedMotion } from '../../hooks/useSmoothScroll'

const TW = 512
const TH = 256

export function MoonCanvas({ moon, className = '', style }) {
  const canvasRef = useRef(null)
  const rotRef = useRef(0)
  const rafRef = useRef(0)
  const parent = getPlanetById(moon.planetId)
  const glow = parent ? parent.glow : '#8ecbff'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reduced = prefersReducedMotion()
    const tex = getMoonTextureData(moon)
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
    }

    const spin = 0.05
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
  }, [moon.id])

  return (
    <canvas
      ref={canvasRef}
      className={`orb ${className}`}
      style={{ '--p-glow': glow, ...style }}
      role="img"
      aria-label={moon.name}
    />
  )
}