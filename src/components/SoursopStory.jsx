import ProductStory from './ProductStory.jsx'
import { buildSoursopScene } from '../three/soursopScene.js'

const CHAPTERS = [
  {
    r: [0, 0.075], hero: true, play: true,
    title: <>Zamora<br /><em>Soursop</em></>,
    body: 'Ripe soursop, cut fresh and worked into a cream. Scroll to watch a jar come together.',
  },
  {
    r: [0.09, 0.27],
    title: <>Picked <em>ripe.</em></>,
    body: 'Under its soft green spines, soursop hides a cool, creamy white fruit, naturally rich in vitamin C.',
  },
  {
    r: [0.29, 0.44],
    title: <>Cut <em>open.</em></>,
    body: 'One clean cut and the halves fall open: fragrant cream-white flesh and glossy black seeds.',
  },
  {
    r: [0.46, 0.645],
    title: <>Ground to<br /><em>a cream.</em></>,
    body: 'The flesh is worked smooth in stone, with antioxidants that help tired, dull skin look brighter.',
  },
  {
    r: [0.665, 0.84],
    title: <>Into <em>the jar.</em></>,
    body: 'A soft cream, coiled into frosted glass and sealed under the lid.',
  },
  {
    r: [0.86, 1.01], cta: true,
    title: <>Zamora<br /><em>Soursop.</em></>,
    body: 'A fruit cream for brighter, softer-looking skin.',
  },
]

const STEPS = [
  { label: 'Ripe', r: [0.08, 0.28] },
  { label: 'Cut', r: [0.28, 0.45] },
  { label: 'Cream', r: [0.45, 0.655] },
  { label: 'Jar', r: [0.655, 0.85] },
  { label: 'Glow', r: [0.85, 1.01] },
]

export default function SoursopStory() {
  return (
    <ProductStory
      id="soursop"
      label="How Zamora Soursop is made"
      tone="soursop"
      chapters={CHAPTERS}
      steps={STEPS}
      build={buildSoursopScene}
    />
  )
}
