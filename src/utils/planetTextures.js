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

/* ---------- procedural moon textures ---------- */

const MOON_TONES = {
  earth: ['#c4c8cf', '#8b939e'],
  mars: ['#a8988d', '#7c6b5d'],
  jupiter: ['#c8b495', '#9a7f58'],
  saturn: ['#d9cfb6', '#a99a7d'],
  uranus: ['#b7d9df', '#8fb9c2'],
  neptune: ['#9fb3c9', '#6e8aa8'],
  pluto: ['#cbbaa0', '#a08b6e'],
}

const MOON_LOOKS = {
  'phobos-mars': { kind: 'rocky', base: '#9b9188', patch: '#5c5148', craters: 60, maxR: 8 },
  'deimos-mars': { kind: 'rocky', base: '#b3a99f', patch: '#75695e', craters: 26, maxR: 6 },
  'io-jupiter': { kind: 'volcanic', base: '#e5c86a', patch: '#b98a34', craters: 12, maxR: 8 },
  'ganymede-jupiter': { kind: 'rocky', base: '#b2a58f', patch: '#6d5f4c', craters: 80, maxR: 9 },
  'callisto-jupiter': { kind: 'rocky', base: '#8c8072', patch: '#4c443b', craters: 190, maxR: 9 },
  'enceladus-saturn': { kind: 'ice', base: '#f4f8fb', patch: '#d8e2ea', craters: 6, maxR: 4 },
  'mimas-saturn': { kind: 'ice', base: '#edf2f6', patch: '#cdd6de', craters: 3, maxR: 18 },
  'tethys-saturn': { kind: 'ice', base: '#e6ebef', patch: '#c8d1d8', craters: 18, maxR: 8 },
  'dione-saturn': { kind: 'ice', base: '#e2e8ec', patch: '#c0cbd2', craters: 20, maxR: 6 },
  'rhea-saturn': { kind: 'ice', base: '#dde3e8', patch: '#b6c2cb', craters: 30, maxR: 7 },
  'iapetus-saturn': { kind: 'twoTone', base: '#e6e0d2', dark: '#3b352c', craters: 30, maxR: 7 },
  'hyperion-saturn': { kind: 'sponge', base: '#b99982', patch: '#8a6f5d', craters: 70, maxR: 9 },
  'phoebe-saturn': { kind: 'dark', base: '#5a5550', patch: '#3a3632', craters: 60, maxR: 8 },
  'janus-saturn': { kind: 'ice', base: '#d9e0e6', patch: '#b3bfc9', craters: 22, maxR: 6 },
  'epimetheus-saturn': { kind: 'ice', base: '#d7dee4', patch: '#b2bec8', craters: 20, maxR: 6 },
  'pandora-saturn': { kind: 'ice', base: '#d5dde3', patch: '#adb9c4', craters: 18, maxR: 6 },
  'prometheus-saturn': { kind: 'ice', base: '#d3dbe2', patch: '#abb8c3', craters: 18, maxR: 6 },
  'pan-saturn': { kind: 'ice', base: '#e2e7ec', patch: '#c3cdd5', craters: 8, maxR: 5 },
  'daphnis-saturn': { kind: 'ice', base: '#e0e5ea', patch: '#bfc9d2', craters: 10, maxR: 5 },
  'ariel-uranus': { kind: 'ice', base: '#d4dade', patch: '#aeb8c0', craters: 40, maxR: 7 },
  'miranda-uranus': { kind: 'ice', base: '#ccd3d8', patch: '#9aa6ae', craters: 20, maxR: 10 },
  'oberon-uranus': { kind: 'rocky', base: '#8d8d90', patch: '#5d5d61', craters: 70, maxR: 9 },
  'titania-uranus': { kind: 'rocky', base: '#9b9ba0', patch: '#6f6f76', craters: 50, maxR: 8 },
  'umbriel-uranus': { kind: 'dark', base: '#6f6b68', patch: '#4b4846', craters: 30, maxR: 8 },
  'nereid-neptune': { kind: 'rocky', base: '#a7a49e', patch: '#7c7871', craters: 45, maxR: 8 },
  'proteus-neptune': { kind: 'dark', base: '#64605c', patch: '#423f3c', craters: 40, maxR: 8 },
  'triton-neptune': { kind: 'ice', base: '#f0dce2', patch: '#c9a4b4', craters: 8, maxR: 6 },
  'charon-pluto': { kind: 'redCap', base: '#b6b0aa', patch: '#7d7772', craters: 40, maxR: 8 },
  'hydra-pluto': { kind: 'ice', base: '#cfd6db', patch: '#a8b3bc', craters: 20, maxR: 6 },
  'nix-pluto': { kind: 'rocky', base: '#b5ada3', patch: '#8c8277', craters: 30, maxR: 7 },
  'kerberos-pluto': { kind: 'rocky', base: '#a9a19a', patch: '#7e756d', craters: 30, maxR: 7 },
  'styx-pluto': { kind: 'rocky', base: '#b0a9a2', patch: '#857d76', craters: 20, maxR: 6 },
}

