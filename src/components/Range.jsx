import { Link } from 'react-router-dom'

// The two products side by side, each linking back to its own story.
const PRODUCTS = [
  {
    id: 'milk',
    name: 'Zamora Milk',
    line: 'A light face milk for your daily ritual, applied with a cotton ball.',
    points: ['Cleanses and nourishes', 'Rebuilds and tightens with natural retinol', 'Hydrates for soft, supple, glowing skin'],
  },
  {
    id: 'fruits',
    name: 'Zamora Fruits Cream',
    line: 'A soursop and avocado fruit mask, used twice a week.',
    points: ['Helps stop hyperpigmentation', 'Glutathione and vitamin C for brighter, fairer skin', 'Antioxidants, carotenoids and fatty acids'],
  },
]

export default function Range() {
  return (
    <section className="section range" id="range">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="kicker">The Zamora ritual</p>
            <h2 className="sec-title">Two elixirs. <em>Daily, and twice a week.</em></h2>
          </div>
          <div className="range-lines">
            <p className="lede">
              <b>Zamora Milk</b>, daily: to cleanse, nourish, rebuild, tighten and hydrate, for soft, supple and glowing skin.
            </p>
            <p className="lede">
              <b>Zamora Mask</b>, twice a week: the Zamora Fruits Cream mask to stop hyperpigmentation, for brighter and fairer skin.
            </p>
          </div>
        </div>
        <div className="range-grid">
          {PRODUCTS.map((pr) => (
            <article className="range-item" key={pr.id}>
              <h3>{pr.name}</h3>
              <p className="range-line">{pr.line}</p>
              <ul>
                {pr.points.map((pt) => <li key={pt}>{pt}</li>)}
              </ul>
              <div className="range-links">
                <Link className="range-link" to={`/products/${pr.id}`}>Explore {pr.name}</Link>
                <a className="range-link" href={`#${pr.id}`}>Watch it being made</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
