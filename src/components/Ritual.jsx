import { steps, milestones } from '../data.js'

export default function Ritual() {
  return (
    <section className="section" id="ritual">
      <div className="wrap ritual">
        <div>
          <h2 className="sec-title">Twenty minutes, <em>once a day.</em></h2>
          <p className="lede" style={{ marginTop: 20 }}>
            Three light layers of Zamora Milk with a cotton ball, a short rest, then rinse. Twice a week, add a Zamora Fruits Cream mask.
          </p>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.head}>
                <span className="n">{i + 1}</span>
                <div>
                  <h3>{s.head}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="results">
          <h3>What to expect, month on month.</h3>
          {milestones.map((m) => (
            <div className="ms" key={m.when}>
              <b>{m.when}</b>
              <span>{m.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
