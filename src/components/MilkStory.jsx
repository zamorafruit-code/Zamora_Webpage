import ProductStory from './ProductStory.jsx'
import { buildMilkScene } from '../three/milkScene.js'

const CHAPTERS = [
  {
    r: [0, 0.075], hero: true, play: true,
    title: <>Zamora<br /><em>Donkey Milk</em></>,
    body: 'The milk Cleopatra bathed in, made for your face. Scroll to watch a bottle come together.',
  },
  {
    r: [0.09, 0.3],
    title: <>Poured <em>pure.</em></>,
    body: 'From the Zamora breed, an African donkey prized for some of the most nourishing milk in the world.',
  },
  {
    r: [0.32, 0.48],
    title: <>Light as <em>silk.</em></>,
    body: 'Lactoferrin, amino acids, omega 3 & 6, vitamins A, B1, C, D and E, and natural retinol, in a texture your skin drinks in.',
  },
  {
    r: [0.5, 0.68],
    title: <>Straight into<br /><em>the bottle.</em></>,
    body: 'The milk flows into frosted glass and is sealed under the cap, ready for your daily ritual.',
  },
  {
    r: [0.7, 0.86],
    title: <>Three sweeps<br /><em>a day.</em></>,
    body: 'Apply with a cotton pad in small circles, three times, five minutes apart. Rinse after twenty minutes.',
  },
  {
    r: [0.88, 1.01], cta: true,
    title: <>Zamora<br /><em>Donkey Milk.</em></>,
    body: 'Smoother skin in seven days. Brighter, more even skin in a month.',
  },
]

const STEPS = [
  { label: 'Pour', r: [0.08, 0.31] },
  { label: 'Silk', r: [0.31, 0.49] },
  { label: 'Bottle', r: [0.49, 0.69] },
  { label: 'Ritual', r: [0.69, 0.87] },
  { label: 'Glow', r: [0.87, 1.01] },
]

export default function MilkStory() {
  return (
    <ProductStory
      id="milk"
      label="How Zamora Donkey Milk is made"
      tone="milk"
      primary
      chapters={CHAPTERS}
      steps={STEPS}
      build={buildMilkScene}
    />
  )
}
