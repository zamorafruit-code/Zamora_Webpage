import { useEffect, useRef } from 'react'
import Reveal from './Reveal.jsx'
import { LogoMark } from './Logo.jsx'

export default function Hero() {
  const ambientRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const host = ambientRef.current
    if (reduce || !host) return
    const petals = []
    for (let i = 0; i < 9; i++) {
      const s = document.createElement('span')
      const size = 9 + Math.random() * 14
      s.style.left = `${Math.random() * 100}%`
      s.style.width = `${size}px`
      s.style.height = `${size}px`
      s.style.animationDuration = `${11 + Math.random() * 10}s`
      s.style.animationDelay = `${-Math.random() * 16}s`
      s.style.opacity = (0.3 + Math.random() * 0.35).toFixed(2)
      host.appendChild(s)
      petals.push(s)
    }
    return () => petals.forEach((p) => p.remove())
  }, [])

  return (
    <header className="hero" id="top">
      <div className="ambient" ref={ambientRef} aria-hidden="true" />
      <div className="wrap hero-inner">
        <div>
          <Reveal className="hero-eyebrow">
            <LogoMark className="hero-eyebrow__mark" />
            <span>Donkey-milk skincare &middot; Hyderabad</span>
          </Reveal>
          <Reveal as="h1">
            Your glowing clear skin is the <em>best impression.</em>
          </Reveal>
          <Reveal as="p" className="lede">
            But your skin changes as you age &mdash; dullness, fine lines, dark circles and lost firmness all
            arrive in their turn.
          </Reveal>
          <Reveal as="p" className="notmore">
            Not any more. Apply Zamora Milk daily and keep youthful skin for life.
          </Reveal>
          <Reveal className="cta-row">
            <a className="btn btn-primary" href="#ritual">
              See the ritual
            </a>
            <a className="btn btn-ghost" href="#benefits">
              Why it works
            </a>
          </Reveal>
        </div>
        <Reveal className="hero-art" aria-hidden="true">
          <div className="halo" />
          <svg viewBox="0 0 200 200">
            <g fill="none" stroke="#fff" strokeWidth="2.2" opacity="0.9" strokeLinecap="round">
              <path d="M100 150 C100 150 60 128 60 96 C60 78 78 72 100 92 C122 72 140 78 140 96 C140 128 100 150 100 150 Z" />
              <path d="M100 92 L100 150" />
              <path d="M100 118 C84 112 74 104 70 92" />
              <path d="M100 128 C116 122 126 114 130 102" />
            </g>
            <circle cx="100" cy="64" r="8" fill="#fff" />
          </svg>
        </Reveal>
      </div>
    </header>
  )
}
