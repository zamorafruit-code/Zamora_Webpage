import { useEffect, useRef, useState } from 'react'

// Sits under the product range, as the Zamora Milk detail: what changes in your 40s and 50s, what the milk does,
// and a small looping "transformation" of one woman: before, then after, wiping in from the top.
// The image is a single AI-generated pair (made with Canva): the same woman twice, side by side.
// Left half = before, right half = after. Each half is square (the file is 2880 x 1440).
const PAIR = '/images/face-pair.jpg'
const HALF = { position: 'absolute', top: 0, height: '100%', width: '200%', maxWidth: 'none', objectFit: 'cover' }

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
          <h2 className="sec-title">Your 40s, your 50s, and <em>Zamora Milk.</em></h2>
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
            <img src={PAIR} style={{ ...HALF, left: 0 }} alt="A woman in her late 40s, then the same woman with smoother, brighter-looking skin" loading="lazy" decoding="async" />
            <div className="mx-aged"><img src={PAIR} style={{ ...HALF, left: '-100%' }} alt="" aria-hidden="true" loading="lazy" decoding="async" /></div>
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
