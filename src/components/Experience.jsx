import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import '../experience.css'

export default function Experience() {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    /* ---------- helpers ---------- */
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
    const lerp = (a, b, t) => a + (b - a) * t
    const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t) }
    const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
    const rnd = (a, b) => a + Math.random() * (b - a)
    const trackKeys = (keys, p, ease = easeIO) => {
      if (p <= keys[0].p) return keys[0].v.slice()
      if (p >= keys[keys.length - 1].p) return keys[keys.length - 1].v.slice()
      for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i], b = keys[i + 1]
        if (p >= a.p && p <= b.p) { const t = ease((p - a.p) / (b.p - a.p || 1)); return a.v.map((x, j) => lerp(x, b.v[j], t)) }
      }
      return keys[keys.length - 1].v.slice()
    }
    const DPR = () => Math.min(window.devicePixelRatio || 1, 1.75)
    const IS_MOBILE = matchMedia('(max-width:760px)').matches || matchMedia('(pointer:coarse)').matches
    const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches
    const $ = (sel) => root.querySelector(sel)
    const $$ = (sel) => [...root.querySelectorAll(sel)]

    /* film grain -> css var */
    {
      const s = 140, c = document.createElement('canvas'); c.width = c.height = s
      const x = c.getContext('2d'), d = x.createImageData(s, s)
      for (let i = 0; i < d.data.length; i += 4) { const n = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 255 }
      x.putImageData(d, 0, 0)
      document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()})`)
    }

    const L = $('[data-el="lbar"]'), LP = $('[data-el="lpct"]')
    let loadStep = 0
    const step = (label) => { loadStep = Math.min(100, loadStep + 14); if (L) L.style.width = loadStep + '%'; if (LP) LP.textContent = label + ' · ' + loadStep + '%' }

    /* ---------- renderer / scene / camera ---------- */
    let renderer
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_MOBILE, powerPreference: 'high-performance', stencil: false }) }
    catch (e) { const n = $('.nogl'); if (n) n.classList.add('show'); return }
    renderer.setPixelRatio(DPR())
    renderer.setSize(innerWidth, innerHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    const scene = new THREE.Scene()
    const FOG = new THREE.Color(0x27121e)
    scene.fog = new THREE.FogExp2(FOG, 0.03)
    scene.background = FOG

    const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 900)
    camera.position.set(0, 2, 5.2)

    /* dusk sky dome */
    {
      const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16),
        new THREE.ShaderMaterial({
          side: THREE.BackSide, depthWrite: false, fog: false,
          uniforms: { top: { value: new THREE.Color(0x20101a) }, mid: { value: new THREE.Color(0x43202f) }, glow: { value: new THREE.Color(0x8a3a55) } },
          vertexShader: `varying vec3 vP; void main(){vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader: `varying vec3 vP; uniform vec3 top,mid,glow;
            void main(){ float h=normalize(vP).y;
              vec3 c=mix(mid,top,smoothstep(0.0,0.6,h));
              c=mix(glow,c,smoothstep(-0.08,0.26,h));
              gl_FragColor=vec4(c,1.);}`
        }))
      scene.add(sky)
    }
    step('Booting renderer')

    /* ---------- environment lightbox ---------- */
    const pmrem = new THREE.PMREMGenerator(renderer)
    pmrem.compileEquirectangularShader()
    const envMap = (() => {
      const es = new THREE.Scene()
      es.background = new THREE.Color(0x160b12)
      es.add(new THREE.Mesh(new THREE.BoxGeometry(44, 26, 44), new THREE.MeshBasicMaterial({ color: 0x1a0f16, side: THREE.BackSide })))
      const strip = (w, h, d, col, inten, pos, rot) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(inten) }))
        m.position.set(...pos); if (rot) m.rotation.set(...rot); es.add(m)
      }
      strip(10, 0.5, 10, 0xffffff, 5.2, [0, 12, 0])
      strip(1.4, 7, 0.4, 0xffe7cf, 2.6, [-12, 5, 3])
      strip(1.2, 7, 0.4, 0xffc4dc, 2.2, [12, 5, -2])
      strip(1.0, 5, 0.4, 0xcfe3ff, 1.6, [-6, 4, -11])
      strip(20, 0.3, 20, 0x3a2029, 1.0, [0, -3, 0])
      return pmrem.fromScene(es, 0.02).texture
    })()
    scene.environment = envMap
    step('Lighting the studio')

    /* ---------- lights ---------- */
    const key = new THREE.DirectionalLight(0xfff0e0, 2.2)
    key.position.set(5, 8, 4); key.castShadow = true
    key.shadow.mapSize.set(IS_MOBILE ? 1024 : 2048, IS_MOBILE ? 1024 : 2048)
    key.shadow.camera.near = 1; key.shadow.camera.far = 24
    key.shadow.camera.left = -5; key.shadow.camera.right = 5; key.shadow.camera.top = 5; key.shadow.camera.bottom = -5
    key.shadow.bias = -0.0012; key.shadow.normalBias = 0.02
    scene.add(key)
    const rim = new THREE.DirectionalLight(0xff8fb6, 1.9); rim.position.set(-6, 3.6, -5); scene.add(rim)
    const fill = new THREE.DirectionalLight(0xbfe0ff, 0.5); fill.position.set(-3, 2, 6); scene.add(fill)
    scene.add(new THREE.HemisphereLight(0xffd4e4, 0xe9d2cc, 0.6))
    const innerGlow = new THREE.PointLight(0xff7aa6, 0.0, 6); innerGlow.position.set(0, 1.1, 0); scene.add(innerGlow)

    /* ---------- materials ---------- */
    const MAT = {
      glass: new THREE.MeshPhysicalMaterial({ color: 0xfbe9f1, metalness: 0, roughness: 0.08, transparent: true, opacity: 0.52, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.2, ior: 1.45 }),
      jarGlass: new THREE.MeshPhysicalMaterial({ color: 0xfdeef1, metalness: 0, roughness: 0.16, transparent: true, opacity: 0.62, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.6 }),
      liquid: new THREE.MeshPhysicalMaterial({ color: 0xf1b9d0, metalness: 0, roughness: 0.28, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 1.2, transparent: true, opacity: 0.96, emissive: 0xff8fb6, emissiveIntensity: 0.14 }),
      cream: new THREE.MeshPhysicalMaterial({ color: 0xfdeef0, metalness: 0, roughness: 0.5, clearcoat: 0.3, envMapIntensity: 0.8 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xe6c38e, metalness: 1, roughness: 0.26, envMapIntensity: 1.9 }),
      roseGold: new THREE.MeshStandardMaterial({ color: 0xe3a98f, metalness: 1, roughness: 0.3, envMapIntensity: 1.7 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0xca6f93, metalness: 0.1, roughness: 0.7 }),
      podium: new THREE.MeshPhysicalMaterial({ color: 0xf3e6e1, metalness: 0.1, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 1.0 }),
      petal: new THREE.MeshStandardMaterial({ color: 0xf2a6c4, roughness: 0.6, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: 0.92, emissive: 0xe8699a, emissiveIntensity: 0.12 }),
    }

    /* label texture */
    const LABEL = (() => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256
      const g = c.getContext('2d'); g.clearRect(0, 0, 512, 256)
      g.textAlign = 'center'; g.textBaseline = 'middle'
      g.fillStyle = '#be3c78'; g.font = 'italic 600 92px "Cormorant Garamond", Georgia, serif'
      g.fillText('Zamora', 256, 110)
      g.fillStyle = 'rgba(120,60,85,.8)'; g.font = '500 24px "Jost", sans-serif'
      g.save(); g.translate(256, 168)
      const t = 'NATURAL SKIN CARE'; let x = -(t.length - 1) * 8
      for (const ch of t) { g.fillText(ch, x, 0); x += 16 }
      g.restore()
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy()
      return tex
    })()

    /* ---------- product ---------- */
    const product = new THREE.Group()
    const V2 = (x, y) => new THREE.Vector2(x, y)

    const bottle = new THREE.Group()
    {
      const prof = [V2(0, 0), V2(0.46, 0), V2(0.5, 0.05), V2(0.5, 0.72), V2(0.47, 0.86), V2(0.3, 1.0), V2(0.2, 1.06), V2(0.2, 1.34), V2(0, 1.34)]
      const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), MAT.glass); body.castShadow = true; body.receiveShadow = true; bottle.add(body)
      const lp = [V2(0, 0.04), V2(0.44, 0.04), V2(0.44, 0.62), V2(0.4, 0.74), V2(0.22, 0.9), V2(0, 0.92)]
      bottle.add(new THREE.Mesh(new THREE.LatheGeometry(lp, 48), MAT.liquid))
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.12, 36), MAT.roseGold); collar.position.y = 1.34; bottle.add(collar)
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.34, 36), MAT.gold); cap.position.y = 1.57; cap.castShadow = true; bottle.add(cap)
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 22), MAT.rubber); bulb.position.y = 1.86; bulb.scale.set(1, 1.2, 1); bulb.castShadow = true; bottle.add(bulb)
      const pip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 1.2, 16), MAT.glass); pip.position.y = 0.78; bottle.add(pip)
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.42, 48, 1, true, Math.PI / 2 - 0.8, 1.6),
        new THREE.MeshBasicMaterial({ map: LABEL, transparent: true, depthWrite: false, side: THREE.DoubleSide }))
      band.position.y = 0.42; bottle.add(band)
    }
    bottle.position.set(-0.05, 0.5, 0)
    product.add(bottle)

    const jar = new THREE.Group()
    {
      const prof = [V2(0, 0), V2(0.5, 0), V2(0.54, 0.06), V2(0.54, 0.42), V2(0.5, 0.48), V2(0, 0.48)]
      const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), MAT.jarGlass); body.castShadow = true; jar.add(body)
      const content = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.42, 40), MAT.cream); content.position.y = 0.23; jar.add(content)
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.24, 48), MAT.gold); lid.position.y = 0.6; lid.castShadow = true; jar.add(lid)
      const knob = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 36), MAT.roseGold); knob.rotation.x = Math.PI / 2; knob.position.y = 0.72; jar.add(knob)
    }
    jar.position.set(1.15, 0.5, 0.35); jar.scale.setScalar(0.92)
    product.add(jar)

    {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.5, 64), MAT.podium)
      pod.position.y = 0.25; pod.receiveShadow = true; pod.castShadow = true; product.add(pod)
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.02, 10, 80), MAT.roseGold)
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.5; product.add(ring)
    }

    const blob = (x, z, w, d) => {
      const c = document.createElement('canvas'); c.width = c.height = 256
      const g = c.getContext('2d'); const rg = g.createRadialGradient(128, 128, 8, 128, 128, 120)
      rg.addColorStop(0, 'rgba(60,20,36,.8)'); rg.addColorStop(0.55, 'rgba(60,20,36,.34)'); rg.addColorStop(1, 'rgba(60,20,36,0)')
      g.fillStyle = rg; g.fillRect(0, 0, 256, 256)
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.85, depthWrite: false }))
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0.505, z); product.add(m)
    }
    blob(-0.05, 0, 1.5, 1.5); blob(1.1, 0.35, 1.3, 1.3)
    scene.add(product)
    step('Pouring the elixir')

    /* floor */
    {
      const c = document.createElement('canvas'); c.width = c.height = 1024
      const g = c.getContext('2d'); const rg = g.createRadialGradient(512, 512, 40, 512, 512, 520)
      rg.addColorStop(0, '#5a3340'); rg.addColorStop(0.5, '#2e1824'); rg.addColorStop(1, '#1a0d15')
      g.fillStyle = rg; g.fillRect(0, 0, 1024, 1024)
      for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(255,220,235,' + (Math.random() * 0.04) + ')'; g.fillRect(Math.random() * 1024, Math.random() * 1024, 1.5, 1.5) }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
      const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.4, envMapIntensity: 0.7 }))
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor)
    }

    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 64),
      new THREE.MeshBasicMaterial({ color: 0xffd0e2, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }))
    ripple.rotation.x = -Math.PI / 2; ripple.position.y = 0.52; product.add(ripple)

    /* petals */
    const PETAL_N = IS_MOBILE ? 42 : 90
    const petalGeo = () => {
      const g = new THREE.PlaneGeometry(0.28, 0.4, 5, 7)
      const pos = g.attributes.position
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, -0.5 * (x * x) + 0.15 * Math.cos(y * 3)); pos.setX(i, x * (1 - 0.5 * smooth(0, 0.2, y))) }
      g.computeVertexNormals(); return g
    }
    const petals = new THREE.InstancedMesh(petalGeo(), MAT.petal, PETAL_N)
    petals.instanceMatrix.setUsage(THREE.DynamicDrawUsage); petals.frustumCulled = false; scene.add(petals)
    const pseed = []; for (let i = 0; i < PETAL_N; i++) pseed.push({ r: rnd(2.2, 11), a: rnd(0, Math.PI * 2), y: rnd(0, 9), sp: rnd(0.1, 0.4), rot: rnd(0, Math.PI * 2), rs: rnd(-1, 1), sc: rnd(0.5, 1.2), sw: rnd(0.2, 0.7) })
    const pObj = new THREE.Object3D()

    /* droplets */
    const DROP_N = IS_MOBILE ? 8 : 16
    const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 18, 14), MAT.liquid, DROP_N)
    drops.frustumCulled = false; scene.add(drops)
    const dseed = []; for (let i = 0; i < DROP_N; i++) dseed.push({ r: rnd(1.6, 4.5), a: rnd(0, Math.PI * 2), y: rnd(0.6, 3.4), sp: rnd(0.2, 0.6), sc: rnd(0.5, 1.4), ph: rnd(0, 9) })
    const dObj = new THREE.Object3D()

    /* particles */
    const softTex = (inner, outer) => {
      const c = document.createElement('canvas'); c.width = c.height = 128
      const g = c.getContext('2d'); const rg = g.createRadialGradient(64, 64, 2, 64, 64, 62)
      rg.addColorStop(0, inner); rg.addColorStop(0.55, outer); rg.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = rg; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c)
    }
    const MIST_TEX = softTex('rgba(255,240,246,.9)', 'rgba(240,200,215,.22)')
    const SPARK_TEX = softTex('rgba(255,236,200,1)', 'rgba(255,150,190,.4)')
    const particles = (n, tex, blend, col) => {
      const g = new THREE.BufferGeometry()
      const pos = new Float32Array(n * 3), size = new Float32Array(n), alpha = new Float32Array(n)
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      g.setAttribute('size', new THREE.BufferAttribute(size, 1))
      g.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1))
      const m = new THREE.ShaderMaterial({
        uniforms: { map: { value: tex }, col: { value: new THREE.Color(col) }, scale: { value: innerHeight / 2 } },
        vertexShader: `attribute float size; attribute float alpha; varying float vA; uniform float scale;
          void main(){ vA=alpha; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*scale/max(-mv.z,0.001); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform sampler2D map; uniform vec3 col; varying float vA;
          void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(col,t.a*vA); }`,
        transparent: true, depthWrite: false, blending: blend
      })
      const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts)
      const data = []; for (let i = 0; i < n; i++) data.push({ life: 0, ttl: 1, v: new THREE.Vector3(), p: new THREE.Vector3(), s: 1 })
      return {
        pts, g, pos, size, alpha, data, n, cursor: 0,
        emit(x, y, z, vx, vy, vz, s, ttl) { const d = this.data[this.cursor]; this.cursor = (this.cursor + 1) % this.n; d.p.set(x, y, z); d.v.set(vx, vy, vz); d.s = s; d.ttl = ttl; d.life = ttl },
        update(dt, drag, grow) {
          for (let i = 0; i < this.n; i++) {
            const d = this.data[i]
            if (d.life > 0) {
              d.life -= dt; d.v.multiplyScalar(1 - drag * dt * 0.5); d.p.addScaledVector(d.v, dt)
              const k = clamp(d.life / d.ttl, 0, 1); this.pos[i * 3] = d.p.x; this.pos[i * 3 + 1] = d.p.y; this.pos[i * 3 + 2] = d.p.z
              this.size[i] = d.s * (1 + (1 - k) * grow); this.alpha[i] = Math.sin(k * Math.PI) * 0.9
            } else { this.alpha[i] = 0; this.pos[i * 3 + 1] = -999 }
          }
          this.g.attributes.position.needsUpdate = true; this.g.attributes.size.needsUpdate = true; this.g.attributes.alpha.needsUpdate = true
        }
      }
    }
    const sparkle = particles(IS_MOBILE ? 60 : 120, SPARK_TEX, THREE.AdditiveBlending, 0xffd59a)
    const mist = particles(IS_MOBILE ? 50 : 100, MIST_TEX, THREE.NormalBlending, 0xf3cdda)
    const splash = particles(IS_MOBILE ? 40 : 90, MIST_TEX, THREE.NormalBlending, 0xffe3ee)
    sparkle.pts.renderOrder = 4; mist.pts.renderOrder = 3; splash.pts.renderOrder = 4
    step('Scattering petals')

    /* post */
    let composer = null, bloom = null, usePost = true
    composer = new EffectComposer(renderer)
    composer.setPixelRatio(DPR()); composer.setSize(innerWidth, innerHeight)
    composer.addPass(new RenderPass(scene, camera))
    bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), IS_MOBILE ? 0.42 : 0.55, 0.7, 0.82)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())
    step('Adding the glow')

    /* choreography */
    const CAM = [
      { p: 0.00, v: [0.0, 2.10, 5.2, 0, 1.20, 0, 34] },
      { p: 0.08, v: [1.4, 1.70, 4.3, 0, 1.15, 0, 33] },
      { p: 0.16, v: [2.2, 1.45, 3.4, 0, 1.10, 0, 33] },
      { p: 0.28, v: [3.1, 1.30, 1.6, 0.3, 1.05, 0, 35] },
      { p: 0.40, v: [0.9, 0.95, 3.0, 0, 0.95, 0, 40] },
      { p: 0.50, v: [0.2, 1.25, 3.4, 0.2, 1.0, 0, 38] },
      { p: 0.58, v: [-2.6, 1.65, 3.6, 0.35, 1.15, 0, 37] },
      { p: 0.70, v: [-1.6, 0.80, 3.1, -0.1, 0.95, 0, 42] },
      { p: 0.82, v: [0.0, 2.35, 4.3, 0, 1.25, 0, 33] },
      { p: 0.92, v: [1.2, 1.90, 4.8, 0, 1.20, 0, 33] },
      { p: 1.00, v: [0.0, 2.10, 5.2, 0, 1.20, 0, 34] },
    ]
    const GLOW = [{ p: 0, v: [18] }, { p: 0.1, v: [24] }, { p: 0.28, v: [42] }, { p: 0.42, v: [58] }, { p: 0.5, v: [64] }, { p: 0.62, v: [78] }, { p: 0.74, v: [90] }, { p: 0.86, v: [98] }, { p: 1, v: [96] }]
    const HYD = [{ p: 0, v: [0.30] }, { p: 0.16, v: [0.42] }, { p: 0.4, v: [0.6] }, { p: 0.5, v: [0.74] }, { p: 0.66, v: [0.88] }, { p: 0.86, v: [0.96] }, { p: 1, v: [0.96] }]
    const COL = [{ p: 0, v: [0.22] }, { p: 0.28, v: [0.34] }, { p: 0.5, v: [0.52] }, { p: 0.66, v: [0.7] }, { p: 0.78, v: [0.86] }, { p: 0.9, v: [0.92] }, { p: 1, v: [0.92] }]
    const CH = [[0, 0.10], [0.12, 0.24], [0.26, 0.38], [0.40, 0.52], [0.54, 0.66], [0.68, 0.82], [0.84, 1.01]]

    const els = {
      glow: $('[data-el="glow"]'), hyd: $('[data-el="hyd"]'), hydv: $('[data-el="hydv"]'),
      col: $('[data-el="col"]'), colv: $('[data-el="colv"]'), phase: $('[data-el="phase"]'),
      cue: $('[data-el="cue"]'), flash: $('.flash'),
      chapters: $$('.chapter'), rail: $$('.rail .seg'), loader: $('[data-el="loader"]'),
    }

    /* minimized intro video, shown on the last chapter */
    const introEl = $('[data-el="intro"]'), introVid = $('[data-el="introvid"]'), introBtn = $('[data-el="introbtn"]')
    let introShown = false
    const onIntroBtn = () => { if (introVid.paused) introVid.play().catch(() => {}); else introVid.pause() }
    const onIntroPlay = () => { if (introBtn) introBtn.textContent = 'Stop' }
    const onIntroPause = () => { if (introBtn) introBtn.textContent = 'Play' }
    if (introBtn) introBtn.addEventListener('click', onIntroBtn)
    if (introVid) { introVid.addEventListener('play', onIntroPlay); introVid.addEventListener('pause', onIntroPause) }

    let rawP = 0, p = 0, t = 0, flow = 0, shownCh = -1
    const maxScroll = () => Math.max(1, document.body.scrollHeight - innerHeight)
    const onScroll = () => { rawP = clamp(scrollY / maxScroll(), 0, 1) }
    addEventListener('scroll', onScroll, { passive: true })
    rawP = clamp(scrollY / maxScroll(), 0, 1); p = rawP

    const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3()

    const drive = (dt) => {
      const prevP = p
      p += (rawP - p) * (1 - Math.exp(-dt * 5.5))
      const scrollVel = Math.abs(p - prevP) / Math.max(dt, 1e-3)
      flow += dt * (0.4 + scrollVel * 6)

      const c = trackKeys(CAM, p)
      camPos.set(c[0], c[1], c[2]); camTgt.set(c[3], c[4], c[5])
      const idleA = t * (REDUCED ? 0.02 : 0.05)
      const r = Math.hypot(camPos.x, camPos.z)
      const ang = Math.atan2(camPos.x, camPos.z) + idleA * 0.6
      camPos.x = Math.sin(ang) * r; camPos.z = Math.cos(ang) * r
      camPos.y += Math.sin(t * 0.5) * 0.04
      camera.position.copy(camPos); camera.lookAt(camTgt)
      const fov = c[6]
      if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = lerp(camera.fov, fov, 0.2); camera.updateProjectionMatrix() }

      product.rotation.y += dt * (REDUCED ? 0.06 : 0.14) + scrollVel * 0.4
      bottle.position.y = 0.5 + Math.sin(t * 0.9) * 0.02
      jar.position.y = 0.5 + Math.sin(t * 0.9 + 1.3) * 0.015
      const glow = trackKeys(GLOW, p)[0], hyd = trackKeys(HYD, p)[0], col = trackKeys(COL, p)[0]
      const glowN = clamp(glow / 100, 0, 1)
      innerGlow.intensity = 0.3 + glowN * 1.1 + Math.sin(t * 2) * 0.05
      MAT.liquid.emissiveIntensity = 0.1 + glowN * 0.25
      if (bloom) bloom.strength = (IS_MOBILE ? 0.42 : 0.55) + glowN * 0.22

      for (let i = 0; i < PETAL_N; i++) {
        const s = pseed[i]; s.a += dt * s.sw * 0.3
        const y = ((s.y + flow * s.sp) % 10)
        const x = Math.cos(s.a) * s.r, z = Math.sin(s.a) * s.r
        pObj.position.set(x, y - 0.5, z)
        pObj.rotation.set(s.rot + flow * s.rs * 0.3, s.a * 1.5, Math.sin(flow * 0.5 + i) * 0.6)
        pObj.scale.setScalar(s.sc); pObj.updateMatrix(); petals.setMatrixAt(i, pObj.matrix)
      }
      petals.instanceMatrix.needsUpdate = true

      for (let i = 0; i < DROP_N; i++) {
        const s = dseed[i]
        const x = Math.cos(s.a + t * 0.1 * s.sp) * s.r, z = Math.sin(s.a + t * 0.1 * s.sp) * s.r
        dObj.position.set(x, s.y + Math.sin(t * 0.8 + s.ph) * 0.25, z)
        dObj.scale.setScalar(s.sc); dObj.updateMatrix(); drops.setMatrixAt(i, dObj.matrix)
      }
      drops.instanceMatrix.needsUpdate = true

      const rate = dt * 60
      for (let i = 0; i < Math.ceil((0.6 + glowN * 2.4) * rate); i++) {
        const a = Math.random() * Math.PI * 2, rr = rnd(0.6, 2.0)
        sparkle.emit(Math.cos(a) * rr, rnd(0.6, 2.4), Math.sin(a) * rr, rnd(-0.2, 0.2), rnd(0.1, 0.5), rnd(-0.2, 0.2), rnd(0.04, 0.12), rnd(0.6, 1.4))
      }
      if (Math.random() < 0.6 * rate) {
        const a = Math.random() * Math.PI * 2
        mist.emit(Math.cos(a) * rnd(0.3, 1.4), 0.55, Math.sin(a) * rnd(0.3, 1.4), rnd(-0.3, 0.3), rnd(0.2, 0.6), rnd(-0.3, 0.3), rnd(0.5, 1.1), rnd(1.0, 1.8))
      }

      const pour = smooth(0.40, 0.46, p) * (1 - smooth(0.5, 0.56, p))
      if (pour > 0.01) {
        ripple.material.opacity = pour * 0.7
        ripple.scale.setScalar(clamp(1 + (p - 0.40) * 26, 1, 10))
        if (Math.random() < 3 * rate) splash.emit(rnd(-0.3, 0.3), 0.55, rnd(-0.3, 0.3), rnd(-1.4, 1.4), rnd(1.2, 2.6), rnd(-1.4, 1.4), rnd(0.3, 0.7), rnd(0.4, 0.8))
        if (!REDUCED && els.flash && Math.random() < 0.04 * rate) {
          els.flash.style.transition = 'none'; els.flash.style.opacity = String(rnd(0.04, 0.1))
          requestAnimationFrame(() => { els.flash.style.transition = 'opacity .3s ease'; els.flash.style.opacity = '0' })
        }
      } else { ripple.material.opacity = 0 }

      sparkle.update(dt, 0.4, 0.6); mist.update(dt, 0.8, 2.2); splash.update(dt, 1.2, 1.4)
      scene.fog.density = lerp(0.03, 0.022, glowN)

      /* HUD */
      if (els.glow) els.glow.textContent = String(Math.round(glow))
      if (els.hyd) els.hyd.style.width = (hyd * 100) + '%'
      if (els.hydv) els.hydv.textContent = Math.round(hyd * 100) + '%'
      if (els.col) els.col.style.width = (col * 100) + '%'
      if (els.colv) els.colv.textContent = Math.round(col * 100) + '%'
      if (els.cue) els.cue.style.opacity = String(clamp(1 - p * 22, 0, 1))

      let active = -1
      CH.forEach((rg, i) => { if (p >= rg[0] && p < rg[1]) active = i })
      if (active !== shownCh) {
        shownCh = active
        els.chapters.forEach((c2, i) => c2.classList.toggle('on', i === active))
        els.rail.forEach((s, i) => { s.classList.toggle('on', i === active); s.classList.toggle('done', i < active) })
        if (els.phase) els.phase.textContent = String(clamp(active, 0, 6) + 1)
        const showIntro = active === 6
        if (introEl && showIntro !== introShown) {
          introShown = showIntro
          introEl.classList.toggle('show', showIntro)
          if (showIntro) { if (introVid) introVid.play().catch(() => {}) }
          else { if (introVid) introVid.pause() }
        }
      }
    }

    /* loop */
    let last = performance.now(), frames = 0, acc = 0, ready = 0, raf = 0, disposed = false
    const frame = (now) => {
      if (disposed) return
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt
      drive(dt)
      if (usePost && composer) composer.render(); else renderer.render(scene, camera)
      frames++; acc += dt
      if (acc > 1.6) {
        const fps = frames / acc; frames = 0; acc = 0
        if (fps < 34 && usePost) { usePost = false; renderer.setPixelRatio(1) }
        else if (fps < 26) { renderer.setPixelRatio(1) }
      }
      if (ready < 3) { ready++; if (ready === 3 && els.loader) { if (L) L.style.width = '100%'; if (LP) LP.textContent = 'Ready · 100%'; setTimeout(() => els.loader.classList.add('off'), 380) } }
    }
    raf = requestAnimationFrame(frame)

    /* plumbing */
    const onResize = () => {
      camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix()
      renderer.setPixelRatio(DPR()); renderer.setSize(innerWidth, innerHeight)
      if (composer) { composer.setPixelRatio(DPR()); composer.setSize(innerWidth, innerHeight) }
      ;[sparkle, mist, splash].forEach((s) => (s.pts.material.uniforms.scale.value = innerHeight / 2))
    }
    addEventListener('resize', onResize)

    const prevBg = document.body.style.background
    const prevRestore = history.scrollRestoration
    document.body.style.background = '#1a0d15'
    try { history.scrollRestoration = 'manual' } catch (e) { /* ignore */ }
    if (scrollY > 0) scrollTo(0, 0)

    /* cleanup */
    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onResize)
      if (introBtn) introBtn.removeEventListener('click', onIntroBtn)
      if (introVid) { introVid.removeEventListener('play', onIntroPlay); introVid.removeEventListener('pause', onIntroPause); introVid.pause() }
      document.body.style.background = prevBg
      try { history.scrollRestoration = prevRestore } catch (e) { /* ignore */ }
      try { composer && composer.dispose && composer.dispose() } catch (e) { /* ignore */ }
      try { pmrem.dispose() } catch (e) { /* ignore */ }
      try { renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss() } catch (e) { /* ignore */ }
    }
  }, [])

  return (
    <div className="zx" ref={rootRef}>
      <div className="zx-track"></div>
      <canvas className="zx-gl" ref={canvasRef}></canvas>

      <div className="vignette"></div>
      <div className="leak"></div>
      <div className="grain"></div>
      <div className="flash"></div>

      <div className="hud">
        <div className="topbar">
          <div className="mark"><span className="dot"></span><b>Zamora</b><span className="mono">/ natural skin care</span></div>
          <div className="topright mono">
            <div>Donkey-milk elixir <i>— Hyderabad</i></div>
            <div>Texture <i>Silk</i> · pH <i>5.5</i></div>
            <div>Scroll <i>to reveal</i></div>
          </div>
        </div>

        <div className="stage">
          <section className="chapter c-center" data-ch="0">
            <div className="eyebrow mono">A natural elixir of youthful skin</div>
            <h1>Zamora<br /><em>Skin Care</em></h1>
            <p>Glowing, clear skin is the best impression. One milk, drawn from nature, to keep it for life — revealed as you scroll.</p>
          </section>

          <section className="chapter" data-ch="1">
            <div className="eyebrow mono">01 — The elixir</div>
            <h2>A powerhouse<br />your skin<br />already knows.</h2>
            <p>Antioxidants, minerals, amino acids and vitamins A, B1, C, D, E with omega 3 &amp; 6 — nutrients close to the skin's own, absorbed and put to work.</p>
          </section>

          <section className="chapter c-right" data-ch="2">
            <div className="eyebrow mono">02 — Heritage</div>
            <h2>Cleopatra's milk,<br />now in a bottle.</h2>
            <p>An African breed prized for the richest, most medicinal milk. A beauty ritual carried across centuries, poured into a single daily step.</p>
          </section>

          <section className="chapter c-center" data-ch="3">
            <div className="eyebrow mono">03 — Clarify</div>
            <h2>Clear pores. Calm skin.</h2>
            <p>Lactoferrin — a natural anti-bacterial — cleanses and unclogs pores, keeping pimples and acne away while it soothes irritation.</p>
          </section>

          <section className="chapter" data-ch="4">
            <div className="eyebrow mono">04 — Nourish</div>
            <h2>Protected.<br />Deeply hydrated.</h2>
            <p>Antioxidants neutralise free radicals while omega 3 &amp; 6 lock moisture into the skin barrier — a lasting, lit-from-within glow.</p>
          </section>

          <section className="chapter c-right" data-ch="5">
            <div className="eyebrow mono">05 — Renew</div>
            <h2>Collagen,<br />reawakened.</h2>
            <p>Natural retinol lifts away dead cells and boosts collagen — softening fine lines, wrinkles and under-eye dark circles over time.</p>
          </section>

          <section className="chapter c-center" data-ch="6">
            <div className="eyebrow mono">The daily ritual</div>
            <h2>Your glow, for life.</h2>
            <p>Sweep on daily with a cotton pad. In a week, smoother; in a month, brighter. Then simply keep going.</p>
            <div className="contact mono">No. 53, Castle Hills, Masab Tank, Hyderabad <i>· 99599 20555</i></div>
            <div className="cta">
              <button className="btn" type="button" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>Begin the ritual</button>
              <button className="btn ghost" type="button" onClick={() => scrollTo({ top: (document.body.scrollHeight - innerHeight) * 0.26, behavior: 'smooth' })}>Visit the studio</button>
            </div>
          </section>
        </div>

        <div className="cue mono" data-el="cue"><div className="bar"></div>Scroll</div>

        <div className="telemetry">
          <div className="glowbox"><div className="num" data-el="glow">18</div><div className="unit">glow</div></div>
          <div className="gauges">
            <div className="gauge">
              <div className="lbl mono"><span>Hydration</span><i data-el="hydv">0%</i></div>
              <div className="gbar"><b data-el="hyd"></b></div>
            </div>
            <div className="gauge">
              <div className="lbl mono"><span>Collagen</span><i data-el="colv">0%</i></div>
              <div className="gbar gold"><b data-el="col"></b></div>
            </div>
          </div>
          <div className="phase" data-el="phase">1</div>
        </div>

        <nav className="rail">
          <div className="seg"><span>Reveal</span><i></i></div>
          <div className="seg"><span>Elixir</span><i></i></div>
          <div className="seg"><span>Heritage</span><i></i></div>
          <div className="seg"><span>Clarify</span><i></i></div>
          <div className="seg"><span>Nourish</span><i></i></div>
          <div className="seg"><span>Renew</span><i></i></div>
          <div className="seg"><span>Ritual</span><i></i></div>
        </nav>
      </div>

      <div className="zx-intro" data-el="intro">
        <video className="zx-intro-vid" data-el="introvid" src="/intro.mp4" muted loop playsInline preload="metadata"></video>
        <div className="zx-intro-bar">
          <span>Our story</span>
          <button className="zx-intro-btn" data-el="introbtn" type="button">Play</button>
        </div>
      </div>

      <div className="zloader" data-el="loader">
        <div className="inner">
          <div className="ttl">Zamora</div>
          <div className="lbar"><b data-el="lbar"></b></div>
          <div className="pct mono" data-el="lpct">Warming the elixir · 0%</div>
        </div>
      </div>

      <div className="nogl">
        <div>
          <div className="ttl mono" style={{ letterSpacing: '.3em', color: 'var(--rose)' }}>WebGL unavailable</div>
          <p>This experience renders a live 3D scene. Try a desktop browser with hardware acceleration enabled.</p>
        </div>
      </div>
    </div>
  )
}
