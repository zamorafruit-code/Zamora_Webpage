import { useEffect, useRef } from 'react'
import { LogoMark } from './Logo.jsx'

// Play the intro faster than real time so the full animation still finishes quickly.
const SPEED = 2.5

export default function Preloader({ done, onFinish }) {
  const videoRef = useRef(null)
  const barRef = useRef(null)
  const firedRef = useRef(false)

  useEffect(() => {
    const finish = () => {
      if (firedRef.current) return
      firedRef.current = true
      onFinish()
    }

    const v = videoRef.current
    if (!v) {
      finish()
      return
    }

    const applySpeed = () => {
      v.playbackRate = SPEED
    }

    // Progress line follows the clip so the overlay reads as the site loading, not a video.
    const onTime = () => {
      if (barRef.current && Number.isFinite(v.duration) && v.duration > 0) {
        barRef.current.style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`
      }
    }

    // The clip's real end is the only thing that hands off — the animation never gets clipped.
    let metaLoaded = false
    let durationCap
    const onMeta = () => {
      metaLoaded = true
      applySpeed()
      const realMs = Number.isFinite(v.duration) ? (v.duration / SPEED) * 1000 + 3000 : 60000
      durationCap = setTimeout(finish, realMs)
    }

    const noLoadCap = setTimeout(() => {
      if (!metaLoaded) finish()
    }, 12000)

    v.addEventListener('loadedmetadata', onMeta)
    v.addEventListener('playing', applySpeed)
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('ended', finish)
    v.addEventListener('error', finish)

    const p = v.play()
    if (p && typeof p.catch === 'function') p.catch(() => {})

    return () => {
      v.removeEventListener('loadedmetadata', onMeta)
      v.removeEventListener('playing', applySpeed)
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('ended', finish)
      v.removeEventListener('error', finish)
      clearTimeout(durationCap)
      clearTimeout(noLoadCap)
    }
  }, [onFinish])

  return (
    <div className={`preloader preloader--video${done ? ' done' : ''}`} role="status" aria-label="Zamora intro">
      <div className="intro-stage">
        <video
          ref={videoRef}
          className="intro-video"
          src="/intro.mp4"
          muted
          playsInline
          autoPlay
          preload="auto"
        />
        {/* brand color wash + vignette that melts the edges into the page */}
        <div className="intro-veil" aria-hidden="true" />
      </div>

      {/* site chrome carried over the intro so it reads as the website, not a clip */}
      <div className="intro-brand">
        <LogoMark className="intro-brand__mark" />
        <span className="intro-brand__name">Zamora</span>
      </div>

      <div className="intro-progress" aria-hidden="true">
        <span ref={barRef} />
      </div>

      <button type="button" className="skip-btn" onClick={onFinish}>
        Skip intro &rsaquo;
      </button>
    </div>
  )
}
