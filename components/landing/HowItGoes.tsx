'use client'

import { useRef, useState } from 'react'
import art from './art.json'
import { Words } from './Motion'
import { back, between, clamp, mix, outline, ramp, scale, smooth, sparks, useFrames, type Shape } from './engine'

const SHAPES = art.how as Shape[]
const SPARKS = [[40, 40], [274, 52], [40, 132], [274, 150], [56, 6], [250, 8]]

const STEPS = [
  {
    title: 'One idea. Not a chapter.',
    body: "A few sentences, plain English, with an example you've actually seen — naira, danfo fares, a market scale.",
  },
  {
    title: 'Then it makes you answer.',
    body: 'Typed out, in your own words — guessing is how you find out in the exam hall you never really knew it.',
  },
  {
    title: 'And it names what broke.',
    body: 'Not "good try" — the exact step that went wrong, and the same question again until it holds.',
  },
]

/** Book, then your phone, then what you got wrong. Scrolling moves it along. */
export function HowItGoes() {
  const run = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const body = useRef<SVGPathElement>(null)
  const shadow = useRef<SVGPathElement>(null)
  const parts = useRef<SVGGElement>(null)
  const spk = useRef<SVGGElement>(null)
  const pos = useRef(0)
  const shown = useRef(-1)
  const since = useRef(0)
  const [step, setStep] = useState(0)

  useFrames(run, (ms) => {
    const [r, st, b, sh, front, dots] = [run.current, stage.current, body.current, shadow.current, parts.current, spk.current]
    if (!r || !st || !b || !sh || !front || !dots) return

    const travel = r.offsetHeight - st.offsetHeight
    const top = parseFloat(getComputedStyle(st).top) || 0
    const p = clamp((top - r.getBoundingClientRect().top) / Math.max(1, travel))
    const target = clamp((p - 0.18) / 0.22) + clamp((p - 0.6) / 0.22)
    pos.current += (target - pos.current) * 0.12

    const i = Math.min(1, Math.floor(pos.current))
    const m = clamp(pos.current - i)
    const from = SHAPES[i]
    const to = SHAPES[i + 1]
    const d = outline(between(from.pts, to.pts, m, ms, 4))
    b.setAttribute('d', d)
    b.setAttribute('fill', mix(from.fill, to.fill, smooth(m)))
    sh.setAttribute('d', d)
    sh.setAttribute('fill', mix(from.sh, to.sh, smooth(m)))

    const which = m < 0.5 ? i : i + 1
    const visible = m < 0.5 ? 1 - smooth(clamp(m / 0.4)) : smooth(clamp((m - 0.6) / 0.4))
    if (which !== shown.current) {
      shown.current = which
      since.current = ms
      front.innerHTML = SHAPES[which].parts
      setStep(which)
    }
    front.style.opacity = String(visible)

    const s = ms - since.current
    const loop = s % 6000
    front.querySelectorAll<SVGGElement>('.lpx-pop').forEach((el) => {
      scale(el, back((s - Number(el.dataset.d) * 280) / 700))
    })
    front.querySelectorAll('.lpx-type').forEach((el) => {
      const line = Number((el as SVGElement).dataset.i)
      el.setAttribute('width', String(150 * clamp((loop - 500 - line * 1700) / 1600)))
    })
    const tap = front.querySelector('.lpx-tap')
    if (tap) {
      const u = ramp(loop, 3900, 700) - ramp(loop, 5100, 700)
      tap.setAttribute('transform', `translate(${24 - 46 * u} ${14 - 26 * u})`)
    }
    const bob = Math.sin(ms / 700) * 3
    b.setAttribute('transform', `translate(0 ${bob})`)
    sh.setAttribute('transform', `translate(5 ${5 + bob})`)
    front.setAttribute('transform', `translate(0 ${bob})`)
    dots.innerHTML = sparks(SPARKS, ms)
  })

  return (
    <section id="how-it-works" className="lpx-sheet lpx-blue">
      <div ref={run} className="lpx-run">
        <div ref={stage} className="lpx-stage">
          <h2>
            <Words text="Ten minutes." />
            <br />
            <Words text="One idea." from={2} /> <Words text="Proof." from={4} accent />
          </h2>
          <svg className="lpx-art" viewBox="28 0 258 222" aria-hidden>
            <path d="M30 216C110 219 200 214 272 217" fill="none" stroke="#161613" strokeWidth="1.8" strokeLinecap="round" />
            <path ref={shadow} />
            <path ref={body} stroke="#161613" strokeWidth="2.8" strokeLinejoin="round" />
            <g ref={parts} />
            <g ref={spk} stroke="#161613" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <div className="lpx-dots" aria-hidden>
            {STEPS.map((s, n) => (
              <i key={s.title} className={n === step ? 'on' : undefined} />
            ))}
          </div>
          <h3 key={step} className="lpx-slam" aria-hidden>{STEPS[step].title}</h3>
        </div>
      </div>
      <ol className="sr-only">
        {STEPS.map((s) => (
          <li key={s.title}>
            {s.title} {s.body}
          </li>
        ))}
      </ol>
    </section>
  )
}
