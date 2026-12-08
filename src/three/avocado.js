// Procedural avocado: pebbled dark-green skin, cut halves with a yellow-to-green face and a glossy pit.
// Same convention as the soursop kit: a half is a lathe on +x around the y axis, its flat face at x = 0
// facing -x. The fruit is centred on the origin along y.
import * as THREE from 'three'
import { v2 } from './kit.js'

const PROFILE = [
  [0, -0.25], [0.09, -0.235], [0.145, -0.19], [0.17, -0.12], [0.165, -0.04], [0.14, 0.04],
  [0.11, 0.11], [0.09, 0.17], [0.075, 0.215], [0.045, 0.245], [0, 0.255],
]
const PIT_Y = -0.08, PIT_R = 0.078
const FW = 0.4, FH = 0.52, FY0 = -0.26 // face texture covers x in [-0.2, 0.2], y in [-0.26, 0.26]

export function createAvocadoKit(tex) {
  const skinTex = tex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, '#34501f'); gr.addColorStop(0.5, '#2a4419'); gr.addColorStop(1, '#223a14')
    g.fillStyle = gr; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 2600; i++) {
      const l = Math.random()
      g.fillStyle = l < 0.5 ? `rgba(20,34,10,${(0.25 + Math.random() * 0.3).toFixed(2)})` : `rgba(88,116,48,${(0.15 + Math.random() * 0.25).toFixed(2)})`
      g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random() * 2.2, 0, Math.PI * 2); g.fill()
    }
  })
  const skinBump = tex(256, 128, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 1800; i++) { const v = (100 + Math.random() * 110) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random() * 1.8, 0, Math.PI * 2); g.fill() }
  }, false)

  // face: pale yellow at the pit, deepening to green under a thin dark rind
  const faceTex = tex(256, 332, (g, w, h) => {
    const px = (x) => ((x + FW / 2) / FW) * w
    const py = (y) => (1 - (y - FY0) / FH) * h
    const outline = () => {
      g.beginPath()
      PROFILE.forEach(([r, y], i) => (i ? g.lineTo(px(r), py(y)) : g.moveTo(px(r), py(y))))
      for (let i = PROFILE.length - 1; i >= 0; i--) g.lineTo(px(-PROFILE[i][0]), py(PROFILE[i][1]))
      g.closePath()
    }
    g.fillStyle = '#7fa53a'; g.fillRect(0, 0, w, h)
    outline()
    const rg = g.createRadialGradient(px(0), py(PIT_Y), 6, px(0), py(PIT_Y + 0.02), w * 0.52)
    rg.addColorStop(0, '#f1ebab'); rg.addColorStop(0.45, '#e2e08f'); rg.addColorStop(0.75, '#bfd06a'); rg.addColorStop(1, '#86ad40')
    g.fillStyle = rg; g.fill()
    g.save(); outline(); g.clip()
    g.lineJoin = 'round'
    outline(); g.strokeStyle = 'rgba(92,135,40,0.85)'; g.lineWidth = 16; g.stroke()
    outline(); g.strokeStyle = '#2b4217'; g.lineWidth = 5; g.stroke()
    g.restore()
    // the hollow the pit sits in
    const pr = (PIT_R / FW) * w
    const hg = g.createRadialGradient(px(0), py(PIT_Y), pr * 0.2, px(0), py(PIT_Y), pr * 1.15)
    hg.addColorStop(0, '#cdb96b'); hg.addColorStop(0.85, '#d9cf82'); hg.addColorStop(1, 'rgba(160,140,70,0.9)')
    g.fillStyle = hg; g.beginPath(); g.arc(px(0), py(PIT_Y), pr * 1.1, 0, Math.PI * 2); g.fill()
  })

  const mat = {
    skin: new THREE.MeshPhysicalMaterial({ map: skinTex, bumpMap: skinBump, bumpScale: 1.4, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.45, side: THREE.DoubleSide }),
    face: new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3, sheen: 0.3, sheenColor: new THREE.Color('#ffffff') }),
    pit: new THREE.MeshPhysicalMaterial({ color: 0x6e4325, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    flesh: new THREE.MeshPhysicalMaterial({ color: 0xc9d77a, roughness: 0.45, clearcoat: 0.35, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') }),
  }

  const shell = new THREE.LatheGeometry(v2(PROFILE), 48, 0, Math.PI)
  const faceGeo = (() => {
    const sh = new THREE.Shape()
    PROFILE.forEach(([r, y], i) => (i ? sh.lineTo(r, y) : sh.moveTo(r, y)))
    for (let i = PROFILE.length - 1; i >= 0; i--) sh.lineTo(-PROFILE[i][0], PROFILE[i][1])
    const g = new THREE.ShapeGeometry(sh, 24)
    const pos = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + FW / 2) / FW, (pos.getY(i) - FY0) / FH)
    g.rotateY(-Math.PI / 2) // shape (sx, sy) -> (0, sy, sx): the face sits at x = 0, facing -x
    return g
  })()
  const pitGeo = new THREE.SphereGeometry(PIT_R, 32, 20)

  return {
    // widest radius, for resting the fruit on its side or a half on its back
    restRadius: 0.17,
    half(withPit = false) {
      const g = new THREE.Group()
      const s = new THREE.Mesh(shell, mat.skin); s.castShadow = true; s.receiveShadow = true
      const f = new THREE.Mesh(faceGeo, mat.face); f.castShadow = true
      g.add(s, f)
      if (withPit) {
        const pit = new THREE.Mesh(pitGeo, mat.pit)
        pit.position.set(-0.012, PIT_Y, 0)
        pit.castShadow = true
        g.add(pit)
      }
      return g
    },
    // reuse the soursop chunk shape, in avocado green and without the seed
    chunk(soursopChunk) {
      const g = soursopChunk
      g.children[0].material = mat.flesh
      for (let i = g.children.length - 1; i > 0; i--) g.remove(g.children[i])
      return g
    },
  }
}
