'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { useAuthCta } from '@/components/useAuthCta'
import art from './art.json'
import { Words } from './Motion'
import { back, between, clamp, mix, outline, ramp, scale, smooth, sparks, useFrames, type Shape } from './engine'

const SHAPES = art.hero as Shape[]
const STEP = 4000
const MORPH = 1600
const SPARKS = [[46, 48], [262, 60], [46, 150], [266, 168], [70, 16], [232, 10]]

/** One drawing that keeps turning into the next: answer, mark, learn, streak, win. */
function HeroArt() {
  const svg = useRef<SVGSVGElement>(null)
  const body = useRef<SVGPathElement>(null)
  const shadow = useRef<SVGPathElement>(null)
  const parts = useRef<SVGGElement>(null)
  const under = useRef<SVGGElement>(null)
  const spk = useRef<SVGGElement>(null)
  const shown = useRef(-1)

  useFrames(
    svg,
    (elapsed) => {
      const [b, sh, front, rear, dots] = [body.current, shadow.current, parts.current, under.current, spk.current]
      if (!b || !sh || !front || !rear || !dots) return
      const ms = elapsed + MORPH
      const n = SHAPES.length
      const i = Math.floor(ms / STEP) % n
      const s = ms % STEP
      const now = SHAPES[i]
      const prev = SHAPES[(i + n - 1) % n]
      const m = clamp(s / MORPH)
      const d = outline(between(prev.pts, now.pts, m, ms))
      b.setAttribute('d', d)
      b.setAttribute('fill', mix(prev.fill, now.fill, smooth(m)))
      sh.setAttribute('d', d)
      sh.setAttribute('fill', mix(prev.sh, now.sh, smooth(m)))

      const leaving = m < 0.42
      const which = leaving ? (i + n - 1) % n : i
      if (which !== shown.current) {
        shown.current = which
        front.innerHTML = SHAPES[which].parts
        rear.innerHTML = SHAPES[which].under ?? ''
      }
      const out = leaving ? 1 - smooth(m / 0.42) : 1
      const bob = Math.sin(ms / 700) * 3
      for (const g of [front, rear]) {
        const k = leaving ? 0.6 + 0.4 * out : 1
        g.setAttribute('transform', `translate(0 ${bob}) translate(150 105) scale(${k}) translate(-150 -105)`)
        g.style.opacity = String(leaving ? out : ramp(m, 0.42, 0.45))
      }
      b.setAttribute('transform', `translate(0 ${bob})`)
      sh.setAttribute('transform', `translate(5 ${5 + bob})`)

      front.querySelectorAll<SVGGElement>('.lpx-pop').forEach((el) => {
        scale(el, leaving ? 1 : back((s - MORPH * 0.6 - Number(el.dataset.d) * 170) / 650, 1.1))
      })
      const tap = front.querySelector('.lpx-tap')
      if (tap) {
        const u = ramp(s, 2000, 700) - ramp(s, 3100, 700)
        tap.setAttribute('transform', `translate(${24 - 24 * u} ${34 - 26 * u})`)
      }
      const win = front.querySelector<SVGGElement>('.lpx-win')
      if (win) scale(win, leaving ? 1 : back((s - 2650) / 550, 1.1))
      front
        .querySelector('.lpx-scribble')
        ?.setAttribute(
          'transform',
          `translate(${Math.sin(ms / 170) * 4} ${Math.max(-40, Math.min(40, (s - 2500) / 28))}) rotate(${Math.sin(ms / 220) * 2} 236 120)`,
        )
      dots.innerHTML = sparks(SPARKS, ms)
    },
    2000,
  )

  return (
    <svg ref={svg} className="lpx-art" viewBox="34 2 250 216" aria-hidden>
      <path d="M46 210C110 212 196 209 256 211" fill="none" stroke="#161613" strokeWidth="1.8" strokeLinecap="round" />
      <g ref={under} />
      <path ref={shadow} />
      <path ref={body} stroke="#161613" strokeWidth="2.8" strokeLinejoin="round" />
      <g ref={parts} />
      <g ref={spk} stroke="#161613" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function Hero() {
  const cta = useAuthCta('/signup')

  return (
    <section className="lpx-hero">
      <HeroArt />
      <div className="lpx-hero-copy">
        <h1>
          <Words text="The fun way to" />
          <Words text="pass JAMB." from={4} accent />
        </h1>
        <Link href={cta.href} className="lpx-btn lpx-btn-blue press">
          {cta.signedIn ? 'Continue learning' : 'Get started'}
        </Link>
        {!cta.signedIn && (
          <Link href="/login" className="lpx-btn press">
            I already have an account
          </Link>
        )}
        <p>Free to start. No card needed.</p>
      </div>
    </section>
  )
}
