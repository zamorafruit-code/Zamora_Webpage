import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { LogoMark } from './Logo.jsx'

/* Scroll ranges (0..1 of the story section) for each caption. */
const CHAPTERS = [
  {
    r: [0, 0.075], hero: true, play: true, eyebrow: 'Zamora · Soursop & Milk Elixir',
    title: <>Where soursop<br />meets <em>milk.</em></>,
    body: 'A daily skin elixir made the old way: Zamora milk folded with ripe soursop. Scroll to watch one bottle come together.',
  },
  {
    r: [0.09, 0.285], eyebrow: '01 — The milk',
    title: <>Zamora milk,<br /><em>poured slow.</em></>,
    body: "From the Zamora breed, prized since Cleopatra's milk baths. Rich in lactoferrin, amino acids, omega 3 & 6 and natural retinol.",
  },
  {
    r: [0.305, 0.48], eyebrow: '02 — The soursop',
    title: <>Ripe soursop,<br /><em>cut fresh.</em></>,
    body: 'Creamy soursop flesh brings vitamin C and antioxidants that brighten tired skin and help defend it from everyday damage.',
  },
  {
    r: [0.5, 0.645], eyebrow: '03 — The blend',
    title: <>Folded into<br /><em>one elixir.</em></>,
    body: "Stirred until soursop and milk turn into one silky cream, with nutrients close to your skin's own, ready to absorb.",
  },
  {
    r: [0.665, 0.825], eyebrow: '04 — The bottle',
    title: <>Poured fresh<br /><em>into glass.</em></>,
    body: 'The blend flows straight into the bottle and is sealed under the dropper, ready for your daily ritual.',
  },
  {
    r: [0.85, 1.01], eyebrow: 'Zamora', cta: true,
    title: <>Your daily<br /><em>glow, bottled.</em></>,
    body: 'Smoother skin in seven days. Brighter, more even skin in a month.',
  },
]

const STEPS = [
  { label: 'Milk', r: [0.08, 0.3] },
  { label: 'Soursop', r: [0.3, 0.5] },
  { label: 'Blend', r: [0.5, 0.66] },
  { label: 'Bottle', r: [0.66, 0.845] },
  { label: 'Glow', r: [0.845, 1.01] },
]

const QUALITIES = [['smooth', 'Smooth'], ['high', 'High'], ['ultra', 'Ultra']]

