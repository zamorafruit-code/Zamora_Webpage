// Zamora Milk: milk poured -> colour drops whisked through -> bottled and capped
// -> tipped onto a cotton ball, three sweeps -> product. One lead per beat; splashes land on impacts.
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { lerp, span, smooth, rnd, v2, taperTube, revealTube, createLiquid, createSplash, glassMaterial, flowTexture, makeLabel } from './kit.js'
import { easeOut, easeInOut } from './motion.js'

export function buildMilkScene(ctx) {
  const { scene, renderer, tex, textures, TOP, NARROW, REDUCED, isDisposed } = ctx
  const amb = REDUCED ? 0 : 1

  /* ---------- materials ---------- */
  const marbleTex = tex(1024, 512, (g, w, h) => {
    g.fillStyle = '#231e1f'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 9; i++) {
      const x = rnd(0, w), y = rnd(0, h), rg = g.createRadialGradient(x, y, 10, x, y, rnd(120, 320))
      rg.addColorStop(0, i % 2 ? 'rgba(70,52,56,0.5)' : 'rgba(12,10,11,0.5)'); rg.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = rg; g.fillRect(0, 0, w, h)
    }
    const vein = (col, a0, a1, lw0, lw1, n) => {
      for (let i = 0; i < n; i++) {
        g.strokeStyle = col.replace('A', rnd(a0, a1).toFixed(2))
        g.lineWidth = rnd(lw0, lw1)
        g.beginPath()
        let x = rnd(-100, w), y = rnd(0, h)
        g.moveTo(x, y)
        for (let k = 0; k < 9; k++) { const nx = x + rnd(40, 150), ny = y + rnd(-70, 70); g.quadraticCurveTo(nx - rnd(20, 60), ny + rnd(-40, 40), nx, ny); x = nx; y = ny }
        g.stroke()
      }
    }
    vein('rgba(214,206,200,A)', 0.08, 0.2, 0.5, 1.4, 22) // faint white veins
    vein('rgba(212,172,104,A)', 0.45, 0.85, 0.8, 2.2, 9) // gold veins
  })
  marbleTex.wrapS = marbleTex.wrapT = THREE.RepeatWrapping
  marbleTex.repeat.set(2, 1)
  const marble = new THREE.MeshPhysicalMaterial({ map: marbleTex, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a466, metalness: 1, roughness: 0.28, envMapIntensity: 1.1 })
  const steel = new THREE.MeshStandardMaterial({ color: 0xdfe2e4, metalness: 1, roughness: 0.2, envMapIntensity: 1.2 })
  // three botanical drops fold into the milk; the label wears the same colours
  const TINTS = [
    { hex: '#e58fa6', x: -0.4, y: 0.16, t: 0.272 }, // rose
    { hex: '#d8a24a', x: 0.36, y: 0.26, t: 0.288 }, // gold
    { hex: '#a9416a', x: 0.04, y: -0.42, t: 0.304 }, // berry
  ]
  const PALETTE = TINTS.map((d) => d.hex)
  const MILK = new THREE.Color('#fbf8f2'), BLEND = new THREE.Color('#f9eee8')
  const milkMat = new THREE.MeshPhysicalMaterial({ color: 0xfcfaf5, roughness: 0.26, clearcoat: 0.4, clearcoatRoughness: 0.2, envMapIntensity: 0.7, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') })
  const columnMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf8f2, roughness: 0.3, clearcoat: 0.4, envMapIntensity: 0.7 })
  const blendMat = new THREE.MeshPhysicalMaterial({ color: 0xf9eee8, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 0.8, sheen: 0.5, sheenColor: new THREE.Color('#ffffff') })
  const streamMat = new THREE.MeshPhysicalMaterial({ map: flowTexture(tex, '#fbf8f2', '#ffffff'), roughness: 0.22, clearcoat: 0.45, envMapIntensity: 0.75 })
  const ribbonMat = new THREE.MeshPhysicalMaterial({ map: flowTexture(tex, '#f7ebe4', '#fffaf6'), roughness: 0.2, clearcoat: 0.7, envMapIntensity: 0.8 })
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1, transparent: true, opacity: 0, envMapIntensity: 1.2 })
  const padBump = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 4000; i++) { const v = (110 + Math.random() * 60) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.8, 0, Math.PI * 2); g.fill() }
  }, false)
  const padMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.95, sheen: 1, sheenRoughness: 0.85, sheenColor: new THREE.Color('#ffffff'), bumpMap: padBump, bumpScale: 1.2 })

  /* ---------- marble pedestal ---------- */
  {
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.65, 0.18, 96), marble)
    t1.position.set(0.25, 0.09, 0)
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.17, 96), marble)
    t2.position.set(0.25, 0.265, 0)
    ;[t1, t2].forEach((m) => { m.castShadow = true; m.receiveShadow = true; scene.add(m) })
    ;[[2.6, 0.18], [2.3, 0.35]].forEach(([r, y]) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r + 0.005, 0.012, 10, 160), gold)
      rim.rotation.x = Math.PI / 2
      rim.position.set(0.25, y, 0)
      scene.add(rim)
    })
  }

  /* ---------- glass beaker: the formulation vessel ---------- */
  const IN_R = 0.54
  const beaker = new THREE.Group()
  beaker.position.set(-0.35, TOP, 0)
  scene.add(beaker)
  beaker.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.55, 0], [0.562, 0.02], [0.562, 0.78], [0.58, 0.8], [0.548, 0.8], [0.548, 0.03], [0, 0.03]]), 96), glassMaterial()))
  const columnGeo = new THREE.CylinderGeometry(IN_R, IN_R, 1, 64)
  columnGeo.translate(0, 0.5, 0)
  const column = new THREE.Mesh(columnGeo, columnMat)
  column.position.y = 0.03
  column.castShadow = true
  column.visible = false
  beaker.add(column)
  const liq = createLiquid({ base: '#fbf8f2', blend: '#f9eee8', gloss: 0.6 })
  liq.mesh.scale.set(IN_R, IN_R, 1)
  beaker.add(liq.mesh)
  TINTS.forEach((d, i) => liq.color(i, d.hex))
  const tintDrops = TINTS.map((d) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 16), new THREE.MeshPhysicalMaterial({ color: d.hex, roughness: 0.12, clearcoat: 1, transmission: 0.25, thickness: 0.2 }))
    m.scale.set(1, 1.25, 1)
    m.castShadow = true
    m.visible = false
    scene.add(m)
    return m
  })
  const tintLanded = TINTS.map(() => false)

  /* ---------- carafe of milk (pivot at the mouth) ---------- */
  const PITCH_REST = new THREE.Vector3(-1.45, TOP + 1.1, -0.95)
  const PITCH_POUR = new THREE.Vector3(-0.9, 2.4, -0.05)
  const pitcher = new THREE.Group()
  pitcher.position.copy(PITCH_REST)
  scene.add(pitcher)
  const pBody = new THREE.Group()
  pBody.position.y = -1.1
  pitcher.add(pBody)
  pBody.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.25, 0], [0.3, 0.04], [0.33, 0.2], [0.33, 0.55], [0.28, 0.72], [0.18, 0.86], [0.15, 0.95], [0.16, 1.05], [0.18, 1.1], [0.15, 1.1], [0.13, 1.02]]), 64), glassMaterial()))
  const pMilk = new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0.03], [0.31, 0.03], [0.31, 0.55], [0.27, 0.7], [0, 0.7]]), 48), milkMat)
  pMilk.castShadow = true
  pBody.add(pMilk)

  const STREAM_SEG = 90, STREAM_RAD = 12
  const streamCurve = new THREE.CatmullRomCurve3([
    PITCH_POUR.clone(),
    new THREE.Vector3(-0.78, 2.28, -0.04),
    new THREE.Vector3(-0.64, 1.85, -0.02),
    new THREE.Vector3(-0.55, 1.25, 0),
    new THREE.Vector3(-0.5, TOP + 0.06, 0),
  ])
  const stream = new THREE.Mesh(taperTube(streamCurve, STREAM_SEG, 0.03, STREAM_RAD, (u) => lerp(1.25, 0.7, u)), streamMat)
  stream.visible = false
  scene.add(stream)

  const splash = createSplash(scene, milkMat, 120)

  /* ---------- whisk that folds the colours through the milk ---------- */
  const whisk = new THREE.Group()
  whisk.visible = false
  scene.add(whisk)
  {
    const loopGeo = new THREE.TorusGeometry(0.11, 0.0045, 6, 48)
    for (let i = 0; i < 6; i++) {
      const loop = new THREE.Mesh(loopGeo, steel)
      loop.scale.set(1, 1.8, 1)
      loop.position.y = 0.2
      loop.rotation.y = (i / 6) * Math.PI
      loop.castShadow = true
      whisk.add(loop)
    }
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.72, 20), steel)
    handle.position.y = 0.74
    handle.castShadow = true
    whisk.add(handle)
  }
  const WHISK_OUT = new THREE.Vector3(0.9, TOP + 2.3, -0.2)

  /* ---------- pearls of light while it whips (decoration: fades, barely moves) ---------- */
  const PEARL_N = NARROW ? 10 : 16
  const pearlGeo = new THREE.SphereGeometry(0.03, 20, 14)
  const pearls = Array.from({ length: PEARL_N }, (_, i) => {
    const m = new THREE.Mesh(pearlGeo, pearlMat)
    m.userData = { a: (i / PEARL_N) * Math.PI * 2 + rnd(-0.2, 0.2), r: rnd(0.22, 0.46), lift: rnd(0.06, 0.18), ph: rnd(0, 6.28), d: 0.04 * Math.sqrt(i / (PEARL_N - 1)) }
    m.scale.setScalar(rnd(0.7, 1.3))
    m.visible = false
    beaker.add(m)
    return m
  })

  /* ---------- the product: frosted bottle ---------- */
  const product = new THREE.Group()
  product.position.set(1.2, TOP, 0.15)
  scene.add(product)
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), TOP)
  product.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.3, 0], [0.33, 0.03], [0.34, 0.08], [0.34, 0.9], [0.32, 1.0], [0.22, 1.07], [0.15, 1.1], [0.14, 1.18], [0.11, 1.18], [0.11, 1.1]]), 96), glassMaterial({ roughness: 0.16, thickness: 0.35 })))
  const fillMesh = new THREE.Mesh(
    new THREE.LatheGeometry(v2([[0, 0.03], [0.31, 0.03], [0.316, 0.08], [0.316, 0.88], [0.27, 0.97], [0, 0.97]]), 64),
    new THREE.MeshPhysicalMaterial({ color: 0xf8ece5, roughness: 0.28, clearcoat: 0.4, side: THREE.DoubleSide, clippingPlanes: [clip], clipShadows: true }),
  )
  fillMesh.castShadow = true
  fillMesh.visible = false
  product.add(fillMesh)
  const fillTop = new THREE.Mesh(new THREE.CircleGeometry(0.314, 48), blendMat)
  fillTop.rotation.x = -Math.PI / 2
  fillTop.visible = false
  product.add(fillTop)
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.347, 0.347, 0.4, 72, 1, true, -1.15, 2.3),
    new THREE.MeshStandardMaterial({ map: makeLabel(renderer, textures, { top: 'FACE MILK', name: 'Zamora', bottom: 'NATURAL SKIN CARE', accent: '#a93f63', palette: PALETTE }, isDisposed), roughness: 0.85 }),
  )
  label.position.y = 0.48
  label.castShadow = true
  product.add(label)

  // gold screw cap: lives in world space so it can be parked on the marble while the bottle tips
  const cap = new THREE.Group()
  scene.add(cap)
  {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 48), gold)
    body.position.y = 0.11
    const top = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 12, 48), gold)
    top.rotation.x = Math.PI / 2; top.position.y = 0.22
    ;[body, top].forEach((m) => { m.castShadow = true; cap.add(m) })
  }
  const CAP_ON = new THREE.Vector3(0, 1.12, 0)
  const CAP_PARK = new THREE.Vector3(1.85, TOP, 0.75)
  const MOUTH = new THREE.Vector3(0, 1.18, 0)

  const RIB_SEG = 110, RIB_RAD = 12
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, TOP + 0.3, 0),
    new THREE.Vector3(-0.1, TOP + 1.05, 0.05),
    new THREE.Vector3(0.34, TOP + 1.7, 0.1),
    new THREE.Vector3(0.9, TOP + 1.9, 0.14),
    new THREE.Vector3(1.18, TOP + 1.62, 0.15),
    new THREE.Vector3(1.2, TOP + 1.05, 0.15),
    new THREE.Vector3(1.2, TOP + 0.25, 0.15),
  ])
  const ribbon = new THREE.Mesh(taperTube(ribbonCurve, RIB_SEG, 0.045, RIB_RAD, (u) => 1.1 - 0.35 * u), ribbonMat)
  ribbon.visible = false
  scene.add(ribbon)

  /* ---------- cotton ball, the milk it soaks up, and the drops from the bottle ---------- */
  const BALL_R = 0.13
  const ballGeo = mergeVertices(new THREE.IcosahedronGeometry(BALL_R, 5))
  {
    const pos = ballGeo.attributes.position, v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const n = v.clone().normalize()
      const k = 1 + 0.07 * Math.sin(n.x * 9 + n.y * 4) * Math.cos(n.z * 8 - n.y * 3) + 0.04 * Math.sin(n.x * 23 + n.z * 19) + 0.025 * Math.sin(n.y * 41 + n.x * 37)
      v.copy(n).multiplyScalar(BALL_R * k)
      pos.setXYZ(i, v.x, v.y * 0.82, v.z)
    }
    ballGeo.computeVertexNormals()
  }
  const ball = new THREE.Mesh(ballGeo, padMat)
  ball.castShadow = true
  scene.add(ball)
  const soakMat = new THREE.MeshPhysicalMaterial({ color: 0xf6efe6, roughness: 0.3, clearcoat: 0.5, transparent: true, opacity: 0.9 })
  const soak = new THREE.Mesh(new THREE.SphereGeometry(BALL_R * 0.98, 32, 16, 0, Math.PI * 2, 0, 0.9), soakMat)
  soak.visible = false
  ball.add(soak)
  const dropGeo = new THREE.SphereGeometry(0.028, 16, 12)
  const drops = [0, 1, 2].map(() => { const d = new THREE.Mesh(dropGeo, milkMat); d.visible = false; d.scale.set(1, 1.3, 1); scene.add(d); return d })
  const BALL_REST = new THREE.Vector3(0.6, TOP + BALL_R * 0.8, 1.0)
  const BALL_END = new THREE.Vector3(0.55, TOP + BALL_R * 0.8, 0.95)
  const SWEEP = new THREE.Vector3(0.35, TOP + 1.0, 0.7)
  // where the mouth sits when the bottle is fully tipped; the ball waits under it
  const UNDER = (() => {
    const o = new THREE.Object3D()
    o.position.set(1.2, TOP + 0.9, 0.15)
    o.rotation.set(0, 0.6, 1.95)
    o.updateMatrixWorld()
    const v = o.localToWorld(MOUTH.clone())
    return new THREE.Vector3(v.x, BALL_REST.y, v.z)
  })()

  /* ---------- choreography ---------- */
  const cam = [
    { p: 0.0, v: [0.6, 2.8, 7.4, 0.25, 1.15, 0, 30] },
    { p: 0.1, v: [-0.6, 2.6, 5.6, -0.55, 1.35, -0.2, 30] },
    { p: 0.2, v: [0.9, 2.5, 4.9, -0.45, 1.1, 0, 31] },
    { p: 0.33, v: [-0.1, 3.4, 3.2, -0.35, 0.8, 0, 33] },
    { p: 0.43, v: [-1.4, 2.3, 3.4, -0.35, 0.9, 0, 33] },
    { p: 0.53, v: [0.6, 2.7, 5.6, 0.45, 1.15, 0.05, 31] },
    { p: 0.62, v: [1.6, 2.3, 4.7, 1.0, 1.25, 0.1, 31] },
    { p: 0.72, v: [1.0, 1.9, 4.1, 0.55, 0.85, 0.5, 31] },
    { p: 0.8, v: [0.3, 2.1, 4.3, 0.4, 1.1, 0.6, 32] },
    { p: 0.92, v: [1.8, 1.7, 4.5, 1.15, 1.05, 0.2, 30] },
    { p: 1.0, v: [2.2, 1.8, 5.0, 1.2, 1.0, 0.25, 30] },
  ]

  const tmp = new THREE.Vector3(), tip = new THREE.Vector3(), under = new THREE.Vector3(), capOn = new THREE.Vector3()
  let lastImp = -1, crownHit = false

  const update = (p, dt, t, quiet) => {
    /* level in the beaker: milk fills it, the bottle draws it off */
    const pour = easeInOut(span(p, 0.155, 0.25))
    const level = lerp(0.04, 0.5, pour) - 0.2 * easeInOut(span(p, 0.52, 0.64))
    const surfY = TOP + level
    column.visible = p > 0.158
    column.scale.y = Math.max(0.001, level - 0.03)
    liq.mesh.visible = column.visible
    liq.mesh.position.y = level
    const pourOn = span(p, 0.158, 0.175) * (1 - span(p, 0.235, 0.255))
    const whip = easeInOut(span(p, 0.37, 0.45)) // swirl the colours first, then blend smooth
    liq.u.uTime.value = t
    liq.u.uStir.value = 0.9 * smooth(0.335, 0.355, p) * (1 - smooth(0.42, 0.445, p)) + pourOn * 0.18
    liq.u.uMix.value = whip // colours -> soft blush milk
    liq.u.uGloss.value = 0.6 + 0.15 * whip
    columnMat.color.copy(MILK).lerp(BLEND, whip)

    /* carafe: lift (lead), tilt, pour, set back down */
    const lift = easeInOut(span(p, 0.085, 0.13))
    const back = easeInOut(span(p, 0.265, 0.3))
    tmp.copy(PITCH_REST).lerp(PITCH_POUR, lift).lerp(PITCH_REST, back)
    pitcher.position.copy(tmp)
    const tilt = easeInOut(span(p, 0.125, 0.155)) * (1 - easeInOut(span(p, 0.24, 0.27)))
    pitcher.rotation.z = -2.15 * tilt + Math.sin(t * 1.3) * 0.012 * amb * tilt
    pMilk.scale.y = lerp(1, 0.25, pour)

    const head = span(p, 0.15, 0.17)
    revealTube(stream, STREAM_SEG, STREAM_RAD, head, span(p, 0.24, 0.26))
    streamMat.map.offset.x -= dt * 1.8
    const hitX = -0.15 / IN_R
    if (head >= 1 && !crownHit && !quiet) {
      liq.impact(hitX, 0, 1.0, t)
      splash.spawn(beaker.position.x - 0.15, surfY + 0.01, 0, 22, 1.8, 0.024)
    }
    crownHit = head >= 1
    if (!quiet && pourOn > 0.3) {
      if (t - lastImp > 0.2) { lastImp = t; liq.impact(hitX, 0, 0.35, t) }
      if (Math.random() < dt * 30) splash.spawn(beaker.position.x - 0.15, surfY + 0.01, 0, 2, 0.9, 0.018)
    }

    /* botanical drops: fall one by one, ring the surface, bloom into colour */
    TINTS.forEach((d, i) => {
      const e = span(p, d.t - 0.02, d.t)
      const m = tintDrops[i]
      const wx = beaker.position.x + d.x * IN_R, wz = beaker.position.z - d.y * IN_R
      m.visible = e > 0 && e < 1
      if (m.visible) m.position.set(wx, lerp(TOP + 2.3, surfY + 0.03, e * e), wz)
      const landed = e >= 1
      if (landed && !tintLanded[i] && !quiet) {
        liq.impact(d.x, d.y, 0.7, t)
        splash.spawn(wx, surfY + 0.01, wz, 8, 1.1, 0.016)
      }
      tintLanded[i] = landed
      const bloom = easeOut(span(p, d.t, d.t + 0.05))
      liq.pigment(i, d.x, d.y, lerp(0.05, 0.34, bloom), landed ? 1 : 0)
    })

    /* whisk: dips in, spins two orbits, lifts out */
    whisk.visible = p > 0.29 && p < 0.465
    if (whisk.visible) {
      const phi = easeInOut(span(p, 0.335, 0.43)) * Math.PI * 4
      tmp.set(beaker.position.x + Math.cos(phi) * 0.12, surfY - 0.12, beaker.position.z + Math.sin(phi) * 0.12)
      whisk.position.copy(WHISK_OUT).lerp(tmp, easeOut(span(p, 0.3, 0.335))).lerp(WHISK_OUT, easeOut(span(p, 0.43, 0.465)))
      whisk.rotation.set(0.15 * Math.sin(phi), phi * 3, 0.15 * Math.cos(phi))
    }

    /* pearls while it whips */
    const pearlOp = smooth(0.34, 0.37, p) * (1 - smooth(0.44, 0.47, p))
    pearlMat.opacity = pearlOp
    pearls.forEach((m) => {
      const d = m.userData
      m.visible = pearlOp > 0.01
      if (!m.visible) return
      const rise = easeOut(span(p, 0.34 + d.d, 0.4 + d.d)) * d.lift
      const ang = d.a + whip * 2.2 + Math.sin(t * 0.3 + d.ph) * 0.05 * amb
      m.position.set(Math.cos(ang) * d.r, level + 0.04 + rise + Math.sin(t * 1.2 + d.ph) * 0.012 * amb, Math.sin(ang) * d.r)
    })

    /* bottle: cap off, milk ribbons in, fills, cap screws back on */
    const capOff = Math.max(
      easeOut(span(p, 0.48, 0.51)) * (1 - easeInOut(span(p, 0.645, 0.675))),
      easeOut(span(p, 0.68, 0.705)) * (1 - easeInOut(span(p, 0.85, 0.875))),
    )
    revealTube(ribbon, RIB_SEG, RIB_RAD, span(p, 0.51, 0.55), span(p, 0.6, 0.635))
    ribbonMat.map.offset.x -= dt * 1.4
    const fill = easeInOut(span(p, 0.525, 0.64))
    const fy = lerp(0.035, 0.86, fill) - 0.06 * span(p, 0.73, 0.775)
    // tip the bottle over the cotton ball (as if lifted by hand), then stand it back up
    const tipUp = easeInOut(span(p, 0.7, 0.73)) * (1 - easeInOut(span(p, 0.775, 0.8)))
    product.position.y = TOP + 0.9 * tipUp
    product.rotation.z = 1.95 * tipUp
    const ritual = p > 0.66 && p < 0.88
    product.rotation.y = lerp(0.6, 0.15, easeInOut(span(p, 0.88, 1))) + (ritual ? 0 : Math.sin(t * 0.35) * 0.03 * amb)
    fillMesh.visible = fill > 0.002
    fillTop.visible = fillMesh.visible && tipUp < 0.02
    fillTop.position.y = fy
    clip.constant = tipUp > 0.02 ? 99 : product.position.y + fy
    product.updateMatrixWorld()

    // cap: on the bottle, or parked on the marble with a small hop
    capOn.copy(CAP_ON)
    product.localToWorld(capOn)
    cap.position.copy(capOn).lerp(CAP_PARK, capOff)
    cap.position.y += Math.sin(capOff * Math.PI) * 0.45
    cap.rotation.set(0, product.rotation.y + capOff * 3.0, 0)

    /* ritual: ball slides under the mouth, three drops soak it, three sweeps, settle */
    tip.copy(MOUTH)
    product.localToWorld(tip)
    under.copy(UNDER)
    let bx, by, bz
    if (p < 0.8) {
      const k = easeOut(span(p, 0.69, 0.73))
      bx = lerp(BALL_REST.x, under.x, k); by = BALL_REST.y + Math.sin(k * Math.PI) * 0.1; bz = lerp(BALL_REST.z, under.z, k)
    } else if (p < 0.85) {
      const s = span(p, 0.8, 0.85)
      const a = easeInOut(s) * Math.PI * 6
      const blend = easeOut(Math.min(1, s * 6))
      bx = lerp(under.x, SWEEP.x + Math.cos(a) * 0.3, blend)
      by = lerp(under.y, SWEEP.y + Math.sin(a * 2) * 0.05, blend)
      bz = lerp(under.z, SWEEP.z + Math.sin(a) * 0.16, blend)
    } else {
      const k = easeInOut(span(p, 0.85, 0.875))
      bx = lerp(SWEEP.x + 0.3, BALL_END.x, k); by = lerp(SWEEP.y, BALL_END.y, k); bz = lerp(SWEEP.z, BALL_END.z, k)
    }
    ball.position.set(bx, by, bz)
    ball.rotation.set(0, (p > 0.8 && p < 0.85) ? span(p, 0.8, 0.85) * 4 : 0, 0)
    const topY = by + BALL_R * 0.8
    ;[[0.735, 0.748], [0.75, 0.762], [0.764, 0.776]].forEach(([a, b], i) => {
      const e = span(p, a, b)
      drops[i].visible = e > 0 && e < 1
      if (drops[i].visible) drops[i].position.set(lerp(tip.x, bx, e), lerp(tip.y - 0.03, topY, e * e), lerp(tip.z, bz, e))
    })
    const wet = span(p, 0.747, 0.75) * 0.4 + span(p, 0.761, 0.764) * 0.3 + span(p, 0.775, 0.778) * 0.3
    soak.visible = wet > 0.01
    if (soak.visible) {
      soak.scale.set(lerp(0.55, 1.03, wet), 1.02, lerp(0.55, 1.03, wet))
      soakMat.opacity = 0.55 + 0.35 * wet
    }

    splash.update(dt, (q) => {
      if (q.y < TOP + 0.005) return true
      const dx = q.x - beaker.position.x, dz = q.z - beaker.position.z
      return q.y < surfY && dx * dx + dz * dz < IN_R * IN_R
    })
  }

  return { cam, update }
}
