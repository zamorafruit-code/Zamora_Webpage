import { Link } from 'react-router-dom'
import { PRODUCTS } from '../products.js'

// A quiet secondary section at the end of a product landing page: the brand's
// other product stays discoverable without competing with the one being advertised.
export default function OtherProduct({ slug }) {
  const p = PRODUCTS[slug]
  return (
    <section className={`section other other-${p.tone}`}>
      <div className="wrap other-grid">
        <div>
          <p className="other-eyebrow">Also from Zamora</p>
          <h2 className="other-name">{p.name}</h2>
          <p className="other-line">{p.line}</p>
        </div>
        <Link className={`other-link other-link-${p.tone}`} to={`/products/${p.slug}`}>
          Explore {p.name} <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </section>
  )
}
