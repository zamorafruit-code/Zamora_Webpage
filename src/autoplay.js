// Auto-play coordinator for the product stories. The header calls toggleAutoplay();
// it plays the story in view (or the first one), and when one story ends the next continues.
const stories = []
const listeners = new Set()
let playing = null

const byPosition = () => [...stories].sort((a, b) => a.el.getBoundingClientRect().top - b.el.getBoundingClientRect().top)
const emit = () => listeners.forEach((fn) => fn(Boolean(playing)))

export function registerStory(api) {
  stories.push(api)
  return () => {
    const i = stories.indexOf(api)
    if (i >= 0) stories.splice(i, 1)
    if (playing === api) { playing = null; emit() }
  }
}

export function notifyPlaying(api, on) {
  if (on) {
    // only one story drives the page at a time
    if (playing && playing !== api) { const prev = playing; playing = null; prev.stop() }
    playing = api
  } else if (playing === api) playing = null
  emit()
}

export function toggleAutoplay() {
  if (playing) { playing.stop(); return }
  const mid = window.innerHeight / 2
  const sorted = byPosition()
  const inView = sorted.find((s) => { const r = s.el.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid })
  const target = inView || sorted[0]
  if (target) target.play(false)
}

export function playNextAfter(api) {
  const sorted = byPosition()
  const next = sorted[sorted.indexOf(api) + 1]
  if (next) next.play(false)
}

export function onAutoplay(fn) {
  listeners.add(fn)
  fn(Boolean(playing))
  return () => listeners.delete(fn)
}
