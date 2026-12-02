import Reveal from './Reveal.jsx'
import { ages } from '../data.js'

export default function Ages() {
  return (
    <section className="section band" id="ages">
      <div className="wrap">
        <div className="sec-head">
          <Reveal>
            <p className="eyebrow">For every decade</p>
            <h2 className="sec-title">Skin changes. The ritual doesn&rsquo;t.</h2>
          </Reveal>
          <Reveal as="p" className="lede" delay={80}>
            From the first teenage breakout to the dryness of your fifties, Zamora meets your skin where it is.
          </Reveal>
        </div>
        <div className="ages">
          {ages.map((a, i) => (
            <Reveal className="age" key={a.decade} delay={i * 60}>
              <div className="dec">{a.decade}</div>
              <h3>{a.head}</h3>
              <p>{a.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
