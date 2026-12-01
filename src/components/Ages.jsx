import Reveal from './Reveal.jsx'
import { ages } from '../data.js'

export default function Ages() {
  return (
    <section className="ages">
      <div className="wrap">
        <Reveal className="sec-head">
          <p className="eyebrow">Skin through the decades</p>
          <h2>Different needs at every age &mdash; one daily answer.</h2>
          <p>
            As skin changes, Zamora milk meets it where it is, from the first teenage breakout to the dryness of
            your fifties.
          </p>
        </Reveal>
        <div className="timeline">
          {ages.map((a, i) => (
            <Reveal className="age" key={a.decade} delay={(i % 5) * 60}>
              <div className="decade">{a.decade}</div>
              <h3>{a.head}</h3>
              <p>{a.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
