import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'

const HOME_LINKS = [
  ['#made', "How it's made"],
  ['#milk-details', 'Zamora Milk'],
  ['#fruits-details', 'Fruits Cream'],
  ['#soursop-details', 'Zamora Soursop Fruit'],
  ['#results', 'Results'],
  ['#visit', 'Visit'],
]

// A link whose href starts with "/" is another page (router); "#..." scrolls within the page.
function NavLink({ href, label, tabIndex }) {
  if (href.startsWith('/')) return <Link to={href} tabIndex={tabIndex}>{label}</Link>
  return <a href={href} tabIndex={tabIndex}>{label}</a>
}

export default function Header({ links = HOME_LINKS, home = true, order = '#visit' }) {
  const [scrolled, setScrolled] = useState(false)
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
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap">
        {home ? (
          <a href="#top" className="logo-link" aria-label="Zamora home"><Logo /></a>
        ) : (
          <Link to="/" className="logo-link" aria-label="Zamora home"><Logo /></Link>
        )}
        <nav className="nav" aria-label="Main">
          {links.map(([href, label]) => <NavLink key={href} href={href} label={label} />)}
          <a className="btn btn-dark" href={order}>Order now</a>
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
        {links.map(([href, label]) => <NavLink key={href} href={href} label={label} tabIndex={menuOpen ? 0 : -1} />)}
      </nav>
    </header>
  )
}
