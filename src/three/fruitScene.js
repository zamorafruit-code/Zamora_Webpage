// Zamora Soursop (the fresh fruit): a whole soursop rests among its leaves, the camera orbits the
// spiky green skin, the fruit opens to its cool cream-white flesh and black seeds, pieces of flesh
// lift and drift, then it settles for the closing frame. No knife, no cream, no jar — just the fruit.
import * as THREE from 'three'
import { lerp, span, smooth, rnd } from './kit.js'
import { easeOut, easeInOut } from './motion.js'
import { createSoursopKit } from './soursop.js'

export function buildSoursopFruitScene(ctx) {
  const { scene, tex, TOP, REDUCED } = ctx
  const amb = REDUCED ? 0 : 1
  const kit = createSoursopKit(tex)

  /* ---------- oak board ---------- */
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
  })
  const wood = new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.6 })
  {
    const board = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.4, 0.35, 96), wood)
    board.position.set(0.3, 0.175, 0)
    board.castShadow = true; board.receiveShadow = true
    scene.add(board)
  }

  /* ---------- the fruit: two halves that start closed, then open ---------- */
  const FX = -0.75, FZ = 0.1, S = 1.2
  const CENTER = new THREE.Vector3(FX, TOP + 0.32 * S + 0.012, FZ)
  const LIE_Y = TOP + kit.restRadius * S
  const LIE_A = new THREE.Vector3(FX + 0.5, LIE_Y, FZ)
  const LIE_B = new THREE.Vector3(FX - 0.5, LIE_Y, FZ)
  const halfA = kit.half(true), halfB = kit.half(false)
  ;[halfA, halfB].forEach((h) => { h.scale.setScalar(S); scene.add(h) })

  /* ---------- leaves: a loose ring resting on the board, gently fluttering ---------- */
  const leaves = []
  const RINGS = [
    { r: 0.5, n: 5, lift: 0.0 },
    { r: 0.86, n: 7, lift: 0.0 },
  ]
  RINGS.forEach((ring, ri) => {
    for (let i = 0; i < ring.n; i++) {
      const a = (i / ring.n) * Math.PI * 2 + ri * 0.6
      const lf = kit.leaf()
      const x = FX + Math.cos(a) * ring.r
      const z = FZ + Math.sin(a) * ring.r
      lf.position.set(x, TOP + 0.015, z)
      lf.rotation.set(-Math.PI / 2 + rnd(-0.12, 0.12), 0, -(a + Math.PI / 2))
      lf.scale.setScalar(rnd(0.9, 1.25))
      lf.userData = { baseZ: lf.rotation.z, baseX: lf.rotation.x, ph: rnd(0, Math.PI * 2) }
      scene.add(lf)
      leaves.push(lf)
    }
  })

  /* ---------- flesh pieces: hidden inside the fruit, then lift out and drift as it opens ---------- */
  const chunks = []
  const CHUNK_N = 7
  for (let i = 0; i < CHUNK_N; i++) {
    const c = kit.chunk()
    const a = (i / CHUNK_N) * Math.PI * 2
    c.userData = {
      start: 0.52 + (i / CHUNK_N) * 0.06,
      ang: a,
      r: rnd(0.34, 0.52),
      h: rnd(0.44, 0.72),
      ph: rnd(0, Math.PI * 2),
      rx: rnd(0, Math.PI), ry: rnd(0, Math.PI),
      size: rnd(0.78, 1.08),
    }
    c.visible = false
    scene.add(c)
    chunks.push(c)
  }

  /* ---------- choreography ---------- */
  const cam = [
    { p: 0.0, v: [0.2, 2.5, 7.0, -0.3, 0.95, 0, 30] },
    { p: 0.16, v: [-0.3, 1.7, 4.2, -0.75, 0.72, 0.1, 30] },
    { p: 0.3, v: [-2.0, 1.5, 3.4, -0.75, 0.66, 0.1, 31] },
    { p: 0.45, v: [-0.5, 2.6, 3.8, -0.75, 0.58, 0.1, 32] },
    { p: 0.6, v: [-0.25, 3.3, 3.3, -0.7, 0.5, 0.0, 33] },
    { p: 0.74, v: [-0.8, 2.6, 3.9, -0.75, 0.62, 0.05, 32] },
    { p: 0.9, v: [-0.35, 2.0, 4.6, -0.6, 0.7, 0.1, 30] },
    { p: 1.0, v: [-0.15, 1.9, 5.2, -0.6, 0.72, 0.15, 30] },
  ]

  const tmp = new THREE.Vector3()
  const update = (p, dt, t, quiet) => {
    const idle = Math.sin(t * 0.5) * 0.03 * amb

    /* leaves flutter softly throughout */
    leaves.forEach((lf) => {
      const d = lf.userData
      lf.rotation.z = d.baseZ + Math.sin(t * 1.6 + d.ph) * 0.06 * amb
      lf.rotation.x = d.baseX + Math.sin(t * 1.1 + d.ph * 1.3) * 0.05 * amb
    })

    /* the fruit opens: halves roll apart, cut faces turning up */
    const open = easeInOut(span(p, 0.34, 0.52))
    const sway = idle * (1 - open)
    ;[[halfA, LIE_A, 0], [halfB, LIE_B, Math.PI]].forEach(([h, lie, base]) => {
      tmp.copy(CENTER).lerp(lie, open)
      tmp.y += Math.sin(open * Math.PI) * 0.14
      h.position.copy(tmp)
      h.rotation.set(0, base + sway, lerp(0, -Math.PI / 2, open))
    })

    /* flesh pieces: rise out of the open fruit, drift in a slow ring, then ease back down */
    const settle = easeInOut(span(p, 0.86, 1)) // near the end, pieces come to rest
    chunks.forEach((m) => {
      const d = m.userData
      const e = easeOut(span(p, d.start, d.start + 0.12)) * (1 - 0.85 * settle)
      m.visible = e > 0.001
      if (!m.visible) return
      const ang = d.ang + t * 0.25 * amb
      const r = d.r * e
      const x = FX + Math.cos(ang) * r
      const z = FZ + Math.sin(ang) * r
      const y = CENTER.y + d.h * e + Math.sin(t * 1.3 + d.ph) * 0.03 * amb * e
      m.position.set(x, lerp(CENTER.y, y, 1), z)
      m.rotation.set(d.rx + t * 0.4 * amb, d.ry + t * 0.3 * amb, 0)
      m.scale.setScalar(Math.max(0.0001, d.size * (0.5 + 0.5 * e)))
    })
  }

  return { cam, update }
}
