import Reveal from './Reveal.jsx'
import Icon from './Icon.jsx'
import { benefits } from '../data.js'

export default function Benefits() {
  return (
    <section id="benefits">
      <div className="wrap">
        <Reveal className="sec-head">
          <p className="eyebrow">What&rsquo;s inside, and why it matters</p>
          <h2>Six ways Zamora milk works on your skin.</h2>
          <p>Every drop earns its place &mdash; cleansing, protecting, hydrating and renewing, naturally.</p>
        </Reveal>
        <div className="benefits-grid">
          {benefits.map((b, i) => (
            <Reveal className="bcard" key={b.title} delay={(i % 3) * 70}>
              <div className="bicon">
                <Icon name={b.icon} />
              </div>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
