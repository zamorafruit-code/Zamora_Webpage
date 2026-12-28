export default function SoursopHero() {
  return (
    <section className="sr-product-hero" id="soursop-details" aria-labelledby="sr-product-title">
      <img className="sr-product-hero-image" src="/images/soursop-baskets.jpg" alt="Freshly harvested soursop at the Punganur farm." fetchPriority="high" />
      <div className="sr-product-hero-shade" />
      <div className="wrap sr-product-hero-content">
        <div className="sr-product-intro-copy">
          <p className="other-eyebrow">Fresh soursop</p>
          <h1 id="sr-product-title">Fresh from nature.<br /><em>Made to be savoured.</em></h1>
          <p>Fresh fruit and leaves sourced from Zamora’s farm in Punganur. Fruit is hand-picked; leaves are shade-dried.</p>
          <p className="sr-product-aliases">Also known as Lakshman Phal, Hanuman Phal, Graviola, and Guanabana.</p>
          <ul className="sr-hero-proof" aria-label="Product details">
            <li><span aria-hidden="true">♧</span>Farm grown</li>
            <li><span aria-hidden="true">⌖</span>From Punganur</li>
            <li><span aria-hidden="true">✳</span>Fresh harvest</li>
            <li><span aria-hidden="true">⌂</span>Stock at Castle Hills</li>
            <li><a href="#delivery"><span aria-hidden="true">↗</span>Pickup &amp; delivery</a></li>
          </ul>
        </div>
        <aside className="sr-hero-order" aria-label="Soursop price and delivery enquiry">
          <h2>Choose your Soursop</h2>
          <dl className="sr-hero-product-prices">
            <div><dt>Fresh Soursop Fruit</dt><dd>₹299 <span>/ kg</span></dd></div>
            <div><dt>Soursop Leaves <small>one-month packet</small></dt><dd>₹1,200</dd></div>
          </dl>
          <a className="btn btn-dark sr-hero-order-link" href="#order">Choose product &amp; quantity</a>
        </aside>
      </div>
    </section>
  )
}
