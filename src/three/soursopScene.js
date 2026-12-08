// Zamora Fruits Cream: ripe fruit -> knife cut, halves fall open, seeds pop -> flesh scooped and ground
// to a cream -> cream coils into the jar, lid screws on -> product.
import * as THREE from 'three'
import { clamp, lerp, span, smooth, rnd, v2, taperTube, revealTube, createLiquid, createSplash, glassMaterial, flowTexture, makeLabel } from './kit.js'
import { easeOut, easeInOut } from './motion.js'
import { createSoursopKit } from './soursop.js'

export function buildSoursopScene(ctx) {
  const { scene, renderer, tex, textures, TOP, NARROW, REDUCED, isDisposed } = ctx
  const amb = REDUCED ? 0 : 1
  const kit = createSoursopKit(tex)

  /* ---------- materials ---------- */
  const woodTex = tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#c69c6d'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 220; i++) {
      const y = Math.random() * h
      g.strokeStyle = `rgba(${(120 + Math.random() * 40) | 0},${(80 + Math.random() * 30) | 0},${(45 + Math.random() * 25) | 0},${(0.08 + Math.random() * 0.22).toFixed(3)})`
      g.lineWidth = 0.6 + Math.random() * 2.4
      g.beginPath(); g.moveTo(0, y)
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 4 + Math.sin(x * 0.003 + i * 0.3) * 10)
      g.stroke()
    }
    for (let i = 0; i < 3; i++) {
      const x = rnd(100, w - 100), y = rnd(100, h - 100)
      const rg = g.createRadialGradient(x, y, 2, x, y, 26)
      rg.addColorStop(0, 'rgba(90,58,30,0.55)'); rg.addColorStop(1, 'rgba(90,58,30,0)')
      g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 26, 14, 0, 0, Math.PI * 2); g.fill()
    }
  })
  const wood = new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.6 })
  const stoneTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#d8dccd'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = Math.random() < 0.5 ? `rgba(120,128,110,${(Math.random() * 0.35).toFixed(3)})` : `rgba(250,250,240,${(Math.random() * 0.4).toFixed(3)})`
      g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.6, 0, Math.PI * 2); g.fill()
    }
  })
  const stone = new THREE.MeshPhysicalMaterial({ map: stoneTex, roughness: 0.7, clearcoat: 0.15, envMapIntensity: 0.6, side: THREE.DoubleSide })
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a466, metalness: 1, roughness: 0.28, envMapIntensity: 1.1 })
  const steel = new THREE.MeshStandardMaterial({ color: 0xd9dde0, metalness: 1, roughness: 0.16, envMapIntensity: 1.3 })
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.55 })
  const creamMat = new THREE.MeshPhysicalMaterial({ color: 0xf1ead4, roughness: 0.5, clearcoat: 0.25, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') })
  const creamFlow = new THREE.MeshPhysicalMaterial({ map: flowTexture(tex, '#efe7cf', '#f8f3e3'), roughness: 0.45, clearcoat: 0.3, envMapIntensity: 0.7 })

  /* ---------- oak board ---------- */
  {
    const board = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.4, 0.35, 96), wood)
    board.position.set(0.3, 0.175, 0)
    board.castShadow = true; board.receiveShadow = true
    scene.add(board)
  }

  /* ---------- the fruit: two halves that start closed ---------- */
  const FX = -0.95, FZ = 0.1, S = 1.15
  const CENTER = new THREE.Vector3(FX, TOP + 0.32 * S + 0.012, FZ)
  const LIE_Y = TOP + kit.restRadius * S
  const LIE_A = new THREE.Vector3(FX + 0.46, LIE_Y, FZ)
  const LIE_B = new THREE.Vector3(FX - 0.46, LIE_Y, FZ)
  const halfA = kit.half(true), halfB = kit.half(false)
  ;[halfA, halfB].forEach((h) => { h.scale.setScalar(S); scene.add(h) })
  ;[0.4, 1.9, 3.4, 4.8].forEach((a) => {
    const lf = kit.leaf()
    lf.position.set(FX + Math.cos(a) * 0.42, TOP + 0.015, FZ + Math.sin(a) * 0.42)
    lf.rotation.set(-Math.PI / 2, 0, -(a + Math.PI / 2))
    scene.add(lf)
  })

  /* ---------- leaf spiral: leaves lift off around the fruit, swirl up and settle in a ring ---------- */
  const SPIRAL_N = NARROW ? 7 : 11
  const GOLDEN = Math.PI * (3 - Math.sqrt(5))
  const spiral = Array.from({ length: SPIRAL_N }, (_, i) => {
    const lf = kit.leaf()
    const a = i * GOLDEN + 0.9 // start angle, spread so no two leaves stack
    const restA = 0.4 + (i + 0.5) * ((Math.PI * 2) / SPIRAL_N) // even ring around the fruit
    const restR = 0.7 + 0.12 * ((i * 7) % 3) / 2
    lf.userData = {
      a, restA, restR,
      startR: 0.36 + 0.04 * (i % 3),
      lift: 0.55 + 0.45 * (i / (SPIRAL_N - 1)),
      start: 0.08 + 0.055 * Math.sqrt(i / (SPIRAL_N - 1)), // shrinking stagger
      ph: rnd(0, 6.28),
      rest: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -(restA + Math.PI / 2))),
      start0: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -(a + Math.PI / 2))),
    }
    scene.add(lf)
    return lf
  })
  const sT = new THREE.Vector3(), sO = new THREE.Vector3(), sX = new THREE.Vector3(), sM = new THREE.Matrix4()
  const sQ = new THREE.Quaternion(), sF = new THREE.Quaternion(), sAxisY = new THREE.Vector3(0, 1, 0)

  /* ---------- knife ---------- */
  const knife = new THREE.Group()
  knife.visible = false
  scene.add(knife)
  {
    const sh = new THREE.Shape()
    sh.moveTo(0, 0); sh.lineTo(0.78, 0); sh.quadraticCurveTo(0.9, 0.02, 0.92, 0.07); sh.quadraticCurveTo(0.7, 0.17, 0, 0.17); sh.lineTo(0, 0)
    const bladeGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: 16 })
    bladeGeo.translate(0, 0, -0.004)
    const blade = new THREE.Mesh(bladeGeo, steel)
    blade.rotation.y = Math.PI / 2 // blade lies in the cut plane; its length runs along -z
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.3, 6, 14), handleMat)
    handle.rotation.x = Math.PI / 2
    handle.position.set(0, 0.09, 0.2)
    blade.castShadow = true; handle.castShadow = true
    knife.add(blade, handle)
  }

  /* ---------- seeds that pop out when the halves land ---------- */
  const SEED_N = 8
  const seeds = Array.from({ length: SEED_N }, (_, i) => {
    const m = kit.seed()
    const side = i % 2 ? 1 : -1
    const base = side > 0 ? LIE_A : LIE_B
    const from = new THREE.Vector3(base.x + rnd(-0.2, 0.2) * S, LIE_Y + 0.01, FZ + rnd(-0.08, 0.08))
    const to = new THREE.Vector3(from.x + side * rnd(0.22, 0.45), TOP + 0.012, from.z + rnd(-0.35, 0.35))
    m.userData = { from, to, start: 0.385 + 0.03 * Math.sqrt(i / (SEED_N - 1)), spin: rnd(4, 8) }
    m.visible = false
    scene.add(m)
    return m
  })

  /* ---------- stone mortar, cream, pestle ---------- */
  const mortar = new THREE.Group()
  mortar.position.set(0.6, TOP, -0.35)
  scene.add(mortar)
  {
    const pts = [], N = 22
    for (let i = 0; i <= N; i++) { const th = (i / N) * Math.PI / 2; pts.push([0.6 * Math.sin(th), 0.5 - 0.42 * Math.cos(th)]) }
    pts.push([0.64, 0.535], [0.72, 0.52])
    for (let i = N; i >= 0; i--) { const th = 0.4 + (i / N) * (Math.PI / 2 - 0.4); pts.push([0.74 * Math.sin(th), 0.5 - 0.5 * Math.cos(th)]) }
    pts.push([0.3, 0], [0, 0])
    const m = new THREE.Mesh(new THREE.LatheGeometry(v2(pts), 72), stone)
    m.castShadow = true; m.receiveShadow = true
    mortar.add(m)
  }
  const innerR = (y) => { const c = clamp((0.5 - y) / 0.42, 0, 1); return 0.6 * Math.sqrt(1 - c * c) }
  const cream = createLiquid({ base: '#f3eddb', blend: '#eee5c8', gloss: 0.35 })
  mortar.add(cream.mesh)
  const pestle = new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.07, 0.012], [0.085, 0.06], [0.07, 0.3], [0.058, 0.55], [0.066, 0.63], [0.05, 0.67], [0, 0.68]]), 40), stone)
  pestle.castShadow = true
  pestle.visible = false
  scene.add(pestle)
  const PESTLE_OUT = new THREE.Vector3(1.5, TOP + 1.9, -0.15)

  /* ---------- flesh scooped from the halves into the mortar ---------- */
  const CHUNK_N = NARROW ? 6 : 9
  const chunks = Array.from({ length: CHUNK_N }, (_, j) => {
    const m = kit.chunk()
    const base = j % 2 ? LIE_A : LIE_B
    const ga = j * 2.39996
    const lr = 0.3 * Math.sqrt((j + 0.5) / CHUNK_N)
    m.userData = {
      from: new THREE.Vector3(base.x + rnd(-0.18, 0.18) * S, LIE_Y + 0.04, FZ + rnd(-0.08, 0.08)),
      lx: Math.cos(ga) * lr, lz: Math.sin(ga) * lr,
      start: 0.47 + 0.075 * Math.sqrt(j / (CHUNK_N - 1)), // gaps shrink as the group goes on
      rx: rnd(0, 6), ry: rnd(0, 6), landed: false,
    }
    m.visible = false
    scene.add(m)
    cream.color(j, '#e2d7b0')
    return m
  })

  /* ---------- the product: frosted jar ---------- */
  const jar = new THREE.Group()
  jar.position.set(1.7, TOP, 0.45)
  scene.add(jar)
  jar.add(new THREE.Mesh(new THREE.LatheGeometry(v2([[0, 0], [0.42, 0], [0.45, 0.025], [0.46, 0.07], [0.46, 0.4], [0.44, 0.44], [0.38, 0.44], [0.38, 0.41]]), 72), glassMaterial({ roughness: 0.4, thickness: 0.4 })))
  const jarCreamGeo = new THREE.CylinderGeometry(0.372, 0.372, 1, 64)
  jarCreamGeo.translate(0, 0.5, 0)
  const jarCream = new THREE.Mesh(jarCreamGeo, creamMat)
  jarCream.position.y = 0.035
  jarCream.castShadow = true
  jar.add(jarCream)
  const jarLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.464, 0.464, 0.3, 72, 1, true, -0.7, 1.4),
    new THREE.MeshStandardMaterial({ map: makeLabel(renderer, textures, { top: 'FRUITS CREAM · MASK', name: 'Zamora', bottom: 'NATURAL SKIN CARE', accent: '#6f8466', palette: ['#5f8f5a', '#c8b26a', '#9cc28a'] }, isDisposed), roughness: 0.85 }),
  )
  jarLabel.position.y = 0.21
  jarLabel.castShadow = true
  jar.add(jarLabel)
  const lid = new THREE.Group()
  jar.add(lid)
  {
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.14, 72), gold)
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.02, 72), gold); l2.position.y = 0.08
    ;[l1, l2].forEach((m) => { m.castShadow = true })
    lid.add(l1, l2)
    lid.position.y = 0.51
  }

  /* cream ribbon: an arc out of the mortar, then a coil laid into the jar that stays */
  const ARC_SEG = 80, HEL_SEG = 140, RAD = 12
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.6, TOP + 0.26, -0.35),
    new THREE.Vector3(0.78, TOP + 0.95, -0.15),
    new THREE.Vector3(1.15, TOP + 1.32, 0.2),
    new THREE.Vector3(1.42, TOP + 1.05, 0.43),
    new THREE.Vector3(1.44, TOP + 0.42, 0.45),
  ])
  const helPts = []
  for (let k = 0; k <= 48; k++) {
    const u = k / 48, a = Math.PI + u * Math.PI * 4.5, r = lerp(0.26, 0.05, u)
    helPts.push(new THREE.Vector3(1.7 + Math.cos(a) * r, TOP + lerp(0.42, 0.33, u), 0.45 + Math.sin(a) * r))
  }
  const helCurve = new THREE.CatmullRomCurve3(helPts)
  const arc = new THREE.Mesh(taperTube(arcCurve, ARC_SEG, 0.05, RAD, () => 1), creamFlow)
  const helix = new THREE.Mesh(taperTube(helCurve, HEL_SEG, 0.05, RAD, (u) => 1 - 0.3 * u), creamMat)
  arc.visible = helix.visible = false
  arc.castShadow = helix.castShadow = true
  scene.add(arc, helix)

  const splash = createSplash(scene, creamMat, 90)

  /* ---------- choreography ---------- */
  const cam = [
    { p: 0.0, v: [0.4, 2.6, 7.2, 0.15, 1.0, 0, 30] },
    { p: 0.12, v: [-0.35, 1.6, 3.9, -0.95, 0.78, 0.1, 30] },
    { p: 0.24, v: [-2.3, 1.45, 3.0, -0.95, 0.72, 0.1, 31] },
    { p: 0.33, v: [-0.95, 2.4, 3.5, -0.95, 0.62, 0.1, 32] },
    { p: 0.43, v: [-0.3, 3.0, 3.8, -0.75, 0.45, 0.05, 33] },
    { p: 0.53, v: [0.3, 3.4, 3.4, 0.05, 0.55, -0.1, 33] },
    { p: 0.62, v: [0.6, 4.0, 2.0, 0.6, 0.5, -0.35, 34] },
    { p: 0.72, v: [1.5, 2.8, 4.6, 1.15, 0.85, 0.1, 31] },
    { p: 0.8, v: [1.75, 2.7, 3.1, 1.7, 0.55, 0.45, 32] },
    { p: 0.92, v: [2.3, 1.6, 4.5, 1.4, 0.75, 0.3, 30] },
    { p: 1.0, v: [2.5, 1.75, 5.1, 1.2, 0.8, 0.2, 30] },
  ]

  const tmp = new THREE.Vector3()
  const update = (p, dt, t, quiet) => {
    /* ripe: the fruit holds still while its leaves spiral up around it and settle in a ring */
    const spin = 0
    spiral.forEach((lf, i) => {
      const d = lf.userData
      const e = span(p, d.start, d.start + 0.15)
      const k = easeInOut(e)
      const th = lerp(d.a, d.restA + Math.PI * 2, k) // a little over one full turn
      const r = lerp(d.startR, d.restR, k) + 0.32 * Math.sin(Math.PI * e)
      const y = TOP + 0.02 + Math.sin(Math.PI * e) * d.lift * (0.85 + 0.15 * Math.sin(Math.PI * e))
      lf.position.set(FX + Math.cos(th) * r, y, FZ + Math.sin(th) * r)
      // in flight: tip leads along the helix, face turned outward; on the board: flat in the ring
      sT.set(-Math.sin(th), 0.35 * Math.cos(Math.PI * e), Math.cos(th)).normalize()
      sO.set(Math.cos(th), 0, Math.sin(th))
      sO.addScaledVector(sT, -sO.dot(sT)).normalize()
      sX.crossVectors(sT, sO)
      sM.makeBasis(sX, sT, sO)
      sF.setFromRotationMatrix(sM)
      sQ.setFromAxisAngle(sAxisY, Math.sin(t * 5 + d.ph) * 0.35 * Math.sin(Math.PI * e) * amb)
      sF.multiply(sQ) // flutter
      const air = smooth(0, 0.2, e) * (1 - smooth(0.75, 1, e))
      lf.quaternion.copy(e < 0.5 ? d.start0 : d.rest).slerp(sF, air)
    })
    const open = easeInOut(span(p, 0.338, 0.385))
    const sway = Math.sin(t * 0.6) * 0.04 * amb * (1 - open)
    ;[[halfA, LIE_A, 0], [halfB, LIE_B, Math.PI]].forEach(([h, lie, base]) => {
      tmp.copy(CENTER).lerp(lie, open)
      tmp.y += Math.sin(open * Math.PI) * 0.14
      h.position.copy(tmp)
      h.rotation.set(0, spin + base + sway, lerp(0, -Math.PI / 2, open))
    })

    /* knife (lead of the cut): drops in, slices down the middle, leaves */
    knife.visible = p > 0.265 && p < 0.425
    if (knife.visible) {
      const kIn = easeInOut(span(p, 0.29, 0.335))
      const kOut = easeOut(span(p, 0.385, 0.42))
      const above = lerp(TOP + 2.6, TOP + 1.25, easeOut(span(p, 0.265, 0.29)))
      const y = p < 0.29 ? above : lerp(TOP + 1.25, TOP + 0.005, kIn)
      knife.position.set(FX + kOut * 0.7, lerp(y, TOP + 1.8, kOut), FZ + 0.5 - 0.18 * kIn)
    }

    /* seeds pop as the halves land */
    seeds.forEach((m) => {
      const d = m.userData
      m.visible = p >= d.start
      if (!m.visible) return
      const e = span(p, d.start, d.start + 0.022)
      m.position.copy(d.from).lerp(d.to, e)
      m.position.y += Math.sin(e * Math.PI) * 0.22
      m.rotation.set(e * d.spin, e * d.spin * 0.6, 0)
    })

    /* cream in the mortar: rises as flesh lands, ground smooth, drawn off into the jar */
    const level = lerp(0.1, 0.3, easeOut(span(p, 0.5, 0.6))) - 0.1 * easeInOut(span(p, 0.69, 0.79))
    const R = Math.max(0.04, innerR(level) - 0.012)
    const surfY = TOP + level
    cream.mesh.visible = p > 0.5
    cream.mesh.position.y = level
    cream.mesh.scale.set(R, R, 1)
    const grind = easeInOut(span(p, 0.56, 0.63))
    cream.u.uTime.value = t
    cream.u.uStir.value = smooth(0.56, 0.58, p) * (1 - smooth(0.625, 0.65, p))
    cream.u.uMix.value = grind
    const dis = smooth(0.565, 0.625, p)

    /* chunks: scooped (appear on the flesh), tossed in an arc, land with a splash, ground away */
    chunks.forEach((m, j) => {
      const d = m.userData
      const show = span(p, d.start - 0.012, d.start)
      m.visible = show > 0 && dis < 0.995
      if (!m.visible) { cream.pigment(j, 0, 0, 0.1, 0); d.landed = p >= d.start + 0.032; return }
      const e = span(p, d.start, d.start + 0.032)
      const swirl = grind * Math.PI * 3
      const ang = Math.atan2(d.lz, d.lx) + swirl
      const r0 = Math.hypot(d.lx, d.lz) * (1 - 0.6 * grind)
      const floatY = surfY - 0.035 * (1 - dis) - dis * 0.12
      const maxR = Math.max(0, innerR(Math.max(floatY - TOP - 0.11, 0.09)) - 0.12)
      const r = Math.min(r0, maxR)
      const lx = Math.cos(ang) * r, lz = Math.sin(ang) * r
      if (e <= 0) {
        m.position.copy(d.from)
        m.position.y += show * 0.03
      } else {
        const tx = mortar.position.x + (e < 1 ? d.lx : lx), tz = mortar.position.z + (e < 1 ? d.lz : lz)
        m.position.set(lerp(d.from.x, tx, e), lerp(d.from.y, floatY, e) + Math.sin(e * Math.PI) * 0.55, lerp(d.from.z, tz, e))
      }
      m.rotation.set(d.rx + e * 3, d.ry + grind * 4, 0)
      m.scale.setScalar(Math.max(0.0001, (0.92 + 0.08 * show) * (1 - dis)))
      const landed = e >= 1
      if (landed && !d.landed && !quiet) {
        cream.impact(d.lx / R, -d.lz / R, 0.5, t)
        splash.spawn(mortar.position.x + d.lx, surfY + 0.01, mortar.position.z + d.lz, 8, 1.2, 0.022)
      }
      d.landed = landed
      cream.pigment(j, lx / R, -lz / R, 0.1 + 0.3 * grind, landed ? 0.9 * (1 - grind * 0.3) : 0)
    })

    /* pestle grinds two circles */
    pestle.visible = p > 0.53 && p < 0.665
    if (pestle.visible) {
      const phi = grind * Math.PI * 4
      const tipX = mortar.position.x + Math.cos(phi) * 0.2, tipZ = mortar.position.z + Math.sin(phi) * 0.2
      const enter = easeOut(span(p, 0.535, 0.56)), exit = easeOut(span(p, 0.63, 0.66))
      tmp.set(tipX, surfY + 0.03, tipZ)
      pestle.position.copy(PESTLE_OUT).lerp(tmp, enter).lerp(PESTLE_OUT, exit)
      pestle.rotation.set(Math.sin(phi) * 0.35, 0, -Math.cos(phi) * 0.35)
    }

    /* jar: lid off, cream coils in, lid screws back on */
    const lidOff = easeOut(span(p, 0.66, 0.69)) * (1 - easeInOut(span(p, 0.8, 0.835)))
    lid.position.set(lidOff * 0.8, 0.51 + lidOff * 0.8, -lidOff * 0.15)
    lid.rotation.set(0, -lidOff * 2.2, lidOff * 0.3)
    revealTube(arc, ARC_SEG, RAD, span(p, 0.69, 0.735), span(p, 0.775, 0.8))
    revealTube(helix, HEL_SEG, RAD, span(p, 0.735, 0.79), 0)
    creamFlow.map.offset.x -= dt * 1.1
    jarCream.scale.y = lerp(0.02, 0.29, easeOut(span(p, 0.735, 0.8)))
    jar.rotation.y = easeInOut(span(p, 0.86, 1)) * 0.5 + Math.sin(t * 0.35) * 0.03 * amb

    splash.update(dt, (q) => {
      if (q.y < TOP + 0.005) return true
      const dx = q.x - mortar.position.x, dz = q.z - mortar.position.z
      return q.y < surfY && dx * dx + dz * dz < R * R
    })
  }

  return { cam, update }
}
