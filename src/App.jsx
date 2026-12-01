import { useCallback, useEffect, useState } from 'react'
import Preloader from './components/Preloader.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Elixir from './components/Elixir.jsx'
import Benefits from './components/Benefits.jsx'
import Ages from './components/Ages.jsx'
import Ritual from './components/Ritual.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import useReducedMotion from './hooks/useReducedMotion.js'

export default function App() {
  const reduced = useReducedMotion()
  // intro = video playing, fading = video done + overlay fading out, gone = unmounted
  const [phase, setPhase] = useState('intro')

  // Respect reduced-motion: skip the intro video entirely.
  useEffect(() => {
    if (reduced) setPhase((p) => (p === 'intro' ? 'gone' : p))
  }, [reduced])

  const handleFinish = useCallback(() => {
    setPhase((p) => (p === 'intro' ? 'fading' : p))
  }, [])

  // After the fade transition, remove the overlay so it never traps focus/clicks.
  // Kept longer than the CSS fade (1.1s) so the overlay is fully gone before unmount.
  useEffect(() => {
    if (phase !== 'fading') return
    const t = setTimeout(() => setPhase('gone'), 1200)
    return () => clearTimeout(t)
  }, [phase])

  return (
    <>
      <div className={`page-shell${phase === 'intro' ? '' : ' page-shell--in'}`}>
        <Header />
        <Hero />
        <Elixir />
        <Benefits />
        <Ages />
        <Ritual />
        <Contact />
        <Footer />
      </div>
      {phase !== 'gone' && <Preloader done={phase === 'fading'} onFinish={handleFinish} />}
    </>
  )
}
