import Reveal from './Reveal.jsx'

const vitamins = ['Vitamin A', 'Vitamin B1', 'Vitamin C', 'Vitamin D', 'Vitamin E', 'Omega 3 & 6', 'Amino acids']

export default function Elixir() {
  return (
    <section className="elixir">
      <div className="wrap">
        <div className="elixir-grid">
          <Reveal className="elixir-copy">
            <p className="eyebrow">The natural elixir</p>
            <h2 className="sec-head" style={{ marginBottom: '1.2rem' }}>
              A powerhouse of nutrients your skin already understands.
            </h2>
            <p>
              Zamora milk carries antioxidants, minerals, amino acids, essential fatty acids and vitamins A, B1,
              C, D, E, along with omega 3 &amp; 6. Its high concentration of vitamin D helps those nutrients absorb
              and work as a natural anti-aging support.
            </p>
            <p>
              Because the milk is close in composition to human skin, it nourishes without stripping &mdash;
              hydrating, calming and brightening in one step.
            </p>
            <div className="vitstrip">
              {vitamins.map((v) => (
                <span key={v}>{v}</span>
              ))}
            </div>
          </Reveal>
          <Reveal className="cleo">
            <p className="eyebrow">A legendary ritual</p>
            <h3>Cleopatra&rsquo;s secret</h3>
            <p>
              The beauty queen Cleopatra is said to have kept her youthful skin by bathing in a tub of this milk
              for an hour each day &mdash; a ritual prized across the ancient world for its nourishing richness.
            </p>
            <p className="fact">
              Zamora is an African breed, prized for the highest medicinal value and nutrient density of its milk.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
