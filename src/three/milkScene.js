// Zamora Donkey Milk: pour -> silk -> bottle -> cotton-pad ritual -> product.
// Each beat has one lead (carafe, surface light, ribbon, pad); splashes and ripples land on impacts.
import * as THREE from 'three'
import { clamp, lerp, span, smooth, rnd, v2, taperTube, revealTube, createLiquid, createSplash, glassMaterial, flowTexture, makeLabel } from './kit.js'
import { easeOut, easeInOut } from './motion.js'

export function buildMilkScene(ctx) {
  const { scene, renderer, tex, textures, TOP, NARROW, REDUCED, isDisposed } = ctx
  const amb = REDUCED ? 0 : 1

  /* ---------- materials ---------- */
  const marbleTex = tex(1024, 512, (g, w, h) => {
    g.fillStyle = '#f3f1ed'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 6; i++) {
      const rg = g.createRadialGradient(rnd(0, w), rnd(0, h), 10, rnd(0, w), rnd(0, h), rnd(120, 300))
      rg.addColorStop(0, 'rgba(200,198,192,0.18)'); rg.addColorStop(1, 'rgba(200,198,192,0)')
      g.fillStyle = rg; g.fillRect(0, 0, w, h)
    }
    for (let i = 0; i < 16; i++) {
      g.strokeStyle = `rgba(${(150 + rnd(0, 40)) | 0},${(150 + rnd(0, 40)) | 0},${(156 + rnd(0, 40)) | 0},${rnd(0.12, 0.3).toFixed(2)})`
      g.lineWidth = rnd(0.6, 2.4)
      g.beginPath()
      let x = rnd(0, w), y = rnd(0, h)
      g.moveTo(x, y)
      for (let k = 0; k < 8; k++) { const nx = x + rnd(40, 140), ny = y + rnd(-60, 60); g.quadraticCurveTo(nx - rnd(20, 60), ny + rnd(-40, 40), nx, ny); x = nx; y = ny }
      g.stroke()
    }
  })
  marbleTex.wrapS = marbleTex.wrapT = THREE.RepeatWrapping
  marbleTex.repeat.set(2, 1)
  const marble = new THREE.MeshPhysicalMaterial({ map: marbleTex, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.7 })
  const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xfdfcfa, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9, side: THREE.DoubleSide })
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a466, metalness: 1, roughness: 0.28, envMapIntensity: 1.1 })
  const milk = new THREE.MeshPhysicalMaterial({ color: 0xfcfaf5, roughness: 0.26, clearcoat: 0.4, clearcoatRoughness: 0.2, envMapIntensity: 0.7, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') })
  const streamMat = new THREE.MeshPhysicalMaterial({ map: flowTexture(tex, '#fbf8f2', '#ffffff'), roughness: 0.22, clearcoat: 0.45, envMapIntensity: 0.75 })
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1, transparent: true, opacity: 0, envMapIntensity: 1.2 })
  const padBump = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 4000; i++) { const v = (110 + Math.random() * 60) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.8, 0, Math.PI * 2); g.fill() }
  }, false)
  const padMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.95, sheen: 1, sheenRoughness: 0.85, sheenColor: new THREE.Color('#ffffff'), bumpMap: padBump, bumpScale: 1.2 })
  const PAD_DRY = new THREE.Color('#ffffff'), PAD_WET = new THREE.Color('#f6efe2')

  /* ---------- marble pedestal ---------- */
  {
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.65, 0.18, 96), marble)
    t1.position.set(0.25, 0.09, 0)
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.17, 96), marble)
    t2.position.set(0.25, 0.265, 0)
    ;[t1, t2].forEach((m) => { m.castShadow = true; m.receiveShadow = true; scene.add(m) })
  }

  /* ---------- porcelain dish + milk surface ---------- */
  const dish = new THREE.Group()
  dish.position.set(-0.35, TOP, 0)
  scene.add(dish)
  {
    const pts = [], N = 22
    for (let i = 0; i <= N; i++) { const th = (i / N) * Math.PI / 2; pts.push([0.95 * Math.sin(th), 0.36 - 0.3 * Math.cos(th)]) }
    pts.push([0.985, 0.382])
    for (let i = N; i >= 0; i--) { const th = 0.35 + (i / N) * (Math.PI / 2 - 0.35); pts.push([1.01 * Math.sin(th), 0.37 - 0.34 * Math.cos(th)]) }
    pts.push([0.36, 0], [0, 0])
    const m = new THREE.Mesh(new THREE.LatheGeometry(v2(pts), 96), porcelain)
    m.castShadow = true; m.receiveShadow = true
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.01, 8, 120), gold)
    lip.rotation.x = Math.PI / 2; lip.position.y = 0.381
    dish.add(m, lip)
  }
  const innerR = (y) => { const c = clamp((0.36 - y) / 0.3, 0, 1); return 0.95 * Math.sqrt(1 - c * c) }
  const liq = createLiquid({ base: '#fbf8f2', blend: '#fbf8f2', gloss: 0.7 })
  dish.add(liq.mesh)

  /* ---------- glass carafe that pours (pivot at the mouth) ---------- */
  const PITCH_REST = new THREE.Vector3(-1.35, TOP + 1.1, -1.05)
  const PITCH_POUR = new THREE.Vector3(-0.82, 1.95, -0.05)
  const pitcher = new THREE.Group()
  pitcher.position.copy(PITCH_REST)
  scene.add(pitcher)
  const pBody = new THREE.Group()
  pBody.position.y = -1.1
  pitcher.add(pBody)
  pBody.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.25, 0], [0.3, 0.04], [0.33, 0.2], [0.33, 0.55], [0.28, 0.72], [0.18, 0.86], [0.15, 0.95], [0.16, 1.05], [0.18, 1.1], [0.15, 1.1], [0.13, 1.02]]), 64), glassMaterial()))
  const pMilk = new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0.03], [0.31, 0.03], [0.31, 0.55], [0.27, 0.7], [0, 0.7]]), 48), milk)
  pMilk.castShadow = true
  pBody.add(pMilk)

  const STREAM_SEG = 90, STREAM_RAD = 12
  const streamCurve = new THREE.CatmullRomCurve3([
    PITCH_POUR.clone(),
    new THREE.Vector3(-0.7, 1.84, -0.04),
    new THREE.Vector3(-0.58, 1.5, -0.02),
    new THREE.Vector3(-0.5, 1.0, 0),
    new THREE.Vector3(-0.47, TOP + 0.08, 0),
  ])
  const stream = new THREE.Mesh(taperTube(streamCurve, STREAM_SEG, 0.032, STREAM_RAD, (u) => lerp(1.25, 0.7, u)), streamMat)
  stream.visible = false
  scene.add(stream)

  const splash = createSplash(scene, milk, 120)

  /* ---------- pearls of light over the silk (decoration: fades, barely moves) ---------- */
  const PEARL_N = NARROW ? 10 : 16
  const pearlGeo = new THREE.SphereGeometry(0.035, 20, 14)
  const pearls = Array.from({ length: PEARL_N }, (_, i) => {
    const m = new THREE.Mesh(pearlGeo, pearlMat)
    m.userData = { a: (i / PEARL_N) * Math.PI * 2 + rnd(-0.2, 0.2), r: rnd(0.35, 0.75), lift: rnd(0.06, 0.18), ph: rnd(0, 6.28), d: 0.05 * Math.sqrt(i / (PEARL_N - 1)) }
    m.scale.setScalar(rnd(0.7, 1.3))
    m.visible = false
    dish.add(m)
    return m
  })

  /* ---------- the product: frosted bottle ---------- */
  const product = new THREE.Group()
  product.position.set(1.2, TOP, 0.15)
  scene.add(product)
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), TOP)
  product.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.3, 0], [0.33, 0.03], [0.34, 0.08], [0.34, 0.92], [0.31, 1.04], [0.2, 1.13], [0.14, 1.17], [0.135, 1.3], [0.105, 1.3], [0.105, 1.18]]), 96), glassMaterial({ roughness: 0.34, thickness: 0.4 })))
  const fillMesh = new THREE.Mesh(
    new THREE.LatheGeometry(v2([[0, 0.03], [0.31, 0.03], [0.316, 0.08], [0.316, 0.9], [0.28, 1.0], [0, 1.0]]), 64),
    new THREE.MeshPhysicalMaterial({ color: 0xfbf8f2, roughness: 0.3, clearcoat: 0.3, side: THREE.DoubleSide, clippingPlanes: [clip], clipShadows: true }),
  )
  fillMesh.castShadow = true
  fillMesh.visible = false
  product.add(fillMesh)
  const fillTop = new THREE.Mesh(new THREE.CircleGeometry(0.314, 48), new THREE.MeshPhysicalMaterial({ color: 0xfdfbf7, roughness: 0.22, clearcoat: 0.5 }))
  fillTop.rotation.x = -Math.PI / 2
  fillTop.visible = false
  product.add(fillTop)
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.347, 0.347, 0.4, 72, 1, true, -1.15, 2.3),
    new THREE.MeshStandardMaterial({ map: makeLabel(renderer, textures, { top: 'DONKEY MILK', name: 'Zamora', bottom: 'NATURAL SKIN CARE', accent: '#a93f63' }, isDisposed), roughness: 0.85 }),
  )
  label.position.y = 0.48
  label.castShadow = true
  product.add(label)
  const cap = new THREE.Group()
  product.add(cap)
  {
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.24, 48), gold); c1.position.y = 1.4
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.155, 0.03, 48), gold); c2.position.y = 1.535
    ;[c1, c2].forEach((m) => { m.castShadow = true })
    cap.add(c1, c2)
  }

  const RIB_SEG = 110, RIB_RAD = 12
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, TOP + 0.16, 0),
    new THREE.Vector3(-0.12, TOP + 0.95, 0.05),
    new THREE.Vector3(0.32, TOP + 1.62, 0.1),
    new THREE.Vector3(0.88, TOP + 1.86, 0.14),
    new THREE.Vector3(1.18, TOP + 1.6, 0.15),
    new THREE.Vector3(1.2, TOP + 1.05, 0.15),
    new THREE.Vector3(1.2, TOP + 0.25, 0.15),
  ])
  const ribbon = new THREE.Mesh(taperTube(ribbonCurve, RIB_SEG, 0.04, RIB_RAD, (u) => 1.15 - 0.35 * u), streamMat)
  ribbon.visible = false
  scene.add(ribbon)

  /* ---------- cotton pad for the ritual ---------- */
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.034, 48, 1), padMat)
  pad.castShadow = true
  scene.add(pad)
  const PAD_A = new THREE.Vector3(0.45, TOP + 0.017, 1.0)
  const PAD_HOVER = new THREE.Vector3(-0.35, TOP + 0.78, 0.05)
  const PAD_LIFT = new THREE.Vector3(-0.05, TOP + 1.0, 0.45)
  const SWEEP = new THREE.Vector3(0.15, TOP + 1.0, 0.55)
  const PAD_B = new THREE.Vector3(0.55, TOP + 0.017, 0.92)

  /* ---------- choreography ---------- */
  const cam = [
    { p: 0.0, v: [0.6, 2.8, 7.4, 0.2, 1.1, 0, 30] },
    { p: 0.1, v: [-0.5, 2.7, 5.8, -0.5, 1.2, -0.2, 30] },
    { p: 0.2, v: [0.9, 2.4, 4.9, -0.5, 1.0, 0, 31] },
    { p: 0.34, v: [-0.25, 3.5, 3.3, -0.35, 0.45, 0, 33] },
    { p: 0.45, v: [-1.5, 2.2, 3.7, -0.35, 0.5, 0, 33] },
    { p: 0.56, v: [0.6, 2.7, 5.7, 0.45, 1.05, 0.05, 31] },
    { p: 0.65, v: [1.6, 2.2, 4.8, 1.0, 1.2, 0.1, 31] },
    { p: 0.75, v: [0.3, 2.6, 4.7, -0.15, 0.85, 0.3, 32] },
    { p: 0.84, v: [0.7, 2.0, 4.4, 0.15, 1.05, 0.45, 32] },
    { p: 0.93, v: [1.8, 1.7, 4.5, 1.15, 1.05, 0.2, 30] },
    { p: 1.0, v: [2.2, 1.8, 5.0, 1.2, 1.0, 0.25, 30] },
  ]

  const tmp = new THREE.Vector3()
  let lastImp = -1, crownHit = false, dipHit = false

  const update = (p, dt, t, quiet) => {
    /* milk level: pour fills the dish, the bottle drains some of it */
    const pour = easeInOut(span(p, 0.165, 0.27))
    const level = lerp(0.065, 0.27, pour) - 0.09 * easeInOut(span(p, 0.55, 0.66))
    const R = Math.max(0.04, innerR(level) - 0.012)
    const surfY = TOP + level
    liq.mesh.visible = p > 0.168
    liq.mesh.position.y = level
    liq.mesh.scale.set(R, R, 1)
    const pourOn = span(p, 0.168, 0.19) * (1 - span(p, 0.262, 0.285))
    liq.u.uTime.value = t
    liq.u.uStir.value = 0.35 * smooth(0.33, 0.37, p) * (1 - smooth(0.45, 0.49, p)) + pourOn * 0.18
    // silk beat: the light glides across the surface
    const la = span(p, 0.32, 0.5) * Math.PI * 1.4 + 0.6
    liq.u.uLight.value.set(Math.cos(la) * 4, 7, Math.sin(la) * 4).normalize()

    /* carafe: lift (lead), tilt, pour, set back down */
    const lift = easeInOut(span(p, 0.085, 0.135))
    const back = easeInOut(span(p, 0.295, 0.335))
    tmp.copy(PITCH_REST).lerp(PITCH_POUR, lift).lerp(PITCH_REST, back)
    pitcher.position.copy(tmp)
    const tilt = easeInOut(span(p, 0.13, 0.165)) * (1 - easeInOut(span(p, 0.27, 0.3)))
    pitcher.rotation.z = -2.15 * tilt + Math.sin(t * 1.3) * 0.012 * amb * tilt
    pMilk.scale.y = lerp(1, 0.25, pour)

    const head = span(p, 0.163, 0.186)
    revealTube(stream, STREAM_SEG, STREAM_RAD, head, span(p, 0.266, 0.29))
    streamMat.map.offset.x -= dt * 1.8
    // the crown splash lands on first contact, the ripples keep time with the stream
    if (head >= 1 && !crownHit && !quiet) {
      liq.impact(-0.12 / R, 0, 1.0, t)
      splash.spawn(dish.position.x - 0.12, surfY + 0.01, 0, 26, 2.0, 0.026)
    }
    crownHit = head >= 1
    if (!quiet && pourOn > 0.3) {
      if (t - lastImp > 0.2) { lastImp = t; liq.impact(-0.12 / R, 0, 0.35, t) }
      if (Math.random() < dt * 30) splash.spawn(dish.position.x - 0.12, surfY + 0.01, 0, 2, 0.9, 0.018)
    }

    /* pearls over the silk */
    const pearlOp = smooth(0.34, 0.38, p) * (1 - smooth(0.45, 0.49, p))
    pearlMat.opacity = pearlOp
    const drift = span(p, 0.32, 0.5) * 1.4
    pearls.forEach((m) => {
      const d = m.userData
      m.visible = pearlOp > 0.01
      if (!m.visible) return
      const rise = easeOut(span(p, 0.34 + d.d, 0.41 + d.d)) * d.lift
      const ang = d.a + drift + Math.sin(t * 0.3 + d.ph) * 0.05 * amb
      const r = Math.min(d.r, R - 0.06)
      m.position.set(Math.cos(ang) * r, level + 0.04 + rise + Math.sin(t * 1.2 + d.ph) * 0.012 * amb, Math.sin(ang) * r)
    })

    /* bottle: cap off, ribbon flows in, fills, cap reseats */
    const capOff = easeOut(span(p, 0.5, 0.535)) * (1 - easeInOut(span(p, 0.665, 0.7)))
    cap.position.set(capOff * 0.55, capOff * 0.95, 0)
    cap.rotation.set(0, capOff * 2.4, -capOff * 0.2)
    revealTube(ribbon, RIB_SEG, RIB_RAD, span(p, 0.535, 0.575), span(p, 0.625, 0.66))
    const fill = easeInOut(span(p, 0.55, 0.66))
    const fy = lerp(0.035, 0.9, fill)
    fillMesh.visible = fill > 0.002
    fillTop.visible = fillMesh.visible
    fillTop.position.y = fy
    clip.constant = product.position.y + fy
    product.rotation.y = -0.35 + easeInOut(span(p, 0.88, 1)) * 0.6 + Math.sin(t * 0.35) * 0.03 * amb

    /* cotton pad: rise, dip, lift, three sweeps, settle */
    let px, py, pz, rx = 0
    if (p < 0.735) {
      const k = easeOut(span(p, 0.7, 0.735))
      px = lerp(PAD_A.x, PAD_HOVER.x, k); py = lerp(PAD_A.y, PAD_HOVER.y, k) + Math.sin(k * Math.PI) * 0.2; pz = lerp(PAD_A.z, PAD_HOVER.z, k)
    } else if (p < 0.76) {
      const k = easeInOut(span(p, 0.735, 0.755))
      px = PAD_HOVER.x; pz = PAD_HOVER.z; py = lerp(PAD_HOVER.y, surfY + 0.02, k)
    } else if (p < 0.78) {
      const k = easeOut(span(p, 0.76, 0.78))
      px = lerp(PAD_HOVER.x, PAD_LIFT.x, k); py = lerp(surfY + 0.02, PAD_LIFT.y, k); pz = lerp(PAD_HOVER.z, PAD_LIFT.z, k); rx = 1.25 * k
    } else if (p < 0.85) {
      const s = span(p, 0.78, 0.85)
      const a = easeInOut(s) * Math.PI * 6
      const blend = Math.min(1, s * 8)
      px = lerp(PAD_LIFT.x, SWEEP.x + Math.cos(a) * 0.3, blend)
      py = lerp(PAD_LIFT.y, SWEEP.y + Math.sin(a * 2) * 0.05, blend)
      pz = lerp(PAD_LIFT.z, SWEEP.z + Math.sin(a) * 0.16, blend)
      rx = 1.25
      if (!quiet && Math.random() < dt * 5) splash.spawn(px, py - 0.03, pz, 1, 0.3, 0.012)
    } else {
      const k = easeOut(span(p, 0.85, 0.88))
      px = lerp(SWEEP.x + 0.3, PAD_B.x, k); py = lerp(SWEEP.y, PAD_B.y, k); pz = lerp(SWEEP.z, PAD_B.z, k); rx = 1.25 * (1 - k)
    }
    pad.position.set(px, py, pz)
    pad.rotation.set(rx, 0, 0)
    padMat.color.copy(PAD_DRY).lerp(PAD_WET, span(p, 0.75, 0.76))
    const dipped = p >= 0.752 && p < 0.79
    if (dipped && !dipHit && !quiet) {
      liq.impact(0, -0.05 / R, 0.8, t)
      splash.spawn(PAD_HOVER.x, surfY + 0.01, PAD_HOVER.z, 8, 0.9, 0.016)
    }
    dipHit = dipped

    splash.update(dt, (q) => {
      if (q.y < TOP + 0.005) return true
      const dx = q.x - dish.position.x, dz = q.z - dish.position.z
      return q.y < surfY && dx * dx + dz * dz < R * R
    })
  }

  return { cam, update }
}
