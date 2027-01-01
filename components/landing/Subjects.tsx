'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { SUBJECTS } from '@/app/lib/subjects'
import { useAuthCta } from '@/components/useAuthCta'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import { Words, burst } from './Motion'

const STEP = 3600
/** How long a tapped subject stays before the drawing moves on by itself. */
const HOLD = 9000

export function Subjects() {
  const cta = useAuthCta('/signup')
  const stage = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const [tapped, setTapped] = useState(false)

  // Moves on by itself, waiting longer after a tap.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const next = setTimeout(
      () => {
        setTapped(false)
        setCurrent((n) => (n + 1) % SUBJECTS.length)
      },
      tapped ? HOLD : STEP,
    )
    return () => clearTimeout(next)
  }, [current, tapped])

  const pick = (n: number) => {
    setTapped(true)
    burst(stage.current, 22)
    setCurrent(n)
  }

  const subject = SUBJECTS[current]

  return (
    <section id="subjects" className="lpx-sheet lpx-screen lpx-mint">
      <h2>
        <Words text="Six subjects." />
        <br />
        <Words text="Thirty topics." from={2} accent />
      </h2>
      <div ref={stage} className="lpx-stagebox" data-show="">
        <div key={current} className="lpx-art lpx-tappable lpx-swap" onClick={() => pick((current + 1) % SUBJECTS.length)}>
          <SubjectDrawing n={current} />
        </div>
      </div>
      <h3>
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
