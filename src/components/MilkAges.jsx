import { useEffect, useRef, useState } from 'react'

// Sits under the product range, as the Zamora Milk detail: what changes in your 40s and 50s, what the milk does,
// and a small looping "transformation" (simulated aging layer over one real photo, fading away).
// Photo: Jatin Punia on Unsplash (Unsplash License).
const PHOTO = 'https://images.unsplash.com/photo-1772544797306-42ffcda5c63b'
const src = (w) => `${PHOTO}?w=${w}&h=${w}&fit=crop&crop=faces&auto=format&q=80`
// source page: https://unsplash.com/photos/a-woman-with-dark-hair-and-brown-eyes-looks-forward-gSHdzsKoZmQ

// deterministic spots so the layer is identical on every visit
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const r = rng(40)
const zones = [[175, 300, 330, 120], [355, 470, 340, 120], [230, 420, 105, 70]] // cheeks, forehead: x0, x1, yc, h
const SPOTS = Array.from({ length: 42 }, (_, i) => {
  const [x0, x1, yc, h] = zones[i % 3]
  return [x0 + r() * (x1 - x0), yc - h / 2 + r() * h, r()]
})

// a crease = soft dark line with a faint highlight just below it, so it reads as depth, not ink
function Crease({ d, w = 1.6, o = 0.5, id }) {
  return (
    <g>
      <path d={d} fill="none" stroke="#fff3ea" strokeWidth={w * 0.9} strokeLinecap="round" opacity={o * 0.35} transform="translate(0 1.6)" filter={`url(#${id}-s)`} />
      <path d={d} fill="none" stroke="#3d2419" strokeWidth={w} strokeLinecap="round" opacity={o} filter={`url(#${id}-s)`} />
    </g>
  )
}

