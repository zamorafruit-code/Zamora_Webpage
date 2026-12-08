import { useEffect, useRef, useState } from 'react'
import { LogoMark } from './Logo.jsx'
import { createStory } from '../three/engine.js'
import { QUALITIES, getQuality, setQuality, onQuality } from '../three/prefs.js'
import { toggleAutoplay, onAutoplay } from '../autoplay.js'
import { buildMilkScene } from '../three/milkScene.js'
import { buildSoursopScene } from '../three/soursopScene.js'
import { CHAPTERS as MILK_CH, STEPS as MILK_STEPS } from './MilkStory.jsx'
import { CHAPTERS as CREAM_CH, STEPS as CREAM_STEPS } from './CreamStory.jsx'

// Both products made side by side: one tall section, one scroll, two 3D scenes playing together.
// Each panel has its own caption underneath, so the text never covers the scene.
const PANELS = [
  { id: 'milk', tone: 'milk', name: 'Zamora Milk', chapters: MILK_CH, steps: MILK_STEPS, build: buildMilkScene, drives: true },
  { id: 'cream', tone: 'cream', name: 'Zamora Fruits Cream', chapters: CREAM_CH, steps: CREAM_STEPS, build: buildSoursopScene, drives: false },
]

function Panel({ panel, section }) {
  const chromeRef = useRef(null)
  const stageRef = useRef(null)

  useEffect(() => {
    if (!section.current || !stageRef.current || !chromeRef.current) return undefined
    return createStory({
      section: section.current,
      stage: stageRef.current,
      chrome: chromeRef.current,
      chapters: panel.chapters,
      steps: panel.steps,
      build: panel.build,
      panel: true,
      register: panel.drives, // one panel drives auto-play; the other simply follows the scroll
    })
  }, [panel, section])

  return (
    <div className={`duo-panel story-${panel.tone}`} id={panel.id} ref={chromeRef} aria-label={`How ${panel.name} is made`}>
      <div className="duo-stage" ref={stageRef}>
        <div className="story-bg" aria-hidden="true" />
        <div className="story-loading" aria-hidden="true">
          <div><LogoMark size={34} /><p>Preparing</p></div>
        </div>
      </div>
      <div className="duo-caps">
        {panel.chapters.map((c, i) => (
          <article className="story-ch duo-cap" key={i} data-ch={i}>
            <h2 className="story-title">{c.title}</h2>
            <p className="story-body">{c.body}</p>
          </article>
        ))}
      </div>
      <a className="duo-more" href={`#${panel.id}-details`}>
        Read more about {panel.name} <span aria-hidden="true">&rarr;</span>
      </a>
      <div className="story-bar" aria-hidden="true"><span /></div>
    </div>
  )
}

export default function DualStory() {
  const sectionRef = useRef(null)
  const [quality, setQ] = useState(getQuality())
  const [autoOn, setAutoOn] = useState(false)
  useEffect(() => onQuality(setQ), [])
  useEffect(() => onAutoplay(setAutoOn), [])

  return (
    <section className="story story-duo" id="made" ref={sectionRef} aria-label="Zamora Milk and Zamora Fruits Cream, made side by side">
      <div className="duo-sticky">
        <div className="duo-head">
          <h1 className="duo-title">Zamora Milk <em>&amp;</em> Fruits Cream</h1>
          <div className="duo-tools">
            <button type="button" className="btn btn-dark duo-play" onClick={toggleAutoplay} aria-pressed={autoOn}>
              {autoOn ? 'Pause' : 'Watch both being made'}
            </button>
            <div className="story-quality duo-quality" role="group" aria-label="Render quality">
              <span>Quality</span>
              {QUALITIES.map((q) => (
                <button type="button" key={q} className={q === quality ? 'on' : ''} onClick={() => setQuality(q, true)}>
                  {q[0].toUpperCase() + q.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="duo-grid">
          {PANELS.map((p) => <Panel key={p.id} panel={p} section={sectionRef} />)}
        </div>
      </div>
    </section>
  )
}
