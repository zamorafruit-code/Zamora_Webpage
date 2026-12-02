import { useEffect, useState } from 'react'
import Logo from './Logo.jsx'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
          <a className="btn btn-dark" href="#visit">Order now</a>
        </nav>
      </div>
    </header>
  )
}
