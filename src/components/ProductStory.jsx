import { useEffect, useRef } from 'react'
import { LogoMark } from './Logo.jsx'
import { createStory } from '../three/engine.js'
import { QUALITIES } from '../three/prefs.js'

// One scroll-scrubbed product story. `build` creates the 3D scene; chapters and steps
// are module constants in the caller, so the effect runs once per mount.
export default function ProductStory({ id, label, tone, primary = false, chapters, steps, build }) {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)

  useEffect(() => {
    if (!sectionRef.current || !stageRef.current) return undefined
    return createStory({ section: sectionRef.current, stage: stageRef.current, chapters, steps, build })
  }, [chapters, steps, build])

  return (
    <section className={`story story-${tone}`} id={id} ref={sectionRef} aria-label={label}>
      <div className="story-sticky" ref={stageRef}>
        <div className="story-bg" aria-hidden="true" />
        <div className="story-shade" aria-hidden="true" />
        <div className="story-copy">
          {chapters.map((c, i) => {
            const Heading = c.hero && primary ? 'h1' : 'h2'
            return (
              <article className={`story-ch${c.hero ? ' is-hero' : ''}`} key={i} data-ch={i}>
                <Heading className={c.hero ? 'story-title is-hero' : 'story-title'}>{c.title}</Heading>
                <p className="story-body">{c.body}</p>
                {c.play && (
                  <div className="story-cta">
                    <button type="button" className="btn btn-dark" data-autoplay="">Watch it being made</button>
                  </div>
                )}
                {c.cta && (
                  <div className="story-cta">
                    <a className="btn btn-dark" href="#visit">Order now</a>
                    <a className="btn btn-light" href="#ritual">See the ritual</a>
                  </div>
                )}
              </article>
            )
          })}
        </div>
        <div className="story-hint" aria-hidden="true"><i />Scroll</div>
        <ul className="story-steps" aria-hidden="true">
          {steps.map((s) => <li key={s.label}><i /><span>{s.label}</span></li>)}
        </ul>
        <div className="story-quality" role="group" aria-label="Render quality">
          <span>Quality</span>
          {QUALITIES.map((q) => <button type="button" key={q} data-q={q}>{q[0].toUpperCase() + q.slice(1)}</button>)}
        </div>
        <div className="story-bar" aria-hidden="true"><span /></div>
        <div className="story-loading" aria-hidden="true">
          <div><LogoMark size={40} /><p>Preparing</p></div>
        </div>
      </div>
    </section>
  )
}
