import { useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import StoryPlayer from '../components/StoryPlayer.jsx'
import ProductIntro from '../components/ProductIntro.jsx'
import Ingredients from '../components/Ingredients.jsx'
import MilkAges from '../components/MilkAges.jsx'
import Ages from '../components/Ages.jsx'
import BeforeAfter from '../components/BeforeAfter.jsx'
import Ritual from '../components/Ritual.jsx'
import CreamDetails from '../components/CreamDetails.jsx'
import OtherProduct from '../components/OtherProduct.jsx'
import Contact from '../components/Contact.jsx'
import { PRODUCTS, OTHER } from '../products.js'

// The on-page sections that belong to each product.
const SECTIONS = {
  milk: () => (
    <>
      <Ingredients />
      <MilkAges />
      <Ages />
      <BeforeAfter />
      <Ritual />
    </>
  ),
  fruits: () => <CreamDetails />,
}

// Header nav tuned to each landing page.
const NAV = {
  milk: [['#made', "How it's made"], ['#results', 'Results'], ['#visit', 'Order'], ['/products/fruits', 'Fruits Cream']],
  fruits: [['#made', "How it's made"], ['#visit', 'Order'], ['/products/milk', 'Zamora Milk']],
}

function setMeta(name, content) {
  let el = document.querySelector(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

// A focused page for one product — what an advertisement links straight to.
// The other product stays reachable at the foot of the page, not competing above it.
export default function ProductLanding() {
  const { slug } = useParams()
  const p = PRODUCTS[slug]

  useEffect(() => {
    if (!p) return
    const prevTitle = document.title
    document.title = p.title
    setMeta('description', p.description)
    window.scrollTo(0, 0)
    return () => { document.title = prevTitle }
  }, [p])

  if (!p) return <Navigate to="/" replace />

  const Sections = SECTIONS[slug]
  return (
    <div id="top">
      <Header links={NAV[slug]} home={false} order="#visit" />
      <main>
        <ProductIntro
          id={`${slug}-details`}
          tone={p.tone}
          name={p.name}
          line={p.line}
          facts={p.facts}
          story={slug}
          cta={{ href: '#visit', label: 'Order now' }}
        />
        <StoryPlayer only={slug} />
        <Sections />
        <OtherProduct slug={OTHER[slug]} />
        <Contact />
      </main>
    </div>
  )
}
