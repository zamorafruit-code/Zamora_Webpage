import { useEffect, useRef, useState } from 'react'
import { LogoMark } from './Logo.jsx'
import { createStory } from '../three/engine.js'
import { QUALITIES, getQuality, setQuality, onQuality } from '../three/prefs.js'
import { registerStory, notifyPlaying } from '../autoplay.js'
import { buildMilkScene } from '../three/milkScene.js'
import { buildSoursopScene } from '../three/soursopScene.js'
import { CHAPTERS as MILK_CH, STEPS as MILK_STEPS } from './MilkStory.jsx'
import { CHAPTERS as CREAM_CH, STEPS as CREAM_STEPS } from './CreamStory.jsx'

// "How it's made" as one video: the Fruits Cream film plays first, then Zamora Milk, then it loops.
// Time drives the 3D scenes instead of scroll; only the clip on screen renders.
const SECONDS = 32 // length of each clip
const CLIPS = [
  { id: 'cream', tone: 'cream', name: 'Zamora Fruits Cream', chapters: CREAM_CH, steps: CREAM_STEPS, build: buildSoursopScene },
  { id: 'milk', tone: 'milk', name: 'Zamora Milk', chapters: MILK_CH, steps: MILK_STEPS, build: buildMilkScene },
]
const TOTAL = SECONDS * CLIPS.length
const clipAt = (time) => Math.min(CLIPS.length - 1, Math.floor(time / SECONDS))

function Clip({ clip, index, section, timeRef }) {
  const layerRef = useRef(null)
  const stageRef = useRef(null)

  useEffect(() => {
    if (!section.current || !stageRef.current || !layerRef.current) return undefined
    return createStory({
      section: section.current,
      stage: stageRef.current,
      chrome: layerRef.current,
      chapters: clip.chapters,
      steps: clip.steps,
      build: clip.build,
      panel: true,
      register: false,
      progress: () => (timeRef.current - index * SECONDS) / SECONDS,
      active: () => clipAt(timeRef.current) === index,
    })
  }, [clip, index, section, timeRef])

  return (
    <div className={`vp-clip story-${clip.tone}`} id={clip.id} ref={layerRef} data-clip={index}>
      <div className="vp-stage" ref={stageRef}>
        <div className="story-bg" aria-hidden="true" />
        <div className="story-loading" aria-hidden="true">
          <div><LogoMark size={34} /><p>Preparing</p></div>
        </div>
      </div>
      <div className="vp-caps">
        {clip.chapters.map((c, i) => (
          <article className="story-ch vp-cap" key={i} data-ch={i}>
            <h2 className="story-title">{c.title}</h2>
            <p className="story-body">{c.body}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

export default function StoryPlayer() {
  const sectionRef = useRef(null)
  const timeRef = useRef(0)
  const fillRefs = useRef([])
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [quality, setQ] = useState(getQuality())
  const playingRef = useRef(false)
  const userPaused = useRef(false)
  useEffect(() => onQuality(setQ), [])

  const apiRef = useRef(null)
  const play = (on) => {
    playingRef.current = on
    setPlaying(on)
    if (apiRef.current) notifyPlaying(apiRef.current, on) // keeps the header's Auto-play button in step
  }

  // the clock: advances while playing and in view, loops at the end
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let inView = false
    let shown = -1
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (playingRef.current && inView && !document.hidden) {
        timeRef.current = (timeRef.current + dt) % TOTAL
      }
      const t = timeRef.current
      const c = clipAt(t)
      if (c !== shown) { shown = c; setCurrent(c) }
      fillRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${Math.min(1, Math.max(0, (t - i * SECONDS) / SECONDS)).toFixed(4)})`
      })
    }
    raf = requestAnimationFrame(tick)

    // start like a muted video when it scrolls into view (not for reduced motion, not after a manual pause)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      if (inView && !reduced && !userPaused.current && !playingRef.current) play(true)
    }, { threshold: 0.35 })
    if (sectionRef.current) io.observe(sectionRef.current)

    // the header's Auto-play button: jump to the video and toggle it
    const api = {
      el: sectionRef.current,
      isPlaying: () => playingRef.current,
      play: () => {
        sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
        userPaused.current = false
        play(true)
      },
      stop: () => { userPaused.current = true; play(false) },
    }
    apiRef.current = api
    const off = registerStory(api)
    return () => { cancelAnimationFrame(raf); io.disconnect(); off() }
  }, [])

  const toggle = () => {
    const on = !playingRef.current
    userPaused.current = !on
    play(on)
  }
  const seek = (i, e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const f = Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width))
    timeRef.current = (i + f) * SECONDS
  }
  const jump = (i) => { timeRef.current = i * SECONDS }

  const clip = CLIPS[current]
  return (
    <section className="vp" id="made" ref={sectionRef} aria-label="How Zamora Fruits Cream and Zamora Milk are made">
      {/* the film fills the screen below the header; controls sit on top of it like a video player */}
      <div className="vp-frame" data-current={current}>
        {CLIPS.map((c, i) => <Clip key={c.id} clip={c} index={i} section={sectionRef} timeRef={timeRef} />)}
        <button type="button" className="vp-hit" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} />
        {!playing && <span className="vp-big" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4.5 2.8v10.4L13.5 8z" fill="currentColor" /></svg></span>}

        <div className="vp-top">
          <p className="vp-eyebrow">How it&rsquo;s made <span>· {current + 1} of {CLIPS.length}</span></p>
          <div className="story-quality vp-quality" role="group" aria-label="Render quality">
            <span>Quality</span>
            {QUALITIES.map((q) => (
              <button type="button" key={q} className={q === quality ? 'on' : ''} onClick={() => setQuality(q, true)}>
                {q[0].toUpperCase() + q.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="vp-controls">
          <button type="button" className="vp-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? (
              <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="3" height="10" rx="1" fill="currentColor" /><rect x="9.5" y="3" width="3" height="10" rx="1" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8v10.4L13 8z" fill="currentColor" /></svg>
            )}
          </button>
          <div className="vp-tracks">
            {CLIPS.map((c, i) => (
              <div className={`vp-track vp-${c.tone}${i === current ? ' on' : ''}`} key={c.id}>
                <button type="button" className="vp-label" onClick={() => jump(i)}>{i + 1}. {c.name}</button>
                <div className="vp-bar" onClick={(e) => seek(i, e)} role="presentation">
                  <span ref={(el) => { fillRefs.current[i] = el }} />
                </div>
              </div>
            ))}
          </div>
          <a className={`vp-more vp-${clip.tone}`} href={`#${clip.id}-details`}>
            Read more about {clip.name} <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
      </div>
    </section>
  )
}