/* Liquid surface: ripples, a stirring vortex, fruit flesh clouding in and swirling into the blend. */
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
  vec3 lit = col * (0.95 + 0.6 * diff) + vec3(spec * 0.55 + fres * 0.08);
  lit *= mix(1.0, 0.84, smoothstep(0.8, 1.0, r));
  gl_FragColor = vec4(lit, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export default function Story() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return undefined

    let disposed = false
    let raf = 0
    const cleanups = []
    const fail = (err) => {
      // Never white-screen: fall back to a static hero and log the cause.
      console.error('[Zamora story] 3D scene disabled:', err)
      disposed = true
      cancelAnimationFrame(raf)
      stage.classList.add('no-gl', 'ready')
    }

    try {
      /* ---------- helpers ---------- */
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
      const lerp = (a, b, k) => a + (b - a) * k
      const span = (x, a, b) => clamp((x - a) / (b - a), 0, 1)
      const smooth = (a, b, x) => { const k = span(x, a, b); return k * k * (3 - 2 * k) }
      const easeIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
      const easeOut = (k) => 1 - Math.pow(1 - k, 3)
      const rnd = (a, b) => a + Math.random() * (b - a)
      const v2 = (arr) => arr.map(([x, y]) => new THREE.Vector2(x, y))
      // Catmull-Rom through camera keys: continuous velocity, no stop-start at each key.
      const spline = (K, x) => {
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

      const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const COARSE = window.matchMedia('(pointer: coarse)').matches
      const NARROW = window.matchMedia('(max-width: 820px)').matches
      const $$ = (s) => [...stage.querySelectorAll(s)]

      /* ---------- renderer ---------- */
      const canvas = document.createElement('canvas')
      canvas.className = 'story-canvas'
      stage.prepend(canvas)
      cleanups.push(() => canvas.remove())

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
      cleanups.push(() => { renderer.dispose(); renderer.forceContextLoss() })
      renderer.setClearColor(0x000000, 0)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.12 // keeps ceramic and milk reading white against the ivory page
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.localClippingEnabled = true

      const dpr = () => window.devicePixelRatio || 1
      const PRESETS = {
        smooth: { pr: () => Math.min(dpr(), 1.25), shadow: 1024 },
        high: { pr: () => Math.min(dpr(), 2), shadow: 2048 },
        ultra: { pr: () => Math.min(Math.max(dpr(), 2), 2.5), shadow: 4096 },
      }
      let quality = COARSE ? 'smooth' : 'high'
      let manual = false
      try {
        const saved = window.localStorage.getItem('zamora-quality')
        if (saved && PRESETS[saved]) { quality = saved; manual = true }
      } catch (e) { /* storage blocked */ }

      let W = Math.max(1, stage.clientWidth)
      let H = Math.max(1, stage.clientHeight)
      renderer.setPixelRatio(PRESETS[quality].pr())
      renderer.setSize(W, H, false)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100)
      const frameCamera = () => {
        camera.aspect = W / H
        // Leave room for the captions: subject sits right on desktop, higher on phones.
        if (W > 820) camera.setViewOffset(W, H, -W * 0.13, 0, W, H)
        else camera.setViewOffset(W, H, 0, H * 0.15, W, H)
        camera.updateProjectionMatrix()
      }
      frameCamera()

      /* ---------- environment + light ---------- */
      const pmrem = new THREE.PMREMGenerator(renderer)
      const room = new RoomEnvironment(renderer)
      const envRT = pmrem.fromScene(room, 0.04)
      scene.environment = envRT.texture
      room.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose() })
      cleanups.push(() => { envRT.dispose(); pmrem.dispose() })

      scene.add(new THREE.HemisphereLight(0xfff8f0, 0xe9dccd, 0.55))
      const key = new THREE.DirectionalLight(0xfff2e4, 2.4)
      key.position.set(3.2, 7.5, 4.6)
      key.target.position.set(0.4, 0.4, 0)
      key.castShadow = true
      key.shadow.mapSize.set(PRESETS[quality].shadow, PRESETS[quality].shadow)
      key.shadow.camera.near = 2; key.shadow.camera.far = 18
      key.shadow.camera.left = -4; key.shadow.camera.right = 4
      key.shadow.camera.top = 4; key.shadow.camera.bottom = -4
      key.shadow.camera.updateProjectionMatrix()
      key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025
      scene.add(key, key.target)
      const rim = new THREE.DirectionalLight(0xffe4d6, 0.9)
      rim.position.set(-5, 3.5, -3)
      scene.add(rim)

      /* ---------- textures ---------- */
      const textures = []
      const canvasTex = (w, h, draw, srgb = true) => {
        const c = document.createElement('canvas'); c.width = w; c.height = h
        draw(c.getContext('2d'), w, h)
        const tx = new THREE.CanvasTexture(c)
        if (srgb) tx.colorSpace = THREE.SRGBColorSpace
        tx.anisotropy = renderer.capabilities.getMaxAnisotropy()
        textures.push(tx)
        return tx
      }

      const stoneTex = canvasTex(1024, 512, (g, w, h) => {
        g.fillStyle = '#efe5d8'; g.fillRect(0, 0, w, h)
        for (let i = 0; i < 160; i++) {
          g.fillStyle = `rgba(${(178 + Math.random() * 40) | 0},${(156 + Math.random() * 36) | 0},${(126 + Math.random() * 34) | 0},${(0.05 + Math.random() * 0.12).toFixed(3)})`
          g.fillRect(0, Math.random() * h, w, 1 + Math.random() * 5)
        }
        for (let i = 0; i < 1100; i++) {
          g.fillStyle = `rgba(140,116,90,${(0.05 + Math.random() * 0.12).toFixed(3)})`
          g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 0.5 + Math.random() * 1.3, 0, 0, Math.PI * 2); g.fill()
        }
      })
      stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping
      stoneTex.repeat.set(3, 1)

      /* soursop skin: mottled green with the areole pattern each spine grows from */
      const SKIN_COLS = 20, SKIN_ROWS = 13
      const skinTex = canvasTex(1024, 512, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h)
        gr.addColorStop(0, '#6c9440'); gr.addColorStop(0.5, '#5e8a36'); gr.addColorStop(1, '#4f7a2d')
        g.fillStyle = gr; g.fillRect(0, 0, w, h)
        for (let i = 0; i < 700; i++) {
          g.fillStyle = Math.random() < 0.5
            ? `rgba(150,180,90,${(Math.random() * 0.18).toFixed(3)})`
            : `rgba(40,70,25,${(Math.random() * 0.18).toFixed(3)})`
          g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 30, 4 + Math.random() * 18, Math.random() * 3, 0, Math.PI * 2); g.fill()
        }
        for (let r = 0; r < SKIN_ROWS; r++) for (let c = 0; c < SKIN_COLS; c++) {
          const x = ((c + (r % 2) * 0.5) / SKIN_COLS) * w, y = ((r + 0.5) / SKIN_ROWS) * h
          g.strokeStyle = 'rgba(45,72,26,0.35)'; g.lineWidth = 2
          g.beginPath(); g.ellipse(x, y, (w / SKIN_COLS) * 0.42, (h / SKIN_ROWS) * 0.42, 0, 0, Math.PI * 2); g.stroke()
          g.fillStyle = 'rgba(190,205,120,0.35)'; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill()
        }
      })
      const skinBump = canvasTex(1024, 512, (g, w, h) => {
        g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h)
        for (let r = 0; r < SKIN_ROWS; r++) for (let c = 0; c < SKIN_COLS; c++) {
          const x = ((c + (r % 2) * 0.5) / SKIN_COLS) * w, y = ((r + 0.5) / SKIN_ROWS) * h
          const rg = g.createRadialGradient(x, y, 1, x, y, (w / SKIN_COLS) * 0.45)
          rg.addColorStop(0, '#d0d0d0'); rg.addColorStop(1, 'rgba(122,122,122,0)')
          g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, (w / SKIN_COLS) * 0.45, (h / SKIN_ROWS) * 0.45, 0, 0, Math.PI * 2); g.fill()
        }
      }, false)

      /* soursop shape: broad near the stem, tapering to the tip */
      const SN = 26
      const sourProfile = Array.from({ length: SN }, (_, i) => {
        const s = i / (SN - 1)
        const r = 0.25 * Math.pow(Math.sin(Math.PI * Math.pow(s, 1.3)), 0.7) * (0.8 + 0.25 * s)
        return new THREE.Vector2(r, 0.64 * s - 0.32)
      })

      /* cut face: cream flesh, fibres, glossy black seeds, green rind */
      const faceTex = canvasTex(512, 656, (g, w, h) => {
        const X = (x) => ((x + 0.25) / 0.5) * w
        const Y = (y) => (1 - (y + 0.32) / 0.64) * h
        g.fillStyle = '#f1e9d1'; g.fillRect(0, 0, w, h)
        const cx = X(0), top = Y(0.24), bot = Y(-0.24)
        for (let i = 0; i < 420; i++) {
          const yy = top + Math.random() * (bot - top)
          const dir = Math.random() < 0.5 ? -1 : 1
          g.strokeStyle = `rgba(214,200,160,${(0.12 + Math.random() * 0.2).toFixed(3)})`
          g.lineWidth = 1 + Math.random() * 2
          g.beginPath(); g.moveTo(cx, yy)
          g.quadraticCurveTo(cx + dir * w * 0.2, yy + rnd(-20, 20), cx + dir * w * rnd(0.3, 0.5), yy + rnd(-40, 40))
          g.stroke()
        }
        const cg = g.createLinearGradient(cx - 14, 0, cx + 14, 0)
        cg.addColorStop(0, 'rgba(250,246,234,0)'); cg.addColorStop(0.5, 'rgba(250,246,234,0.9)'); cg.addColorStop(1, 'rgba(250,246,234,0)')
        g.fillStyle = cg; g.fillRect(cx - 14, top, 28, bot - top)
        ;[[-0.12, 0.12], [0.1, 0.16], [-0.06, 0.0], [0.13, -0.02], [-0.12, -0.12], [0.07, -0.16], [0.02, 0.22], [-0.02, -0.23], [0.15, 0.06]].forEach(([sx, sy]) => {
          const x = X(sx), y = Y(sy)
          g.save(); g.translate(x, y); g.rotate(sx > 0 ? 0.35 : -0.35)
          g.fillStyle = 'rgba(226,214,180,0.9)'; g.beginPath(); g.ellipse(0, 0, 21, 13, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = '#17120d'; g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); g.fill()
          g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-4, -3, 6, 2.5, -0.3, 0, Math.PI * 2); g.fill()
          g.restore()
        })
        const outline = (scale) => {
          g.beginPath()
          sourProfile.forEach((p, i) => { const x = X(p.x * scale), y = Y(p.y * (scale > 0.99 ? 1 : 0.97)); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y) })
          for (let i = SN - 2; i >= 1; i--) g.lineTo(X(-sourProfile[i].x * scale), Y(sourProfile[i].y * (scale > 0.99 ? 1 : 0.97)))
          g.closePath()
        }
        outline(0.93); g.strokeStyle = 'rgba(232,234,198,0.9)'; g.lineWidth = 8; g.stroke()
        outline(1); g.strokeStyle = '#5c8834'; g.lineWidth = 26; g.stroke()
      })

      /* glossy soursop leaf with midrib and veins */
      const leafTex = canvasTex(128, 256, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, w, 0)
        gr.addColorStop(0, '#2b5520'); gr.addColorStop(0.5, '#3a6b2a'); gr.addColorStop(1, '#2b5520')
        g.fillStyle = gr; g.fillRect(0, 0, w, h)
        g.strokeStyle = 'rgba(140,180,95,0.75)'; g.lineWidth = 3
        g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke()
        g.strokeStyle = 'rgba(120,165,80,0.4)'; g.lineWidth = 1.5
        for (let y = 22; y < h - 10; y += 18) {
          g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w * 0.75, y - 8, w, y - 22); g.stroke()
          g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w * 0.25, y - 8, 0, y - 22); g.stroke()
        }
      })

      const flowTex = (base, streak) => {
        const tx = canvasTex(256, 64, (g, w, h) => {
          g.fillStyle = base; g.fillRect(0, 0, w, h)
          g.fillStyle = streak
          for (let i = 0; i < 40; i++) { g.globalAlpha = 0.2 + Math.random() * 0.4; g.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 90, 1 + Math.random() * 3) }
          g.globalAlpha = 1
        })
        tx.wrapS = tx.wrapT = THREE.RepeatWrapping
        tx.repeat.set(5, 1)
        return tx
      }

      /* ---------- materials ---------- */
      const stone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.8, metalness: 0, envMapIntensity: 0.55 })
      const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xfdfaf5, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.1, envMapIntensity: 0.85, side: THREE.DoubleSide })
      const gold = new THREE.MeshStandardMaterial({ color: 0xc9a466, metalness: 1, roughness: 0.3, envMapIntensity: 1.1 })
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, thickness: 0.3, ior: 1.5,
        clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.05,
        attenuationColor: new THREE.Color('#f3ead8'), attenuationDistance: 3, side: THREE.DoubleSide,
      })
      const frosted = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, transmission: 1, thickness: 0.4, ior: 1.5, envMapIntensity: 0.9, side: THREE.DoubleSide })
      const milkMat = new THREE.MeshPhysicalMaterial({ color: 0xfdfaf4, roughness: 0.28, clearcoat: 0.35, clearcoatRoughness: 0.2, envMapIntensity: 0.7, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') })
      const milkStreamMat = new THREE.MeshPhysicalMaterial({ map: flowTex('#fbf7f0', '#ffffff'), roughness: 0.25, clearcoat: 0.4, envMapIntensity: 0.7 })
      const ribbonMat = new THREE.MeshPhysicalMaterial({ map: flowTex('#ece2c6', '#f8f3e3'), roughness: 0.28, clearcoat: 0.45, envMapIntensity: 0.75 })
      const creamMat = new THREE.MeshPhysicalMaterial({ color: 0xf4ecda, roughness: 0.6, sheen: 0.3, sheenColor: new THREE.Color('#ffffff') })
      const silicone = new THREE.MeshPhysicalMaterial({ color: 0xa8b79a, roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#e9f0e1'), envMapIntensity: 0.6 })
      const skinMat = new THREE.MeshPhysicalMaterial({ map: skinTex, bumpMap: skinBump, bumpScale: 0.8, roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.5, side: THREE.DoubleSide })
      const spineMat = new THREE.MeshStandardMaterial({ color: 0xb4c06a, roughness: 0.55 })
      const faceMat = new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') })
      const fleshMat = new THREE.MeshPhysicalMaterial({ color: 0xf2ead5, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff') })
      const seedMat = new THREE.MeshPhysicalMaterial({ color: 0x15110d, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 })
      const leafMat = new THREE.MeshPhysicalMaterial({ map: leafTex, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide })
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x6b5434, roughness: 0.8 })

      const TOP = 0.35 // pedestal surface

      /* ---------- pedestal + shadow catcher ---------- */
      {
        const t1 = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.6, 0.18, 96), stone)
        t1.position.set(0.4, 0.09, 0)
        const t2 = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.17, 96), stone)
        t2.position.set(0.4, 0.265, 0)
        ;[t1, t2].forEach((m) => { m.castShadow = true; m.receiveShadow = true; scene.add(m) })
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.15 }))
        ground.rotation.x = -Math.PI / 2
        ground.receiveShadow = true
        scene.add(ground)
      }

      /* ---------- mixing bowl ---------- */
      const bowl = new THREE.Group()
      bowl.position.set(-0.35, TOP, 0)
      scene.add(bowl)
      {
        const pts = []
        const N = 24
        for (let i = 0; i <= N; i++) { const th = (i / N) * Math.PI / 2; pts.push([1.08 * Math.sin(th), 0.7 - 0.62 * Math.cos(th)]) }
        pts.push([1.11, 0.726])
        for (let i = N; i >= 0; i--) { const th = 0.38 + (i / N) * (Math.PI / 2 - 0.38); pts.push([1.14 * Math.sin(th), 0.7 - 0.7 * Math.cos(th)]) }
        pts.push([0.42, 0.0], [0, 0])
        const m = new THREE.Mesh(new THREE.LatheGeometry(v2(pts), 96), ceramic)
        m.castShadow = true; m.receiveShadow = true
        bowl.add(m)
        const lip = new THREE.Mesh(new THREE.TorusGeometry(1.125, 0.012, 8, 120), gold)
        lip.rotation.x = Math.PI / 2; lip.position.y = 0.722
        bowl.add(lip)
      }
      const innerR = (y) => { const c = clamp((0.7 - y) / 0.62, 0, 1); return 1.08 * Math.sqrt(1 - c * c) }

      /* ---------- liquid surface ---------- */
      const FR_N = 12, IMP_N = 6
      const liqU = {
        uTime: { value: 0 }, uStir: { value: 0 }, uMix: { value: 0 },
        uMilk: { value: new THREE.Color('#fbf6ee') }, uBlend: { value: new THREE.Color('#efe6cd') },
        uLight: { value: new THREE.Vector3(3.2, 7.5, 4.6).normalize() },
        uImp: { value: Array.from({ length: IMP_N }, () => new THREE.Vector4(0, 0, -99, 0)) },
        uFr: { value: Array.from({ length: FR_N }, () => new THREE.Vector4(0, 0, 0.1, 0)) },
        uFrCol: { value: Array.from({ length: FR_N }, () => new THREE.Color(1, 1, 1)) },
      }
      const liquid = new THREE.Mesh(new THREE.RingGeometry(0.0001, 1, 128, 48), new THREE.ShaderMaterial({ uniforms: liqU, vertexShader: LIQ_VERT, fragmentShader: LIQ_FRAG }))
      liquid.rotation.x = -Math.PI / 2
      liquid.visible = false
      bowl.add(liquid)

      /* ---------- soursop models ---------- */
      const noiseK = (ph, y, half) => {
        const n = 0.035 * Math.sin(ph * 3 + y * 7) + 0.02 * Math.sin(ph * 7 - y * 11)
        return 1 + n * (half ? Math.abs(Math.sin(ph)) : 1) // halves keep a clean cut edge
      }
      const shellGeo = (segs, phiLen, half) => {
        const g = new THREE.LatheGeometry(sourProfile, segs, 0, phiLen)
        const pos = g.attributes.position
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
          const k = noiseK(Math.atan2(x, z), y, half)
          pos.setX(i, x * k); pos.setZ(i, z * k)
        }
        g.computeVertexNormals()
        return g
      }
      const skinFull = shellGeo(64, Math.PI * 2, false)
      const skinHalf = shellGeo(40, Math.PI, true)
      const faceGeo = (() => {
        const sh = new THREE.Shape()
        sourProfile.forEach((pt, i) => { if (i === 0) sh.moveTo(pt.x, pt.y); else sh.lineTo(pt.x, pt.y) })
        for (let i = SN - 2; i >= 1; i--) sh.lineTo(-sourProfile[i].x, sourProfile[i].y)
        const g = new THREE.ShapeGeometry(sh)
        const pos = g.attributes.position, uv = g.attributes.uv
        for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 0.25) / 0.5, (pos.getY(i) + 0.32) / 0.64)
        g.rotateY(-Math.PI / 2) // cut face sits in the plane the half-shell opens onto
        return g
      })()
      const spineGeo = (() => {
        const g = new THREE.ConeGeometry(0.013, 0.05, 6, 3)
        g.translate(0, 0.025, 0)
        const pos = g.attributes.position
        for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setZ(i, pos.getZ(i) - (0.35 * y * y) / 0.05) }
        g.computeVertexNormals()
        return g
      })()
      const UP = new THREE.Vector3(0, 1, 0), tP = new THREE.Vector3(), tN = new THREE.Vector3(), tS = new THREE.Vector3(), tQ = new THREE.Quaternion()
      const addSpines = (group, half) => {
        const cols = half ? 11 : SKIN_COLS
        const mats = []
        for (let j = 2; j < SN - 2; j++) {
          const a = sourProfile[j - 1], b = sourProfile[j + 1], c = sourProfile[j]
          let nr = b.y - a.y, ny = -(b.x - a.x)
          const l = Math.hypot(nr, ny) || 1
          nr /= l; ny /= l
          const off = (j % 2) * 0.5
          for (let i = 0; i < cols; i++) {
            const f = (i + off) / cols
            if (half && (f < 0.06 || f > 0.94)) continue
            const ph = f * (half ? Math.PI : Math.PI * 2)
            const k = noiseK(ph, c.y, half)
            const sx = Math.sin(ph), sz = Math.cos(ph)
            tP.set(c.x * k * sx, c.y, c.x * k * sz)
            tN.set(nr * sx, ny - 0.4, nr * sz).normalize() // soft spines droop toward the tip
            tQ.setFromUnitVectors(UP, tN)
            const sc = 0.75 + Math.random() * 0.55
            tS.set(sc, sc * (0.8 + Math.random() * 0.5), sc)
            mats.push(new THREE.Matrix4().compose(tP, tQ, tS))
          }
        }
        const im = new THREE.InstancedMesh(spineGeo, spineMat, mats.length)
        mats.forEach((m, i) => im.setMatrixAt(i, m))
        im.castShadow = true
        im.frustumCulled = false
        group.add(im)
      }
      const chunkGeo = (() => {
        let g = new THREE.IcosahedronGeometry(0.085, 3)
        g.deleteAttribute('normal'); g.deleteAttribute('uv')
        g = mergeVertices(g)
        const pos = g.attributes.position, v = new THREE.Vector3()
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i)
          const k = 1 + 0.16 * Math.sin(v.x * 40 + v.y * 23) * Math.cos(v.z * 31) + 0.08 * Math.sin(v.y * 70)
          v.multiplyScalar(k); v.y *= 0.82
          pos.setXYZ(i, v.x, v.y, v.z)
        }
        g.computeVertexNormals()
        return g
      })()
      const seedGeo = new THREE.SphereGeometry(0.026, 16, 10)
      const leafGeo = (() => {
        const g = new THREE.PlaneGeometry(0.2, 0.42, 8, 20)
        const pos = g.attributes.position
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i)
          const v = (y + 0.21) / 0.42
          const w = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.9)), 0.85) * (1 - 0.2 * v)
          const nx = (x / 0.1) * 0.095 * w
          pos.setXYZ(i, nx, y, Math.abs(nx) * 0.45 - 0.2 * y * y)
        }
        g.computeVertexNormals()
        return g
      })()
      const stemGeo = new THREE.CylinderGeometry(0.018, 0.024, 0.08, 8)
      const petioleGeo = new THREE.CylinderGeometry(0.006, 0.008, 0.05, 6)

      const MAKE = {
        whole: () => {
          const g = new THREE.Group()
          const m = new THREE.Mesh(skinFull, skinMat); m.castShadow = true
          const st = new THREE.Mesh(stemGeo, stemMat); st.position.y = 0.345; st.castShadow = true
          g.add(m, st)
          addSpines(g, false)
          return g
        },
        half: () => {
          const g = new THREE.Group()
          const m = new THREE.Mesh(skinHalf, skinMat); m.castShadow = true
          const f = new THREE.Mesh(faceGeo, faceMat); f.castShadow = true
          g.add(m, f)
          addSpines(g, true)
          return g
        },
        chunk: () => {
          const g = new THREE.Group()
          const m = new THREE.Mesh(chunkGeo, fleshMat); m.castShadow = true
          const s = new THREE.Mesh(seedGeo, seedMat)
          s.scale.set(1, 0.55, 0.7); s.position.set(0.05, 0.035, 0.04); s.rotation.set(0.4, 0.7, 0.2)
          g.add(m, s)
          return g
        },
        leaf: () => {
          const g = new THREE.Group()
          const m = new THREE.Mesh(leafGeo, leafMat); m.castShadow = true
          const pt = new THREE.Mesh(petioleGeo, stemMat); pt.position.y = -0.225
          g.add(m, pt)
          return g
        },
      }
      const KIND = {
        whole: { size: 0.25, scale: 1 },
        // floatOff: origin height vs. the milk surface; dep/ext: how far the piece reaches down / sideways
        half: { size: 0.22, scale: 0.62, pig: '#dfe0b4', amt: 1, floatOff: 0.006, dep: 0.17, ext: 0.22, flat: true },
        chunk: { size: 0.09, scale: 1, pig: '#eae0c0', amt: 0.95, floatOff: -0.035, dep: 0.11, ext: 0.1 },
        leaf: { size: 0.1, scale: 1, flutter: true },
      }
      // Everything that falls goes INTO the bowl and stays there: 3 cut halves + 9 pieces of flesh.
      // Hover cloud and landing spots use the golden angle for an even, natural spread.
      const BOWL_KINDS = NARROW
        ? ['half', 'chunk', 'chunk', 'half', 'chunk', 'chunk', 'half', 'chunk', 'chunk']
        : ['half', 'chunk', 'chunk', 'chunk', 'half', 'chunk', 'chunk', 'chunk', 'half', 'chunk', 'chunk', 'chunk']
      const layout = BOWL_KINDS.map((type, k) => {
        const n = BOWL_KINDS.length
        const ga = k * 2.39996
        const hr = 0.3 + 0.65 * Math.sqrt((k + 0.5) / n)
        const hero = [-0.35 + Math.cos(ga) * hr, 1.75 + ((k * 7) % 5) * 0.3, Math.sin(ga) * hr * 0.7]
        const lr = 0.46 * Math.sqrt((k + 0.5) / n)
        return [type, hero, [Math.cos(ga + 1.1) * lr, Math.sin(ga + 1.1) * lr]]
      })

      // Still-life by the bottle (never moves): a whole soursop, a cut half and two leaves.
      {
        const whole = MAKE.whole()
        whole.position.set(1.85, TOP + 0.26, -0.6); whole.rotation.set(0, 0.35, Math.PI / 2)
        const half = MAKE.half()
        half.scale.setScalar(0.85); half.position.set(2.25, TOP + 0.23, -0.02); half.rotation.set(0, -0.5, -Math.PI / 2)
        const leafA = MAKE.leaf()
        leafA.position.set(1.66, TOP + 0.02, -0.8); leafA.rotation.set(-Math.PI / 2, 0, 1.1)
        const leafB = MAKE.leaf()
        leafB.position.set(2.42, TOP + 0.02, -0.32); leafB.rotation.set(-Math.PI / 2, 0, -0.4)
        scene.add(whole, half, leafA, leafB)
      }
      const fruits = layout.map(([type, hero, dest], i) => {
        const kind = KIND[type]
        const obj = MAKE[type]()
        const onPedestal = !Array.isArray(dest)
        const d = {
          ...kind,
          hero: new THREE.Vector3(...hero),
          // while milk pours, the cloud drifts left so nothing crosses the stream or the bottle
          wait: new THREE.Vector3(hero[0] * 0.5 - 1.05, hero[1] + 0.3, hero[2] * 0.6 - 0.25),
          rest: onPedestal ? { pos: new THREE.Vector3(...dest.pos), rot: dest.rot } : null,
          lx: onPedestal ? 0 : dest[0], lz: onPedestal ? 0 : dest[1],
          a0: onPedestal ? 0 : Math.atan2(dest[1], dest[0]), r0: onPedestal ? 0 : Math.hypot(dest[0], dest[1]),
          t0: 0.315 + (i / layout.length) * 0.115,
          rx: rnd(-0.6, 0.6), ry: rnd(0, Math.PI * 2), rz: rnd(-0.6, 0.6), spin: rnd(2, 4) * (Math.random() < 0.5 ? -1 : 1),
          landed: false,
        }
        d.t1 = d.t0 + 0.042
        if (kind.pig) liqU.uFrCol.value[i].set(kind.pig)
        obj.userData = d
        obj.scale.setScalar(kind.scale)
        scene.add(obj)
        return obj
      })

      /* ---------- milk bottle that pours ---------- */
      const milkBottle = new THREE.Group()
      scene.add(milkBottle)
      const mbBody = new THREE.Group()
      mbBody.position.y = -1.05 // mouth sits at the group origin, so tilting pours from the mouth
      milkBottle.add(mbBody)
      mbBody.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.27, 0], [0.29, 0.02], [0.3, 0.06], [0.3, 0.55], [0.28, 0.66], [0.2, 0.8], [0.155, 0.9], [0.15, 0.98], [0.165, 1.0], [0.165, 1.05], [0.13, 1.05], [0.13, 0.97]]), 64), glassMat.clone()))
      const milkInner = new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0.03], [0.272, 0.03], [0.272, 0.55], [0.25, 0.64], [0, 0.64]]), 48), milkMat)
      milkInner.castShadow = true
      mbBody.add(milkInner)
      const MB_POUR = new THREE.Vector3(0.12, 2.1, 0.1)
      const MB_OUT = new THREE.Vector3(2.3, 4.7, 0.6)
      milkBottle.visible = false

      const taper = (geo, curve, seg, rad, f) => {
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
      }

      const STREAM_SEG = 90, STREAM_RAD = 12
      const streamCurve = new THREE.CatmullRomCurve3([
        MB_POUR.clone(),
        new THREE.Vector3(0.0, 1.98, 0.08),
        new THREE.Vector3(-0.14, 1.66, 0.05),
        new THREE.Vector3(-0.22, 1.15, 0.02),
        new THREE.Vector3(-0.25, TOP + 0.09, 0),
      ])
      const streamGeo = new THREE.TubeGeometry(streamCurve, STREAM_SEG, 0.03, STREAM_RAD, false)
      taper(streamGeo, streamCurve, STREAM_SEG, STREAM_RAD, (u) => lerp(1.25, 0.7, u))
      const stream = new THREE.Mesh(streamGeo, milkStreamMat)
      stream.visible = false
      scene.add(stream)

      /* ---------- splash droplets ---------- */
      const DROP_N = 140
      const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), milkMat, DROP_N)
      drops.frustumCulled = false
      scene.add(drops)
      const dp = Array.from({ length: DROP_N }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 0.02 }))
      const dObj = new THREE.Object3D()
      let dCur = 0
      const spawn = (x, y, z, n, power, size) => {
        for (let k = 0; k < n; k++) {
          const s = dp[dCur]; dCur = (dCur + 1) % DROP_N
          const a = Math.random() * Math.PI * 2, sp = (0.25 + Math.random() * 0.75) * power
          s.p.set(x + Math.cos(a) * 0.03, y, z + Math.sin(a) * 0.03)
          s.v.set(Math.cos(a) * sp * 0.55, (0.8 + Math.random() * 0.8) * power, Math.sin(a) * sp * 0.55)
          s.life = 0.6 + Math.random() * 0.5
          s.s = size * (0.5 + Math.random() * 0.8)
        }
      }

      /* ---------- the product: dropper bottle ---------- */
      const product = new THREE.Group()
      product.position.set(1.15, TOP, 0.1)
      scene.add(product)
      const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), TOP)
      const prodLiqMat = new THREE.MeshPhysicalMaterial({ color: 0xeee5cc, roughness: 0.35, clearcoat: 0.3, side: THREE.DoubleSide, clippingPlanes: [clipPlane], clipShadows: true })
      const prodTopMat = new THREE.MeshPhysicalMaterial({ color: 0xf1e9d3, roughness: 0.25, clearcoat: 0.5 })
      product.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.36, 0], [0.385, 0.022], [0.392, 0.06], [0.392, 0.86], [0.383, 0.925], [0.34, 0.99], [0.22, 1.05], [0.158, 1.085], [0.152, 1.18], [0.122, 1.18], [0.122, 1.06]]), 96), glassMat.clone()))
      const prodLiquid = new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0.03], [0.358, 0.03], [0.364, 0.06], [0.364, 0.84], [0.35, 0.9], [0.3, 0.955], [0, 0.955]]), 64), prodLiqMat)
      prodLiquid.castShadow = true
      prodLiquid.visible = false
      product.add(prodLiquid)
      const meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.362, 48), prodTopMat)
      meniscus.rotation.x = -Math.PI / 2
      meniscus.visible = false
      product.add(meniscus)

      const labelCanvas = document.createElement('canvas')
      labelCanvas.width = 1024; labelCanvas.height = 512
      const spaced = (g, s, cx, y, sp) => {
        const chars = [...s], ws = chars.map((ch) => g.measureText(ch).width)
        let x = cx - (ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1)) / 2
        g.textAlign = 'left'
        chars.forEach((ch, i) => { g.fillText(ch, x, y); x += ws[i] + sp })
      }
      const drawLabel = () => {
        const g = labelCanvas.getContext('2d'), w = 1024, h = 512
        g.fillStyle = '#f7f1e7'; g.fillRect(0, 0, w, h)
        for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(120,100,80,${(Math.random() * 0.04).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5) }
        g.strokeStyle = 'rgba(29,36,32,.55)'; g.lineWidth = 2; g.strokeRect(36, 36, w - 72, h - 72)
        g.strokeStyle = 'rgba(29,36,32,.22)'; g.lineWidth = 1; g.strokeRect(48, 48, w - 96, h - 96)
        g.fillStyle = '#1d2420'
        g.font = '700 24px Manrope, Arial, sans-serif'
        spaced(g, 'SOURSOP & MILK ELIXIR', w / 2, 150, 8)
        g.font = '400 172px "Instrument Serif", Georgia, serif'
        g.textAlign = 'center'; g.fillText('Zamora', w / 2, 330)
        g.fillStyle = '#6f8466'; g.fillRect(w / 2 - 28, 362, 56, 2)
        g.fillStyle = 'rgba(29,36,32,.75)'; g.font = '600 22px Manrope, Arial, sans-serif'
        spaced(g, 'NATURAL SKIN CARE', w / 2, 420, 7)
      }
      drawLabel()
      const labelTex = new THREE.CanvasTexture(labelCanvas)
      labelTex.colorSpace = THREE.SRGBColorSpace
      labelTex.anisotropy = renderer.capabilities.getMaxAnisotropy()
      textures.push(labelTex)
      if (document.fonts && document.fonts.load) {
        Promise.all([document.fonts.load('400 172px "Instrument Serif"'), document.fonts.load('700 24px Manrope')])
          .then(() => { if (!disposed) { drawLabel(); labelTex.needsUpdate = true } })
          .catch(() => {})
      }
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.397, 0.397, 0.46, 72, 1, true, -1.2, 2.4), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.85 }))
      label.position.y = 0.43
      label.castShadow = true
      product.add(label)

      const cap = new THREE.Group()
      product.add(cap)
      {
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.07, 48), gold); collar.position.y = 1.155
        const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.178, 0.24, 48), gold); shell.position.y = 1.3
        const bulb = new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.125, 0], [0.14, 0.05], [0.138, 0.17], [0.11, 0.26], [0.06, 0.305], [0, 0.312]]), 48), silicone); bulb.position.y = 1.42
        const pipette = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.017, 0.92, 16), glassMat.clone()); pipette.position.y = 0.7
        ;[collar, shell, bulb].forEach((m) => { m.castShadow = true })
        cap.add(collar, shell, bulb, pipette)
      }

      /* ---------- blend ribbon into the bottle ---------- */
      const RIB_SEG = 110, RIB_RAD = 12
      const ribbonCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.32, TOP + 0.36, 0),
        new THREE.Vector3(-0.12, TOP + 1.05, 0.05),
        new THREE.Vector3(0.3, TOP + 1.75, 0.1),
        new THREE.Vector3(0.85, TOP + 1.92, 0.12),
        new THREE.Vector3(1.13, TOP + 1.6, 0.1),
        new THREE.Vector3(1.15, TOP + 1.0, 0.1),
        new THREE.Vector3(1.15, TOP + 0.25, 0.1),
      ])
      const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, RIB_SEG, 0.042, RIB_RAD, false)
      taper(ribbonGeo, ribbonCurve, RIB_SEG, RIB_RAD, (u) => 1.15 - 0.35 * u)
      const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat)
      ribbon.visible = false
      scene.add(ribbon)

      /* ---------- jar, joins at the reveal ---------- */
      const jar = new THREE.Group()
      jar.position.set(1.95, TOP, 0.85)
      jar.visible = false
      scene.add(jar)
      {
        jar.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.44, 0], [0.468, 0.025], [0.48, 0.07], [0.48, 0.4], [0.462, 0.44], [0.4, 0.44], [0.4, 0.42]]), 72), frosted))
        const cream = new THREE.Mesh(new THREE.CylinderGeometry(0.395, 0.395, 0.38, 64), creamMat); cream.position.y = 0.22
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 72), gold); lid.position.y = 0.515
        ;[cream, lid].forEach((m) => { m.castShadow = true })
        jar.add(cream, lid)
      }

      /* ---------- floating motes for depth ---------- */
      const MOTE_N = NARROW ? 60 : 120
      const mPos = new Float32Array(MOTE_N * 3)
      const mSeed = Array.from({ length: MOTE_N }, () => ({ x: rnd(-3.5, 4.2), y: rnd(0.4, 4.4), z: rnd(-2.5, 2.5), s: rnd(0.05, 0.18), ph: rnd(0, 6.28) }))
      const moteGeo = new THREE.BufferGeometry()
      moteGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3))
      const spriteTex = canvasTex(64, 64, (g) => {
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64)
      })
      const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ size: 0.05, map: spriteTex, color: 0xd9b48c, transparent: true, opacity: 0.5, depthWrite: false }))
      motes.frustumCulled = false
      scene.add(motes)

      /* ---------- camera path ---------- */
      const CAM = [
        { p: 0.0, v: [0.9, 3.0, 7.9, 0.45, 1.2, 0, 30] },
        { p: 0.09, v: [0.3, 2.9, 6.2, 0.0, 1.15, 0, 30] },
        { p: 0.2, v: [-1.4, 2.5, 5.2, -0.2, 1.1, 0, 31] },
        { p: 0.3, v: [-0.9, 3.5, 4.3, -0.35, 0.8, 0, 32] },
        { p: 0.42, v: [0.5, 4.0, 3.7, -0.35, 0.7, 0, 33] },
        { p: 0.55, v: [-0.3, 4.7, 2.5, -0.35, 0.55, 0, 34] },
        { p: 0.665, v: [0.6, 3.1, 6.0, 0.45, 1.1, 0.05, 31] },
        { p: 0.76, v: [1.2, 2.7, 5.6, 0.55, 1.3, 0.05, 31] },
        { p: 0.875, v: [1.6, 1.8, 4.7, 1.2, 1.05, 0.15, 30] },
        { p: 1.0, v: [2.4, 1.85, 5.3, 1.55, 0.95, 0.4, 30] },
      ]

      /* ---------- DOM hooks ---------- */
      const chEls = $$('.story-ch')
      const chO = chEls.map(() => -1)
      const stepEls = $$('.story-steps li')
      let stepOn = -2
      const bar = stage.querySelector('.story-bar span')
      const hint = stage.querySelector('.story-hint')
      const qBtns = $$('[data-q]')
      const markQ = () => qBtns.forEach((b) => b.classList.toggle('on', b.getAttribute('data-q') === quality))
      const applyQ = (q) => {
        quality = q
        renderer.setPixelRatio(PRESETS[q].pr())
        renderer.setSize(W, H, false)
        const s = PRESETS[q].shadow
        if (key.shadow.mapSize.x !== s) {
          key.shadow.mapSize.set(s, s)
          if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null }
        }
        markQ()
      }
      const onQ = (e) => {
        manual = true
        applyQ(e.currentTarget.getAttribute('data-q'))
        try { window.localStorage.setItem('zamora-quality', quality) } catch (er) { /* storage blocked */ }
      }
      qBtns.forEach((b) => b.addEventListener('click', onQ))
      cleanups.push(() => qBtns.forEach((b) => b.removeEventListener('click', onQ)))
      markQ()

      const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
      const onPointer = (e) => { pointer.x = (e.clientX / window.innerWidth) * 2 - 1; pointer.y = (e.clientY / window.innerHeight) * 2 - 1 }
      if (!COARSE) {
        window.addEventListener('pointermove', onPointer, { passive: true })
        cleanups.push(() => window.removeEventListener('pointermove', onPointer))
      }

      /* ---------- per-frame choreography ---------- */
      let p = 0, t = 0
      let impCur = 0, lastStreamImp = -1
      const camTarget = new THREE.Vector3()
      const addImpact = (ux, uy, str) => { liqU.uImp.value[impCur].set(ux, uy, t, str); impCur = (impCur + 1) % IMP_N }

      const update = (dt, quiet) => {
        /* camera */
        const c = spline(CAM, p)
        const amb = REDUCED ? 0 : 1
        pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 3))
        pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 3))
        camera.position.set(
          c[0] + pointer.sx * 0.18 * amb + Math.sin(t * 0.27) * 0.03 * amb,
          c[1] - pointer.sy * 0.1 * amb + Math.sin(t * 0.41) * 0.025 * amb,
          c[2],
        )
        camTarget.set(c[3], c[4], c[5])
        camera.lookAt(camTarget)
        if (Math.abs(camera.fov - c[6]) > 0.01) { camera.fov = c[6]; camera.updateProjectionMatrix() }

        /* liquid level: milk fills, fruit displaces, the bottle drains it */
        const pour = easeIO(span(p, 0.165, 0.27))
        const level = lerp(0.085, 0.4, pour) + 0.045 * span(p, 0.315, 0.47) - 0.17 * easeIO(span(p, 0.7, 0.81))
        const R = Math.max(0.04, innerR(level) - 0.014)
        const surfY = TOP + level
        liquid.visible = p > 0.168
        liquid.position.y = level
        liquid.scale.set(R, R, 1)
        const pourOn = span(p, 0.168, 0.19) * (1 - span(p, 0.262, 0.285))
        const stir = smooth(0.5, 0.535, p) * (1 - smooth(0.615, 0.655, p))
        liqU.uTime.value = t
        liqU.uStir.value = stir + pourOn * 0.18
        liqU.uMix.value = easeIO(span(p, 0.52, 0.635))

        /* milk bottle: enter, tilt, pour, leave */
        const enter = easeIO(span(p, 0.08, 0.135))
        const leave = easeIO(span(p, 0.292, 0.335))
        milkBottle.visible = p > 0.08 && p < 0.335
        if (milkBottle.visible) {
          milkBottle.position.copy(MB_OUT).lerp(MB_POUR, enter).lerp(MB_OUT, leave)
          const tilt = easeIO(span(p, 0.135, 0.17)) * (1 - easeIO(span(p, 0.27, 0.3)))
          milkBottle.rotation.z = tilt * 2.15 + Math.sin(t * 1.3) * 0.015 * amb
          milkInner.scale.y = lerp(1, 0.22, pour)
        }
        const head = span(p, 0.163, 0.186), tail = span(p, 0.266, 0.29)
        const sa = Math.floor(tail * STREAM_SEG), sb = Math.floor(head * STREAM_SEG)
        stream.visible = sb > sa
        if (stream.visible) streamGeo.setDrawRange(sa * STREAM_RAD * 6, (sb - sa) * STREAM_RAD * 6)
        milkStreamMat.map.offset.x -= dt * 1.8
        if (!quiet && pourOn > 0.3 && level > 0.1) {
          if (t - lastStreamImp > 0.2) { lastStreamImp = t; addImpact(0.1 / R, 0, 0.35) }
          if (Math.random() < dt * 30) spawn(bowl.position.x + 0.1, surfY + 0.01, 0, 2, 0.9, 0.018)
        }

        /* soursop: hover, then halves + pieces drop into the milk; whole fruit + leaves settle on the pedestal */
        const swirlK = easeIO(span(p, 0.5, 0.64))
        const dis = smooth(0.525, 0.62, p)
        const waitK = smooth(0.06, 0.14, p)
        fruits.forEach((f, i) => {
          const d = f.userData
          const idle = Math.sin(t * 0.9 + i * 1.7) * 0.05 * amb
          const sx = lerp(d.hero.x, d.wait.x, waitK), sy = lerp(d.hero.y, d.wait.y, waitK) + idle, sz = lerp(d.hero.z, d.wait.z, waitK)
          const fall = span(p, d.t0, d.t1)
          const flutter = d.flutter ? Math.sin(t * 1.6 + i) * 0.35 * amb : 0
          const fr = liqU.uFr.value[i]

          if (d.rest) {
            const k = easeIO(fall)
            f.position.set(lerp(sx, d.rest.pos.x, easeOut(fall)), lerp(sy, d.rest.pos.y, fall * fall), lerp(sz, d.rest.pos.z, easeOut(fall)))
            f.rotation.set(
              lerp(d.rx + flutter, d.rest.rot[0], k),
              lerp(d.ry + t * 0.25 * amb * (1 - k), d.rest.rot[1], k),
              lerp(d.rz, d.rest.rot[2], k),
            )
            fr.w = 0
            return
          }

          const sc = d.scale * (1 - dis)
          const floatY = surfY + d.floatOff * (1 - dis) + Math.sin(t * 1.4 + i) * 0.006 * amb - dis * 0.12
          // Keep the whole piece inside the bowl: at the depth its lowest point reaches, the curved
          // wall is narrower, so cap how far from the centre it may sit (landing, floating and swirling).
          const bottom = floatY - TOP - d.dep * (1 - dis)
          const maxR = Math.max(0, innerR(Math.max(bottom, 0.09)) - d.ext * (1 - dis) - 0.02)
          const landR = Math.min(d.r0, maxR)
          const landX = Math.cos(d.a0) * landR, landZ = Math.sin(d.a0) * landR
          const ang = d.a0 + swirlK * Math.PI * 3.2
          const rr = Math.min(d.r0 * (1 - 0.6 * swirlK), maxR)
          const lx = Math.cos(ang) * rr, lz = Math.sin(ang) * rr
          if (fall <= 0) f.position.set(sx, sy, sz)
          else if (fall < 1) {
            const e = easeOut(fall)
            f.position.set(lerp(sx, bowl.position.x + landX, e), lerp(sy, floatY, fall * fall), lerp(sz, landZ, e))
          } else f.position.set(bowl.position.x + lx, floatY, lz)
          // tumble through the air, then settle: halves float cut-face-up like real fruit in milk
          const settle = easeIO(fall)
          const airRx = d.rx + fall * d.spin + flutter
          const yaw = d.ry + t * 0.25 * amb + swirlK * 2.5
          if (d.flat) f.rotation.set(lerp(airRx, 0, settle), yaw, lerp(d.rz, -Math.PI / 2, settle))
          else f.rotation.set(airRx, yaw, d.rz)
          f.visible = sc > 0.004
          f.scale.setScalar(Math.max(sc, 0.0001))

          const landed = p >= d.t1 && p < 0.53
          if (landed && !d.landed && !quiet) {
            addImpact(landX / R, -landZ / R, d.size * 4)
            spawn(bowl.position.x + landX, surfY + 0.01, landZ, Math.round(6 + d.size * 40), 1.2 + d.size * 3, 0.02 + d.size * 0.06)
          }
          d.landed = landed

          if (d.pig) {
            const grow = span(p, d.t1, d.t1 + 0.07)
            fr.set(lx / R, -lz / R, 0.08 + 0.12 * grow + 0.32 * swirlK, fall >= 1 ? grow * d.amt : 0)
          } else fr.w = 0
        })

        /* splash droplets (real-time physics, fall back into the milk) */
        const bx = bowl.position.x
        for (let i = 0; i < DROP_N; i++) {
          const s = dp[i]
          let k = 0
          if (s.life > 0) {
            s.life -= dt
            s.v.y -= 5.2 * dt
            s.p.addScaledVector(s.v, dt)
            const dx = s.p.x - bx, dz = s.p.z
            if (s.v.y < 0 && s.p.y < surfY && dx * dx + dz * dz < R * R) s.life = 0
            if (s.life > 0) k = s.s * Math.min(1, s.life * 6)
          }
          dObj.position.copy(s.p)
          dObj.scale.setScalar(Math.max(k, 0.00001))
          dObj.updateMatrix()
          drops.setMatrixAt(i, dObj.matrix)
        }
        drops.instanceMatrix.needsUpdate = true

        /* bottle: cap unscrews, blend ribbon flows in, bottle fills, cap reseats */
        const lift = easeIO(span(p, 0.655, 0.69))
        const seat = easeIO(span(p, 0.812, 0.85))
        const capOff = lift * (1 - seat)
        cap.position.set(capOff * 0.6, capOff * 1.0, 0)
        cap.rotation.set(0, capOff * 2.6, capOff * -0.25)
        product.rotation.y = -0.38 + easeIO(span(p, 0.84, 1)) * 0.72 + Math.sin(t * 0.35) * 0.04 * amb

        const rh = span(p, 0.69, 0.735), rt = span(p, 0.775, 0.815)
        const ra = Math.floor(rt * RIB_SEG), rb = Math.floor(rh * RIB_SEG)
        ribbon.visible = rb > ra
        if (ribbon.visible) ribbonGeo.setDrawRange(ra * RIB_RAD * 6, (rb - ra) * RIB_RAD * 6)
        ribbonMat.map.offset.x -= dt * 1.3

        const fill = easeIO(span(p, 0.715, 0.815))
        const fy = lerp(0.035, 0.8, fill)
        prodLiquid.visible = fill > 0.002
        meniscus.visible = prodLiquid.visible
        meniscus.position.y = fy
        clipPlane.constant = product.position.y + fy

        /* jar */
        const jIn = easeOut(span(p, 0.86, 0.93))
        jar.visible = jIn > 0.001
        if (jar.visible) {
          jar.scale.setScalar(Math.max(jIn, 0.0001))
          jar.position.y = TOP + (1 - jIn) * 0.25
          jar.rotation.y = 0.4 + (1 - jIn) * 1.2
        }

        /* motes */
        for (let i = 0; i < MOTE_N; i++) {
          const m = mSeed[i]
          mPos[i * 3] = m.x + Math.sin(t * 0.3 + m.ph) * 0.15
          mPos[i * 3 + 1] = ((m.y + t * m.s * amb) % 4.4) + 0.3
          mPos[i * 3 + 2] = m.z
        }
        moteGeo.attributes.position.needsUpdate = true

        /* captions, steps, progress */
        CHAPTERS.forEach((ch, i) => {
          const [a, b] = ch.r
          const fin = i === 0 ? 1 : smooth(a, a + 0.028, p)
          const fout = i === CHAPTERS.length - 1 ? 1 : 1 - smooth(b - 0.028, b, p)
          const o = Math.min(fin, fout)
          if (Math.abs(o - chO[i]) < 0.002) return
          chO[i] = o
          const el = chEls[i]
          el.style.opacity = o.toFixed(3)
          el.style.setProperty('--y', `${((1 - fin) * 28 - (1 - fout) * 28).toFixed(1)}px`)
          el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
        })
        let on = -1
        STEPS.forEach((s, i) => { if (p >= s.r[0] && p < s.r[1]) on = i })
        if (on !== stepOn) {
          stepOn = on
          stepEls.forEach((el, i) => { el.classList.toggle('on', i === on); el.classList.toggle('done', on > i) })
        }
        if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`
        if (hint) hint.style.opacity = (1 - smooth(0.004, 0.03, p)).toFixed(3)
      }

      /* ---------- loop, visibility, resize ---------- */
      const getP = () => {
        const r = section.getBoundingClientRect()
        const total = r.height - H
        return total > 0 ? clamp(-r.top / total, 0, 1) : 0
      }
      let visible = true, snap = true, ready = false
      let last = performance.now(), frames = 0, acc = 0
      const io = new IntersectionObserver(([e]) => {
        const was = visible
        visible = e.isIntersecting
        if (visible && !was) snap = true
      }, { rootMargin: '150px 0px' })
      io.observe(section)
      cleanups.push(() => io.disconnect())

      const ro = new ResizeObserver(() => {
        W = Math.max(1, stage.clientWidth)
        H = Math.max(1, stage.clientHeight)
        renderer.setSize(W, H, false)
        frameCamera()
      })
      ro.observe(stage)
      cleanups.push(() => ro.disconnect())

      /* auto-play: scrolls the story at a steady pace; any manual scroll/swipe/key takes over */
      const AUTO_SECONDS = 32
      const playEls = $$('[data-autoplay]')
      const dock = stage.querySelector('.story-play')
      const rootStyle = document.documentElement.style
      let auto = false, autoY = 0
      const setAuto = (onState) => {
        auto = onState
        rootStyle.scrollBehavior = onState ? 'auto' : '' // CSS smooth-scrolling would fight the per-frame steps
        autoY = window.scrollY
        if (dock) {
          dock.classList.toggle('on', onState)
          dock.setAttribute('aria-pressed', String(onState))
          const lbl = dock.querySelector('.lbl')
          if (lbl) lbl.textContent = onState ? 'Pause' : 'Auto-play'
        }
      }
      const onPlay = () => {
        if (!auto && getP() > 0.995) {
          rootStyle.scrollBehavior = 'auto'
          window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY)
        }
        setAuto(!auto)
      }
      const stopAuto = () => { if (auto) setAuto(false) }
      const onKey = (e) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) stopAuto() }
      playEls.forEach((b) => b.addEventListener('click', onPlay))
      window.addEventListener('wheel', stopAuto, { passive: true })
      window.addEventListener('touchstart', stopAuto, { passive: true })
      window.addEventListener('keydown', onKey)
      cleanups.push(() => {
        playEls.forEach((b) => b.removeEventListener('click', onPlay))
        window.removeEventListener('wheel', stopAuto)
        window.removeEventListener('touchstart', stopAuto)
        window.removeEventListener('keydown', onKey)
        rootStyle.scrollBehavior = ''
      })
      const stepAuto = (dt) => {
        const total = section.offsetHeight - H
        const end = section.getBoundingClientRect().top + window.scrollY + total
        autoY += (total / AUTO_SECONDS) * dt
        if (autoY >= end) { window.scrollTo(0, end); setAuto(false) }
        else window.scrollTo(0, autoY)
      }

      // initial matrices + shader compile before the first visible frame
      for (let i = 0; i < DROP_N; i++) { dObj.scale.setScalar(0.00001); dObj.updateMatrix(); drops.setMatrixAt(i, dObj.matrix) }
      renderer.compile(scene, camera)

      const loop = (now) => {
        if (disposed) return
        raf = requestAnimationFrame(loop)
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        if (!visible || document.hidden) return
        try {
          t += dt
          if (auto) stepAuto(dt)
          const target = getP()
          let quiet = false
          if (snap) { p = target; snap = false; quiet = true }
          else {
            p += (target - p) * (1 - Math.exp(-dt * 7))
            if (Math.abs(target - p) < 0.00002) p = target
          }
          update(dt, quiet)
          renderer.render(scene, camera)
          if (!ready) { ready = true; stage.classList.add('ready') }
          frames++; acc += dt
          if (acc > 2) {
            const fps = frames / acc
            frames = 0; acc = 0
            if (!manual && quality === 'high' && fps < 38) applyQ('smooth')
          }
        } catch (err) { fail(err) }
      }
      raf = requestAnimationFrame(loop)

      cleanups.push(() => {
        scene.traverse((o) => {
          if (o.geometry) o.geometry.dispose()
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose())
        })
        textures.forEach((tx) => tx.dispose())
      })
    } catch (err) {
      fail(err)
    }

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      for (let i = cleanups.length - 1; i >= 0; i--) { try { cleanups[i]() } catch (e) { /* ignore */ } }
      stage.classList.remove('ready', 'no-gl')
    }
  }, [])

  return (
    <section className="story" id="story" ref={sectionRef} aria-label="How Zamora is made">
      <div className="story-sticky" ref={stageRef}>
        <div className="story-bg" aria-hidden="true" />
        <div className="story-shade" aria-hidden="true" />
        <div className="story-copy">
          {CHAPTERS.map((c, i) => (
            <article className={`story-ch${c.hero ? ' is-hero' : ''}`} key={c.eyebrow} data-ch={i}>
              <p className="eyebrow">{c.eyebrow}</p>
              {c.hero ? <h1>{c.title}</h1> : <h2>{c.title}</h2>}
              <p className="story-body">{c.body}</p>
              {c.play && (
                <div className="story-cta">
                  <button type="button" className="btn btn-dark" data-autoplay="">Watch it being made</button>
                </div>
              )}
              {c.cta && (
                <div className="story-cta">
                  <a className="btn btn-dark" href="#visit">Order now</a>
                  <a className="btn btn-light" href="#ritual">See the ritual</a>
                </div>
              )}
            </article>
          ))}
        </div>
        <div className="story-hint" aria-hidden="true"><i />Scroll</div>
        <button type="button" className="story-play" data-autoplay="" aria-pressed="false">
          <svg className="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8v10.4L13 8z" fill="currentColor" /></svg>
          <svg className="i-pause" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="3" height="10" rx="1" fill="currentColor" /><rect x="9.5" y="3" width="3" height="10" rx="1" fill="currentColor" /></svg>
          <span className="lbl">Auto-play</span>
        </button>
        <ul className="story-steps" aria-hidden="true">
          {STEPS.map((s) => <li key={s.label}><i /><span>{s.label}</span></li>)}
        </ul>
        <div className="story-quality" role="group" aria-label="Render quality">
          <span>Quality</span>
          {QUALITIES.map(([q, name]) => <button type="button" key={q} data-q={q}>{name}</button>)}
        </div>
        <div className="story-bar" aria-hidden="true"><span /></div>
        <div className="story-loading" aria-hidden="true">
          <div><LogoMark size={40} /><p>Preparing the blend</p></div>
        </div>
      </div>
    </section>
  )
}
