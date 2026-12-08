import { useEffect, useState } from 'react'
import Logo from './Logo.jsx'
import { toggleAutoplay, onAutoplay } from '../autoplay.js'

const LINKS = [
  ['#made', "How it's made"],
  ['#milk-details', 'Zamora Milk'],
  ['#cream-details', 'Fruits Cream'],
  ['#results', 'Results'],
  ['#visit', 'Visit'],
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [autoOn, setAutoOn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // close the phone menu on Escape
  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const off = onAutoplay(setAutoOn)
    return () => {
      window.removeEventListener('scroll', onScroll)
      off()
    }
  }, [])

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap">
        <a href="#top" className="logo-link" aria-label="Zamora home">
          <Logo />
        </a>
        <nav className="nav" aria-label="Main">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          <button
            type="button"
            className={`btn btn-light auto-btn${autoOn ? ' on' : ''}`}
            aria-pressed={autoOn}
            aria-label={autoOn ? 'Pause the story' : 'Auto-play the story'}
            onClick={toggleAutoplay}
          >
            {autoOn ? (
              <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="3" height="10" rx="1" fill="currentColor" /><rect x="9.5" y="3" width="3" height="10" rx="1" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8v10.4L13 8z" fill="currentColor" /></svg>
            )}
            <span className="lbl">{autoOn ? 'Pause' : 'Auto-play'}</span>
          </button>
          <a className="btn btn-dark" href="#visit">Order now</a>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            )}
          </button>
        </nav>
      </div>
      {/* phones: the section links live in a drop-down */}
      <nav id="mobile-menu" className={`menu-panel${menuOpen ? ' open' : ''}`} aria-label="Sections" onClick={(e) => { if (e.target.closest('a')) setMenuOpen(false) }}>
        {LINKS.map(([href, label]) => <a key={href} href={href} tabIndex={menuOpen ? 0 : -1}>{label}</a>)}
      </nav>
    </header>
  )
}
