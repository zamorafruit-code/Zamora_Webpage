import { useEffect, useRef, useState } from 'react'

// Sits under the product range, as the Zamora Milk detail: what changes in your 40s and 50s, what the milk does,
// and a small looping "transformation" (simulated aging layer over one real photo, fading away).
// Photo: Daniil Lobachev on Unsplash (Unsplash License), used uncropped (600 x 899 proportions).
// source page: https://unsplash.com/photos/womans-face-with-black-hair-gPZ8vbwdV5A
const PHOTO = 'https://images.unsplash.com/photo-1600349230078-13945eb9d51d'
const src = (w) => `${PHOTO}?w=${w}&auto=format&q=80`
const VB_W = 600, VB_H = 899

// deterministic spots so the layer is identical on every visit
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const r = rng(40)
const zones = [[75, 215, 520, 150], [365, 465, 525, 150], [175, 425, 170, 90]] // cheeks, forehead: x0, x1, yc, h
const SPOTS = Array.from({ length: 46 }, (_, i) => {
  const [x0, x1, yc, h] = zones[i % 3]
  return [x0 + r() * (x1 - x0), yc - h / 2 + r() * h, r()]
})

// a crease = soft dark line, blurred so it reads as a fold in the skin rather than ink
function Crease({ d, w = 1.8, o = 0.45, id }) {
  return <path d={d} fill="none" stroke="#3d2419" strokeWidth={w} strokeLinecap="round" opacity={o} filter={`url(#${id}-s)`} />
}

