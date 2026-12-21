import { useEffect, useRef } from 'react'

// Zamora Soursop (the fresh fruit): the on-page story under the film — a cinematic photo of the
// harvest, what it tastes like, its nutrition, how to enjoy it, and where it comes from.
// Content is drawn from the fruit's real nutrition and culinary uses only. No medical claims.

const PHOTO = '/images/soursop-baskets.jpg'
const LEAVES_PHOTO = '/images/soursop-leaves.jpg'

const ALSO = ['Graviola', 'Guanabana', 'Hanuman Phal', 'Laxman Phal']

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

export default function SoursopDetails() {
  return (
    <>
      {/* The tropical superfruit — a cinematic photo of the real harvest, slowly drifting */}
      <section className="section sr-hero" aria-labelledby="sr-hero-title">
        <div className="wrap sr-hero-grid">
          <Reveal className="sr-hero-copy">
            <p className="kicker">The tropical superfruit</p>
            <h2 className="sec-title" id="sr-hero-title">Nature’s <em>nutritional powerhouse.</em></h2>
            <p className="lede">
              A velvety fusion of sweet pineapple, wild strawberry and delicate citrus cream —
              a splendid tropical custard, enjoyed chilled and fresh.
            </p>
            <ul className="sr-chips" aria-label="Also known as">
              <li className="sr-chip sr-chip-head">Also known as</li>
              {ALSO.map((n) => <li className="sr-chip" key={n}>{n}</li>)}
            </ul>
          </Reveal>
          <Reveal className="sr-hero-media">
            <figure className="sr-photo">
              <img src={PHOTO} alt="Baskets of freshly picked soursop fruit with their leaves, at our farm." loading="lazy" decoding="async" />
              <figcaption><span className="sr-fresh">100% Organic</span> · Fresh from our farm</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* Nutritional profile — the figures reveal and the bars grow in */}
      <section className="section band sr-nutri" aria-labelledby="sr-nutri-title">
        <div className="wrap sr-nutri-grid">
          <div className="sr-nutri-head">
            <h2 className="sec-title" id="sr-nutri-title">Nutritional <em>profile.</em></h2>
            <p className="lede">Per 100 g of fresh soursop.</p>
          </div>
          <Reveal as="dl" className="sr-table">
            {NUTRITION.map(([k, v, u], i) => (
              <div className="sr-row" key={k} style={{ '--i': i }}>
                <dt>{k}</dt>
                <dd><b>{v}</b> <span>{u}</span></dd>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Rich in — four cards that rise in one after another */}
      <section className="section sr-rich" aria-labelledby="sr-rich-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="sec-title" id="sr-rich-title">Rich in all the <em>good things.</em></h2>
            <p className="lede">Vitamins, antioxidants, dietary fibre and minerals — the makings of a wholesome treat.</p>
          </div>
          <div className="sr-rich-grid">
            {RICH.map((r, i) => (
              <Reveal className="sr-card" key={r.t} style={{ '--d': `${i * 90}ms` }}>
                <h3>{r.t}</h3>
                <p>{r.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* More ways to enjoy */}
      <section className="section band sr-enjoy" aria-labelledby="sr-enjoy-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="sec-title" id="sr-enjoy-title">More ways to <em>enjoy.</em></h2>
            <p className="lede">Creamy and refreshing, soursop is lovely chilled, blended or scooped.</p>
          </div>
          <ul className="sr-enjoy-grid">
            {ENJOY.map((e, i) => (
              <Reveal as="li" className="sr-enjoy-item" key={e.t} style={{ '--d': `${i * 80}ms` }}>
                <span className="sr-enjoy-ic"><EnjoyIcon name={e.icon} /></span>
                <span className="sr-enjoy-label">{e.t}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* The leaves, too — sold alongside the fruit */}
      <section className="section sr-leaves" aria-labelledby="sr-leaves-title">
        <div className="wrap sr-leaves-grid">
          <Reveal className="sr-leaves-media">
            <figure className="sr-leaf-figure">
              <img src={LEAVES_PHOTO} alt="Fresh soursop (graviola) leaves beside a cup of soursop-leaf herbal tea." loading="lazy" decoding="async" />
              <figcaption><span className="sr-fresh">100% Organic</span> · Fresh from our farm</figcaption>
            </figure>
          </Reveal>
          <Reveal className="sr-leaves-copy">
            <p className="kicker">Not just the fruit</p>
            <h2 className="sec-title" id="sr-leaves-title">The leaves, <em>too.</em></h2>
            <p className="lede">
              We harvest fresh soursop (graviola) leaves from the same trees in Punganur, available
              dried.
            </p>
            <ul className="sr-leaf-uses">
              <li><b>Herbal tea.</b> Dried leaves are traditionally steeped in hot water into a warm, caffeine-free infusion with a mild, earthy aroma.</li>
              <li><b>A traditional preparation.</b> Soursop-leaf tea is a long-standing home custom across many tropical regions.</li>
              <li><b>dried.</b> Dried in shade.</li>
            </ul>
            <p className="sr-leaf-note">
              Soursop leaves are traditionally prepared as an herbal infusion. Check with your doctor
              before taking leaf decoctions, especially during any treatment.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Farm + price call to action */}
      <section className="section sr-farm" aria-labelledby="sr-farm-title">
        <div className="wrap sr-farm-grid">
          <Reveal>
            <p className="other-eyebrow">Sourced directly from our own farm</p>
            <h2 className="sec-title" id="sr-farm-title">Bring home the goodness of <em>the tropics.</em></h2>
            <p className="lede">Grown and hand-picked on our own farm in Punganur, then brought to you fresh.</p>
          </Reveal>
          <Reveal className="sr-price-card">
            <p className="sr-price-label">Organic Soursop fruit</p>
            <div className="sr-price"><span className="sr-price-cur">Rs.</span><span className="sr-price-num">299</span><span className="sr-price-unit">/ kg</span></div>
            <div className="sr-leaf-price-block">
              <p className="sr-leaf-price-label">Organic Soursop leaves · 1 month packet</p>
              <div className="sr-price sr-leaf-price">
                <span className="sr-price-cur">Rs.</span><span className="sr-price-num">1200</span>
              </div>
            </div>
            <div className="actions sr-actions">
              <a className="btn btn-dark" href="tel:+919959920555">Call to order · 99599 20555</a>
              <a className="btn btn-light" href="#soursop">Watch it open</a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Main disclaimer — applies to the whole product (fruit and leaves) */}
      <section className="sr-disclaimer" aria-labelledby="sr-disclaimer-title">
        <div className="wrap">
          <h2 className="sr-disclaimer-head" id="sr-disclaimer-title">Disclaimer</h2>
          <p>
            Our soursop fruit and leaves are sold and enjoyed as food and traditional herbal
            preparations. Nothing on this page is medical advice, and these products are not intended
            to diagnose, treat, cure or prevent any disease; individual results are not guaranteed.
            If you are pregnant or breastfeeding, taking any medication, or managing a health
            condition, consult a qualified Ayurvedic doctor before use.
          </p>
        </div>
      </section>
    </>
  )
}
