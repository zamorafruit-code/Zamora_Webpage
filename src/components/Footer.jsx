import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Logo variant="stacked" size="lg" />
        <p>Natural Skin Care &middot; Hyderabad</p>
        <p className="disclaimer">
          The claims on this page describe the brand&rsquo;s traditional use and are not medical advice. Patch test
          before first use and discontinue if irritation occurs.
        </p>
      </div>
    </footer>
  )
}
