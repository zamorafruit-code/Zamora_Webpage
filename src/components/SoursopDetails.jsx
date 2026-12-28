import { useEffect, useRef, useState } from 'react'

const FARM_PHOTO = '/images/soursop-baskets.jpg'
const LEAVES_PHOTO = '/images/soursop-leaves.jpg'
const PHONE = '9959920555'
const PRICE_FRUIT = 299
const PRICE_LEAVES = 1200

const FULL_NUTRITION = [
  ['Energy', '66 kcal'],
  ['Carbohydrates', '16.8 g'],
  ['Dietary fibre', '3.3 g'],
  ['Protein', '1.0 g'],
  ['Fat', '0.3 g'],
  ['Vitamin C', '20.6 mg'],
  ['Potassium', '278 mg'],
]

function ContactIcon({ type }) {
  return type === 'phone' ? (
    <svg className="sr-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.8 4.9 5.9c-.8.8-.7 2.7.1 4.4a19 19 0 0 0 8.7 8.7c1.7.8 3.6.9 4.4.1l2.1-2.1-4-3-2 1.5a14 14 0 0 1-4.8-4.8l1.5-2-3.9-4.9Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
  ) : (
    <svg className="sr-contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.7a8 8 0 0 1-11.8 7L4 20l1.3-4.1A8 8 0 1 1 20 11.7Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M9 8.2c-.3-.5-.6-.5-.9-.5-.2 0-.5 0-.7.3-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6a10 10 0 0 0 4.2 3.7c2 .8 2.4.6 2.9.6.4-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.1-.2-.3-.2-.6-.4l-1.5-.7c-.2-.1-.4-.1-.6.2l-.7.9c-.2.2-.3.2-.6.1-.3-.1-1.1-.4-2-1.2-.8-.7-1.3-1.5-1.5-1.8-.1-.3 0-.4.1-.6l.5-.5c.1-.2.3-.3.3-.5.1-.1 0-.4-.1-.5L9 8.2Z" fill="currentColor" /></svg>
  )
}

function Reveal({ children, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      el.classList.add('in')
      return undefined
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('in')
        observer.disconnect()
      }
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>
}

function Quantity({ id, label, unit, value, onChange }) {
  return (
    <div className="sr-quantity-row">
      <label htmlFor={id}>{label}</label>
      <div className="sr-quantity-control">
        <button type="button" aria-label={`Remove one ${unit}`} disabled={value === 0} onClick={() => onChange(Math.max(0, value - 1))}>−</button>
        <output id={id} aria-live="polite">{value} {unit === 'kg' ? 'kg' : value === 1 ? 'packet' : 'packets'}</output>
        <button type="button" aria-label={`Add one ${unit}`} onClick={() => onChange(Math.min(99, value + 1))}>+</button>
      </div>
    </div>
  )
}

const MORE_RECORDINGS = [
  { quote: 'Using soursop fruit & leaves since 6 years', name: 'Mr. Venkataiah', place: 'Medak', category: 'Fruit and leaves mentioned', file: '/reviews/soursop-venkataiah.ogg', type: 'audio/ogg' },
  { quote: 'Using soursop fruits & leaves since 5 years', name: 'Mr. Satyanarayana', place: 'Visakhapatnam', category: 'Fruit and leaves mentioned', file: '/reviews/soursop-satyanarayana.ogg', type: 'audio/ogg' },
  { quote: 'Using Laxman phal fruit & leaves since 4 years', name: 'Syed Hussain', place: 'Hyderabad', category: 'Fruit and leaves mentioned', file: '/reviews/soursop-syed-hussain.ogg', type: 'audio/ogg' },
  { quote: 'Using soursop leaves & fruits since 3 years', name: 'Md Osman', place: 'Vijayawada', category: 'Fruit and leaves mentioned', file: '/reviews/soursop-customer-review.ogg', type: 'audio/ogg' },
  { quote: 'Using soursop leaves since 3 years', name: 'Mrs. Victoria (age 75)', place: 'Delhi', category: 'Leaves mentioned', file: '/reviews/soursop-victoria.ogg', type: 'audio/ogg' },
  { quote: 'Using Laxman phal since 1 year', name: 'Sri Harsha', place: 'Hyderabad', category: 'Product type not specified in the page transcript', file: '/reviews/soursop-customer-review-5.mpeg', type: 'audio/mpeg' },
  { quote: 'Using Hanuman phal & leaves since 1 year', name: 'Apparao (age 60)', place: 'Hayathnagar, Hyderabad', category: 'Fruit and leaves mentioned', file: '/reviews/soursop-apparao.ogg', type: 'audio/ogg' },
  { quote: 'Using Laxman phal since 1 year', name: 'Mr. Krishna (age 67)', place: 'Shamshabad', category: 'Product type not specified in the page transcript', file: '/reviews/soursop-krishna.ogg', type: 'audio/ogg' },
]

