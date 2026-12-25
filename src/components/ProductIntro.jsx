// Opens one product's own block of details. "Read more" under each animation lands here,
// and everything after it (until the next product) is about this product only.
export default function ProductIntro({ id, tone, name, line, facts, story, cta, badge, storyLabel = 'Watch it being made' }) {
  return (
    <header className={`pd-intro pd-${tone}`} id={id}>
      <div className="wrap pd-grid">
        <div>
          {badge && <span className="pd-badge">{badge}</span>}
          <h2 className="pd-name">{name}</h2>
          {Array.isArray(line)
            ? line.map((paragraph) => <p className="pd-line" key={paragraph}>{paragraph}</p>)
            : <p className="pd-line">{line}</p>}
          <div className="pd-cta-row">
            {cta && <a className="btn btn-dark pd-cta" href={cta.href}>{cta.label}</a>}
            <a className="pd-watch" href={`#${story}`}>{storyLabel}</a>
          </div>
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
