import { useState } from 'react'
import Logo from './Logo.jsx'

const PHONE_DISPLAY = '99599 20555'
const PHONE_RAW = '9959920555'
const PHONE2_DISPLAY = '88855 58801'
const PHONE2_RAW = '8885558801'
const ADDRESS = '10-3-311/5/2/6, Castle Hills, Venkatadri Colony, Masab Tank, Near NMDC Building, Hyderabad, Telangana 500057'
const EMAIL = 'ravi_suragani@yahoo.com'
const SITE = 'zamora.com'
const MAPS = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`

export default function Contact({ product }) {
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
          <div>
            <h2>Come in, or <em>call to order.</em></h2>
            <p className="contact-lede">
              {product
                ? `Order ${product} from our Masab Tank studio, or call and we’ll arrange it for you.`
                : <>Pick up Zamora Milk or Zamora Fruits Cream at our Masab Tank studio, or call and we&rsquo;ll set one aside for you.</>}
            </p>
            <div className="actions">
              <a className="btn btn-milk" href={`tel:+91${PHONE_RAW}`}>Call to order</a>
              <a className="btn btn-outline-light" href={`mailto:${EMAIL}`}>Email us</a>
              <a className="btn btn-outline-light" href={MAPS} target="_blank" rel="noreferrer">Open in Maps</a>
            </div>
          </div>
          <div className="contact-card">
            <div>
              <span className="k">Address</span>
              <p className="v">10-3-311/5/2/6, Castle Hills,<br />Venkatadri Colony, Masab Tank, Near NMDC Building<br />Hyderabad, Telangana 500057</p>
            </div>
            <div>
              <span className="k">Phone</span>
              <div className="v phone-row">
                <a href={`tel:+91${PHONE_RAW}`}>{PHONE_DISPLAY}</a>
                <button type="button" className="copy" onClick={copyPhone}>{label}</button>
              </div>
              <div className="v phone-row">
                <a href={`tel:+91${PHONE2_RAW}`}>{PHONE2_DISPLAY}</a>
              </div>
            </div>
            <div>
              <span className="k">Email</span>
              <p className="v v-sm"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            </div>
          </div>
        </div>

        <footer className="foot">
          <Logo tone="light" />
          <p>&copy; {new Date().getFullYear()} Zamora Skin Care &middot; {SITE} &middot; Hyderabad</p>
          <p className="disc">
            The benefits described reflect the brand&rsquo;s traditional use and are not medical advice.
            Patch test before first use and stop if irritation occurs.
          </p>
        </footer>
      </div>
    </section>
  )
}
