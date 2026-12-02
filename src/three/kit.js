// Shared building blocks for the product stories: math, textures, tubes, the liquid shader,
// splash droplets, glass, and paper labels.
import * as THREE from 'three'

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, k) => a + (b - a) * k
export const span = (x, a, b) => clamp((x - a) / (b - a), 0, 1)
export const smooth = (a, b, x) => { const k = span(x, a, b); return k * k * (3 - 2 * k) }
export const rnd = (a, b) => a + Math.random() * (b - a)
export const v2 = (arr) => arr.map(([x, y]) => new THREE.Vector2(x, y))

// Catmull-Rom through keyframes: continuous velocity, no stop-start at each key.
export function spline(K, x) {
  const n = K.length
  if (x <= K[0].p) return K[0].v.slice()
  if (x >= K[n - 1].p) return K[n - 1].v.slice()
  let i = 0
  while (i < n - 2 && x > K[i + 1].p) i++
  const k = (x - K[i].p) / (K[i + 1].p - K[i].p)
  const P0 = K[Math.max(i - 1, 0)].v, P1 = K[i].v, P2 = K[i + 1].v, P3 = K[Math.min(i + 2, n - 1)].v
  const k2 = k * k, k3 = k2 * k
  return P1.map((_, j) => 0.5 * (2 * P1[j] + (-P0[j] + P2[j]) * k + (2 * P0[j] - 5 * P1[j] + 4 * P2[j] - P3[j]) * k2 + (-P0[j] + 3 * P1[j] - 3 * P2[j] + P3[j]) * k3))
}

export function makeTexFactory(renderer, list) {
  const aniso = renderer.capabilities.getMaxAnisotropy()
  return (w, h, draw, srgb = true) => {
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    draw(c.getContext('2d'), w, h)
    const tx = new THREE.CanvasTexture(c)
    if (srgb) tx.colorSpace = THREE.SRGBColorSpace
    tx.anisotropy = aniso
    list.push(tx)
    return tx
  }
}

// Streaks along a tube so a scrolling offset reads as flowing liquid.
export function flowTexture(tex, base, streak) {
  const tx = tex(256, 64, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h)
    g.fillStyle = streak
    for (let i = 0; i < 40; i++) { g.globalAlpha = 0.2 + Math.random() * 0.4; g.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 90, 1 + Math.random() * 3) }
    g.globalAlpha = 1
  })
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping
  tx.repeat.set(5, 1)
  return tx
}

export function taperTube(curve, seg, radius, rad, f) {
  const geo = new THREE.TubeGeometry(curve, seg, radius, rad, false)
  const pos = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3()
  for (let j = 0; j <= seg; j++) {
    curve.getPointAt(j / seg, c)
    const k = f(j / seg)
    for (let i = 0; i <= rad; i++) {
      const idx = j * (rad + 1) + i
      v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(k).add(c)
      pos.setXYZ(idx, v.x, v.y, v.z)
    }
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}

// Show only the part of a tube between tail and head (0..1 along its length).
export function revealTube(mesh, seg, rad, head, tail) {
  const a = Math.floor(tail * seg), b = Math.floor(head * seg)
  mesh.visible = b > a
  if (mesh.visible) mesh.geometry.setDrawRange(a * rad * 6, (b - a) * rad * 6)
}

export function glassMaterial(extra = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.3, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.05, side: THREE.DoubleSide, ...extra,
  })
}

/* ---------- liquid surface: ripples, stirring vortex, pigment blooming into a blend ---------- */
const LIQ_VERT = /* glsl */ `
uniform float uTime;
uniform float uStir;
uniform vec4 uImp[6];
varying vec2 vP;
varying vec3 vWP;
varying vec3 vN;
float hgt(vec2 p) {
  float r = length(p);
  float a = atan(p.y, p.x);
  float h = 0.004 * sin(r * 16.0 - uTime * 1.4) + 0.003 * sin(p.x * 9.0 + uTime * 0.9) * cos(p.y * 7.0 - uTime * 0.7);
  h += uStir * (-0.07 * exp(-r * r * 5.0) + 0.014 * sin(a * 3.0 + r * 9.0 - uTime * 4.5));
  for (int i = 0; i < 6; i++) {
    vec4 im = uImp[i];
    float age = uTime - im.z;
    if (im.w > 0.0 && age > 0.0 && age < 3.5) {
      float d = distance(p, im.xy);
      float front = age * 0.55;
      float mask = 1.0 - smoothstep(front - 0.05, front + 0.05, d);
      h += im.w * 0.03 * sin(d * 30.0 - age * 10.0) * exp(-age * 1.3) * exp(-d * 1.8) * mask;
    }
  }
  return h * (1.0 - smoothstep(0.86, 1.0, r));
}
void main() {
  vec2 p = position.xy;
  float e = 0.012;
  float h = hgt(p);
  float hx = hgt(p + vec2(e, 0.0)) - hgt(p - vec2(e, 0.0));
  float hy = hgt(p + vec2(0.0, e)) - hgt(p - vec2(0.0, e));
  vec3 nL = normalize(vec3(-hx / (2.0 * e), -hy / (2.0 * e), 1.0));
  vP = p;
  vec4 wp = modelMatrix * vec4(p, h, 1.0);
  vWP = wp.xyz;
  vN = normalize(mat3(modelMatrix) * nL);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`
