import { useEffect, useRef, useState } from 'react'
import Reveal from './Reveal.jsx'

// The intro video, kept as a compact card near the end: plays muted when in view, Play/Stop anytime.
export default function Film() {
  const videoRef = useRef(null)
  const userStopped = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return undefined
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio > 0.5) {
        if (!reduce && !userStopped.current && v.paused) v.play().catch(() => {})
      } else if (!v.paused) v.pause()
    }, { threshold: [0, 0.5] })
    io.observe(v)
    return () => {
      io.disconnect()
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
      v.pause()
    }
  }, [])

  const toggle = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) { userStopped.current = false; v.play().catch(() => {}) }
    else { userStopped.current = true; v.pause() }
  }

  return (
    <section className="section" id="film">
      <div className="wrap film">
        <Reveal>
          <p className="eyebrow">The Zamora story</p>
          <h2 className="sec-title">See where it begins.</h2>
          <p className="lede" style={{ marginTop: 20 }}>
            Our short intro film. It plays quietly when you scroll to it, and you can stop it anytime.
          </p>
        </Reveal>
        <Reveal className="film-card" delay={100}>
          <video ref={videoRef} src="/intro.mp4#t=0.1" muted loop playsInline preload="metadata" aria-label="Zamora intro film" />
          <button type="button" className="film-btn" onClick={toggle}>
            {playing ? (
              <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="1.5" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8v10.4L13 8z" fill="currentColor" /></svg>
            )}
            {playing ? 'Stop' : 'Play'}
          </button>
        </Reveal>
      </div>
    </section>
  )
}
