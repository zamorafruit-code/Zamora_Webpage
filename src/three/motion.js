// Easing tokens shared by the CSS and the 3D scenes, so scroll-driven motion and UI motion
// feel like one system. Curves follow Emil Kowalski's guidance:
//   ease-out    cubic-bezier(0.23, 1, 0.32, 1)   arrivals and entrances
//   ease-in-out cubic-bezier(0.77, 0, 0.175, 1)  movement across the screen
// No ease-in anywhere a viewer is watching.

export function cubicBezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const sampleX = (t) => ((ax * t + bx) * t + cx) * t
  const sampleY = (t) => ((ay * t + by) * t + cy) * t
  const slopeX = (t) => (3 * ax * t + 2 * bx) * t + cx
  return (x) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x
      if (Math.abs(err) < 1e-6) return sampleY(t)
      const d = slopeX(t)
      if (Math.abs(d) < 1e-6) break
      t -= err / d
    }
    // Newton stalled: fall back to bisection, which always converges.
    let lo = 0, hi = 1
    t = x
    for (let i = 0; i < 30; i++) {
      const v = sampleX(t)
      if (Math.abs(v - x) < 1e-6) break
      if (v < x) lo = t; else hi = t
      t = (lo + hi) / 2
    }
    return sampleY(t)
  }
}

export const easeOut = cubicBezier(0.23, 1, 0.32, 1)
export const easeInOut = cubicBezier(0.77, 0, 0.175, 1)
