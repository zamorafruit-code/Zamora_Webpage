// Sits under the product range, as the Zamora Milk detail: what changes in your 40s and 50s, what the
// milk does, and a before/after reveal slider. The image holds both skin states of the same face
// (before on the left half, after on the right). Each half is shown in the same square and a divider
// sweeps left/right, revealing one over the other. Only the divider moves — the face stays put — so
// the face never appears to drift the way a full cross-fade/wipe between two photos did.
const PAIR = '/images/face-pair.jpg'

export default function MilkAges() {
  return (
    <section className="section mx" id="milk-ages">
      <div className="wrap mx-grid">
        <div className="mx-copy">
          <h2 className="sec-title">Your 40s, your 50s, and <em>Zamora Milk.</em></h2>
          <p>
            <b>In your 40s</b> you start to see major changes in the firmness of your skin, with loss of volume and
            elasticity. By your late 40s skin can look slightly saggy, with more pronounced lines and sun damage
            leading to pigmentation and under-eye dark circles.
          </p>
          <p>
            <b>In your 50s</b> skin becomes thinner and less elastic. Dryness is another major concern, and acne
            can return with hormonal changes. Pigmentation and signs of sun damage become more prominent.
          </p>
          <p>
            <b className="mx-brand">Zamora Milk</b> is anti-bacterial: it unclogs pores and helps prevent acne, and
            its moisture-retaining character keeps your skin hydrated. The retinol found naturally in the milk
            exfoliates dead skin cells and boosts collagen, helping new skin cells form, lifting pigmentation,
            fading under-eye dark circles and fine lines, for a fresher, plumper, glowing look.
          </p>
        </div>

        <figure className="mx-figure">
          <div className="mx-compare">
            <img className="mx-half mx-after" src={PAIR} alt="" aria-hidden="true" loading="lazy" decoding="async" />
            <img className="mx-half mx-before" src={PAIR} alt="Before and after: the same woman with clearer, brighter-looking skin after the ritual." loading="lazy" decoding="async" />
            <span className="mx-divider" aria-hidden="true" />
            <span className="mx-lab mx-lab-before">Before</span>
            <span className="mx-lab mx-lab-after">With Zamora Milk</span>
          </div>
          <figcaption>
            Illustrative comparison. Results vary from person to person.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
