// The two products side by side, each linking back to its own story.
const PRODUCTS = [
  {
    id: 'milk',
    name: 'Zamora Donkey Milk Lotion',
    line: 'A silky face lotion made from Zamora donkey milk, pumped onto a cotton pad.',
    points: ['Lactoferrin to keep pores clear', 'Natural retinol for fine lines and dark circles', 'Omega 3 & 6 to hold in moisture'],
  },
  {
    id: 'soursop',
    name: 'Zamora Soursop',
    line: 'A fruit cream made from ripe soursop, worked smooth.',
    points: ['Vitamin C for a brighter look', 'Antioxidants against everyday dullness', 'A soft cream that sinks in'],
  },
]

export default function Range() {
  return (
    <section className="section range" id="range">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="sec-title">Two elixirs. One daily ritual.</h2>
          <p className="lede">
            Use them on their own or together: the milk lotion to cleanse and hydrate, the soursop cream to brighten.
          </p>
        </div>
        <div className="range-grid">
          {PRODUCTS.map((pr) => (
            <article className="range-item" key={pr.id}>
              <h3>{pr.name}</h3>
              <p className="range-line">{pr.line}</p>
              <ul>
                {pr.points.map((pt) => <li key={pt}>{pt}</li>)}
              </ul>
              <a className="range-link" href={`#${pr.id}`}>Watch it being made</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
