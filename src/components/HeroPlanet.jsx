import { useEffect, useRef } from 'react'

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

const FRAG = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;

const float PI = 3.14159265;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec3(11.7, 5.3, 7.1);
    a *= 0.52;
  }
  return v;
}

vec2 sphIntersect(vec3 ro, vec3 rd, float ra) {
  float b = dot(ro, rd);
  float c = dot(ro, ro) - ra * ra;
  float h = b * b - c;
  if (h < 0.0) return vec2(-1.0);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}

float ringBands(float r, vec2 q, float t) {
  float swirl = fbm(vec3(q * 2.2, t * 0.05)) - 0.5;
  float bands = fbm(vec3(r * 16.0 + swirl * 2.4, q.y * 0.6, 4.2));
  float gaps = smoothstep(0.32, 0.44, abs(fract(r * 3.1 + swirl) - 0.5));
  return clamp(bands * 1.5 - 0.25, 0.0, 1.0) * gaps;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  float t = u_time;

  vec3 ro = vec3(0.0, 0.06, 3.1);
  vec3 rd = normalize(vec3(uv, -1.75));

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  // ---- ring geometry (tilted plane through origin) ----
  float tiltX = -0.40;
  float tiltZ = 0.22;
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(tiltX), sin(tiltX), 0.0, -sin(tiltX), cos(tiltX));
  mat3 rz = mat3(cos(tiltZ), sin(tiltZ), 0.0, -sin(tiltZ), cos(tiltZ), 0.0, 0.0, 0.0, 1.0);
  vec3 e1 = rz * rx * vec3(1.0, 0.0, 0.0);
  vec3 e2 = rz * rx * vec3(0.0, 1.0, 0.0);
  vec3 nrm = normalize(cross(e1, e2));

  vec2 sph = sphIntersect(ro, rd, 1.0);
  float tSph = sph.x > 0.0 ? sph.x : (sph.y > 0.0 ? sph.y : -1.0);

  float denom = dot(rd, nrm);
  bool ringDrawn = false;
  if (abs(denom) > 1e-4) {
    float tRing = -dot(ro, nrm) / denom;
    if (tRing > 0.0 && (tSph < 0.0 || tRing < tSph)) {
      vec3 pr = ro + rd * tRing;
      vec2 q = vec2(dot(pr, e1), dot(pr, e2));
      float r = length(q);
      float rin = 1.38;
      float rout = 2.15;
      if (r > rin && r < rout) {
        float edgeIn = smoothstep(rin, rin + 0.09, r);
        float edgeOut = 1.0 - smoothstep(rout - 0.28, rout, r);
        float bands = ringBands(r, q, t);
        float shade2D = clamp(dot(normalize(q), normalize(vec2(-0.55, 0.72))) * 0.5 + 0.5, 0.0, 1.0);
        vec3 rc = mix(vec3(0.23, 0.16, 0.52), vec3(0.66, 0.58, 0.98), bands);
        rc += vec3(0.16, 0.34, 0.55) * pow(shade2D, 2.0) * 0.55;
        float ra = bands * edgeIn * edgeOut * 0.62 * (0.35 + 0.65 * shade2D);
        col = rc * ra;
        alpha = ra;
        ringDrawn = true;
      }
    }
  }

  // ---- planet ----
  if (tSph > 0.0) {
    vec3 pos = ro + rd * tSph;
    vec3 nor = normalize(pos);

    float lat = nor.y;
    float lon = atan(nor.z, nor.x);

    float warp = fbm(vec3(nor.xz * 1.4, lat * 2.0) + vec3(t * 0.010, 0.0, 0.0));
    float flow = lon + t * 0.055;
    float bands = fbm(vec3(flow * 1.35 + warp * 1.9, lat * 7.5, 2.7));
    bands += 0.42 * sin(lat * 19.0 + warp * 4.2 + flow * 1.6);
    bands = bands * 0.5 + 0.5;

    vec3 deep = vec3(0.055, 0.045, 0.22);
    vec3 violet = vec3(0.36, 0.24, 0.86);
    vec3 lav = vec3(0.76, 0.70, 1.0);
    vec3 ice = vec3(0.32, 0.68, 0.96);

    vec3 surf = mix(deep, violet, smoothstep(0.18, 0.56, bands));
    surf = mix(surf, lav, smoothstep(0.60, 0.88, bands));
    surf = mix(surf, ice, smoothstep(0.80, 1.0, bands) * smoothstep(0.15, 0.5, lat + 0.4) * 0.35);

    vec3 L = normalize(vec3(-0.48, 0.58, 0.66));
    float dl = dot(nor, L);
    float diff = clamp(dl, 0.0, 1.0);
    float term = smoothstep(-0.08, 0.34, dl);

    vec3 lit = surf * (0.14 + 1.12 * diff);
    lit = mix(deep * 0.85, lit, term);

    float spec = pow(clamp(dot(reflect(-L, nor), -rd), 0.0, 1.0), 26.0);
    lit += vec3(0.85, 0.82, 1.0) * spec * 0.35 * term;

    float fres = pow(1.0 - max(dot(nor, -rd), 0.0), 2.4);
    vec3 rimCol = mix(vec3(0.62, 0.44, 1.0), vec3(0.30, 0.74, 0.98), nor.y * 0.5 + 0.5);
    lit += rimCol * fres * (0.55 + 0.75 * term);

    float edge = smoothstep(0.0, 0.028, dot(nor, -rd));

    col = mix(col, lit, edge);
    alpha = mix(alpha, 1.0, edge);
    ringDrawn = false;
  }

  if (!ringDrawn && tSph < 0.0) {
    float rr = length(uv * vec2(1.0, 1.0));
    float halo = exp(-pow(max(rr - 0.995, 0.0), 2.0) * 26.0);
    vec3 hc = mix(vec3(0.42, 0.32, 0.95), vec3(0.22, 0.55, 0.90), uv.y * 0.5 + 0.5);
    col += hc * halo * 0.34;
    alpha = max(alpha, halo * 0.34);
  }

  gl_FragColor = vec4(col * alpha, alpha);
}
`

function compile(gl, type, src) {
  const sh = gl.createShader(type)
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) || 'shader compile failed')
  }
  return sh
}

function initPlanet(wrap, canvas) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let gl = null
  try {
    gl =
      canvas.getContext('webgl', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        preserveDrawingBuffer: true,
      }) || canvas.getContext('experimental-webgl', { alpha: true })
  } catch {
    gl = null
  }
  if (!gl) throw new Error('webgl-unavailable')

  let raf = 0
  let checkRaf = 0
  let running = true
  let visible = true
  let last = performance.now()
  let simT = reduced ? 34.0 : 21.0

  const prog = gl.createProgram()
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) || 'link failed')
  }
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )
  const loc = gl.getAttribLocation(prog, 'a_pos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const uRes = gl.getUniformLocation(prog, 'u_res')
  const uTime = gl.getUniformLocation(prog, 'u_time')

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uRes, canvas.width, canvas.height)
  }

  const draw = () => {
    gl.uniform1f(uTime, simT)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const tick = (now) => {
    if (!running) return
    if (!canvas.isConnected) {
      running = false
      return
    }
    const dt = Math.min(now - last, 100)
    last = now
    if (visible && !document.hidden) simT += dt / 1000
    wrap.dataset.simt = simT.toFixed(1)
    draw()
    raf = requestAnimationFrame(tick)
  }

  wrap.classList.add('is-live')
  resize()

  const ro = new ResizeObserver(() => {
    resize()
    draw()
  })
  ro.observe(canvas)

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  io.observe(wrap)

  const failToFallback = () => {
    running = false
    cancelAnimationFrame(raf)
    cancelAnimationFrame(checkRaf)
    try {
      ro.disconnect()
    } catch {
      /* noop */
    }
    try {
      io.disconnect()
    } catch {
      /* noop */
    }
    try {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas)
    } catch {
      /* noop */
    }
    wrap.classList.remove('is-live')
    wrap.classList.add('is-fallback')
    try {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      /* noop */
    }
  }

  const selfCheck = () => {
    if (!running || !canvas.isConnected) return
    try {
      const px = new Uint8Array(4)
      const w = canvas.width
      const h = canvas.height
      const pts = [
        [0.5, 0.5],
        [0.38, 0.42],
        [0.62, 0.58],
        [0.5, 0.32],
        [0.44, 0.64],
      ]
      let solid = 0
      for (let i = 0; i < pts.length; i += 1) {
        px[0] = 0
        px[1] = 0
        px[2] = 0
        px[3] = 0
        gl.readPixels(
          Math.round(w * pts[i][0]),
          Math.round(h * pts[i][1]),
          1,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          px
        )
        if (px[3] > 180) solid += 1
      }
      if (solid < 2) failToFallback()
    } catch {
      /* sampling unsupported on this driver - keep the render */
    }
  }

  draw()
  checkRaf = requestAnimationFrame(() => {
    checkRaf = requestAnimationFrame(() => {
      draw()
      selfCheck()
    })
  })

  if (reduced) {
    draw()
  } else {
    raf = requestAnimationFrame(tick)
  }

  return () => {
    running = false
    cancelAnimationFrame(raf)
    cancelAnimationFrame(checkRaf)
    try {
      ro.disconnect()
    } catch {
      /* noop */
    }
    try {
      io.disconnect()
    } catch {
      /* noop */
    }
    try {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      /* noop */
    }
  }
}

export function HeroPlanet() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return undefined

    let cleanup = null
    try {
      cleanup = initPlanet(wrap, canvas)
    } catch {
      try {
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas)
      } catch {
        /* noop */
      }
      wrap.classList.remove('is-live')
      wrap.classList.add('is-fallback')
      return undefined
    }
    return () => {
      try {
        if (cleanup) cleanup()
      } catch {
        /* noop */
      }
    }
  }, [])

  return (
    <div className="hero__planet hero-planet" ref={wrapRef}>
      <span className="hero-planet__body" aria-hidden="true" />
      <canvas className="hero-planet__canvas" ref={canvasRef} aria-hidden="true" />
      <span className="hero-planet__atmo" aria-hidden="true" />
      <span className="hero__chip hero__chip--tl">
        SOL
        <b>8 planets</b>
      </span>
      <span className="hero__chip hero-planet__chip-br">
        FEED
        <b>Live</b>
      </span>
    </div>
  )
}
