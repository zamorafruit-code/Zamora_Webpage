import { useId } from 'react'

// Milk droplet that warms to peach at the base, with a single leaf: fruit meets milk.
export function LogoMark({ size = 26, stroke = '#1D2420', className = '' }) {
  const gid = `zm-${useId().replace(/:/g, '')}`
  return (
    <svg className={className} width={size} height={size * 1.2} viewBox="0 0 40 48" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFDF9" />
          <stop offset="0.55" stopColor="#F6DDD2" />
          <stop offset="1" stopColor="#E8916A" />
        </linearGradient>
      </defs>
      <path d="M20 3C20 3 5 20.5 5 31a15 15 0 0 0 30 0C35 20.5 20 3 20 3Z" fill={`url(#${gid})`} stroke={stroke} strokeWidth="1.8" />
      <path d="M10.5 33c3-2.2 6-2.2 9.5 0s6.5 2.2 9.5 0" fill="none" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" opacity="0.5" />
      <path d="M21 9.5c4.5-4.8 10-5.2 12.5-4.4-.4 5.4-5 8.8-11.6 7.6" fill="#74876A" />
    </svg>
  )
}

export default function Logo({ tone = 'dark' }) {
  const light = tone === 'light'
  return (
    <span className={`logo${light ? ' logo-light' : ''}`}>
      <LogoMark size={26} stroke={light ? '#FFFDF9' : '#1D2420'} />
      <span className="logo-word">
        Zamora
        <small>Skin Elixir</small>
      </span>
    </span>
  )
}
