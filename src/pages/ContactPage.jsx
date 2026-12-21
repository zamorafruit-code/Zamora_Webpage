import { useEffect } from 'react'
import Header from '../components/Header.jsx'
import Contact from '../components/Contact.jsx'

const NAV = [
  ['/products/milk', 'Zamora Milk'],
  ['/products/fruits', 'Fruits Cream'],
]

// Shared contact page, reachable from any product or the brand home.
export default function ContactPage() {
  useEffect(() => {
    document.title = 'Contact — Zamora Skin Care'
    window.scrollTo(0, 0)
  }, [])

  return (
    <div id="top">
      <Header links={NAV} home={false} order="#visit" />
      <main>
        <Contact />
      </main>
    </div>
  )
}
