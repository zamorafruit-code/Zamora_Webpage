import { Link } from 'react-router-dom'
import { PRODUCTS } from '../products.js'

// A quiet secondary block at the foot of a product landing page: every OTHER Zamora product,
// stacked as its own tinted band, so the rest of the range stays discoverable without
// competing with the product being advertised.
export default function OtherProduct({ current }) {
  const others = Object.values(PRODUCTS).filter((p) => p.slug !== current)
  return (
    <>
      {others.map((p, i) => (
        <section className={`section other other-${p.tone}`} key={p.slug}>
          <div className="wrap other-grid">
            <div>
              {i === 0 && <p className="other-eyebrow">Also from Zamora</p>}
              <h2 className="other-name">{p.name}</h2>
              <p className="other-line">{p.line}</p>
            </div>
            <Link className={`other-link other-link-${p.tone}`} to={`/products/${p.slug}`}>
              Explore {p.name} <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </section>
      ))}
    </>
  )
}
