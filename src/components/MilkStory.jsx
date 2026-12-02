import ProductStory from './ProductStory.jsx'
import { buildMilkScene } from '../three/milkScene.js'

const CHAPTERS = [
  {
    r: [0, 0.075], hero: true, play: true,
    title: <>Zamora<br /><em>Donkey Milk Lotion</em></>,
    body: 'A face lotion made from the milk Cleopatra bathed in. Scroll to watch a bottle come together.',
  },
  {
    r: [0.09, 0.26],
    title: <>It starts with <em>milk.</em></>,
    body: 'From the Zamora breed, an African donkey prized for some of the most nourishing milk in the world.',
  },
  {
    r: [0.27, 0.48],
    title: <>Whipped into <em>silk.</em></>,
    body: 'Rose, saffron honey and sage fold into the milk and whip into a light lotion, rich in lactoferrin, omega 3 & 6, vitamins A, B1, C, D, E and natural retinol.',
  },
  {
    r: [0.5, 0.68],
    title: <>Into the<br /><em>pump bottle.</em></>,
    body: 'The lotion ribbons into frosted glass and the pump goes on, so every press is fresh.',
  },
  {
    r: [0.7, 0.86],
    title: <>Two presses,<br /><em>three sweeps.</em></>,
    body: 'Pump onto a cotton pad and sweep in small circles, three times, five minutes apart. Rinse after twenty minutes.',
  },
  {
    r: [0.88, 1.01], cta: true,
    title: <>Zamora<br /><em>Donkey Milk Lotion.</em></>,
    body: 'Smoother skin in seven days. Brighter, more even skin in a month.',
  },
]

const STEPS = [
  { label: 'Milk', r: [0.08, 0.265] },
  { label: 'Whip', r: [0.265, 0.49] },
  { label: 'Bottle', r: [0.49, 0.69] },
  { label: 'Ritual', r: [0.69, 0.87] },
  { label: 'Glow', r: [0.87, 1.01] },
]

export default function MilkStory() {
  return (
    <ProductStory
      id="milk"
      label="How Zamora Donkey Milk Lotion is made"
      tone="milk"
      primary
      chapters={CHAPTERS}
      steps={STEPS}
      build={buildMilkScene}
    />
  )
}
