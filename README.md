# Zamora Skin Care

A single-page marketing site for Zamora Skin Care (donkey-milk natural skincare), built with **React + Vite**. It opens with a milk-drop-into-bloom preloading animation, then scrolls through the brand story, benefits, an aging timeline, the application ritual, and contact details.

## Run locally

```bash
npm install
npm run dev
```

Open the printed `http://localhost:5173` URL.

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
