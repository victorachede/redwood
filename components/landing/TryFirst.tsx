'use client'

import { useRef } from 'react'
import art from './art.json'
import { Words } from './Motion'
import { back, clamp, ramp, useFrames } from './engine'

const LOOP = 7000
const { base, body, tick, hand, shackle } = art.lock

/** Your hand taps, the lock shakes its head, you try again and it opens. */
export function TryFirst() {
  const svg = useRef<SVGSVGElement>(null)
  const lock = useRef<SVGGElement>(null)
  const hook = useRef<SVGPathElement>(null)
  const done = useRef<SVGGElement>(null)
  const finger = useRef<SVGGElement>(null)

  useFrames(
    svg,
    (ms) => {
      const [l, h, t, f] = [lock.current, hook.current, done.current, finger.current]
      if (!l || !h || !t || !f) return
      const s = ms % LOOP
      const out = ramp(s, 6200, 600)
      const tap = (at: number) => ramp(s, at, 600) - ramp(s, at + 750, 600)
      const a = tap(300)
      const b = tap(2700)
      f.setAttribute('transform', `translate(${208 - 20 * a - 30 * b} ${182 - 32 * a + 2 * b})`)

      const shake = clamp((s - 900) / 900)
      l.setAttribute('transform', `translate(${Math.sin(shake * Math.PI * 6) * (1 - shake) * 6} 0)`)
      l.style.opacity = String(Math.max(1 - ramp(s, 4000, 400), out))
      const open = ramp(s, 3400, 500) * (1 - out)
      h.setAttribute('transform', `translate(0 ${-6 * open}) rotate(${28 * open} 157 124)`)

      const v = back((s - 4200) / 600, 1.4) * (1 - out)
      t.setAttribute('transform', `translate(146 127) scale(${v}) translate(-146 -127)`)
      t.style.opacity = v > 0 ? '1' : '0'
    },
    5200,
  )

  return (
    <section className="lpx-sheet lpx-screen lpx-peach">
      <h2>
        <Words text="It refuses to answer" />
        <br />
        <Words text="until you’ve tried." from={4} accent />
      </h2>
      <svg ref={svg} className="lpx-art lpx-drop" data-show="" viewBox="30 0 240 212" aria-hidden>
        <g dangerouslySetInnerHTML={{ __html: base }} />
        <g ref={lock}>
          <path ref={hook} d={shackle} fill="none" stroke="#161613" strokeWidth="5" strokeLinecap="round" />
          <g dangerouslySetInnerHTML={{ __html: body }} />
        </g>
        <g ref={done} style={{ opacity: 0 }} dangerouslySetInnerHTML={{ __html: tick }} />
        <g ref={finger} transform="translate(208 182)" dangerouslySetInnerHTML={{ __html: hand }} />
      </svg>
    </section>
  )
}
