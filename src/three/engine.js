// Shared runtime for a scroll-scrubbed product story. A scene module supplies
// build(ctx) -> { cam, update(p, dt, t, quiet) }; this file owns everything else.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { clamp, span, spline, makeTexFactory } from './kit.js'
import { easeOut } from './motion.js'
import { registerStory, notifyPlaying, playNextAfter } from '../autoplay.js'
import { initialQuality, getQuality, setQuality, isManual, onQuality } from './prefs.js'

// Sharpness (pixel ratio) stays high on every tier — a blurry canvas is the thing the eye
// reads as "poor quality". The tiers differ by shadow-map size, which is the real GPU cost,
// so the fps safety valve trims soft shadows rather than making the whole image blurry.
const PRESETS = {
  smooth: { pr: (d) => Math.min(d, 2), shadow: 1024 },
  high: { pr: (d) => Math.min(d, 2), shadow: 2048 },
  ultra: { pr: (d) => Math.min(Math.max(d, 2), 2.5), shadow: 4096 },
}
const AUTO_SECONDS = 32 // full story at auto-play speed
const CAP_IN = 0.03 // caption entrance length (scroll units)
const CAP_OUT = 0.018 // exits are shorter, and all parts leave together

// panel: the scene fills a panel beside another one (no caption offset, wider fov for narrow aspects).
// chrome: where captions, steps, bar and buttons live (defaults to the stage).
// register: only one panel per section should drive auto-play.
const PANEL_ASPECT = 1.75 // scenes were framed for this aspect; narrower panels widen the fov to keep it all in view
// progress: optional () => 0..1 that replaces scroll position (used by the video-style player).
// active: optional () => bool; while false the scene does not render.
export function createStory({ section, stage, chapters, steps, build, chrome = stage, panel = false, register = true, progress = null, active = null }) {
  let disposed = false
  let raf = 0
  const cleanups = []
  const fail = (err) => {
    // Never white-screen: keep the opening caption on a static backdrop and log the cause.
    console.error('[Zamora story] 3D scene disabled:', err)
    disposed = true
    cancelAnimationFrame(raf)
    stage.classList.add('no-gl', 'ready')
  }

  try {
    const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const COARSE = window.matchMedia('(pointer: coarse)').matches
    const NARROW = window.matchMedia('(max-width: 820px)').matches
    const $$ = (s) => [...chrome.querySelectorAll(s)]

    /* ---------- renderer ---------- */
    const canvas = document.createElement('canvas')
    canvas.className = 'story-canvas'
    stage.prepend(canvas)
    cleanups.push(() => canvas.remove())
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    cleanups.push(() => { renderer.dispose(); renderer.forceContextLoss() })
    renderer.setClearColor(0x000000, 0)
    // Colour grade. ACESFilmic desaturated these pale milk/cream pastels into a flat, washed-out
    // grey, so we use Linear: it keeps full saturation and contrast (the product "pops"), and the
    // trimmed exposure stops the bright highlights from blowing out to white.
    // To retune in one place: punchier → lower exposure (e.g. 0.85); brighter → raise it (e.g. 1.05);
    // softer/filmic again → THREE.AgXToneMapping with exposure ~1.1.
    renderer.toneMapping = THREE.LinearToneMapping
    renderer.toneMappingExposure = 0.95
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.localClippingEnabled = true

    const dpr = () => window.devicePixelRatio || 1
    let quality = initialQuality(COARSE)
    let W = Math.max(1, stage.clientWidth)
    let H = Math.max(1, stage.clientHeight)
    renderer.setPixelRatio(PRESETS[quality].pr(dpr()))
    renderer.setSize(W, H, false)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100)
    const frameCamera = () => {
      camera.aspect = W / H
      // captions sit on the left on desktop and at the bottom on phones
      if (panel && W <= 820) camera.setViewOffset(W, H, 0, H * 0.2, W, H) // phones: lift the scene above the captions
      else if (panel) camera.clearViewOffset()
      else if (W > 820) camera.setViewOffset(W, H, -W * 0.13, 0, W, H)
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
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.15 }))
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    scene.add(ground)

    /* ---------- the product scene ---------- */
    const textures = []
    const tex = makeTexFactory(renderer, textures)
    const story = build({ THREE, scene, renderer, camera, key, tex, textures, TOP: 0.35, NARROW, REDUCED, isDisposed: () => disposed })
    cleanups.push(() => {
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose())
      })
      textures.forEach((tx) => tx.dispose())
    })

    /* ---------- captions: title leads, body and buttons follow; exits leave together ---------- */
    const caps = chapters.map((_, i) => {
      const el = chrome.querySelector(`[data-ch="${i}"]`)
      return { el, lead: el.querySelector('h1, h2'), body: el.querySelector('.story-body'), cta: el.querySelector('.story-cta'), sig: '' }
    })
    const move = REDUCED ? 0 : 1
    const paintCaptions = (p) => {
      caps.forEach((c, i) => {
        const [a, b] = chapters[i].r
        const first = i === 0, last = i === chapters.length - 1
        const kLead = first ? 1 : easeOut(span(p, a, a + CAP_IN))
        const kBody = first ? 1 : easeOut(span(p, a + 0.008, a + 0.008 + CAP_IN))
        const kCta = first ? 1 : easeOut(span(p, a + 0.014, a + 0.014 + CAP_IN))
        const out = last ? 1 : 1 - span(p, b - CAP_OUT, b)
        const sig = `${kLead.toFixed(3)}|${kBody.toFixed(3)}|${kCta.toFixed(3)}|${out.toFixed(3)}`
        if (sig === c.sig) return
        c.sig = sig
        c.el.style.opacity = out.toFixed(3)
        c.el.style.visibility = out < 0.01 || kLead < 0.01 ? 'hidden' : 'visible'
        if (c.lead) { c.lead.style.opacity = kLead.toFixed(3); c.lead.style.transform = `translate3d(0, ${((1 - kLead) * 24 * move).toFixed(1)}px, 0)` }
        if (c.body) { c.body.style.opacity = kBody.toFixed(3); c.body.style.transform = `translate3d(0, ${((1 - kBody) * 12 * move).toFixed(1)}px, 0)` }
        if (c.cta) { c.cta.style.opacity = kCta.toFixed(3); c.cta.style.transform = `translate3d(0, ${((1 - kCta) * 6 * move).toFixed(1)}px, 0)` }
      })
    }
    const stepEls = $$('.story-steps li')
    let stepOn = -2
    const bar = chrome.querySelector('.story-bar span')
    const hint = chrome.querySelector('.story-hint')
    const paintChrome = (p) => {
      paintCaptions(p)
      let on = -1
      steps.forEach((s, i) => { if (p >= s.r[0] && p < s.r[1]) on = i })
      if (on !== stepOn) {
        stepOn = on
        stepEls.forEach((el, i) => { el.classList.toggle('on', i === on); el.classList.toggle('done', on > i) })
      }
      if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`
      if (hint) hint.style.opacity = (1 - span(p, 0.004, 0.03)).toFixed(3)
    }

    /* ---------- quality (shared across stories) ---------- */
    const qBtns = $$('[data-q]')
    const markQ = () => qBtns.forEach((b) => b.classList.toggle('on', b.getAttribute('data-q') === quality))
    const applyQ = (q) => {
      quality = q
      renderer.setPixelRatio(PRESETS[q].pr(dpr()))
      renderer.setSize(W, H, false)
      const s = PRESETS[q].shadow
      if (key.shadow.mapSize.x !== s) {
        key.shadow.mapSize.set(s, s)
        if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null }
      }
      markQ()
    }
    const onQ = (e) => setQuality(e.currentTarget.getAttribute('data-q'), true)
    qBtns.forEach((b) => b.addEventListener('click', onQ))
    cleanups.push(() => qBtns.forEach((b) => b.removeEventListener('click', onQ)))
    cleanups.push(onQuality(applyQ))
    if (getQuality() !== quality) applyQ(getQuality())
    markQ()

    /* ---------- pointer parallax (fine pointers only) ---------- */
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 }
    const onPointer = (e) => { pointer.x = (e.clientX / window.innerWidth) * 2 - 1; pointer.y = (e.clientY / window.innerHeight) * 2 - 1 }
    if (!COARSE && !REDUCED) {
      window.addEventListener('pointermove', onPointer, { passive: true })
      cleanups.push(() => window.removeEventListener('pointermove', onPointer))
    }

    /* ---------- progress + visibility ---------- */
    const getP = () => {
      if (progress) return clamp(progress(), 0, 1)
      const r = section.getBoundingClientRect()
      const total = r.height - H
      return total > 0 ? clamp(-r.top / total, 0, 1) : 0
    }
    let visible = true, snap = true, ready = false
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

    /* ---------- auto-play (coordinated by ../autoplay.js) ---------- */
    const rootStyle = document.documentElement.style
    let auto = false, autoY = 0, lastSetY = 0
    const api = { el: section, isPlaying: () => auto }
    const setAuto = (on) => {
      auto = on
      rootStyle.scrollBehavior = on ? 'auto' : '' // CSS smooth scrolling would fight the per-frame steps
      autoY = lastSetY = window.scrollY
      notifyPlaying(api, on)
    }
    api.stop = () => { if (auto) setAuto(false) }
    api.play = (fromStart) => {
      if (fromStart || getP() > 0.995) {
        rootStyle.scrollBehavior = 'auto'
        window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY)
      }
      setAuto(true)
    }
    if (register) cleanups.push(registerStory(api))
    const playEls = $$('[data-autoplay]')
    const onPlayBtn = () => (auto ? api.stop() : api.play(false))
    const isControl = (e) => Boolean(e.target && e.target.closest && e.target.closest('button, a, input, textarea, select'))
    const onKey = (e) => { if (!isControl(e) && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) api.stop() }
    const onWheel = () => api.stop()
    playEls.forEach((b) => b.addEventListener('click', onPlayBtn))
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    cleanups.push(() => {
      playEls.forEach((b) => b.removeEventListener('click', onPlayBtn))
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      if (auto) setAuto(false)
    })
    const stepAuto = (dt) => {
      // the page moved without us (swipe, scrollbar drag, link jump): hand control back
      if (Math.abs(window.scrollY - lastSetY) > 6) { setAuto(false); return }
      const top = section.getBoundingClientRect().top + window.scrollY
      const total = section.offsetHeight - H
      const end = top + total
      const speed = (total / AUTO_SECONDS) * (window.scrollY < top - 2 ? 2.2 : 1) // glide quickly to the story's start
      autoY += speed * dt
      if (autoY >= end) {
        window.scrollTo(0, end)
        setAuto(false)
        playNextAfter(api) // continue into the next product story
      } else {
        window.scrollTo(0, autoY)
        lastSetY = window.scrollY
      }
    }

    /* ---------- loop ---------- */
    const camTarget = new THREE.Vector3()
    let p = 0, t = 0, last = performance.now(), frames = 0, acc = 0, wasIdle = false
    renderer.compile(scene, camera)
    const loop = (now) => {
      if (disposed) return
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!visible || document.hidden) return
      if (active && !active()) { wasIdle = true; return }
      if (wasIdle) { wasIdle = false; snap = true }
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
        const c = spline(story.cam, p)
        pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 3))
        pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 3))
        const amb = REDUCED ? 0 : 1
        camera.position.set(c[0] + pointer.sx * 0.16 + Math.sin(t * 0.27) * 0.03 * amb, c[1] - pointer.sy * 0.09 + Math.sin(t * 0.41) * 0.025 * amb, c[2])
        camTarget.set(c[3], c[4], c[5])
        camera.lookAt(camTarget)
        let fov = c[6]
        const aspect = W / H
        if (panel && aspect < PANEL_ASPECT) {
          fov = Math.min(W <= 820 ? 72 : 62, (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (PANEL_ASPECT / aspect)) * 180) / Math.PI)
        }
        if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() }
        story.update(p, dt, t, quiet)
        paintChrome(p)
        renderer.render(scene, camera)
        if (!ready) { ready = true; stage.classList.add('ready') }
        frames++; acc += dt
        if (acc > 2) {
          const fps = frames / acc
          frames = 0; acc = 0
          if (!isManual() && getQuality() === 'high' && fps < 38) setQuality('smooth', false)
        }
      } catch (err) { fail(err) }
    }
    raf = requestAnimationFrame(loop)
  } catch (err) {
    fail(err)
  }

  return () => {
    disposed = true
    cancelAnimationFrame(raf)
    for (let i = cleanups.length - 1; i >= 0; i--) { try { cleanups[i]() } catch (e) { /* ignore */ } }
    stage.classList.remove('ready', 'no-gl')
  }
}
