import { useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import StoryPlayer from '../components/StoryPlayer.jsx'
import ProductIntro from '../components/ProductIntro.jsx'
import SoursopHero from '../components/SoursopHero.jsx'
import Ingredients from '../components/Ingredients.jsx'
import MilkAges from '../components/MilkAges.jsx'
import Ages from '../components/Ages.jsx'
import BeforeAfter from '../components/BeforeAfter.jsx'
import Ritual from '../components/Ritual.jsx'
import CreamDetails from '../components/CreamDetails.jsx'
import SoursopDetails from '../components/SoursopDetails.jsx'
import OtherProduct from '../components/OtherProduct.jsx'
import Contact from '../components/Contact.jsx'
import { PRODUCTS } from '../products.js'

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
  soursop: () => <SoursopDetails />,
}

// In-page links for each landing page; the other two products are appended automatically.
const PAGE_LINKS = {
  milk: [['#made', "How it's made"], ['#results', 'Results'], ['#visit', 'Order']],
  fruits: [['#made', "How it's made"], ['#visit', 'Order']],
  soursop: [['#farm', 'Our farm'], ['#reviews', 'Customer stories'], ['#delivery', 'Delivery'], ['#order', 'Order']],
}
// Short nav labels for the cross-links to the other products.
const NAV_LABEL = { milk: 'Zamora Milk', fruits: 'Fruits Cream', soursop: 'Soursop Fruit' }

// Build a page's nav: its own in-page links, then a link to each of the other products.
function navFor(slug) {
  if (slug === 'soursop') return PAGE_LINKS[slug]
  const others = Object.keys(PRODUCTS)
    .filter((s) => s !== slug)
    .map((s) => [`/products/${s}`, NAV_LABEL[s]])
  return [...PAGE_LINKS[slug], ...others]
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
      <Header links={navFor(slug)} home={false} order={slug === 'soursop' ? '#order' : '#visit'} />
      <main>
        {slug === 'soursop' ? <SoursopHero /> : (
          <ProductIntro
            id={`${slug}-details`}
            tone={p.tone}
            name={p.name}
            line={p.line}
            facts={p.facts}
            story={slug}
            badge={p.badge}
            cta={{ href: '#visit', label: 'Order now' }}
          />
        )}
        {slug === 'soursop' ? (
          <SoursopDetails><StoryPlayer only={slug} /></SoursopDetails>
        ) : (
          <><StoryPlayer only={slug} /><Sections /></>
        )}
        {slug !== 'soursop' && <OtherProduct current={slug} />}
        <Contact product={slug === 'soursop' ? 'Soursop Fruit' : undefined} />
      </main>
    </div>
  )
}
