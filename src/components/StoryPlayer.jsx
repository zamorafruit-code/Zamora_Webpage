import { useEffect, useRef, useState } from 'react'
import { LogoMark } from './Logo.jsx'
import { createStory } from '../three/engine.js'
import { registerStory, notifyPlaying } from '../autoplay.js'
import { buildMilkScene } from '../three/milkScene.js'
import { buildSoursopScene } from '../three/soursopScene.js'
import { buildSoursopFruitScene } from '../three/fruitScene.js'
import { CHAPTERS as MILK_CH, STEPS as MILK_STEPS } from './MilkStory.jsx'
import { CHAPTERS as CREAM_CH, STEPS as CREAM_STEPS } from './CreamStory.jsx'
import { CHAPTERS as SOURSOP_CH, STEPS as SOURSOP_STEPS } from './SoursopStory.jsx'

// "How it's made": the film on screen plays and loops on its own. The viewer slides
// sideways (swipe / horizontal scroll / arrows) to reach the next product — nothing
// auto-advances from one product to the other. Time drives the 3D scene; only the clip
// on screen renders.
const SECONDS = 32 // one clip loops over this many seconds
const CLIPS = [
  { id: 'milk', tone: 'milk', name: 'Zamora Milk', chapters: MILK_CH, steps: MILK_STEPS, build: buildMilkScene },
  { id: 'fruits', tone: 'cream', name: 'Zamora Fruits Cream', chapters: CREAM_CH, steps: CREAM_STEPS, build: buildSoursopScene },
  { id: 'soursop', tone: 'leaf', name: 'Soursop Fruit', chapters: SOURSOP_CH, steps: SOURSOP_STEPS, build: buildSoursopFruitScene },
]

function Clip({ clip, index, currentRef, timeRef, section }) {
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
      // each clip owns a local 0..1 progress that loops; only the clip on screen is active
      progress: () => timeRef.current / SECONDS,
      active: () => currentRef.current === index,
    })
  }, [clip, index, currentRef, timeRef, section])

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

export default function StoryPlayer({ only } = {}) {
  // Homepage shows every film (slide between them); a product page passes only="milk"|"fruits"|"soursop".
  const clips = only ? CLIPS.filter((c) => c.id === only) : CLIPS
  const single = clips.length === 1

  const sectionRef = useRef(null)
  const frameRef = useRef(null)
  const timeRef = useRef(0) // local time of the clip on screen, 0..SECONDS, loops
  const fillRefs = useRef([])
  const currentRef = useRef(0)
  const [current, setCurrent] = useState(0)
  // start playing right away (like a muted video), unless the visitor prefers reduced motion
  const autoStart = typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [playing, setPlaying] = useState(autoStart)
  const playingRef = useRef(autoStart)
  const userPaused = useRef(false)

  const apiRef = useRef(null)
  const play = (on) => {
    playingRef.current = on
    setPlaying(on)
    if (apiRef.current) notifyPlaying(apiRef.current, on) // keeps the header's Auto-play button in step
  }

  // slide to a clip: wraps around, and restarts that clip from the top
  const go = (i) => {
    const n = clips.length
    if (n < 2) return
    const next = ((i % n) + n) % n
    if (next === currentRef.current) return
    currentRef.current = next
    timeRef.current = 0
    setCurrent(next)
  }

  // the clock: advances the clip on screen while playing and in view, and loops it
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let inView = true // assume in view on load so the film plays immediately; the observer corrects it
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (playingRef.current && inView && !document.hidden) {
        timeRef.current = (timeRef.current + dt) % SECONDS
      }
      const t = timeRef.current
      fillRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${(i === currentRef.current ? Math.min(1, t / SECONDS) : 0).toFixed(4)})`
      })
    }
    raf = requestAnimationFrame(tick)

    // start like a muted video when it scrolls into view (not for reduced motion, not after a manual pause)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting
      if (inView && !reduced && !userPaused.current && !playingRef.current) play(true)
    }, { threshold: 0.15 })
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

  // slide sideways to the next/previous product: horizontal swipe, horizontal wheel/trackpad
  useEffect(() => {
    if (single) return undefined
    const frame = frameRef.current
    if (!frame) return undefined

    let wheelLock = false
    const onWheel = (e) => {
      // only react to clearly horizontal intent, so vertical page scroll is untouched
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) + 2 && Math.abs(e.deltaX) > 24) {
        e.preventDefault()
        if (wheelLock) return
        wheelLock = true
        go(currentRef.current + (e.deltaX > 0 ? 1 : -1))
        setTimeout(() => { wheelLock = false }, 500)
      }
    }

    let sx = 0, sy = 0, tracking = false
    const onStart = (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; tracking = true }
    const onEnd = (e) => {
      if (!tracking) return
      tracking = false
      const t = e.changedTouches[0]
      const dx = t.clientX - sx
      const dy = t.clientY - sy
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) go(currentRef.current + (dx < 0 ? 1 : -1))
    }

    frame.addEventListener('wheel', onWheel, { passive: false })
    frame.addEventListener('touchstart', onStart, { passive: true })
    frame.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      frame.removeEventListener('wheel', onWheel)
      frame.removeEventListener('touchstart', onStart)
      frame.removeEventListener('touchend', onEnd)
    }
  }, [single])

  const toggle = () => {
    const on = !playingRef.current
    userPaused.current = !on
    play(on)
  }

  const clip = clips[current]
  return (
    <section className="vp" id="made" ref={sectionRef} aria-label={single === 'soursop' ? 'How soursop is grown and harvested' : `How ${clips.map((c) => c.name).join(' and ')} ${single ? 'is' : 'are'} made`}>
      {/* the film fills the screen below the header; the clips sit in a row that slides sideways */}
      <div className="vp-frame" ref={frameRef} data-current={current}>
        <div className="vp-row" style={{ transform: `translateX(-${current * 100}%)` }}>
          {clips.map((c, i) => <Clip key={c.id} clip={c} index={i} currentRef={currentRef} timeRef={timeRef} section={sectionRef} />)}
        </div>
        <button type="button" className="vp-hit" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} />
        {!playing && <span className="vp-big" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4.5 2.8v10.4L13.5 8z" fill="currentColor" /></svg></span>}

        {!single && (
          <>
            <button type="button" className="vp-nav vp-prev" onClick={() => go(current - 1)} aria-label={`Previous: ${clips[(current + clips.length - 1) % clips.length].name}`}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2.5 4.5 8l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className="vp-nav vp-next" onClick={() => go(current + 1)} aria-label={`Next: ${clips[(current + 1) % clips.length].name}`}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2.5 11.5 8 6 13.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </>
        )}

        <div className="vp-top">
          <p className="vp-eyebrow">How it&rsquo;s made {!single && <span>· {current + 1} of {clips.length} · swipe to switch</span>}</p>
        </div>

        <div className="vp-controls">
          <div className="vp-dots" role="group" aria-label="Choose film">
            {clips.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={`vp-dot vp-${c.tone}${i === current ? ' on' : ''}`}
                onClick={() => go(i)}
                aria-pressed={i === current}
                aria-label={`${c.name}${i === current ? ', now showing' : ''}`}
                title={c.name}
              >
                <span className="vp-dot-fill" ref={(el) => { fillRefs.current[i] = el }} />
              </button>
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
