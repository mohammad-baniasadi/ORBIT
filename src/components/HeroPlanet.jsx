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
  float swirl = fbm(vec3(q * 2.2, t * 0.04)) - 0.5;
  float bands = fbm(vec3(r * 14.0 + swirl * 2.0, q.y * 0.6, 4.2));
  float gaps = smoothstep(0.26, 0.42, abs(fract(r * 2.6 + swirl) - 0.5));
  return clamp(bands * 1.35 - 0.28, 0.0, 1.0) * gaps;
}

float starLayer(vec2 p, float t) {
  vec2 g = floor(p);
  vec2 f = fract(p);
  float h = hash(vec3(g, 7.31));
  vec2 sp = vec2(hash(vec3(g, 1.7)), hash(vec3(g, 3.9)));
  float d = length(f - sp);
  float m = smoothstep(0.10, 0.0, d);
  float tw = 0.55 + 0.45 * sin(t * (0.8 + h * 2.2) + h * 40.0);
  return step(0.93, h) * m * tw;
}

void main() {
  float t = u_time;
  vec2 uvRaw = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);

  // deep space background (canvas is fully opaque -> identical on every GPU)
  vec3 col = mix(
    vec3(0.016, 0.023, 0.051),
    vec3(0.043, 0.058, 0.135),
    uvRaw.y * 0.5 + 0.5
  );
  float neb = fbm(vec3(uvRaw * 2.1, 1.7 + t * 0.004));
  col += vec3(0.055, 0.035, 0.115) * pow(neb, 2.3) * 0.95;
  float border = max(abs(uvRaw.x), abs(uvRaw.y));
  col = mix(col, vec3(0.019, 0.027, 0.051), smoothstep(0.30, 0.50, border));

  // twinkling starfield
  float aspect = u_res.x / u_res.y;
  float st = starLayer(uvRaw * vec2(aspect, 1.0) * 11.0 + 3.0, t) * 0.75;
  st += starLayer(uvRaw * vec2(aspect, 1.0) * 26.0 + 9.0, t * 1.3) * 0.40;
  col += vec3(0.72, 0.76, 0.95) * st * (1.0 - smoothstep(0.34, 0.48, border));

  // ---- scene space (zoomed out so sphere + ring + halo never touch the frame)
  float Z = 1.35;
  vec2 uv = uvRaw * Z;

  // decorative dashed orbit ellipse outside the ring
  float ca = cos(-0.23);
  float sa = sin(-0.23);
  vec2 oq = vec2(ca * (uv.x - 0.05) - sa * (uv.y + 0.02), sa * (uv.x - 0.05) + ca * (uv.y + 0.02));
  float ok = length(oq / vec2(1.85, 0.66));
  float oang = atan(oq.y, oq.x);
  float dash = step(fract(oang * 18.0 / PI + t * 0.006), 0.62);
  float strokeM = smoothstep(0.020, 0.0, abs(ok - 1.0));
  col += vec3(0.48, 0.36, 0.98) * strokeM * dash * 0.16;

  vec3 ro = vec3(0.0, 0.06, 3.1);
  vec3 rd = normalize(vec3(uv, -1.75));

  // tilted ring plane through the origin
  float tiltX = -0.40;
  float tiltZ = 0.22;
  mat3 rxm = mat3(1.0, 0.0, 0.0, 0.0, cos(tiltX), sin(tiltX), 0.0, -sin(tiltX), cos(tiltX));
  mat3 rzm = mat3(cos(tiltZ), sin(tiltZ), 0.0, -sin(tiltZ), cos(tiltZ), 0.0, 0.0, 0.0, 1.0);
  vec3 e1 = rzm * rxm * vec3(1.0, 0.0, 0.0);
  vec3 e2 = rzm * rxm * vec3(0.0, 1.0, 0.0);
  vec3 nrm = normalize(cross(e1, e2));

  vec2 sph = sphIntersect(ro, rd, 1.0);
  float tSph = sph.x > 0.0 ? sph.x : (sph.y > 0.0 ? sph.y : -1.0);

  // ring segment closer than the planet (the far side hides behind the disk)
  float denom = dot(rd, nrm);
  if (abs(denom) > 1e-4) {
    float tRing = -dot(ro, nrm) / denom;
    if (tRing > 0.0 && (tSph < 0.0 || tRing < tSph)) {
      vec3 pr = ro + rd * tRing;
      vec2 q = vec2(dot(pr, e1), dot(pr, e2));
      float r = length(q);
      float rin = 1.25;
      float rout = 1.56;
      if (r > rin && r < rout) {
        float edgeIn = smoothstep(rin, rin + 0.07, r);
        float edgeOut = 1.0 - smoothstep(rout - 0.16, rout, r);
        float bands = ringBands(r, q, t);
        float shade2D = clamp(dot(normalize(q), normalize(vec2(-0.55, 0.72))) * 0.5 + 0.5, 0.0, 1.0);
        vec3 rc = mix(vec3(0.20, 0.15, 0.46), vec3(0.62, 0.55, 0.96), bands);
        rc += vec3(0.13, 0.26, 0.44) * pow(shade2D, 2.0) * 0.45;
        float ra = bands * edgeIn * edgeOut * 0.50 * (0.38 + 0.62 * shade2D);
        col = mix(col, rc, clamp(ra, 0.0, 1.0));
      }
    }
  }

  // ---- planet body
  if (tSph > 0.0) {
    vec3 pos = ro + rd * tSph;
    vec3 nor = normalize(pos);

    float lat = nor.y;
    float lon = atan(nor.z, nor.x);

    // multi-layer gas texture: latitude structure + two drifting cloud decks
    float warpA = fbm(vec3(nor.xz * 1.15, lat * 1.6) + vec3(t * 0.009, 0.0, 0.0));
    float flow = lon + t * 0.042;
    float bandWave = sin(lat * 8.6 + warpA * 3.1 + flow * 1.15);
    float structN = fbm(vec3(flow * 1.1 + warpA * 1.7, lat * 4.6, 2.7));
    float b = structN * 0.68 + bandWave * 0.24 + 0.5;
    b = b * 0.5 + 0.5 * fbm(vec3(lat * 2.2 + warpA * 0.8, lon * 0.35, 5.1));

    float cloudSlow = fbm(vec3(flow * 1.9 + warpA * 1.3, lat * 7.5, 6.1) + vec3(t * 0.021, 0.0, 0.0));
    float cloudFast = fbm(vec3(flow * 3.1 - warpA * 0.9, lat * 11.0, 8.4) + vec3(-t * 0.033, 0.0, 0.0));
    float clouds = cloudSlow * 0.65 + cloudFast * 0.35;

    vec3 deep = vec3(0.070, 0.050, 0.240);
    vec3 indigo = vec3(0.160, 0.110, 0.460);
    vec3 violet = vec3(0.420, 0.270, 0.900);
    vec3 lav = vec3(0.720, 0.650, 1.000);
    vec3 ice = vec3(0.360, 0.660, 0.980);

    vec3 surf = mix(deep, indigo, smoothstep(0.12, 0.50, b));
    surf = mix(surf, violet, smoothstep(0.44, 0.74, b));
    surf = mix(surf, lav, smoothstep(0.70, 0.94, b) * 0.82);
    surf = mix(surf, ice, smoothstep(0.78, 1.0, b) * smoothstep(0.10, 0.55, lat + 0.35) * 0.30);
    surf += (clouds - 0.5) * vec3(0.16, 0.14, 0.22);
    surf = clamp(surf, vec3(0.0), vec3(0.86, 0.85, 1.0));

    // volumetric lighting: wrapped key light, colored night side, limb darkening
    vec3 L = normalize(vec3(-0.44, 0.60, 0.67));
    float dL = dot(nor, L);
    float diff = max(dL, 0.0);
    float wrapTerm = smoothstep(-0.32, 0.45, dL);

    vec3 day = surf * (0.17 + 1.02 * diff);
    vec3 night = surf * vec3(0.16, 0.14, 0.34) + deep * 0.08;
    vec3 lit = mix(night, day, wrapTerm);

    float ndv = max(dot(nor, -rd), 0.0);
    lit *= mix(0.70, 1.0, pow(ndv, 0.38));

    float spec = pow(max(dot(reflect(-L, nor), -rd), 0.0), 42.0);
    lit += vec3(0.90, 0.88, 1.0) * spec * 0.30 * wrapTerm;

    float fres = pow(1.0 - ndv, 2.6);
    vec3 rimCol = mix(vec3(0.58, 0.44, 1.0), vec3(0.34, 0.70, 1.0), nor.y * 0.5 + 0.5);
    lit += rimCol * fres * (0.36 + 0.85 * wrapTerm);

    lit = clamp(lit, vec3(0.0), vec3(0.97, 0.96, 1.0));

    float edge = smoothstep(0.0, 0.030, ndv);
    col = mix(col, lit, edge);
  }

  // atmospheric halo just outside the limb (rays that miss the sphere)
  if (tSph < 0.0) {
    float limbR = 0.42;
    float dLimb = max(length(uv) - limbR, 0.0);
    float halo = exp(-dLimb * dLimb * 30.0);
    vec3 hc = mix(vec3(0.42, 0.32, 0.95), vec3(0.22, 0.55, 0.90), uvRaw.y * 0.5 + 0.5);
    col += hc * halo * 0.30;
  }

  gl_FragColor = vec4(col, 1.0);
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
        alpha: false,
        antialias: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
      }) ||
      canvas.getContext('experimental-webgl', {
        alpha: false,
        antialias: true,
      })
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
    gl.clearColor(0.019, 0.027, 0.051, 1)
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

  // opaque-canvas self check: the disc area must contain clearly non-background pixels
  const selfCheck = () => {
    if (!running || !canvas.isConnected) return
    try {
      const px = new Uint8Array(4)
      const w = canvas.width
      const h = canvas.height
      const pts = [
        [0.5, 0.46],
        [0.38, 0.42],
        [0.62, 0.58],
        [0.5, 0.34],
        [0.44, 0.62],
      ]
      let solid = 0
      for (let i = 0; i < pts.length; i += 1) {
        gl.readPixels(
          Math.round(w * pts[i][0]),
          Math.round(h * pts[i][1]),
          1,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          px
        )
        const dist =
          Math.abs(px[0] - 5) + Math.abs(px[1] - 7) + Math.abs(px[2] - 13)
        if (px[2] > 70 || dist > 60) solid += 1
      }
      if (solid < 2) failToFallback()
    } catch {
      /* readback unsupported here - keep rendering */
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
