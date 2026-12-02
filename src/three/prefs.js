// One render-quality setting shared by every 3D story on the page.
export const QUALITIES = ['smooth', 'high', 'ultra']
const KEY = 'zamora-quality'
let quality = null
let manual = false
const subs = new Set()

export function initialQuality(coarse) {
  if (quality) return quality
  try {
    const saved = window.localStorage.getItem(KEY)
    if (QUALITIES.includes(saved)) { quality = saved; manual = true; return quality }
  } catch (e) { /* storage blocked */ }
  quality = coarse ? 'smooth' : 'high'
  return quality
}
export const getQuality = () => quality
export const isManual = () => manual
export function setQuality(next, byUser) {
  if (!QUALITIES.includes(next)) return
  if (byUser) {
    manual = true
    try { window.localStorage.setItem(KEY, next) } catch (e) { /* storage blocked */ }
  }
  if (next === quality) return
  quality = next
  subs.forEach((fn) => fn(quality))
}
export function onQuality(fn) { subs.add(fn); return () => subs.delete(fn) }
