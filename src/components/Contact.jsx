import { useState } from 'react'
import Reveal from './Reveal.jsx'
import Logo from './Logo.jsx'

const PHONE_DISPLAY = '99599 20555'
const PHONE_RAW = '9959920555'
const ADDRESS = 'No. 53, Castle Hills, Masab Tank, Near NMDC Building, Hyderabad'
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`

export default function Contact() {
  const [label, setLabel] = useState('Copy')

  const copyPhone = () => {
    const done = (msg) => { setLabel(msg); setTimeout(() => setLabel('Copy'), 1800) }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(PHONE_RAW).then(() => done('Copied')).catch(() => done('Copy failed'))
    } else done('Copy failed')
  }

  return (
    <section className="contact" id="visit">
      <div className="wrap">
        <div className="contact-grid">
          <Reveal>
            <p className="eyebrow">Visit the studio</p>
            <h2>Come in, or call to order.</h2>
            <p className="contact-lede">
              Pick up a bottle at our Masab Tank studio, or call and we&rsquo;ll set one aside for you.
            </p>
            <div className="actions">
              <a className="btn btn-milk" href={`tel:+91${PHONE_RAW}`}>Call to order</a>
              <a className="btn btn-outline-light" href={MAPS} target="_blank" rel="noreferrer">Open in Maps</a>
            </div>
          </Reveal>
          <Reveal className="contact-card" delay={80}>
            <div>
              <span className="k">Address</span>
              <p className="v">No. 53, Castle Hills, Masab Tank,<br />Near NMDC Building, Hyderabad &ndash; 57</p>
            </div>
            <div>
              <span className="k">Phone</span>
              <div className="v phone-row">
                <span>{PHONE_DISPLAY}</span>
                <button type="button" className="copy" onClick={copyPhone}>{label}</button>
              </div>
            </div>
          </Reveal>
        </div>

        <footer className="foot">
          <Logo tone="light" />
          <p>&copy; {new Date().getFullYear()} Zamora Skin Care &middot; Hyderabad</p>
          <p className="disc">
            The benefits described reflect the brand&rsquo;s traditional use and are not medical advice.
            Patch test before first use and stop if irritation occurs.
          </p>
        </footer>
      </div>
    </section>
  )
}
