import Logo from './Logo.jsx'

export default function Header() {
  return (
    <header className="site-header">
      <div className="wrap">
        <a href="#top" className="logo-link" aria-label="Zamora home">
          <Logo size="sm" />
        </a>
        <nav className="site-nav">
          <a href="#benefits">Benefits</a>
          <a href="#ritual">Ritual</a>
          <a href="#visit">Visit us</a>
          <a className="btn btn-primary" href="#visit">Order now</a>
        </nav>
      </div>
    </header>
  )
}
