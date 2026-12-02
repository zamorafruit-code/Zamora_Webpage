import { useEffect, useRef, useState } from 'react'

// Before / after comparison. One real photo; the "before" skin (dullness, uneven tone, dark circles,
// spots) is a simulated layer drawn on top, and fades out as the days advance on the "after" side.
// Photo: Kamila Maciejewska on Unsplash (Unsplash License). Replace with real, consented customer
// photos when available.
const PHOTO = 'https://images.unsplash.com/photo-1551184451-76b762941ad6'
const src = (w) => `${PHOTO}?w=${w}&h=${Math.round(w * 1.25)}&fit=crop&crop=faces&auto=format&q=80`
const CREDIT = 'https://unsplash.com/photos/portrait-of-woman-face-b2bXKspL5MY'

const DAYS = [
  { label: 'Day 1', at: 0, note: 'Dull, uneven tone, dark circles and spots.' },
  { label: 'Day 7', at: 0.45, note: 'Skin feels smoother; redness calms.' },
  { label: 'Day 30', at: 1, note: 'Brighter, more even tone; dark circles fade.' },
]
const dayIndex = (d) => (d < 0.2 ? 0 : d < 0.75 ? 1 : 2)

// deterministic scatter so the simulated skin looks the same on every visit
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const r = rng(53)
const inSkin = (x, y) => (x > 170 && x < 300 && y > 300 && y < 500 && !(x < 210 && y > 450)) || (x > 375 && x < 480 && y > 300 && y < 520)
const pick = (n) => { const out = []; while (out.length < n) { const x = 160 + r() * 330, y = 290 + r() * 240; if (inSkin(x, y)) out.push([x, y, r()]) } return out }
const PIGMENT = pick(46)
const BLEMISH = pick(9)

