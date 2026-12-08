import Header from './components/Header.jsx'
import StoryPlayer from './components/StoryPlayer.jsx'
import Range from './components/Range.jsx'
import ProductIntro from './components/ProductIntro.jsx'
import Ingredients from './components/Ingredients.jsx'
import MilkAges from './components/MilkAges.jsx'
import Ages from './components/Ages.jsx'
import BeforeAfter from './components/BeforeAfter.jsx'
import Ritual from './components/Ritual.jsx'
import CreamDetails from './components/CreamDetails.jsx'
import Film from './components/Film.jsx'
import Contact from './components/Contact.jsx'

const MILK_FACTS = [
  ['Use', 'Every day'],
  ['Apply', 'Cotton ball, three sweeps, five minutes apart'],
  ['Rinse', 'After twenty minutes'],
  ['Results', 'Smoother in 10 days, brighter in a month'],
]
const CREAM_FACTS = [
  ['Use', 'Twice a week, as a face mask'],
  ['Fruits', 'Soursop and avocado'],
  ['Rich in', 'Vitamin C, glutathione, antioxidants'],
  ['For', 'Hyperpigmentation; brighter, fairer skin'],
]

export default function App() {
  return (
    <div id="top">
      <Header />
      <main>
        {/* how both are made, as one video: Fruits Cream first, then Milk */}
        <StoryPlayer />
        <Range />

        {/* Zamora Milk: everything from here to the next product is about the milk */}
        <ProductIntro
          id="milk-details"
          tone="milk"
          name="Zamora Milk"
          line="African donkey milk and pure honey, blended into a light face milk for your daily ritual."
          facts={MILK_FACTS}
          story="milk"
        />
        <Ingredients />
        <MilkAges />
        <Ages />
        <BeforeAfter />
        <Ritual />

        {/* Zamora Fruits Cream */}
        <ProductIntro
          id="cream-details"
          tone="cream"
          name="Zamora Fruits Cream"
          line="A soursop and avocado fruit mask for fair, brighter and softer-looking skin."
          facts={CREAM_FACTS}
          story="cream"
        />
        <CreamDetails />

        <Film />
        <Contact />
      </main>
    </div>
  )
}