// viewBox matches the photo's own proportions, so every mark sits on the same feature at any size
function AgeLayer({ id }) {
  return (
    <>
    <svg className="mx-age mx-age-dark" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`${id}-s`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.3" /></filter>
        <filter id={`${id}-m`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" /></filter>
        <filter id={`${id}-w`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0.5 0" />
        </filter>
        <radialGradient id={`${id}-fg`} cx="0.47" cy="0.5" r="0.46"><stop offset="0.68" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id={`${id}-face`}><rect width={VB_W} height={VB_H} fill={`url(#${id}-fg)`} /></mask>
      </defs>

      <g>
        {/* dullness and uneven tone */}
        <rect width={VB_W} height={VB_H} fill="#7d6352" opacity="0.13" />
        <g mask={`url(#${id}-face)`}>
          <rect x="40" y="90" width="470" height="720" filter={`url(#${id}-grain)`} opacity="0.42" />
          {/* volume loss: hollow under the cheekbones, heavier jowls */}
          <ellipse cx="130" cy="590" rx="48" ry="70" fill="#4a2c20" opacity="0.26" filter={`url(#${id}-w)`} />
          <ellipse cx="440" cy="595" rx="42" ry="70" fill="#4a2c20" opacity="0.24" filter={`url(#${id}-w)`} />
          <ellipse cx="170" cy="715" rx="52" ry="26" fill="#3d2419" opacity="0.3" filter={`url(#${id}-w)`} />
          <ellipse cx="405" cy="715" rx="50" ry="26" fill="#3d2419" opacity="0.28" filter={`url(#${id}-w)`} />
          {/* dark circles and under-eye bags */}
          <ellipse cx="152" cy="388" rx="68" ry="15" fill="#3a2222" opacity="0.36" filter={`url(#${id}-m)`} />
          <ellipse cx="422" cy="395" rx="56" ry="15" fill="#3a2222" opacity="0.36" filter={`url(#${id}-m)`} />
          {/* pigmentation and sun spots */}
          {SPOTS.map(([x, y, k], i) => (
            <circle key={i} cx={x} cy={y} r={2 + k * 4.5} fill="#4a2a1c" opacity={0.16 + k * 0.24} filter={`url(#${id}-m)`} />
          ))}
        </g>
        {/* forehead lines, gently arched */}
        <Crease id={id} d="M190 168 C 240 156, 340 154, 405 164" o={0.38} />
        <Crease id={id} d="M175 194 C 235 181, 345 180, 420 191" o={0.44} />
        <Crease id={id} d="M195 220 C 245 209, 335 208, 400 218" o={0.36} />
        {/* frown lines */}
        <Crease id={id} d="M276 262 C 274 276, 275 290, 279 304" o={0.46} w={1.5} />
        <Crease id={id} d="M302 264 C 305 278, 305 292, 301 306" o={0.42} w={1.5} />
        {/* tear troughs */}
        <Crease id={id} d="M95 378 C 120 404, 175 412, 222 388" o={0.46} />
        <Crease id={id} d="M368 392 C 392 412, 440 414, 468 394" o={0.46} />
        {/* crow's feet */}
        <Crease id={id} d="M80 346 L 46 332" o={0.4} w={1.3} />
        <Crease id={id} d="M78 354 L 40 356" o={0.4} w={1.3} />
        <Crease id={id} d="M82 362 L 48 378" o={0.36} w={1.3} />
        <Crease id={id} d="M474 356 L 506 342" o={0.38} w={1.3} />
        <Crease id={id} d="M476 364 L 510 366" o={0.38} w={1.3} />
        <Crease id={id} d="M474 372 L 503 388" o={0.34} w={1.3} />
        {/* nasolabial folds: wide shadow plus a crease */}
        <path d="M234 538 C 212 570, 202 610, 202 655" fill="none" stroke="#3d2419" strokeWidth="16" opacity="0.2" filter={`url(#${id}-w)`} />
        <path d="M344 542 C 368 574, 378 612, 376 656" fill="none" stroke="#3d2419" strokeWidth="16" opacity="0.2" filter={`url(#${id}-w)`} />
        <Crease id={id} d="M234 538 C 212 570, 202 610, 202 655" o={0.46} w={2.2} />
        <Crease id={id} d="M344 542 C 368 574, 378 612, 376 656" o={0.46} w={2.2} />
        {/* marionette lines and lip lines */}
        <Crease id={id} d="M212 648 C 209 660, 207 674, 208 690" o={0.34} />
        <Crease id={id} d="M368 648 C 371 660, 373 674, 372 690" o={0.34} />
        <Crease id={id} d="M262 600 L 259 588" o={0.28} w={1.1} />
        <Crease id={id} d="M290 598 L 290 586" o={0.28} w={1.1} />
        <Crease id={id} d="M318 600 L 322 588" o={0.28} w={1.1} />
        {/* neck lines */}
        <Crease id={id} d="M225 832 C 270 842, 340 842, 395 830" o={0.22} w={2} />
        <Crease id={id} d="M232 862 C 275 871, 335 871, 388 860" o={0.18} w={2} />
      </g>
    </svg>
    <svg className="mx-age mx-age-light" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {/* a few greys at the hairline and sides (normal blend, so they stay light) */}
      <g fill="none" stroke="#d9d4cf" strokeLinecap="round" opacity="0.55">
        <path d="M250 18 C 215 45, 175 80, 140 130" strokeWidth="1.2" />
        <path d="M330 14 C 370 40, 410 80, 440 140" strokeWidth="1.2" />
        <path d="M290 8 C 260 30, 230 55, 205 85" strokeWidth="1" />
        <path d="M60 160 C 45 230, 35 300, 30 380" strokeWidth="1.1" />
        <path d="M505 190 C 525 260, 540 330, 550 420" strokeWidth="1.1" />
        <path d="M520 450 C 530 520, 535 590, 530 660" strokeWidth="1" />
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
            <img src={src(760)} srcSet={`${src(480)} 480w, ${src(760)} 760w, ${src(1100)} 1100w`} sizes="(max-width: 980px) 80vw, 380px" alt="A woman's face shown first with simulated signs of aging, then with smoother, brighter skin" loading="lazy" decoding="async" />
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
