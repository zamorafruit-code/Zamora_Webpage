import Reveal from './Reveal.jsx'
import { steps, milestones } from '../data.js'

export default function Ritual() {
  return (
    <section id="ritual">
      <div className="wrap">
        <Reveal className="sec-head">
          <p className="eyebrow">How to apply Zamora Milk</p>
          <h2>A simple daily ritual.</h2>
        </Reveal>
        <div className="ritual-grid">
          <div className="steps">
            {steps.map((s, i) => (
              <Reveal className="step" key={s.head} delay={i * 70}>
                <div className="num">{i + 1}</div>
                <div>
                  <h3>{s.head}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="results">
            <p className="eyebrow">What to expect</p>
            <h3>Results that build, month on month</h3>
            {milestones.map((m) => (
              <div className="milestone" key={m.when}>
                <b>{m.when}</b>
                <span>{m.text}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
