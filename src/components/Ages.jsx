import { ages } from '../data.js'

export default function Ages() {
  return (
    <section className="section band" id="ages">
      <div className="wrap">
        <div className="sec-head">
          <h2 className="sec-title">Skin changes. <em>The ritual doesn&rsquo;t.</em></h2>
          <p className="lede">
            From the first teenage breakout to the dryness of your fifties, Zamora meets your skin where it is.
          </p>
        </div>
        <div className="ages">
          {ages.map((a) => (
            <div className="age" key={a.decade}>
              <div className="dec">{a.decade}</div>
              <h3>{a.head}</h3>
              <p>{a.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
