import { useEffect, useRef, useState } from 'react'

// Sits under the product range, as the Zamora Milk detail: what changes in your 40s and 50s, what the milk does,
// and a small looping "transformation": one real photo of a middle-aged woman, then the same photo with the skin
// gently smoothed and brightened (eyes, brows, lips and hair untouched) wiping in from the top.
// Photo: Davide Aracri on Unsplash (Unsplash License). Source page: https://unsplash.com/photos/a-woman-with-dark-hair-0NDVW4wO1Ms
const PHOTO = 'https://images.unsplash.com/photo-1652226825940-46ad2a55d132'
const src = (w) => `${PHOTO}?w=${w}&auto=format&q=80`
// The photo is 600 x 900 in these units; the card shows a head-and-shoulders crop of it.
const IMG_W = 600, IMG_H = 900
const CROP = { x: 70, y: 150, w: 460, h: 575 }
const PHOTO_STYLE = {
  position: 'absolute',
  width: `${(IMG_W / CROP.w) * 100}%`,
  height: `${(IMG_H / CROP.h) * 100}%`,
  left: `${(-CROP.x / CROP.w) * 100}%`,
  top: `${(-CROP.y / CROP.h) * 100}%`,
  maxWidth: 'none',
}

// The "after" layer: the same photo, softened and lifted only where there is skin.
function RenewLayer({ id }) {
  return (
    <svg className="mx-renew" viewBox={`${CROP.x} ${CROP.y} ${CROP.w} ${CROP.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`${id}-soft`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          {/* smooth fine lines */}
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.8" result="b" />
          {/* lift shadows a touch and warm the tone: brighter, more even */}
          <feComponentTransfer in="b" result="c">
            <feFuncR type="gamma" amplitude="1.05" exponent="0.87" offset="0.015" />
            <feFuncG type="gamma" amplitude="1.04" exponent="0.89" offset="0.012" />
            <feFuncB type="gamma" amplitude="1.02" exponent="0.9" offset="0.01" />
          </feComponentTransfer>
          {/* a whisper of grain so it reads as skin, not plastic */}
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.06 0" result="g" />
          <feMerge><feMergeNode in="c" /><feMergeNode in="g" /></feMerge>
        </filter>
        <filter id={`${id}-feather`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id={`${id}-feather-s`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
        <mask id={`${id}-skin`} maskUnits="userSpaceOnUse" x="0" y="0" width={IMG_W} height={IMG_H}>
          <rect width={IMG_W} height={IMG_H} fill="#000" />
          {/* face and neck */}
          <ellipse cx="290" cy="392" rx="104" ry="142" fill="#fff" filter={`url(#${id}-feather)`} />
          <ellipse cx="288" cy="585" rx="62" ry="45" fill="#fff" opacity="0.8" filter={`url(#${id}-feather)`} />
          {/* keep these sharp */}
          <g fill="#000" filter={`url(#${id}-feather-s)`}>
            <ellipse cx="237" cy="349" rx="27" ry="10" />
            <ellipse cx="343" cy="351" rx="27" ry="10" />
            <ellipse cx="234" cy="326" rx="36" ry="7" />
            <ellipse cx="346" cy="328" rx="36" ry="7" />
            <ellipse cx="290" cy="412" rx="24" ry="8" />
            <ellipse cx="290" cy="455" rx="46" ry="13" />
          </g>
        </mask>
      </defs>
      <image href={src(760)} width={IMG_W} height={IMG_H} preserveAspectRatio="none" filter={`url(#${id}-soft)`} mask={`url(#${id}-skin)`} />
    </svg>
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
            <img src={src(760)} srcSet={`${src(480)} 480w, ${src(760)} 760w, ${src(1100)} 1100w`} sizes="(max-width: 980px) 100vw, 480px" style={PHOTO_STYLE} alt="A middle-aged woman's face, then the same face with smoother, brighter-looking skin" loading="lazy" decoding="async" />
            <div className="mx-aged"><RenewLayer id="mxr" /></div>
            <div className="mx-glow" />
            <div className="mx-scan" />
            <span className="mx-tag mx-tag-a">Before</span>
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
