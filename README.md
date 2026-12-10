# Zamora Skin Care

A single-page marketing site for Zamora Skin Care (donkey-milk natural skincare), built with **React + Vite**. It opens with a milk-drop-into-bloom preloading animation, then scrolls through the brand story, benefits, an aging timeline, the application ritual, and contact details.

## Run locally

```bash
npm install
npm run dev
```

Open the printed `http://localhost:5173` URL.

## Routes

The site is one React app with client-side routing (`react-router-dom`):

| URL | Shows |
| --- | --- |
| `/` | Brand homepage — both products as one story |
| `/products/milk` | Zamora Milk only (film, benefits, ritual) + a small Fruits Cream cross-link |
| `/products/cream` | Zamora Fruits Cream only + a small Zamora Milk cross-link |
| `/contact` | Shared contact page |

Point an advertisement straight at a product page; query strings pass through untouched, e.g.
`/products/cream?utm_source=google&utm_medium=cpc&utm_campaign=cream`.
Per-product `<title>`/meta description are set in [src/products.js](src/products.js).

**Deployment:** these are real paths, so the host must serve `index.html` for unknown
routes (SPA fallback). Netlify: a `/* -> /index.html 200` rewrite. Vercel/Cloudflare: SPA
rewrite. `vite dev` and `vite preview` already do this.

## Build for production

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build
```

## Structure

```
index.html              Vite entry + Google Fonts
src/
  main.jsx              React root
  App.jsx               Composes sections + preloader timing
  styles.css            All styling + theme tokens (light/dark)
  data.js               Benefits, ages, steps, milestones content
  hooks/
    useReducedMotion.js
  components/
    Preloader.jsx        Milk-drop bloom loader
    Hero.jsx             Headline + ambient floating petals
    Elixir.jsx           Nutrient story + Cleopatra note
    Benefits.jsx         Six-benefit grid
    Ages.jsx             Teens -> 50s timeline
    Ritual.jsx           How-to steps + results milestones
    Contact.jsx          Address + copy-able phone
    Footer.jsx
    Reveal.jsx           Scroll-reveal wrapper
    Icon.jsx             Inline SVG icons
```

## Notes

- Supports light and dark mode via CSS custom properties and `prefers-color-scheme`.
- Respects `prefers-reduced-motion` (shortens the preloader, drops ambient/scroll animation).
- Product/model photos are not included — drop images into `src/` and reference them in `Hero.jsx` / `Benefits.jsx` to add them.