// viewBox matches the 4:5 crop of the photo (600 x 750)
function SkinLayer({ id }) {
  return (
    <svg className="ba-skin" viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <filter id={`${id}-wide`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.55 0" />
        </filter>
        <radialGradient id={`${id}-mask-g`} cx="0.55" cy="0.55" r="0.5">
          <stop offset="0.55" stopColor="#fff" /><stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id={`${id}-mask`}><rect width="600" height="750" fill={`url(#${id}-mask-g)`} /></mask>
      </defs>
      <g mask={`url(#${id}-mask)`}>
        {/* overall dullness and uneven, blotchy tone */}
        <rect width="600" height="750" fill="#8c7462" opacity="0.16" />
        <ellipse cx="235" cy="420" rx="95" ry="80" fill="#b8574d" opacity="0.32" filter={`url(#${id}-wide)`} />
        <ellipse cx="440" cy="430" rx="60" ry="70" fill="#b8574d" opacity="0.26" filter={`url(#${id}-wide)`} />
        <ellipse cx="300" cy="600" rx="120" ry="60" fill="#7d5a45" opacity="0.2" filter={`url(#${id}-wide)`} />
        {/* dark circles */}
        <ellipse cx="318" cy="282" rx="105" ry="24" fill="#5b3f3a" opacity="0.42" filter={`url(#${id}-wide)`} />
        <ellipse cx="318" cy="276" rx="70" ry="10" fill="#4a3030" opacity="0.3" filter={`url(#${id}-soft)`} />
        {/* rough texture */}
        <rect x="140" y="260" width="380" height="380" filter={`url(#${id}-grain)`} opacity="0.5" />
        {/* pigmentation spots */}
        {PIGMENT.map(([x, y, k], i) => (
          <circle key={`p${i}`} cx={x} cy={y} r={1.4 + k * 2.6} fill="#6e4532" opacity={0.28 + k * 0.3} filter={`url(#${id}-soft)`} />
        ))}
        {/* small blemishes: a red halo with a darker core */}
        {BLEMISH.map(([x, y, k], i) => (
          <g key={`b${i}`}>
            <circle cx={x} cy={y} r={7 + k * 6} fill="#c0473f" opacity="0.32" filter={`url(#${id}-soft)`} />
            <circle cx={x} cy={y} r={2.2 + k * 1.6} fill="#9a3530" opacity="0.6" />
          </g>
        ))}
      </g>
    </svg>
  )
}

export default function BeforeAfter() {
  const [pos, setPos] = useState(50) // % of the frame showing "before"
  const [day, setDay] = useState(0) // 0 = day 1, 1 = day 30 (after side only)
  const [anim, setAnim] = useState(false)
  const frame = useRef(null)
  const raf = useRef(0)
  const played = useRef(false)

  const stop = () => { cancelAnimationFrame(raf.current); setAnim(false) }

  const play = () => {
    cancelAnimationFrame(raf.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPos(50); setDay(1); return }
    setAnim(true)
    const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
    const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)))
    const t0 = performance.now()
    const tick = (now) => {
      const t = (now - t0) / 1000
      // show the before, sweep across to the after while the days advance, settle in the middle
      const p = t < 0.9 ? 50 + 34 * inOut(seg(t, 0, 0.9))
        : t < 3.1 ? 84 - 68 * inOut(seg(t, 0.9, 3.1))
          : 16 + 34 * inOut(seg(t, 3.1, 4.8))
      const d = t < 0.9 ? 0 : t < 3.1 ? 0.45 * inOut(seg(t, 0.9, 3.1)) : 0.45 + 0.55 * inOut(seg(t, 3.1, 4.8))
      setPos(p); setDay(d)
      if (t < 4.8) raf.current = requestAnimationFrame(tick)
      else setAnim(false)
    }
    raf.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const el = frame.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !played.current) { played.current = true; play() }
    }, { threshold: 0.55 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf.current) }
  }, [])

  const di = dayIndex(day)

  return (
    <section className="section ba" id="results">
      <div className="wrap ba-grid">
        <div className="ba-copy">
          <h2 className="sec-title">Seven days to smoother. A month to brighter.</h2>
          <p className="lede">
            Drag across the photo to compare. Three sweeps of Zamora Milk with a cotton ball, every day, then rinse.
          </p>
          <div className="ba-days" role="group" aria-label="Show results at">
            {DAYS.map((d, i) => (
              <button
                key={d.label}
                type="button"
                className={i === di ? 'on' : ''}
                aria-pressed={i === di}
                onClick={() => { stop(); setDay(d.at); setPos(i === 0 ? 50 : 22) }}
              >
                {d.label}
              </button>
            ))}
          </div>
          <p className="ba-note" aria-live="polite">{DAYS[di].note}</p>
          <button type="button" className="ba-replay" onClick={play} disabled={anim}>Replay</button>
        </div>

        <figure className="ba-figure">
          <div className="ba-frame" ref={frame} style={{ '--pos': `${pos}%`, '--day': day }}>
            {/* after (base) */}
            <div className="ba-layer ba-after">
              <img src={src(1200)} srcSet={`${src(800)} 800w, ${src(1200)} 1200w, ${src(1600)} 1600w`} sizes="(max-width: 980px) 92vw, 46vw" alt="The same face after a month of use: brighter, more even skin" loading="lazy" decoding="async" />
              <div className="ba-fade" style={{ opacity: 1 - day }}><SkinLayer id="ska" /></div>
              <div className="ba-glow" />
            </div>
            {/* before (clipped to the left of the handle) */}
            <div className="ba-layer ba-before" aria-hidden="true">
              <img src={src(1200)} srcSet={`${src(800)} 800w, ${src(1200)} 1200w, ${src(1600)} 1600w`} sizes="(max-width: 980px) 92vw, 46vw" alt="" loading="lazy" decoding="async" />
              <SkinLayer id="skb" />
            </div>
            <span className="ba-tag ba-tag-before">Before</span>
            <span className="ba-tag ba-tag-after">{DAYS[di].label}</span>
            <div className="ba-handle" aria-hidden="true"><span /></div>
            <input
              className="ba-range"
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={pos}
              aria-label="Compare before and after"
              onChange={(e) => { stop(); setPos(Number(e.target.value)); if (day < 0.05) setDay(1) }}
            />
          </div>
          <figcaption>
            Simulated illustration for demonstration, not a customer result. Results vary from person to person.
            Photo by <a href={CREDIT} target="_blank" rel="noreferrer">Kamila Maciejewska on Unsplash</a>.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
