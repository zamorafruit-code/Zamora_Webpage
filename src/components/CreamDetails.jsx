// Zamora Fruits Cream only: what's inside, what it does, how to use it.
const INSIDE = [
  { fruit: 'Soursop', text: 'Under its soft green spines, a cool, creamy white flesh, naturally rich in vitamin C.' },
  { fruit: 'Avocado', text: 'One of the best sources of glutathione, with amino acids, antioxidants, carotenoids and fatty acids.' },
]
const DOES = [
  { title: 'Stops hyperpigmentation', text: 'A twice-weekly mask that works on dark patches and uneven tone.' },
  { title: 'Brighter, fairer skin', text: 'Glutathione from avocado and vitamin C from soursop for a brighter, more even complexion.' },
  { title: 'Softer-looking skin', text: 'Fatty acids and amino acids leave skin feeling soft and smooth.' },
  { title: 'Antioxidant care', text: 'Antioxidants and carotenoids help protect skin from everyday dullness.' },
]

export default function CreamDetails() {
  return (
    <>
      <section className="section cd-inside" aria-labelledby="cd-inside-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="sec-title" id="cd-inside-title">Two fruits, <em>one mask.</em></h2>
            <p className="lede">Ripe soursop and avocado, cut fresh and ground together in stone into a rich fruit cream.</p>
          </div>
          <div className="cd-fruits">
            {INSIDE.map((f) => (
              <div className="cd-fruit" key={f.fruit}>
                <h3>{f.fruit}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section band" aria-labelledby="cd-does-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="sec-title" id="cd-does-title">What the mask does for <em>your skin.</em></h2>
            <p className="lede">A fruit mask for fair, brighter and softer-looking skin.</p>
          </div>
          <dl className="benefit-list">
            {DOES.map((b) => (
              <div className="benefit" key={b.title}>
                <dt>{b.title}</dt>
                <dd>{b.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section cd-use" aria-labelledby="cd-use-title">
        <div className="wrap cd-use-grid">
          <h2 className="sec-title" id="cd-use-title">Twice a <em>week.</em></h2>
          <div>
            <p className="lede">
              Use Zamora Fruits Cream as a face mask twice a week, alongside your daily Zamora Milk ritual.
              Follow the directions on the jar.
            </p>
            <div className="actions cd-actions">
              <a className="btn btn-dark" href="#visit">Order Zamora Fruits Cream</a>
              <a className="btn btn-light" href="#fruits">Watch it being made</a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