function Recording({ quote, name, place, category, file, type }) {
  return (
    <article className="sr-audio-review">
      <div>
        <p className="sr-recording-type">{category}</p>
        <blockquote className="sr-audio-quote">
          <p>{quote}</p>
          <footer><strong>{name}</strong><span>{place}</span></footer>
        </blockquote>
      </div>
      <audio controls preload="metadata" aria-label={`Customer recording from ${name}: ${category}`}>
        <source src={file} type={type} />
        Your browser does not support audio playback.
      </audio>
    </article>
  )
}

export default function SoursopDetails({ children, showMobileOrder = true }) {
  const [fruitQuantity, setFruitQuantity] = useState(1)
  const [leavesQuantity, setLeavesQuantity] = useState(0)
  const [showMoreRecordings, setShowMoreRecordings] = useState(false)
  const [image, setImage] = useState(null)
  const imageTriggerRef = useRef(null)
  const imageCloseRef = useRef(null)
  const imageDialogRef = useRef(null)
  const fruitSubtotal = fruitQuantity * PRICE_FRUIT
  const leavesSubtotal = leavesQuantity * PRICE_LEAVES
  const orderTotal = fruitSubtotal + leavesSubtotal
  const selectedProducts = [
    fruitQuantity > 0 && `${fruitQuantity} kg fresh soursop fruit — ₹${fruitSubtotal}`,
    leavesQuantity > 0 && `${leavesQuantity} one-month packet${leavesQuantity === 1 ? '' : 's'} of soursop leaves — ₹${leavesSubtotal}`,
  ].filter(Boolean)
  const orderText = selectedProducts.length
    ? `Hi Zamora, I’d like to check availability and order:\n${selectedProducts.join('\n')}\nProduct subtotal: ₹${orderTotal}\nPlease confirm the delivery or pickup method, charges and estimated timing before I approve the order.`
    : 'Hi Zamora, I’d like to check current availability for fresh soursop fruit and soursop leaves. Please share the delivery or pickup options, charges and estimated timing.'
  const orderUrl = `https://wa.me/91${PHONE}?text=${encodeURIComponent(orderText)}`

  useEffect(() => {
    if (!image) return undefined
    const dialog = imageDialogRef.current
    if (!dialog) return undefined
    if (!dialog.open) dialog.showModal()
    imageCloseRef.current?.focus()
    return () => {
      if (dialog.open) dialog.close()
      imageTriggerRef.current?.focus()
    }
  }, [image])

  const openImage = (event, src, alt) => {
    imageTriggerRef.current = event.currentTarget
    setImage({ src, alt })
  }

  return (
    <>
      <section className="section sr-farm" id="farm" aria-labelledby="sr-farm-title">
        <div className="wrap">
          <p className="other-eyebrow">Grown at our Punganur farm</p>
          <h2 className="sec-title" id="sr-farm-title">From our farm, <em>picked for your table.</em></h2>
          <p className="lede sr-farm-intro">Our fruit and leaves are sourced from the farm in Punganur. Soursop fruit is hand-picked; the leaves are shade-dried. Inventory is maintained at Castle Hills.</p>
        </div>
      </section>

      <section className="section band sr-review" id="reviews" aria-labelledby="sr-review-title">
        <div className="wrap">
          <div className="sr-review-heading">
            <p className="other-eyebrow">Customer recordings</p>
            <h2 className="sec-title" id="sr-review-title">Experiences, <em>in their own words.</em></h2>
          </div>
          <div className="sr-featured-recordings">
            <article className="sr-featured-video">
              <div className="sr-featured-copy">
                <p className="sr-recording-type">Leaves mentioned · personal experience</p>
                <blockquote className="sr-review-quote">
                  <p>Using soursop leaves since 2014</p>
                  <footer><strong>Mrs Lalith Prabha</strong><span>Delhi · customer recording</span></footer>
                </blockquote>
              </div>
              <div className="sr-review-media">
                <video controls preload="metadata" playsInline aria-label="Video customer recording from Mrs Lalith Prabha, discussing soursop leaves">
                  <source src="/reviews/soursop-lalith-prabha.mp4" type="video/mp4" />
                  Your browser does not support video playback.
                </video>
              </div>
            </article>
            <Recording {...MORE_RECORDINGS[0]} />
          </div>
          <button className="sr-recordings-toggle" type="button" aria-expanded={showMoreRecordings} aria-controls="sr-more-recordings" onClick={() => setShowMoreRecordings((open) => !open)}>
            {showMoreRecordings ? 'Show fewer recordings' : 'Listen to more customer recordings'}
          </button>
          <div className="sr-more-recordings" id="sr-more-recordings" hidden={!showMoreRecordings}>
            {showMoreRecordings && MORE_RECORDINGS.slice(1).map((recording) => <Recording key={recording.file} {...recording} />)}
          </div>
        </div>
      </section>

      {children}

      <section className="section sr-taste" id="taste" aria-labelledby="sr-taste-title">
        <div className="wrap sr-taste-grid">
          <div>
            <p className="other-eyebrow">A little about the fruit</p>
            <h2 className="sec-title" id="sr-taste-title">Soft, creamy flesh. <em>Sweet-tart flavour.</em></h2>
            <p className="lede">Soursop has tender white flesh and a flavour often described as a mix of pineapple and citrus. Enjoy it chilled, scoop around the seeds, or blend it into a favourite recipe.</p>
          </div>
          <div className="sr-taste-list" aria-label="Ways to enjoy soursop">
            <span>Fresh and chilled</span><span>Smoothies and juice</span><span>Sorbet and ice cream</span><span>Fruit salad</span>
          </div>
        </div>
      </section>

      <section className="section band sr-ways" aria-labelledby="sr-ways-title">
        <div className="wrap sr-ways-layout">
          <div><p className="other-eyebrow">Keep it simple</p><h2 className="sec-title" id="sr-ways-title">Ways to <em>enjoy.</em></h2><p className="lede">Fresh soursop is easy to enjoy in a few different ways.</p></div>
          <ul className="sr-ways-list">
            <li><span aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M8 26c0-9 7-16 16-16s16 7 16 16v4a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z"/><path d="M24 11v27m-10-19 10 9m10-9-10 9"/></svg></span><strong>Enjoy it fresh</strong></li>
            <li><span aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M13 18h22l-2 21H15z"/><path d="M18 18c0-5 4-8 9-8s8 3 8 8m-8-8 3-5m-8 21h10"/></svg></span><strong>Blend a smoothie</strong></li>
            <li><span aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M10 24h28a14 12 0 0 1-28 0Z"/><circle cx="24" cy="18" r="8"/><path d="m31 13 6-6m-6 6 5 1"/></svg></span><strong>Serve as dessert</strong></li>
          </ul>
        </div>
      </section>

      <section className="section band sr-character" aria-labelledby="sr-character-title">
        <div className="wrap sr-character-grid">
          <div>
            <p className="other-eyebrow">Fruit characteristics</p>
            <h2 className="sec-title" id="sr-character-title">Fresh, tropical, <em>naturally varied.</em></h2>
            <p className="lede">Each fruit varies in size, ripeness and sweetness. Nutrition figures are approximate values per 100 g; they are not a lab analysis of this harvest.</p>
          </div>
          <dl className="sr-key-nutrition">
            <div><dt>Energy</dt><dd>66 kcal</dd></div>
            <div><dt>Dietary fibre</dt><dd>3.3 g</dd></div>
            <div><dt>Vitamin C</dt><dd>20.6 mg</dd></div>
          </dl>
        </div>
        <details className="sr-nutrition-more wrap">
          <summary>View the full approximate nutrition table</summary>
          <dl className="sr-table">
            {FULL_NUTRITION.map(([name, value]) => <div className="sr-row" key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
        </details>
      </section>

      <section className="section sr-provenance" id="provenance" aria-labelledby="sr-provenance-title">
        <div className="wrap">
          <p className="other-eyebrow">A look at where it begins</p>
          <h2 className="sec-title" id="sr-provenance-title">Punganur, <em>from farm to fruit.</em></h2>
          <p className="lede sr-provenance-lede">Grown and hand-picked at our farm. Select a photograph to view it larger.</p>
          <div className="sr-photo-grid">
            <figure className="sr-photo-card">
              <button type="button" className="sr-photo-button" aria-label="Enlarge farm photograph of harvested soursop baskets" onClick={(event) => openImage(event, FARM_PHOTO, 'Baskets of freshly harvested soursop at the Punganur farm.')}>
                <img src={FARM_PHOTO} alt="Baskets of freshly harvested soursop at the Punganur farm." loading="lazy" decoding="async" />
                <span>Farm harvest · Punganur</span>
              </button>
            </figure>
            <figure className="sr-photo-card sr-photo-card-leaves">
              <button type="button" className="sr-photo-button" aria-label="Enlarge photograph of soursop leaves" onClick={(event) => openImage(event, LEAVES_PHOTO, 'Soursop leaves beside a cup.')}>
                <img src={LEAVES_PHOTO} alt="Soursop leaves beside a cup." loading="lazy" decoding="async" />
                <span>Also available · leaves</span>
              </button>
            </figure>
          </div>
        </div>
      </section>



      <section className="sr-disclaimer" aria-labelledby="sr-disclaimer-title">
        <div className="wrap">
          <h2 className="sr-disclaimer-head" id="sr-disclaimer-title">Disclaimer</h2>
          <p>Our soursop fruit and leaves are sold and enjoyed as food and traditional herbal preparations. Nothing on this page is medical advice, and these products are not intended to diagnose, treat, cure or prevent any disease; individual results are not guaranteed. If you are pregnant or breastfeeding, taking any medication, or managing a health condition, consult a qualified Ayurvedic doctor before use.</p>
        </div>
      </section>

      <section className="section sr-selection" id="order" aria-labelledby="sr-selection-title">
        <div className="wrap">
          <p className="other-eyebrow">Choose what you’d like</p>
          <h2 className="sec-title" id="sr-selection-title">Select your <em>soursop.</em></h2>
          <p className="lede sr-selection-lede">Choose either or both. We’ll confirm current availability before you approve an order.</p>
          <div className="sr-product-options">
            <article className="sr-option">
              <div className="sr-option-heading"><div><h3>Fresh Soursop Fruit</h3><p>Grown on our farm · sold by the kilogram</p></div><span className="sr-option-price">₹299 <small>/ kg</small></span></div>
              <p className="sr-availability">Sourced in Punganur · inventory at Castle Hills · confirm current availability</p>
              <Quantity id="fruit-quantity" label="Quantity" unit="kg" value={fruitQuantity} onChange={setFruitQuantity} />
              <p className="sr-total">Fruit subtotal <strong>₹{fruitSubtotal.toLocaleString('en-IN')}</strong></p>
            </article>
            <article className="sr-option">
              <div className="sr-option-heading"><div><h3>Soursop Leaves</h3><p>One-month packet</p></div><span className="sr-option-price">₹1,200 <small>/ packet</small></span></div>
              <p className="sr-availability">Shade-dried · inventory at Castle Hills · confirm current availability</p>
              <Quantity id="leaves-quantity" label="Packets" unit="packet" value={leavesQuantity} onChange={setLeavesQuantity} />
              <p className="sr-total">Leaves subtotal <strong>₹{leavesSubtotal.toLocaleString('en-IN')}</strong></p>
            </article>
          </div>
          <div className="sr-order-summary" aria-live="polite">
            <span>Product subtotal <strong>₹{orderTotal.toLocaleString('en-IN')}</strong></span>
            <small>Delivery or pickup charges are confirmed separately before you approve.</small>
          </div>
          <div className="sr-final-order-actions">
            <a className="btn btn-light" href={`tel:+91${PHONE}`}><ContactIcon type="phone" />Call 99599 20555</a>
            <a className="btn btn-dark" href={orderUrl} target="_blank" rel="noreferrer"><ContactIcon type="whatsapp" />Check availability &amp; order on WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="section band sr-deliver" id="delivery" aria-labelledby="sr-deliver-title">
        <div className="wrap">
          <p className="other-eyebrow">Before anything is dispatched</p>
          <h2 className="sec-title" id="sr-deliver-title">Delivery, <em>agreed together.</em></h2>
          <ol className="sr-delivery-steps">
            <li><span className="sr-step-number">01</span><div><h3>Share your location</h3><p>Send your PIN code or location by WhatsApp or phone so we can check current availability.</p></div></li>
            <li><span className="sr-step-number">02</span><div><h3>We confirm the options</h3><p>Zamora checks whether delivery is available and confirms the method, who arranges it, any charge and the estimated timing before you commit.</p></div></li>
            <li><span className="sr-step-number">03</span><div><h3>You approve before dispatch</h3><p>Within Hyderabad, the customer arranges a Rapido or Uber pickup from our office after confirming the order. For other locations, the delivery arrangement is confirmed with you before dispatch.</p></div></li>
          </ol>
          <div className="sr-address"><div><span>Pickup address</span><address>10-3-311/5/2/6, Castle Hills,<br />Venkatadri Colony, Masab Tank, Near NMDC Building<br />Hyderabad, Telangana 500057</address></div><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('10-3-311/5/2/6, Castle Hills, Venkatadri Colony, Masab Tank, Near NMDC Building, Hyderabad, Telangana 500057')}`} target="_blank" rel="noreferrer">Open in Maps</a></div>
        </div>
      </section>

      <section className="section sr-faq" id="faq" aria-labelledby="sr-faq-title">
        <div className="wrap sr-faq-grid">
          <div><p className="other-eyebrow">Good to know</p><h2 className="sec-title" id="sr-faq-title">A few <em>quick answers.</em></h2></div>
          <div className="sr-faq-list">
            <details><summary>How do I check availability?</summary><p>Send your PIN code or location and the products and quantities you want by WhatsApp or phone. Zamora will confirm what is currently available.</p></details>
            <details><summary>How much is delivery?</summary><p>There is no fixed delivery charge listed here. Zamora confirms any charge and estimated timing for your location before you approve.</p></details>
            <details><summary>Who arranges pickup in Hyderabad?</summary><p>After Zamora confirms the order and pickup details, the customer arranges a Rapido or Uber pickup from the Masab Tank office address shown above.</p></details>
            <details><summary>Who arranges delivery outside Hyderabad?</summary><p>Zamora confirms whether delivery is available and who arranges the courier before you approve the order.</p></details>
            <details><summary>When do I approve the order?</summary><p>After you receive the availability, delivery or pickup method, charge and estimated timing. Dispatch or pickup follows your approval.</p></details>
          </div>
        </div>
      </section>

      <section className="sr-last-call" aria-label="Place an order">
        <div className="wrap sr-last-call-inner"><div><p className="other-eyebrow">Ready when you are</p><h2>Ask about today’s <em>availability.</em></h2></div><div className="sr-final-order-actions"><a className="btn btn-light" href={`tel:+91${PHONE}`}><ContactIcon type="phone" />Call 99599 20555</a><a className="btn btn-dark" href={orderUrl} target="_blank" rel="noreferrer"><ContactIcon type="whatsapp" />Message on WhatsApp</a></div></div>
      </section>

      {image && (
        <dialog ref={imageDialogRef} className="sr-image-viewer" aria-label="Enlarged soursop photograph" onClose={() => setImage(null)} onClick={(event) => { if (event.target === event.currentTarget) setImage(null) }}>
          <button ref={imageCloseRef} type="button" className="sr-image-close" aria-label="Close enlarged photograph" onClick={() => setImage(null)}>×</button>
          <img src={image.src} alt={image.alt} onClick={(event) => event.stopPropagation()} />
        </dialog>
      )}

      {showMobileOrder && (
        <div className="sr-mobile-order" aria-label="Quick order">
          <div><strong>Fresh Organic Soursop</strong><small>Choose fruit, leaves, or both</small></div>
          <div className="sr-mobile-order-actions"><a href={`tel:+91${PHONE}`} aria-label="Call 99599 20555">Call</a><a href="#order">Choose products</a></div>
        </div>
      )}
    </>
  )
}
