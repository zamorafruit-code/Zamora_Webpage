import { useEffect } from 'react'
import Header from '../components/Header.jsx'
import StoryPlayer from '../components/StoryPlayer.jsx'
import Range from '../components/Range.jsx'
import ProductIntro from '../components/ProductIntro.jsx'
import Ingredients from '../components/Ingredients.jsx'
import MilkAges from '../components/MilkAges.jsx'
import Ages from '../components/Ages.jsx'
import BeforeAfter from '../components/BeforeAfter.jsx'
import Ritual from '../components/Ritual.jsx'
import CreamDetails from '../components/CreamDetails.jsx'
import SoursopDetails from '../components/SoursopDetails.jsx'
import Film from '../components/Film.jsx'
import Contact from '../components/Contact.jsx'
import { PRODUCTS } from '../products.js'

const MILK = PRODUCTS.milk
const CREAM = PRODUCTS.fruits
const SOURSOP = PRODUCTS.soursop

// The brand homepage: both products shown as one premium story.
export default function Home() {
  useEffect(() => {
    document.title = 'Zamora Skin Care '
  }, [])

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
          name={MILK.name}
          line={MILK.line}
          facts={MILK.facts}
          story="milk"
        />
        <Ingredients />
        <MilkAges />
        <Ages />
        <BeforeAfter />
        <Ritual />

        {/* Zamora Fruits Cream */}
        <ProductIntro
          id="fruits-details"
          tone="cream"
          name={CREAM.name}
          line={CREAM.line}
          facts={CREAM.facts}
          story="fruits"
        />
        <CreamDetails />

        {/* Zamora Soursop — the fresh fruit */}
        <ProductIntro
          id="soursop-details"
          tone="leaf"
          name={SOURSOP.name}
          line={SOURSOP.line}
          facts={SOURSOP.facts}
          story="soursop"
          storyLabel="See the farm story"
          badge={SOURSOP.badge}
        />
        <SoursopDetails showMobileOrder={false} />

        <Film />
        <Contact />
      </main>
    </div>
  )
}
