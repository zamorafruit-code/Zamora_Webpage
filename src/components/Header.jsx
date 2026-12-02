import { useEffect, useState } from 'react'
import Logo from './Logo.jsx'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [autoOn, setAutoOn] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    const onAutoState = (e) => setAutoOn(Boolean(e.detail && e.detail.on))
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('zamora:autoplay-state', onAutoState)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('zamora:autoplay-state', onAutoState)
    }
  }, [])

  // The story listens for this and plays (or pauses) itself, from wherever you are on the page.
  const toggleAutoplay = () => window.dispatchEvent(new CustomEvent('zamora:autoplay'))

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="wrap">
        <a href="#top" className="logo-link" aria-label="Zamora home">
          <Logo />
        </a>
        <nav className="nav" aria-label="Main">
          <a href="#story">The making</a>
          <a href="#inside">What&rsquo;s inside</a>
          <a href="#ritual">Ritual</a>
          <a href="#visit">Visit</a>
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
        </nav>
      </div>
    </header>
  )
}
