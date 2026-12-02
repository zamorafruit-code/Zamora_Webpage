import Reveal from './Reveal.jsx'
import Icon from './Icon.jsx'
import { benefits } from '../data.js'

const TINTS = ['blush', 'peach', 'sage']

export default function Ingredients() {
  return (
    <section className="section" id="inside">
      <div className="wrap">
        <div className="sec-head">
          <Reveal>
            <p className="eyebrow">What&rsquo;s inside</p>
            <h2 className="sec-title">Six things your skin will notice.</h2>
          </Reveal>
          <Reveal as="p" className="lede" delay={80}>
            Zamora milk and ripe soursop, together. Every drop carries antioxidants, minerals, amino acids and vitamins A, B1, C, D and E,
            with omega 3 &amp; 6. Nutrients close to your skin&rsquo;s own, so they absorb and get to work.
          </Reveal>
        </div>
        <div className="grid-3">
          {benefits.map((b, i) => (
            <Reveal className="card" key={b.title} delay={(i % 3) * 70}>
              <div className={`ic ic-${TINTS[i % 3]}`}><Icon name={b.icon} /></div>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
