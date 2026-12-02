import Header from './components/Header.jsx'
import MilkStory from './components/MilkStory.jsx'
import SoursopStory from './components/SoursopStory.jsx'
import Range from './components/Range.jsx'
import Ingredients from './components/Ingredients.jsx'
import Ages from './components/Ages.jsx'
import Ritual from './components/Ritual.jsx'
import Film from './components/Film.jsx'
import Contact from './components/Contact.jsx'

export default function App() {
  return (
    <div id="top">
      <Header />
      <main>
        {/* the two product stories sit back to back so auto-play flows from one into the next */}
        <MilkStory />
        <SoursopStory />
        <Range />
        <Ingredients />
        <Ages />
        <Ritual />
        <Film />
        <Contact />
      </main>
    </div>
  )
}