const LIQ_FRAG = /* glsl */ `
uniform float uTime;
uniform float uStir;
uniform float uMix;
uniform float uGloss;
uniform vec3 uMilk;
uniform vec3 uBlend;
uniform vec3 uLight;
uniform vec4 uFr[12];
uniform vec3 uFrCol[12];
varying vec2 vP;
varying vec3 vWP;
varying vec3 vN;
void main() {
  float r = length(vP);
  float a = atan(vP.y, vP.x);
  float sa = a + uStir * 5.0 * (1.0 - r) + uTime * uStir * 1.1;
  vec3 pc = vec3(0.0);
  float pa = 0.0;
  for (int i = 0; i < 12; i++) {
    vec4 f = uFr[i];
    if (f.w > 0.001) {
      float d = distance(vP, f.xy);
      float g = exp(-(d * d) / max(f.z * f.z, 0.0001)) * f.w;
      pc += uFrCol[i] * g;
      pa += g;
    }
  }
  vec3 pig = pa > 0.0001 ? pc / pa : uMilk;
  float amt = clamp(pa, 0.0, 1.0);
  float bands = 0.5 + 0.5 * sin(sa * 4.0 + r * 12.0);
  amt *= mix(1.0, 0.25 + 1.1 * bands, clamp(uStir, 0.0, 1.0));
  vec3 col = mix(uMilk, pig, clamp(amt, 0.0, 1.0) * 0.9);
  col = mix(col, uBlend, uMix);
  col *= 0.985 + 0.015 * sin(r * 24.0 + a * 3.0 + uTime * 0.3);
  vec3 N = normalize(vN);
  vec3 L = normalize(uLight);
  vec3 V = normalize(cameraPosition - vWP);
  vec3 Hv = normalize(L + V);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, Hv), 0.0), 120.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 lit = col * (0.95 + 0.6 * diff) + vec3(spec * uGloss + fres * 0.08);
  lit *= mix(1.0, 0.84, smoothstep(0.8, 1.0, r));
  gl_FragColor = vec4(lit, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createLiquid({ base, blend, gloss = 0.55 }) {
  const FR_N = 12, IMP_N = 6
  const u = {
    uTime: { value: 0 }, uStir: { value: 0 }, uMix: { value: 0 }, uGloss: { value: gloss },
    uMilk: { value: new THREE.Color(base) }, uBlend: { value: new THREE.Color(blend) },
    uLight: { value: new THREE.Vector3(3.2, 7.5, 4.6).normalize() },
    uImp: { value: Array.from({ length: IMP_N }, () => new THREE.Vector4(0, 0, -99, 0)) },
    uFr: { value: Array.from({ length: FR_N }, () => new THREE.Vector4(0, 0, 0.1, 0)) },
    uFrCol: { value: Array.from({ length: FR_N }, () => new THREE.Color(1, 1, 1)) },
  }
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.0001, 1, 128, 48),
    new THREE.ShaderMaterial({ uniforms: u, vertexShader: LIQ_VERT, fragmentShader: LIQ_FRAG }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.visible = false
  let cur = 0
  return {
    mesh, u, slots: FR_N,
    impact(ux, uy, strength, t) { u.uImp.value[cur].set(ux, uy, t, strength); cur = (cur + 1) % IMP_N },
    pigment(i, x, y, sigma, w) { u.uFr.value[i].set(x, y, sigma, w) },
    color(i, hex) { u.uFrCol.value[i].set(hex) },
  }
}

/* ---------- splash droplets: real-time ballistic, caught by whatever surface the scene says ---------- */
export function createSplash(scene, material, n = 140) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), material, n)
  mesh.frustumCulled = false
  scene.add(mesh)
  const pool = Array.from({ length: n }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 0.02 }))
  const o = new THREE.Object3D()
  for (let i = 0; i < n; i++) { o.scale.setScalar(1e-5); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix) }
  let cur = 0
  return {
    spawn(x, y, z, count, power, size) {
      for (let k = 0; k < count; k++) {
        const s = pool[cur]; cur = (cur + 1) % n
        const a = Math.random() * Math.PI * 2, sp = (0.25 + Math.random() * 0.75) * power
        s.p.set(x + Math.cos(a) * 0.03, y, z + Math.sin(a) * 0.03)
        s.v.set(Math.cos(a) * sp * 0.55, (0.8 + Math.random() * 0.8) * power, Math.sin(a) * sp * 0.55)
        s.life = 0.6 + Math.random() * 0.5
        s.s = size * (0.5 + Math.random() * 0.8)
      }
    },
    // caught(p, v) -> true when a droplet has fallen back into a surface
    update(dt, caught) {
      for (let i = 0; i < n; i++) {
        const s = pool[i]
        let k = 0
        if (s.life > 0) {
          s.life -= dt
          s.v.y -= 5.2 * dt
          s.p.addScaledVector(s.v, dt)
          if (caught && s.v.y < 0 && caught(s.p)) s.life = 0
          if (s.life > 0) k = s.s * Math.min(1, s.life * 6)
        }
        o.position.copy(s.p)
        o.scale.setScalar(Math.max(k, 1e-5))
        o.updateMatrix()
        mesh.setMatrixAt(i, o.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}

/* ---------- paper label, redrawn once the web fonts arrive ---------- */
// palette: optional colours of what went into the mix; drawn as a soft wash, edge bands and a key of dots
export function makeLabel(renderer, textures, { top, name, bottom, accent = '#6f8466', palette }, isDisposed) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024; canvas.height = 512
  const spaced = (g, s, cx, y, sp) => {
    const chars = [...s], ws = chars.map((ch) => g.measureText(ch).width)
    let x = cx - (ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1)) / 2
    g.textAlign = 'left'
    chars.forEach((ch, i) => { g.fillText(ch, x, y); x += ws[i] + sp })
  }
  const draw = () => {
    const g = canvas.getContext('2d'), w = 1024, h = 512
    g.fillStyle = '#f7f1e7'; g.fillRect(0, 0, w, h)
    if (palette && palette.length) {
      // watercolour wash: one soft bloom per ingredient, kept pale so the type stays readable
      palette.forEach((c, i) => {
        const x = ((i + 0.5) / palette.length) * w, y = i % 2 ? h * 0.82 : h * 0.18
        const rg = g.createRadialGradient(x, y, 10, x, y, w * 0.42)
        rg.addColorStop(0, c + '38'); rg.addColorStop(1, c + '00')
        g.fillStyle = rg; g.fillRect(0, 0, w, h)
      })
      const band = g.createLinearGradient(0, 0, w, 0)
      palette.forEach((c, i) => band.addColorStop(palette.length === 1 ? 0 : i / (palette.length - 1), c))
      g.fillStyle = band
      g.fillRect(0, 0, w, 22); g.fillRect(0, h - 22, w, 22)
    }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(120,100,80,${(Math.random() * 0.04).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5) }
    g.strokeStyle = 'rgba(29,36,32,.55)'; g.lineWidth = 2; g.strokeRect(36, 36, w - 72, h - 72)
    g.strokeStyle = 'rgba(29,36,32,.22)'; g.lineWidth = 1; g.strokeRect(48, 48, w - 96, h - 96)
    g.fillStyle = '#1d2420'
    g.font = '700 24px Manrope, Arial, sans-serif'
    spaced(g, top, w / 2, 150, 8)
    g.font = '400 172px "Instrument Serif", Georgia, serif'
    g.textAlign = 'center'; g.fillText(name, w / 2, 330)
    g.fillStyle = accent; g.fillRect(w / 2 - 28, 362, 56, 2)
    g.fillStyle = 'rgba(29,36,32,.75)'; g.font = '600 22px Manrope, Arial, sans-serif'
    spaced(g, bottom, w / 2, 420, 7)
    if (palette && palette.length) {
      const gap = 30, x0 = w / 2 - (gap * (palette.length - 1)) / 2
      palette.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(x0 + i * gap, 98, 9, 0, Math.PI * 2); g.fill() })
    }
  }
  draw()
  const tx = new THREE.CanvasTexture(canvas)
  tx.colorSpace = THREE.SRGBColorSpace
  tx.anisotropy = renderer.capabilities.getMaxAnisotropy()
  textures.push(tx)
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load('400 172px "Instrument Serif"'), document.fonts.load('700 24px Manrope')])
      .then(() => { if (!isDisposed()) { draw(); tx.needsUpdate = true } })
      .catch(() => {})
  }
  return tx
}
