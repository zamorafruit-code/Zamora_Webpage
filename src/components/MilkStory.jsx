import ProductStory from './ProductStory.jsx'
import { buildMilkScene } from '../three/milkScene.js'

const CHAPTERS = [
  {
    r: [0, 0.075], hero: true, play: true,
    title: <>Zamora<br /><em>Milk</em></>,
    body: 'The milk Cleopatra bathed in, made for your face. Scroll to watch a bottle come together.',
  },
  {
    r: [0.09, 0.26],
    title: <>Poured <em>pure.</em></>,
    body: 'Zamora milk, an African donkey milk among the most nourishing in the world. Natural, all-in-one skin care is where every bottle begins.',
  },
  {
    r: [0.27, 0.48],
    title: <>Blended <em>smooth.</em></>,
    body: 'Zamora milk and pure honey are gently blended into a light face milk, naturally rich in lactoferrin, amino acids, minerals, micro and macro nutrients (vitamins A, B1, C, D, E), antioxidants, omega 3 & 6 and retinol.',
  },
  {
    r: [0.5, 0.68],
    title: <>Straight into<br /><em>the bottle.</em></>,
    body: 'The milk flows into frosted glass and is sealed under the cap, ready for your daily ritual.',
  },
  {
    r: [0.7, 0.86],
    title: <>A cotton ball,<br /><em>three sweeps.</em></>,
    body: 'Soak a cotton ball and sweep it over your face in small circles, three times, five minutes apart. Rinse after twenty minutes.',
  },
  {
    r: [0.88, 1.01], cta: true,
    title: <>Zamora<br /><em>Milk.</em></>,
    body: 'Noticeably smoother skin, with visible changes in 10 days. Brighter and more even in a month.',
  },
]

const STEPS = [
  { label: 'Pour', r: [0.08, 0.265] },
  { label: 'Blend', r: [0.265, 0.49] },
  { label: 'Bottle', r: [0.49, 0.69] },
  { label: 'Ritual', r: [0.69, 0.87] },
  { label: 'Glow', r: [0.87, 1.01] },
]

export default function MilkStory() {
  return (
    <ProductStory
      id="milk"
      label="How Zamora Milk is made"
      tone="milk"
      primary
      chapters={CHAPTERS}
      steps={STEPS}
      build={buildMilkScene}
    />
  )
}
