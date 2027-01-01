/**
 * The little engine behind the landing page drawings.
 *
 * One outline melts into the next: every shape is 72 points, so any two can be
 * blended. The pieces that belong to a shape leave, then the new ones pop in.
 */
import { useEffect, useRef, type RefObject } from 'react'

export type Shape = { pts: number[][]; fill: string; sh: string; parts: string; under?: string }

export const clamp = (t: number) => Math.max(0, Math.min(1, t))
export const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
export const ramp = (t: number, from: number, over: number) => smooth(clamp((t - from) / over))

export function back(t: number, c = 1.2): number {
  const v = clamp(t)
  return v === 0 ? 0 : 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2)
}

export const mix = (a: string, b: string, t: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.substring(i, i + 2), 16) * (1 - t) + parseInt(b.substring(i, i + 2), 16) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')

const noise = (i: number) => {
  const v = Math.sin(i * 127.1 + 7 * 311.7) * 43758.5453
  return v - Math.floor(v) - 0.5
}

/** A closed, slightly hand-drawn path through the points. */
export function outline(points: number[][]): string {
  const p = points.map((q, k) => [q[0] + noise(k) * 0.9, q[1] + noise(k + 99) * 0.9])
  const n = p.length
  const f = (v: number) => v.toFixed(1)
  let d = `M${f(p[0][0])} ${f(p[0][1])}`
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n]
    const b = p[i]
    const c = p[(i + 1) % n]
    const e = p[(i + 2) % n]
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }
  return d + 'Z'
}

/** The outline part of the way from one shape to another, with a wobble mid-way. */
export function between(from: number[][], to: number[][], m: number, ms: number, wobble = 3.5): number[][] {
  const e = smooth(m)
  const w0 = Math.pow(Math.sin(Math.PI * m), 2)
  return to.map((q, k) => {
    const o = from[k]
    const w = w0 * wobble * Math.sin((k / 72) * Math.PI * 4 + ms / 320)
    const x = o[0] + (q[0] - o[0]) * e
    const y = o[1] + (q[1] - o[1]) * e
    const dx = x - 150
    const dy = y - 105
    const len = Math.hypot(dx, dy) || 1
    return [x + (dx / len) * w, y + (dy / len) * w]
  })
}

/** Plus signs that twinkle around a drawing. */
export function sparks(at: number[][], ms: number): string {
  return at
    .map(([x, y], n) => {
      const r = 2 + 4 * Math.abs(Math.sin(ms / 750 + n * 1.7))
      return `<path d="M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}"/>`
    })
    .join('')
}

/** Scale an SVG group about a point, or about its own middle. */
export function scale(el: SVGGraphicsElement, v: number, at?: [number, number]) {
  let [x, y] = at ?? [0, 0]
  if (!at) {
    const b = el.getBBox()
    x = b.x + b.width / 2
    y = b.y + b.height / 2
  }
  el.setAttribute('transform', `translate(${x} ${y}) scale(${v}) translate(${-x} ${-y})`)
}

/**
 * Calls `frame` with the time since the drawing first came on screen, only
 * while it is on screen: most of the phones this is read on are cheap ones.
 * With reduced motion it draws a single settled frame.
 */
export function useFrames(
  ref: RefObject<Element | null>,
  frame: (ms: number) => void,
  still = 0,
) {
  const latest = useRef(frame)
  useEffect(() => {
    latest.current = frame
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      latest.current(still)
      return
    }
    let raf = 0
    let last = 0
    let elapsed = 0
    const tick = (t: number) => {
      elapsed += last ? Math.min(100, t - last) : 0
      last = t
      latest.current(elapsed)
      raf = requestAnimationFrame(tick)
    }
    latest.current(0)
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      last = 0
      if (entry.isIntersecting) raf = requestAnimationFrame(tick)
    })
    seen.observe(el)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [ref, still])
}
