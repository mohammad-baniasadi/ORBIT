export function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function mixHex(a, b, t) {
  const A = hexToRgb(a)
  const B = hexToRgb(b)
  const c = (v) => Math.max(0, Math.min(255, Math.round(v)))
  return (
    '#' +
    ((1 << 24) +
      (c(A[0] + (B[0] - A[0]) * t) << 16) +
      (c(A[1] + (B[1] - A[1]) * t) << 8) +
      c(A[2] + (B[2] - A[2]) * t))
      .toString(16)
      .slice(1)
  )
}

export function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r},${g},${b},${a})`
}

function fill(ctx, w, h, color) {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
}

function polarCap(ctx, w, h, top) {
  const g = ctx.createLinearGradient(0, top ? 0 : h * 0.9, 0, top ? h * 0.1 : h)
  if (top) {
    g.addColorStop(0, 'rgba(240,246,255,0.95)')
    g.addColorStop(1, 'rgba(240,246,255,0)')
  } else {
    g.addColorStop(0, 'rgba(240,246,255,0)')
    g.addColorStop(1, 'rgba(240,246,255,0.95)')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, top ? 0 : h * 0.9, w, h * 0.1)
}

function drawBands(ctx, w, h, rng, palette, count, jitter) {
  for (let y = 0; y < h; y++) {
    const t = y / h
    const bandPos = t * count
    const idx = Math.floor(bandPos)
    const f = bandPos - idx
    const base = palette[idx % palette.length]
    const next = palette[(idx + 1) % palette.length]
    const [r, g, b] = hexToRgb(mixHex(base, next, f))
    const j = (rng() * 2 - 1) * jitter * 26
    ctx.fillStyle = `rgb(${Math.round(r + j)},${Math.round(g + j)},${Math.round(b + j)})`
    ctx.fillRect(0, y, w, 1)
  }
}

function drawCraters(ctx, w, h, rng, count, maxR) {
  for (let i = 0; i < count; i++) {
    const x = rng() * w
    const y = rng() * h
    const r = 1 + rng() * maxR
    const dark = rng() > 0.45
    ctx.fillStyle = dark ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.06)'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.14)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(x - r * 0.18, y - r * 0.18, r, 0, Math.PI * 2)
    ctx.stroke()
  }
}

function drawContinent(ctx, w, h, rng, cx, cy, baseR) {
  const land = ['#3d7d3a', '#4c8a45', '#6f9444', '#8a7a44', '#a09463']
  ctx.fillStyle = land[Math.floor(rng() * land.length)]
  let px = cx
  let py = cy
  const n = 10 + Math.floor(rng() * 14)
  for (let i = 0; i < n; i++) {
    ctx.beginPath()
    ctx.arc(px, py, baseR * (0.4 + rng() * 0.6), 0, Math.PI * 2)
    ctx.fill()
    px += (rng() * 2 - 1) * baseR
    py += (rng() * 2 - 1) * baseR * 0.55
  }
  ctx.fillStyle = 'rgba(190,210,160,0.14)'
  for (let i = 0; i < 42; i++) {
    ctx.beginPath()
    ctx.arc(cx + (rng() * 2 - 1) * baseR * 1.5, cy + (rng() * 2 - 1) * baseR * 1.2, 1 + rng() * 2.2, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function drawPlanet(ctx, w, h, id) {
  const rng = mulberry32(id.length * 1000 + id.charCodeAt(0) * 31)
  switch (id) {
    case 'earth': {
      fill(ctx, w, h, '#0b3d73')
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = 'rgba(2,20,48,0.08)'
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, (0.03 + rng() * 0.12) * w, (0.01 + rng() * 0.04) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let i = 0; i < 11; i++) {
        drawContinent(ctx, w, h, rng, rng() * w, h * (0.16 + rng() * 0.66), (0.05 + rng() * 0.075) * w)
      }
      polarCap(ctx, w, h, true)
      polarCap(ctx, w, h, false)
      break
    }
    case 'earth_clouds': {
      for (let i = 0; i < 260; i++) {
        const a = 0.08 + rng() * 0.3
        ctx.fillStyle = `rgba(255,255,255,${a})`
        ctx.beginPath()
        ctx.arc(rng() * w, h * (0.08 + rng() * 0.84), 3 + rng() * 13, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'
      ctx.lineWidth = 2
      for (let i = 0; i < 70; i++) {
        const y = h * (0.08 + rng() * 0.84)
        const x = rng() * w
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.quadraticCurveTo(x + 22 + rng() * 30, y + (rng() * 2 - 1) * 8, x + 60 + rng() * 60, y + (rng() * 2 - 1) * 12)
        ctx.stroke()
      }
      break
    }
    case 'mercury': {
      fill(ctx, w, h, '#9a9da4')
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = 'rgba(70,74,82,0.25)'
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, (0.04 + rng() * 0.1) * w, (0.02 + rng() * 0.05) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      drawCraters(ctx, w, h, rng, 220, 7)
      break
    }
    case 'venus': {
      fill(ctx, w, h, '#e8c988')
      for (let i = 0; i < 44; i++) {
        const y = rng() * h
        ctx.strokeStyle = rgba(rng() > 0.5 ? '#f5dd9f' : '#c9a868', 0.1 + rng() * 0.15)
        ctx.lineWidth = 2 + rng() * 5
        ctx.beginPath()
        ctx.moveTo(-10, y)
        for (let x = 0; x <= w; x += 10) ctx.lineTo(x, y + Math.sin(x * 0.02 + y * 0.05) * (6 + rng() * 12))
        ctx.stroke()
      }
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rgba(rng() > 0.5 ? '#fff' : '#b98f55', 0.03 + rng() * 0.08)
        ctx.beginPath()
        ctx.arc(rng() * w, rng() * h, 2 + rng() * 9, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'moon': {
      fill(ctx, w, h, '#c4c8cf')
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = 'rgba(110,116,126,0.3)'
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, (0.05 + rng() * 0.14) * w, (0.03 + rng() * 0.07) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      drawCraters(ctx, w, h, rng, 160, 9)
      break
    }
    case 'mars': {
      fill(ctx, w, h, '#c05a2d')
      const dark = ['#8a3f1d', '#9c4a24', '#7a371a']
      for (let i = 0; i < 15; i++) {
        ctx.fillStyle = dark[Math.floor(rng() * dark.length)]
        ctx.beginPath()
        ctx.ellipse(rng() * w, h * (0.15 + rng() * 0.7), (0.04 + rng() * 0.1) * w, (0.02 + rng() * 0.05) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      drawCraters(ctx, w, h, rng, 120, 4)
      const g = ctx.createLinearGradient(0, h * 0.93, 0, h)
      g.addColorStop(0, 'rgba(244,240,235,0)')
      g.addColorStop(0.5, 'rgba(244,240,235,0.9)')
      g.addColorStop(1, 'rgba(248,244,239,1)')
      ctx.fillStyle = g
      ctx.fillRect(0, h * 0.93, w, h * 0.07)
      break
    }
    case 'jupiter': {
      drawBands(ctx, w, h, rng, ['#e8d3a8', '#c49a68', '#a9744d', '#e2c8a0', '#b98a5f', '#d8b98a', '#9a6b45', '#efe0bc'], 22, 0.55)
      for (let i = 0; i < 280; i++) {
        const y = rng() * h
        const x = rng() * w
        const len = 24 + rng() * 60
        ctx.strokeStyle = rgba(rng() > 0.5 ? '#f4e3bb' : '#7a4f2e', 0.08 + rng() * 0.15)
        ctx.lineWidth = 1 + rng() * 2
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.bezierCurveTo(x + len * 0.3, y + (rng() * 2 - 1) * 5, x + len * 0.6, y + (rng() * 2 - 1) * 8, x + len, y + (rng() * 2 - 1) * 6)
        ctx.stroke()
      }
      const gx = w * 0.72
      const gy = h * 0.68
      ctx.fillStyle = 'rgba(240,230,210,0.55)'
      ctx.beginPath()
      ctx.ellipse(gx, gy, w * 0.048, h * 0.03, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#b4472e'
      ctx.beginPath()
      ctx.ellipse(gx, gy, w * 0.036, h * 0.023, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#d97a52'
      ctx.beginPath()
      ctx.ellipse(gx, gy, w * 0.022, h * 0.013, 0, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'saturn': {
      drawBands(ctx, w, h, rng, ['#efe0bd', '#dcc394', '#e6d0a2', '#c9ad7c', '#f0e2c0'], 16, 0.3)
      for (let i = 0; i < 160; i++) {
        ctx.strokeStyle = rgba(rng() > 0.5 ? '#f6ead0' : '#a98a5e', 0.05 + rng() * 0.1)
        ctx.lineWidth = 1 + rng() * 2
        const y = rng() * h
        ctx.beginPath()
        ctx.moveTo(0, y)
        for (let x = 0; x <= w; x += 14) ctx.lineTo(x, y + Math.sin(x * 0.015 + rng() * 6) * 4)
        ctx.stroke()
      }
      break
    }
    case 'uranus': {
      drawBands(ctx, w, h, rng, ['#a8e2f2', '#9fd8ea', '#b0e8f5'], 6, 0.08)
      break
    }
    case 'neptune': {
      drawBands(ctx, w, h, rng, ['#2f4fae', '#27449c', '#3a5cc0', '#203a86', '#2a4aa4'], 10, 0.3)
      ctx.fillStyle = '#172c66'
      ctx.beginPath()
      ctx.ellipse(w * 0.66, h * 0.62, w * 0.028, h * 0.016, 0, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'pluto': {
      fill(ctx, w, h, '#d8c3a4')
      const tones = ['#c0a884', '#e2d0b2', '#b39773']
      for (let i = 0; i < 34; i++) {
        ctx.fillStyle = tones[Math.floor(rng() * tones.length)]
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, (0.02 + rng() * 0.06) * w, (0.012 + rng() * 0.04) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = 'rgba(245,238,225,0.85)'
      ctx.beginPath()
      ctx.ellipse(w * 0.5, h * 0.42, w * 0.065, h * 0.045, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(245,238,225,0.65)'
      ctx.beginPath()
      ctx.ellipse(w * 0.57, h * 0.43, w * 0.035, h * 0.028, 0, 0, Math.PI * 2)
      ctx.fill()
      drawCraters(ctx, w, h, rng, 60, 3)
      break
    }
    case 'europa': {
      fill(ctx, w, h, '#eef1f8')
      for (let i = 0; i < 30; i++) {
        const x = rng() * w
        const y = rng() * h
        ctx.strokeStyle = rgba('#a4825e', 0.1 + rng() * 0.22)
        ctx.lineWidth = 0.8 + rng() * 1.7
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.bezierCurveTo(
          x + (rng() * 2 - 1) * w * 0.05, y + (rng() * 2 - 1) * h * 0.05,
          x + (rng() * 2 - 1) * w * 0.09, y + (rng() * 2 - 1) * h * 0.09,
          x + (rng() * 2 - 1) * w * 0.15, y + (rng() * 2 - 1) * h * 0.12
        )
        ctx.stroke()
      }
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = rgba('#b8926b', 0.05 + rng() * 0.08)
        ctx.beginPath()
        ctx.arc(rng() * w, rng() * h, 2 + rng() * 10, 0, Math.PI * 2)
        ctx.fill()
      }
      drawCraters(ctx, w, h, rng, 14, 3)
      break
    }
    case 'titan': {
      fill(ctx, w, h, '#e5a05e')
      for (let i = 0; i < 30; i++) {
        const y = rng() * h
        ctx.strokeStyle = rgba(rng() > 0.5 ? '#f2bc82' : '#c07e42', 0.08 + rng() * 0.11)
        ctx.lineWidth = 3 + rng() * 6
        ctx.beginPath()
        ctx.moveTo(0, y)
        for (let x = 0; x <= w; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.01 + rng() * 10) * 6)
        ctx.stroke()
      }
      for (let i = 0; i < 18; i++) {
        const y = rng() < 0.5 ? h * (0.05 + rng() * 0.12) : h * (0.83 + rng() * 0.12)
        ctx.fillStyle = rgba('#8a5a2e', 0.14 + rng() * 0.1)
        ctx.beginPath()
        ctx.ellipse(rng() * w, y, (0.02 + rng() * 0.05) * w, (0.01 + rng() * 0.03) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'sun': {
      fill(ctx, w, h, '#ffe08a')
      for (let i = 0; i < 2400; i++) {
        const a = 0.04 + rng() * 0.32
        const col = rng() > 0.5 ? '255,246,200' : '250,190,80'
        ctx.fillStyle = `rgba(${col},${a})`
        ctx.beginPath()
        ctx.arc(rng() * w, rng() * h, 1 + rng() * 4.5, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let i = 0; i < 9; i++) {
        const x = rng() * w
        const y = h * (0.2 + rng() * 0.6)
        const rw = (0.02 + rng() * 0.03) * w
        ctx.fillStyle = 'rgba(190,110,30,0.5)'
        ctx.beginPath()
        ctx.ellipse(x, y, rw, rw * 0.7, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(120,60,10,0.65)'
        ctx.beginPath()
        ctx.ellipse(x + rw * 0.1, y + rw * 0.05, rw * 0.5, rw * 0.42, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    default:
      fill(ctx, w, h, '#8891a0')
  }
}

const CANVAS_CACHE = {}

export function getPlanetCanvas(id, w = 512, h = 256) {
  if (!CANVAS_CACHE[id]) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    drawPlanet(ctx, w, h, id)
    CANVAS_CACHE[id] = canvas
  }
  return CANVAS_CACHE[id]
}

export function getPlanetTextureData(id, w = 512, h = 256) {
  const canvas = getPlanetCanvas(id, w, h)
  return canvas.getContext('2d').getImageData(0, 0, w, h).data
}