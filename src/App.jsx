import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import ProductLanding from './pages/ProductLanding.jsx'
import ContactPage from './pages/ContactPage.jsx'

export default function App() {
  return (
    <Routes>
      {/* Brand homepage — both products shown together */}
      <Route path="/" element={<Home />} />

      {/* Ad landing pages — one product each, e.g. /products/milk?utm_source=google */}
      <Route path="/products/:slug" element={<ProductLanding />} />

      {/* Shared pages */}
      <Route path="/contact" element={<ContactPage />} />

      {/* Anything else falls back to the homepage */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
