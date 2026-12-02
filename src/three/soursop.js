// Procedural soursop: spiky green skin, cut halves with cream flesh and black seeds,
// pieces of flesh, seeds and glossy leaves.
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { rnd } from './kit.js'

export function createSoursopKit(tex) {
  const SKIN_COLS = 20, SKIN_ROWS = 13
  const skinTex = tex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, '#6c9440'); gr.addColorStop(0.5, '#5e8a36'); gr.addColorStop(1, '#4f7a2d')
    g.fillStyle = gr; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 700; i++) {
      g.fillStyle = Math.random() < 0.5 ? `rgba(150,180,90,${(Math.random() * 0.18).toFixed(3)})` : `rgba(40,70,25,${(Math.random() * 0.18).toFixed(3)})`
      g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 30, 4 + Math.random() * 18, Math.random() * 3, 0, Math.PI * 2); g.fill()
    }
    for (let r = 0; r < SKIN_ROWS; r++) for (let c = 0; c < SKIN_COLS; c++) {
      const x = ((c + (r % 2) * 0.5) / SKIN_COLS) * w, y = ((r + 0.5) / SKIN_ROWS) * h
      g.strokeStyle = 'rgba(45,72,26,0.35)'; g.lineWidth = 2
      g.beginPath(); g.ellipse(x, y, (w / SKIN_COLS) * 0.42, (h / SKIN_ROWS) * 0.42, 0, 0, Math.PI * 2); g.stroke()
      g.fillStyle = 'rgba(190,205,120,0.35)'; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill()
    }
  })
  const skinBump = tex(1024, 512, (g, w, h) => {
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h)
    for (let r = 0; r < SKIN_ROWS; r++) for (let c = 0; c < SKIN_COLS; c++) {
      const x = ((c + (r % 2) * 0.5) / SKIN_COLS) * w, y = ((r + 0.5) / SKIN_ROWS) * h
      const rg = g.createRadialGradient(x, y, 1, x, y, (w / SKIN_COLS) * 0.45)
      rg.addColorStop(0, '#d0d0d0'); rg.addColorStop(1, 'rgba(122,122,122,0)')
      g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, (w / SKIN_COLS) * 0.45, (h / SKIN_ROWS) * 0.45, 0, 0, Math.PI * 2); g.fill()
    }
  }, false)

  // broad near the stem, tapering to the tip; y from -0.32 (tip) to 0.32 (stem)
  const SN = 26
  const profile = Array.from({ length: SN }, (_, i) => {
    const s = i / (SN - 1)
    const r = 0.25 * Math.pow(Math.sin(Math.PI * Math.pow(s, 1.3)), 0.7) * (0.8 + 0.25 * s)
    return new THREE.Vector2(r, 0.64 * s - 0.32)
  })

  const faceTex = tex(512, 656, (g, w, h) => {
    const X = (x) => ((x + 0.25) / 0.5) * w
    const Y = (y) => (1 - (y + 0.32) / 0.64) * h
    g.fillStyle = '#f1e9d1'; g.fillRect(0, 0, w, h)
    const cx = X(0), top = Y(0.24), bot = Y(-0.24)
    for (let i = 0; i < 420; i++) {
      const yy = top + Math.random() * (bot - top), dir = Math.random() < 0.5 ? -1 : 1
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
      g.save(); g.translate(X(sx), Y(sy)); g.rotate(sx > 0 ? 0.35 : -0.35)
      g.fillStyle = 'rgba(226,214,180,0.9)'; g.beginPath(); g.ellipse(0, 0, 21, 13, 0, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#17120d'; g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); g.fill()
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-4, -3, 6, 2.5, -0.3, 0, Math.PI * 2); g.fill()
      g.restore()
    })
    const outline = (scale) => {
      g.beginPath()
      profile.forEach((pt, i) => { const x = X(pt.x * scale), y = Y(pt.y * (scale > 0.99 ? 1 : 0.97)); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y) })
      for (let i = SN - 2; i >= 1; i--) g.lineTo(X(-profile[i].x * scale), Y(profile[i].y * (scale > 0.99 ? 1 : 0.97)))
      g.closePath()
    }
    outline(0.93); g.strokeStyle = 'rgba(232,234,198,0.9)'; g.lineWidth = 8; g.stroke()
    outline(1); g.strokeStyle = '#5c8834'; g.lineWidth = 26; g.stroke()
  })

  const leafTex = tex(128, 256, (g, w, h) => {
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

  const mat = {
    skin: new THREE.MeshPhysicalMaterial({ map: skinTex, bumpMap: skinBump, bumpScale: 0.8, roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.5, side: THREE.DoubleSide }),
    spine: new THREE.MeshStandardMaterial({ color: 0xb4c06a, roughness: 0.55 }),
    face: new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') }),
    flesh: new THREE.MeshPhysicalMaterial({ color: 0xf2ead5, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff') }),
    seed: new THREE.MeshPhysicalMaterial({ color: 0x15110d, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 }),
    leaf: new THREE.MeshPhysicalMaterial({ map: leafTex, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2, side: THREE.DoubleSide }),
    stem: new THREE.MeshStandardMaterial({ color: 0x6b5434, roughness: 0.8 }),
  }

  const noiseK = (ph, y) => 1 + (0.035 * Math.sin(ph * 3 + y * 7) + 0.02 * Math.sin(ph * 7 - y * 11)) * Math.abs(Math.sin(ph))
  // half-shell on the +x side; its cut face is the plane x = 0, facing -x
  const shell = (() => {
    const g = new THREE.LatheGeometry(profile, 40, 0, Math.PI)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
      const k = noiseK(Math.atan2(x, z), y)
      pos.setX(i, x * k); pos.setZ(i, z * k)
    }
    g.computeVertexNormals()
    return g
  })()
  const faceGeo = (() => {
    const sh = new THREE.Shape()
    profile.forEach((pt, i) => { if (i === 0) sh.moveTo(pt.x, pt.y); else sh.lineTo(pt.x, pt.y) })
    for (let i = SN - 2; i >= 1; i--) sh.lineTo(-profile[i].x, profile[i].y)
    const g = new THREE.ShapeGeometry(sh)
    const pos = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 0.25) / 0.5, (pos.getY(i) + 0.32) / 0.64)
    g.rotateY(-Math.PI / 2)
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
  const addSpines = (group) => {
    const cols = 11, mats = []
    for (let j = 2; j < SN - 2; j++) {
      const a = profile[j - 1], b = profile[j + 1], c = profile[j]
      let nr = b.y - a.y, ny = -(b.x - a.x)
      const l = Math.hypot(nr, ny) || 1
      nr /= l; ny /= l
      const off = (j % 2) * 0.5
      for (let i = 0; i < cols; i++) {
        const f = (i + off) / cols
        if (f < 0.03 || f > 0.97) continue
        const ph = f * Math.PI
        const k = noiseK(ph, c.y)
        const sx = Math.sin(ph), sz = Math.cos(ph)
        tP.set(c.x * k * sx, c.y, c.x * k * sz)
        tN.set(nr * sx, ny - 0.4, nr * sz).normalize() // soft spines droop toward the tip
        tQ.setFromUnitVectors(UP, tN)
        const sc = 0.75 + Math.random() * 0.55
        tS.set(sc, sc * (0.8 + Math.random() * 0.5), sc)
        mats.push(new THREE.Matrix4().compose(tP, tQ, tS))
      }
    }
    const im = new THREE.InstancedMesh(spineGeo, mat.spine, mats.length)
    mats.forEach((m, i) => im.setMatrixAt(i, m))
    im.castShadow = true
    im.frustumCulled = false
    group.add(im)
  }
  let chunkGeo = new THREE.IcosahedronGeometry(0.085, 3)
  chunkGeo.deleteAttribute('normal'); chunkGeo.deleteAttribute('uv')
  chunkGeo = mergeVertices(chunkGeo)
  {
    const pos = chunkGeo.attributes.position, v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const k = 1 + 0.16 * Math.sin(v.x * 40 + v.y * 23) * Math.cos(v.z * 31) + 0.08 * Math.sin(v.y * 70)
      v.multiplyScalar(k); v.y *= 0.82
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    chunkGeo.computeVertexNormals()
  }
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

  return {
    profile,
    // shell radius incl. spines, for resting a half on its back
    restRadius: 0.27,
    half(withStem = false) {
      const g = new THREE.Group()
      const s = new THREE.Mesh(shell, mat.skin); s.castShadow = true
      const f = new THREE.Mesh(faceGeo, mat.face); f.castShadow = true
      g.add(s, f)
      addSpines(g)
      if (withStem) { const st = new THREE.Mesh(stemGeo, mat.stem); st.position.y = 0.345; st.castShadow = true; g.add(st) }
      return g
    },
    chunk() {
      const g = new THREE.Group()
      const m = new THREE.Mesh(chunkGeo, mat.flesh); m.castShadow = true
      const sd = new THREE.Mesh(seedGeo, mat.seed)
      sd.scale.set(1, 0.55, 0.7); sd.position.set(0.05, 0.035, 0.04); sd.rotation.set(0.4, 0.7, 0.2)
      g.add(m, sd)
      return g
    },
    seed() {
      const m = new THREE.Mesh(seedGeo, mat.seed)
      m.scale.set(1, 0.55, 0.7)
      m.castShadow = true
      return m
    },
    leaf() {
      const g = new THREE.Group()
      const m = new THREE.Mesh(leafGeo, mat.leaf); m.castShadow = true
      const pt = new THREE.Mesh(petioleGeo, mat.stem); pt.position.y = -0.225
      g.add(m, pt)
      return g
    },
  }
}