function drawMoonTexture(ctx, w, h, look, id) {
  const rng = mulberry32(id.length * 1000 + (id.charCodeAt(0) || 0) * 31)
  switch (look.kind) {
    case 'volcanic': {
      fill(ctx, w, h, look.base)
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = rgba('#f5e6a8', 0.06 + rng() * 0.1)
        ctx.beginPath()
        ctx.arc(rng() * w, rng() * h, 6 + rng() * 22, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = rgba('#4a2f1e', 0.35 + rng() * 0.3)
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, (0.02 + rng() * 0.05) * w, (0.012 + rng() * 0.03) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = rgba(rng() > 0.5 ? '#ffffff' : '#d96a3a', 0.05 + rng() * 0.1)
        ctx.beginPath()
        ctx.arc(rng() * w, rng() * h, 3 + rng() * 10, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'ice': {
      fill(ctx, w, h, look.base)
      for (let i = 0; i < 26; i++) {
        const y = rng() * h
        ctx.strokeStyle = rgba(look.patch || '#d8e2ea', 0.08 + rng() * 0.16)
        ctx.lineWidth = 0.8 + rng() * 1.6
        ctx.beginPath()
        ctx.moveTo(-10, y)
        ctx.bezierCurveTo(w * 0.3, y + (rng() * 2 - 1) * 18, w * 0.7, y + (rng() * 2 - 1) * 18, w + 10, y)
        ctx.stroke()
      }
      drawCraters(ctx, w, h, rng, look.craters, look.maxR)
      break
    }
    case 'twoTone': {
      fill(ctx, w, h, look.base)
      ctx.fillStyle = look.dark
      ctx.beginPath()
      ctx.ellipse(w * 0.28, h * 0.5, w * 0.42, h * 0.58, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(0,0,0,0.18)'
      ctx.beginPath()
      ctx.ellipse(w * 0.62, h * 0.5, w * 0.28, h * 0.5, 0, 0, Math.PI * 2)
      ctx.fill()
      drawCraters(ctx, w, h, rng, look.craters, look.maxR)
      break
    }
    case 'dark': {
      fill(ctx, w, h, look.base)
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = rgba(look.patch || '#3a3632', 0.3)
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, (0.03 + rng() * 0.07) * w, (0.02 + rng() * 0.04) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      drawCraters(ctx, w, h, rng, look.craters, look.maxR)
      break
    }
    case 'redCap': {
      fill(ctx, w, h, look.base)
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.18)
      g.addColorStop(0, '#7a3b2e')
      g.addColorStop(1, 'rgba(122,59,46,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h * 0.18)
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = rgba(look.patch || '#7d7772', 0.25)
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, (0.03 + rng() * 0.07) * w, (0.02 + rng() * 0.04) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      drawCraters(ctx, w, h, rng, look.craters, look.maxR)
      break
    }
    case 'sponge': {
      fill(ctx, w, h, look.base)
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = rgba(look.patch || '#8a6f5d', 0.12 + rng() * 0.16)
        ctx.beginPath()
        ctx.arc(rng() * w, rng() * h, 4 + rng() * 16, 0, Math.PI * 2)
        ctx.fill()
      }
      drawCraters(ctx, w, h, rng, look.craters, look.maxR)
      break
    }
    case 'rocky':
    default: {
      fill(ctx, w, h, look.base)
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = rgba(look.patch || '#8b939e', 0.22 + rng() * 0.12)
        ctx.beginPath()
        ctx.ellipse(rng() * w, rng() * h, (0.04 + rng() * 0.09) * w, (0.02 + rng() * 0.05) * w, rng() * Math.PI, 0, Math.PI * 2)
        ctx.fill()
      }
      drawCraters(ctx, w, h, rng, look.craters, look.maxR)
    }
  }
}

const CANVAS_CACHE = {}

export function getPlanetCanvas(id, w = 512, h = 256) {
  if (!CANVAS_CACHE[id]) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    drawPlanet(ctx, w, h, id)
    CANVAS_CACHE[id] = canvas
  }
  return CANVAS_CACHE[id]
}

export function getPlanetTextureData(id, w = 512, h = 256) {
  const canvas = getPlanetCanvas(id, w, h)
  if (!canvas) return null
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  return ctx.getImageData(0, 0, w, h).data
}

const MOON_CACHE = {}

// Moons that also exist as named worlds in the planet catalog — render them with
// the exact same texture the 3D corridor and mission orbs use, so the look is
// identical on every page.
const MOON_TEXTURE_ALIASES = {
  'moon-earth': 'moon',
  'europa-jupiter': 'europa',
  'titan-saturn': 'titan',
}

export function getMoonTextureData(moon, w = 512, h = 256) {
  const alias = MOON_TEXTURE_ALIASES[moon.id]
  if (alias) return getPlanetTextureData(alias, w, h)
  const key = `moon:${moon.id}`
  if (!MOON_CACHE[key]) {
    const tones = MOON_TONES[moon.planetId] || MOON_TONES.earth
    const look = MOON_LOOKS[moon.id] || {
      kind: 'rocky',
      base: tones[0],
      patch: tones[1],
      craters: 60,
      maxR: 8,
    }
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    drawMoonTexture(ctx, w, h, look, moon.id)
    MOON_CACHE[key] = ctx.getImageData(0, 0, w, h).data
  }
  return MOON_CACHE[key]
}