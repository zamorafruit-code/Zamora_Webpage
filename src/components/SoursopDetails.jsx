import { useEffect, useRef, useState } from 'react'

// Zamora Soursop (the fresh fruit): the on-page story under the film — a cinematic photo of the
// harvest, what it tastes like, its nutrition, how to enjoy it, and where it comes from.
// Content is drawn from the fruit's real nutrition and culinary uses only. No medical claims.

const PHOTO = '/images/soursop-baskets.jpg'
const LEAVES_PHOTO = '/images/soursop-leaves.jpg'

const ALSO = ['Laxman Phal', 'Hanuman Phal', 'Graviola', 'Guanabana']

const NUTRITION = [
  ['Energy', '66', 'kcal'],
  ['Carbohydrates', '16.8', 'g'],
  ['Dietary fibre', '3.3', 'g'],
  ['Protein', '1.0', 'g'],
  ['Fat', '0.3', 'g'],
  ['Vitamin C', '20.6', 'mg'],
  ['Potassium', '278', 'mg'],
]

const RICH = [
  { t: 'Vitamin C', d: 'Naturally rich in vitamin C — a bright, refreshing source of this everyday vitamin.' },
  { t: 'Antioxidants', d: 'Carries antioxidants and carotenoids, as many tropical fruits do.' },
  { t: 'Dietary fibre', d: 'About 3.3 g of fibre per 100 g, part of a balanced, wholesome diet.' },
  { t: 'Minerals', d: 'A source of potassium and magnesium, among other minerals.' },
]

const ENJOY = [
  { t: 'Smoothies', icon: 'glass' },
  { t: 'Natural juice', icon: 'juice' },
  { t: 'Sorbet', icon: 'scoop' },
  { t: 'Fruit salad', icon: 'bowl' },
  { t: 'Ice cream', icon: 'cone' },
]

function EnjoyIcon({ name }) {
  const common = { viewBox: '0 0 48 48', 'aria-hidden': true, width: 34, height: 34 }
  switch (name) {
    case 'glass':
      return <svg {...common}><path d="M16 10h16l-2 24a4 4 0 0 1-4 3.6h-4A4 4 0 0 1 18 34z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><path d="M17 18h14" stroke="currentColor" strokeWidth="2.2" /></svg>
    case 'juice':
      return <svg {...common}><path d="M17 8h14l-1.5 6H18.5z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><path d="M18.5 14 20 38a3 3 0 0 0 3 2.6h2A3 3 0 0 0 28 38l1.5-24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><path d="M31 11l6-3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
    case 'scoop':
      return <svg {...common}><path d="M8 32a16 10 0 0 1 32 0z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><circle cx="24" cy="26" r="6" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M30 24l9-10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
    case 'bowl':
      return <svg {...common}><path d="M9 24h30a15 12 0 0 1-30 0z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><circle cx="18" cy="18" r="3.4" fill="none" stroke="currentColor" strokeWidth="2.2" /><circle cx="27" cy="16" r="3.4" fill="none" stroke="currentColor" strokeWidth="2.2" /><circle cx="24" cy="21" r="3.4" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>
    case 'cone':
    default:
      return <svg {...common}><path d="M24 40 15 20h18z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /><path d="M14 19a10 8 0 0 1 20 0 7 6 0 0 1-20 0z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" /></svg>
  }
}

function ContactIcon({ type }) {
  return type === 'phone' ? (
    <svg className="sr-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.8 4.9 5.9c-.8.8-.7 2.7.1 4.4a19 19 0 0 0 8.7 8.7c1.7.8 3.6.9 4.4.1l2.1-2.1-4-3-2 1.5a14 14 0 0 1-4.8-4.8l1.5-2-3.9-4.9Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
  ) : (
    <svg className="sr-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4.1A8 8 0 1 1 20 11.7Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M9 8.2c-.3-.5-.6-.5-.9-.5-.2 0-.5 0-.7.3-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6a10 10 0 0 0 4.2 3.7c2 .8 2.4.6 2.9.6.4-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.1-.2-.3-.2-.6-.4l-1.5-.7c-.2-.1-.4-.1-.6.2l-.7.9c-.2.2-.3.2-.6.1-.3-.1-1.1-.4-2-1.2-.8-.7-1.3-1.5-1.5-1.8-.1-.3 0-.4.1-.6l.5-.5c.2-.2.2-.3.3-.5.1-.2 0-.4-.1-.5L9 8.2Z" fill="currentColor" /></svg>
  )
}

// Reveals its children on first scroll into view (skipped for reduced motion).
function Reveal({ as: Tag = 'div', className = '', style, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('in'); return undefined }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('in'); io.disconnect() }
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <Tag ref={ref} className={`reveal ${className}`} style={style}>{children}</Tag>
}