// viewBox matches the square face crop (600 x 600)
function AgeLayer({ id }) {
  return (
    <>
    <svg className="mx-age mx-age-dark" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`${id}-s`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.25" /></filter>
        <filter id={`${id}-m`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" /></filter>
        <filter id={`${id}-w`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0.5 0" />
        </filter>
        <radialGradient id={`${id}-fg`} cx="0.53" cy="0.5" r="0.42"><stop offset="0.7" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id={`${id}-face`}><rect width="600" height="600" fill={`url(#${id}-fg)`} /></mask>
      </defs>

      <g>
        {/* dullness and uneven tone */}
        <rect width="600" height="600" fill="#7d6352" opacity="0.14" />
        <g mask={`url(#${id}-face)`}>
          <rect x="150" y="80" width="340" height="460" filter={`url(#${id}-grain)`} opacity="0.45" />
          {/* volume loss: hollow under the cheekbones, heavier jowls */}
          <ellipse cx="215" cy="395" rx="40" ry="55" fill="#4a2c20" opacity="0.28" filter={`url(#${id}-w)`} />
          <ellipse cx="425" cy="400" rx="38" ry="55" fill="#4a2c20" opacity="0.26" filter={`url(#${id}-w)`} />
          <ellipse cx="240" cy="485" rx="45" ry="22" fill="#3d2419" opacity="0.32" filter={`url(#${id}-w)`} />
          <ellipse cx="395" cy="485" rx="42" ry="22" fill="#3d2419" opacity="0.3" filter={`url(#${id}-w)`} />
          {/* dark circles and under-eye bags */}
          <ellipse cx="245" cy="273" rx="50" ry="12" fill="#3a2222" opacity="0.36" filter={`url(#${id}-m)`} />
          <ellipse cx="405" cy="281" rx="46" ry="12" fill="#3a2222" opacity="0.36" filter={`url(#${id}-m)`} />
          {/* pigmentation and sun spots */}
          {SPOTS.map(([x, y, k], i) => (
            <circle key={i} cx={x} cy={y} r={2 + k * 4} fill="#4a2a1c" opacity={0.18 + k * 0.25} filter={`url(#${id}-m)`} />
          ))}
        </g>
        {/* forehead lines */}
        <Crease id={id} d="M246 124 C 285 114, 345 114, 398 120" o={0.42} />
        <Crease id={id} d="M240 145 C 285 135, 350 135, 408 142" o={0.48} />
        <Crease id={id} d="M262 165 C 300 158, 340 158, 392 163" o={0.4} />
        {/* frown lines */}
        <Crease id={id} d="M318 198 C 316 210, 316 222, 319 236" o={0.5} w={1.4} />
        <Crease id={id} d="M338 200 C 340 212, 340 224, 337 238" o={0.45} w={1.4} />
        {/* tear troughs */}
        <Crease id={id} d="M210 270 C 228 290, 262 296, 292 280" o={0.5} />
        <Crease id={id} d="M372 285 C 392 302, 425 304, 445 286" o={0.5} />
        {/* crow's feet */}
        <Crease id={id} d="M196 248 L 168 236" o={0.42} w={1.2} />
        <Crease id={id} d="M195 254 L 164 255" o={0.42} w={1.2} />
        <Crease id={id} d="M198 260 L 170 274" o={0.38} w={1.2} />
        <Crease id={id} d="M442 262 L 470 250" o={0.42} w={1.2} />
        <Crease id={id} d="M444 268 L 474 270" o={0.42} w={1.2} />
        <Crease id={id} d="M441 275 L 466 290" o={0.38} w={1.2} />
        {/* nasolabial folds: wide shadow plus a crease */}
        <path d="M284 352 C 266 380, 258 410, 258 448" fill="none" stroke="#3d2419" strokeWidth="14" opacity="0.2" filter={`url(#${id}-w)`} />
        <path d="M362 356 C 380 382, 388 412, 384 450" fill="none" stroke="#3d2419" strokeWidth="14" opacity="0.2" filter={`url(#${id}-w)`} />
        <Crease id={id} d="M284 352 C 266 380, 258 410, 258 448" o={0.5} w={2} />
        <Crease id={id} d="M362 356 C 380 382, 388 412, 384 450" o={0.5} w={2} />
        {/* marionette lines and lip lines */}
        <Crease id={id} d="M259 436 C 257 446, 256 456, 257 466" o={0.36} />
        <Crease id={id} d="M372 436 C 374 446, 375 456, 374 466" o={0.36} />
        <Crease id={id} d="M300 398 L 297 388" o={0.3} w={1} />
        <Crease id={id} d="M322 396 L 322 386" o={0.3} w={1} />
        <Crease id={id} d="M342 398 L 346 389" o={0.3} w={1} />
        {/* neck lines */}
        <Crease id={id} d="M262 560 C 300 570, 350 570, 388 559" o={0.24} w={2} />
        <Crease id={id} d="M268 584 C 305 593, 348 593, 384 583" o={0.2} w={2} />
      </g>
    </svg>
    <svg className="mx-age mx-age-light" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {/* a few greys at the hairline (normal blend, so they stay light) */}
      <g fill="none" stroke="#d9d4cf" strokeLinecap="round" opacity="0.55">
        <path d="M250 40 C 230 70, 215 100, 205 150" strokeWidth="1.2" />
        <path d="M290 30 C 270 60, 250 80, 235 110" strokeWidth="1" />
        <path d="M380 35 C 410 60, 440 100, 452 150" strokeWidth="1.2" />
        <path d="M340 28 C 370 50, 395 70, 415 100" strokeWidth="1" />
        <path d="M150 140 C 135 200, 120 260, 110 330" strokeWidth="1.1" />
        <path d="M470 160 C 485 220, 492 270, 496 330" strokeWidth="1" />
      </g>
    </svg>
    </>
  )
}

export default function MilkAges() {
  const card = useRef(null)
  const [playing, setPlaying] = useState(true)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false)
    const el = card.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const running = playing && inView

  return (
    <section className="section mx" id="milk-ages">
      <div className="wrap mx-grid">
        <div className="mx-copy">
          <h2 className="sec-title">Your 40s, your 50s, and Zamora Milk.</h2>
          <p>
            <b>In your 40s</b> you start to see major changes in the firmness of your skin, with loss of volume and
            elasticity. By your late 40s skin can look slightly saggy, with more pronounced lines and sun damage
            leading to pigmentation and under-eye dark circles.
          </p>
          <p>
            <b>In your 50s</b> skin becomes thinner and less elastic. Dryness is another major concern, and acne
            can return with hormonal changes. Pigmentation and signs of sun damage become more prominent.
          </p>
          <p>
            <b className="mx-brand">Zamora Milk</b> is anti-bacterial: it unclogs pores and helps prevent acne, and
            its moisture-retaining character keeps your skin hydrated. The retinol found naturally in the milk
            exfoliates dead skin cells and boosts collagen, helping new skin cells form, lifting pigmentation,
            fading under-eye dark circles and fine lines, for a fresher, plumper, glowing look.
          </p>
        </div>

        <figure className="mx-figure">
          <div className={`mx-card${running ? ' is-on' : ''}`} ref={card}>
            <img src={src(720)} srcSet={`${src(480)} 480w, ${src(720)} 720w, ${src(1000)} 1000w`} sizes="(max-width: 980px) 80vw, 380px" alt="A woman's face shown first with simulated signs of aging, then with smoother, brighter skin" loading="lazy" decoding="async" />
            <div className="mx-aged"><AgeLayer id="mxa" /></div>
            <div className="mx-glow" />
            <div className="mx-scan" />
            <span className="mx-tag mx-tag-a">Late 40s</span>
            <span className="mx-tag mx-tag-b">With Zamora Milk</span>
            <button type="button" className="mx-toggle" onClick={() => setPlaying((v) => !v)} aria-label={playing ? 'Pause animation' : 'Play animation'}>
              {playing ? (
                <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="3" width="3" height="10" rx="1" /><rect x="9" y="3" width="3" height="10" rx="1" /></svg>
              ) : (
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z" /></svg>
              )}
            </button>
          </div>
          <figcaption>
            Results vary from person to person.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
