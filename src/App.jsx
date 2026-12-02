import Header from './components/Header.jsx'
import Story from './components/Story.jsx'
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
        <Story />
        <Ingredients />
        <Ages />
        <Ritual />
        <Film />
        <Contact />
      </main>
    </div>
  )
}
