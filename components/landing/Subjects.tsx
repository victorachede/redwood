'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { SUBJECTS } from '@/app/lib/subjects'
import { useAuthCta } from '@/components/useAuthCta'
import art from './art.json'
import { Words, burst } from './Motion'
import { back, between, clamp, mix, outline, ramp, scale, smooth, sparks, useFrames, type Shape } from './engine'

/** Drawn in the same order as SUBJECTS: calculator, magnet, flask, leaf, speech, coin. */
const SHAPES = art.subjects as Shape[]
const STEP = 3600
const MORPH = 1300
/** How long a tapped subject stays before the drawing moves on by itself. */
const HOLD = 9000
const SPARKS = [[44, 34], [256, 52], [44, 140], [256, 156], [62, 10], [240, 12]]

export function Subjects() {
  const cta = useAuthCta('/signup')
  const svg = useRef<SVGSVGElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const body = useRef<SVGPathElement>(null)
  const shadow = useRef<SVGPathElement>(null)
  const parts = useRef<SVGGElement>(null)
  const spk = useRef<SVGGElement>(null)
  const name = useRef<HTMLHeadingElement>(null)
  const state = useRef({ from: 0, to: 0, at: -MORPH, now: 0, tapped: -HOLD, shown: -1, pts: SHAPES[0].pts })
  const [current, setCurrent] = useState(0)

  const go = (n: number) => {
    const s = state.current
    if (n === s.to) return
    s.from = s.to
    s.to = n
    s.at = s.now
    setCurrent(n)
  }
  const pick = (n: number) => {
    state.current.tapped = state.current.now
    burst(stage.current, 22)
    go(n)
  }

  useFrames(
    svg,
    (ms) => {
      const [b, sh, front, dots] = [body.current, shadow.current, parts.current, spk.current]
      if (!b || !sh || !front || !dots) return
      const st = state.current
      st.now = ms
      if (ms - st.at > STEP && ms - st.tapped > HOLD) go((st.to + 1) % SHAPES.length)

      const s = ms - st.at
      const from = SHAPES[st.from]
      const to = SHAPES[st.to]
      const m = clamp(s / MORPH)
      st.pts = between(from.pts, to.pts, m, ms)
      const d = outline(st.pts)
      b.setAttribute('d', d)
      b.setAttribute('fill', mix(from.fill, to.fill, smooth(m)))
      sh.setAttribute('d', d)
      sh.setAttribute('fill', mix(from.sh, to.sh, smooth(m)))

      const leaving = m < 0.42 && st.from !== st.to
      const which = leaving ? st.from : st.to
      if (which !== st.shown) {
        st.shown = which
        front.innerHTML = SHAPES[which].parts
      }
      const visible = leaving ? 1 - smooth(m / 0.42) : ramp(m, 0.5, 0.4)
      front.style.opacity = String(visible)
      if (name.current) name.current.style.opacity = String(0.15 + 0.85 * visible)

      const u = s - MORPH * 0.6
      front.querySelectorAll<SVGGElement>('.lpx-pop').forEach((el) => {
        scale(el, leaving ? 1 : back((u - Number(el.dataset.d) * 170) / 650))
      })
      front.querySelectorAll<SVGGElement>('.lpx-grow').forEach((el) => {
        const v = leaving ? 1 : back((u - Number(el.dataset.d) * 200) / 700)
        el.setAttribute('transform', `translate(150 160) scale(1 ${v}) translate(-150 -160)`)
      })
      front.querySelectorAll<SVGGElement>('.lpx-rise').forEach((el) => {
        const v = (ms / 2200 + Number(el.dataset.d) * 0.21) % 1
        el.setAttribute('transform', `translate(0 ${8 - 22 * v})`)
        el.style.opacity = String(Math.sin(Math.PI * v))
      })
      front
        .querySelector('.lpx-wig')
        ?.setAttribute('transform', `translate(${Math.sin(ms / 190) * 5} ${Math.sin(ms / 420) * 12})`)
      const bob = Math.sin(ms / 700) * 3
      b.setAttribute('transform', `translate(0 ${bob})`)
      sh.setAttribute('transform', `translate(5 ${5 + bob})`)
      front.setAttribute('transform', `translate(0 ${bob})`)
      dots.innerHTML = sparks(SPARKS, ms)
    },
    MORPH * 2,
  )

  const subject = SUBJECTS[current]

  return (
    <section id="subjects" className="lpx-sheet lpx-screen lpx-mint">
      <h2>
        <Words text="Six subjects." />
        <br />
        <Words text="Thirty topics." from={2} accent />
      </h2>
      <div ref={stage} className="lpx-stagebox" data-show="">
      <svg
        ref={svg}
        className="lpx-art lpx-tappable"
        viewBox="32 4 236 218"
        aria-hidden
        onClick={() => pick((current + 1) % SHAPES.length)}
      >
        <path d="M46 216C110 219 196 214 256 217" fill="none" stroke="#161613" strokeWidth="1.8" strokeLinecap="round" />
        <path ref={shadow} />
        <path ref={body} stroke="#161613" strokeWidth="2.8" strokeLinejoin="round" />
        <g ref={parts} />
        <g ref={spk} stroke="#161613" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      </div>
      <h3 ref={name}>
        <Link key={subject.id} className="lpx-slam" href={cta.signedIn ? `/learn/${subject.id}` : '/signup'}>{subject.name}</Link>
      </h3>
      <div className="lpx-picks">
        {SUBJECTS.map((s, n) => (
          <button
            key={s.id}
            type="button"
            className={n === current ? 'on' : undefined}
            aria-label={s.name}
            aria-pressed={n === current}
            onClick={() => pick(n)}
          />
        ))}
      </div>
    </section>
  )
}
