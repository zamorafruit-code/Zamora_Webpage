import ProductStory from './ProductStory.jsx'
import { buildSoursopScene } from '../three/soursopScene.js'

const CHAPTERS = [
  {
    r: [0, 0.075], hero: true, play: true,
    title: <>Zamora<br /><em>Fruits Cream</em></>,
    body: 'Soursop and avocado, cut fresh and worked into a fruit mask. Scroll to watch a jar come together.',
  },
  {
    r: [0.09, 0.27],
    title: <>Picked <em>ripe.</em></>,
    body: 'Under its soft green spines, soursop hides a cool, creamy white flesh, naturally rich in vitamin C. Avocado is one of the best sources of glutathione, amino acids, antioxidants, carotenoids and fatty acids.',
  },
  {
    r: [0.29, 0.44],
    title: <>Cut <em>open.</em></>,
    body: 'One clean cut and the soursop falls open: fragrant, cream-white flesh and glossy black seeds, picked out by hand so only the fruit goes in.',
  },
  {
    r: [0.46, 0.645],
    title: <>Ground to<br /><em>a cream.</em></>,
    body: 'Soursop flesh and ripe avocado are ground together in stone into a rich mask, carrying vitamin C, glutathione and antioxidants for dull, uneven skin.',
  },
  {
    r: [0.665, 0.84],
    title: <>Into <em>the jar.</em></>,
    body: 'The fruit cream is coiled into frosted glass and sealed under the lid, ready for your twice-a-week mask.',
  },
  {
    r: [0.86, 1.01], cta: true,
    title: <>Zamora<br /><em>Fruits Cream.</em></>,
    body: 'A fruit mask for fair, brighter and softer-looking skin.',
  },
]

const STEPS = [
  { label: 'Ripe', r: [0.08, 0.28] },
  { label: 'Cut', r: [0.28, 0.45] },
  { label: 'Cream', r: [0.45, 0.655] },
  { label: 'Jar', r: [0.655, 0.85] },
  { label: 'Glow', r: [0.85, 1.01] },
]

export default function CreamStory() {
  return (
    <ProductStory
      id="cream"
      label="How Zamora Fruits Cream is made"
      tone="cream"
      chapters={CHAPTERS}
      steps={STEPS}
      build={buildSoursopScene}
    />
  )
}