export default function SoursopDetails({ children }) {
  const [moreOpen, setMoreOpen] = useState(false)
  return (
    <>
      <section className="sr-trust" aria-label="Our experience serving soursop customers">
        <div className="wrap sr-trust-grid">
          <div><strong>Since January 2012</strong><span>Serving soursop fruit</span></div>
          <div><strong>3,000+ customers</strong><span>Served by Zamora</span></div>
          <div><strong>Satisfied customers</strong><span>Thank you for choosing Zamora soursop</span></div>
        </div>
      </section>

      <section className="section sr-farm" aria-labelledby="sr-farm-title">
        <div className="wrap sr-farm-grid">
          <div>
            <p className="other-eyebrow">From our farm to your home</p>
            <h2 className="sec-title" id="sr-farm-title">Fresh soursop, <em>from Punganur.</em></h2>
            <p className="lede">We grow and hand-pick the fruit on our farm. Choose the amount you need, then contact us to check availability and confirm delivery.</p>
          </div>
          <div className="sr-price-card" id="soursop-price">
            <p className="sr-price-label">Soursop fruit</p>
            <div className="sr-price"><span className="sr-price-cur">Rs.</span><span className="sr-price-num">299</span><span className="sr-price-unit">/ kg</span></div>
            <div className="sr-leaf-price-block">
              <p className="sr-leaf-price-label">Soursop leaves · 1 month packet</p>
              <div className="sr-price sr-leaf-price"><span className="sr-price-cur">Rs.</span><span className="sr-price-num">1200</span></div>
            </div>
            <div className="actions sr-actions">
              <a className="btn btn-dark" href="tel:+919959920555"><ContactIcon type="phone" />Call to order · 99599 20555</a>
              <a className="btn btn-light" href="https://wa.me/919959920555" target="_blank" rel="noreferrer"><ContactIcon type="whatsapp" />WhatsApp us</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section band sr-deliver" aria-labelledby="sr-deliver-title">
        <div className="wrap">
          <p className="other-eyebrow">Know what to expect</p>
          <h2 className="sec-title" id="sr-deliver-title">Simple ordering, <em>clear delivery.</em></h2>
          <div className="sr-deliver-grid">
            <div className="sr-deliver-card"><h3>Within Hyderabad</h3><p>Arrange a Rapido or Uber pickup from our office after placing your order.</p></div>
            <div className="sr-deliver-card"><h3>Other locations</h3><p>Delivery is subject to availability and usually takes a few days. We confirm timing and details with you over WhatsApp.</p></div>
          </div>
          <div className="actions sr-deliver-actions">
            <a className="btn btn-dark" href="tel:+919959920555"><ContactIcon type="phone" />Call to check availability</a>
            <a className="btn btn-light" href="https://wa.me/919959920555" target="_blank" rel="noreferrer"><ContactIcon type="whatsapp" />Ask us on WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="section band sr-review" id="reviews" aria-labelledby="sr-review-title">
        <div className="wrap sr-review-grid">
          <Reveal className="sr-review-copy">
            <p className="other-eyebrow">Hear from customers</p>
            <h2 className="sec-title" id="sr-review-title">Their experience, <em>in their words.</em></h2>
            <blockquote className="sr-review-quote">
              <p>“Using soursop leaves since 2014”</p>
              <footer><strong>Mrs Lalith Prabha · 72 years</strong><span>Delhi · Living with breast cancer</span></footer>
            </blockquote>
          </Reveal>
          <Reveal className="sr-review-media">
            <video controls preload="metadata" playsInline aria-label="Customer review from Mrs Lalith Prabha of Delhi">
              <source src="/reviews/soursop-lalith-prabha.mp4" type="video/mp4" />
              Your browser does not support video playback.
            </video>
          </Reveal>
        </div>
        <div className="wrap">
          <Reveal className="sr-audio-review">
            <blockquote className="sr-audio-quote">
              <p>“Using soursop leaves &amp; fruits since 3 years”</p>
              <footer><strong>Md Osman · 55 years</strong><span>Vijayawada · Living with lung cancer</span></footer>
            </blockquote>
            <audio controls preload="metadata" aria-label="Audio review from Md Osman of Vijayawada">
              <source src="/reviews/soursop-customer-review.ogg" type="audio/ogg" />
              Your browser does not support audio playback.
            </audio>
          </Reveal>
          <Reveal className="sr-audio-review">
            <blockquote className="sr-audio-quote">
              <p>“Using soursop fruits &amp; leaves since 5 years”</p>
              <footer><strong>Mr. Satyanarayana · 40 years</strong><span>Vishakapatnam · Oral cancer</span></footer>
            </blockquote>
            <audio controls preload="metadata" aria-label="Audio review from Mr. Satyanarayana of Vishakapatnam">
              <source src="/reviews/soursop-satyanarayana.ogg" type="audio/ogg" />
              Your browser does not support audio playback.
            </audio>
          </Reveal>
          <Reveal className="sr-audio-review">
            <blockquote className="sr-audio-quote">
              <p>“Using soursop fruit &amp; leaves since 6 years”</p>
              <footer><strong>Mr. Venkataiah · 63 years</strong><span>Medak · Bone cancer</span></footer>
            </blockquote>
            <audio controls preload="metadata" aria-label="Audio review from Mr. Venkataiah of Medak">
              <source src="/reviews/soursop-venkataiah.ogg" type="audio/ogg" />
              Your browser does not support audio playback.
            </audio>
          </Reveal>
          <Reveal className="sr-audio-review">
            <blockquote className="sr-audio-quote">
              <p>“Using Laxman phal fruit &amp; leaves since 4 years”</p>
              <footer><strong>Syed Hussain · 45 years</strong><span>Hyderabad · Rectum cancer</span></footer>
            </blockquote>
            <audio controls preload="metadata" aria-label="Audio review from Syed Hussain of Hyderabad">
              <source src="/reviews/soursop-syed-hussain.ogg" type="audio/ogg" />
              Your browser does not support audio playback.
            </audio>
          </Reveal>
          <Reveal className="sr-audio-review">
            <blockquote className="sr-audio-quote">
              <p>“Using Laxman phal since 1 year”</p>
              <footer><strong>Sri Harsha · 15 years</strong><span>Hyderabad · Blood cancer</span></footer>
            </blockquote>
            <audio controls preload="metadata" aria-label="Audio review from Sri Harsha of Hyderabad">
              <source src="/reviews/soursop-customer-review-5.mpeg" type="audio/mpeg" />
              Your browser does not support audio playback.
            </audio>
          </Reveal>
        </div>
      </section>

      <details className="sr-more" onToggle={(event) => setMoreOpen(event.currentTarget.open)}>
        <summary>Read more about the fruit, leaves and nutrition</summary>
        <div className="sr-more-content">
          {moreOpen && children}
          <section className="section sr-hero" aria-labelledby="sr-hero-title">
            <div className="wrap sr-hero-grid">
              <div className="sr-hero-copy">
                <p className="kicker">The tropical fruit</p>
                <h2 className="sec-title" id="sr-hero-title">A creamy, <em>refreshing treat.</em></h2>
                <p className="lede">Enjoy its sweet pineapple and citrus-like flavour chilled, blended or scooped.</p>
                <ul className="sr-chips" aria-label="Also known as">{ALSO.map((n) => <li className="sr-chip" key={n}>{n}</li>)}</ul>
              </div>
              <figure className="sr-photo"><img src={PHOTO} alt="Baskets of soursop fruit at the farm." loading="lazy" decoding="async" /><figcaption><span className="sr-fresh">From our farm</span> Punganur</figcaption></figure>
            </div>
          </section>
          <section className="section band sr-enjoy" aria-labelledby="sr-enjoy-title">
            <div className="wrap"><div className="sec-head"><h2 className="sec-title" id="sr-enjoy-title">Enjoy it <em>your way.</em></h2><p className="lede">Try it chilled, in a smoothie, or as part of a favourite dessert.</p></div>
              <ul className="sr-enjoy-grid">{ENJOY.map((e) => <li className="sr-enjoy-item" key={e.t}><span className="sr-enjoy-ic"><EnjoyIcon name={e.icon} /></span><span className="sr-enjoy-label">{e.t}</span></li>)}</ul>
            </div>
          </section>
          <section className="section band sr-nutri" aria-labelledby="sr-nutri-title"><div className="wrap sr-nutri-grid"><div><h2 className="sec-title" id="sr-nutri-title">Nutrition <em>profile.</em></h2><p className="lede">Per 100 g of fresh soursop.</p></div><dl className="sr-table">{NUTRITION.map(([k, v, u]) => <div className="sr-row" key={k}><dt>{k}</dt><dd><b>{v}</b> <span>{u}</span></dd></div>)}</dl></div></section>
          <section className="section sr-leaves" aria-labelledby="sr-leaves-title"><div className="wrap sr-leaves-grid"><figure className="sr-leaf-figure"><img src={LEAVES_PHOTO} alt="Soursop leaves beside a cup of herbal tea." loading="lazy" decoding="async" /></figure><div><p className="kicker">Also available</p><h2 className="sec-title" id="sr-leaves-title">Soursop <em>leaves.</em></h2><p className="lede">We also offer soursop leaves, shade-dried for traditional herbal tea preparation.</p></div></div></section>
          <section className="sr-disclaimer"><div className="wrap"><h2 className="sr-disclaimer-head">Disclaimer</h2><p>Soursop fruit and leaves are sold as food and traditional herbal preparations, not as medical advice or treatment. Consult a qualified health professional if you have questions about using herbal preparations.</p></div></section>
        </div>
      </details>
    </>
  )
}
