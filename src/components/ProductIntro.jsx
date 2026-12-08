// Opens one product's own block of details. "Read more" under each animation lands here,
// and everything after it (until the next product) is about this product only.
export default function ProductIntro({ id, tone, name, line, facts, story }) {
  return (
    <header className={`pd-intro pd-${tone}`} id={id}>
      <div className="wrap pd-grid">
        <div>
          <h2 className="pd-name">{name}</h2>
          <p className="pd-line">{line}</p>
          <a className="pd-watch" href={`#${story}`}>Watch it being made</a>
        </div>
        <dl className="pd-facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  )
}
