import { benefits } from '../data.js'

export default function Ingredients() {
  return (
    <section className="section" id="inside">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="sec-title">What the milk does for <em>your skin.</em></h2>
          <p className="lede">
            Every drop of Zamora milk carries antioxidants, minerals, amino acids and vitamins A, B1, C, D and E,
            with omega 3 &amp; 6. Nutrients close to your skin&rsquo;s own, so they absorb and get to work.
          </p>
        </div>
        <dl className="benefit-list">
          {benefits.map((b) => (
            <div className="benefit" key={b.title}>
              <dt>{b.title}</dt>
              <dd>{b.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
