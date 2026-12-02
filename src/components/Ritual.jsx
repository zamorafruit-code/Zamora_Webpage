import Reveal from './Reveal.jsx'
import { steps, milestones } from '../data.js'

export default function Ritual() {
  return (
    <section className="section" id="ritual">
      <div className="wrap ritual">
        <div>
          <Reveal>
            <p className="eyebrow">The ritual</p>
            <h2 className="sec-title">Twenty minutes, once a day.</h2>
            <p className="lede" style={{ marginTop: 20 }}>
              Three light layers with a cotton pad, a short rest, then rinse. That is the whole routine.
            </p>
          </Reveal>
          <ol className="steps">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.head} delay={i * 70}>
                <span className="n">{i + 1}</span>
                <div>
                  <h3>{s.head}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <Reveal className="results" delay={100}>
          <p className="eyebrow">What to expect</p>
          <h3>Results that build, month on month.</h3>
          {milestones.map((m) => (
            <div className="ms" key={m.when}>
              <b>{m.when}</b>
              <span>{m.text}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
