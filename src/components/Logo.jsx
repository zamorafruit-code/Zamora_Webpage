export function LogoMark({ className = '' }) {
  const petals = [0, 72, 144, 216, 288]
  return (
    <svg className={className} viewBox="0 0 64 64" role="img" aria-label="Zamora">
      {/* stem + leaves rising from the base */}
      <path d="M32 58 C32 50 32 44 32 38" fill="none" stroke="var(--gold)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 50 C26 50 22 46 21 40 C27 40 31 44 32 50 Z" fill="var(--gold)" />
      <path d="M32 46 C38 46 42 42 43 36 C37 36 33 40 32 46 Z" fill="var(--gold)" opacity="0.78" />
      {/* rose bloom */}
      <g>
        {petals.map((deg) => (
          <ellipse key={deg} cx="32" cy="20" rx="6" ry="12" fill="var(--rose-soft)" transform={`rotate(${deg} 32 30)`} />
        ))}
        <circle cx="32" cy="30" r="6.4" fill="var(--rose)" />
        <circle cx="32" cy="30" r="2.4" fill="var(--rose-wash)" />
      </g>
    </svg>
  )
}

export default function Logo({ variant = 'row', size = 'md', tagline = true }) {
  return (
    <span className={`logo logo--${variant} logo--${size}`} aria-label="Zamora Natural Skin Care">
      <LogoMark className="logo__mark" />
      <span className="logo__text">
        <span className="logo__name">Zamora</span>
        {tagline && <span className="logo__tag">Natural Skin Care</span>}
      </span>
    </span>
  )
}
