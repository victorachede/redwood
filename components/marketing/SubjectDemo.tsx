'use client'

import { useEffect, useRef, useState } from 'react'
import type { SubjectId } from '@/app/lib/subjects'

/**
 * A sample question laid over the subject drawing. It arrives unanswered and,
 * as the card is scrolled past the middle of the screen, turns into what EWIN
 * does with a wrong answer: marks it, shows the right one and names the slip.
 */
const DEMOS: Record<SubjectId, { q: string; options: [string, string]; right: 0 | 1; why: string }> = {
  mathematics: { q: 'Roots of x² − 5x + 6 = 0?', options: ['−2 and −3', '2 and 3'], right: 1, why: 'Check your sign.' },
  physics: { q: 'From rest, 2 m/s² for 5 s. Final speed?', options: ['7 m/s', '10 m/s'], right: 1, why: 'Multiply a by t, don’t add.' },
  chemistry: { q: 'pH of a neutral solution at 25 °C?', options: ['0', '7'], right: 1, why: '0 is strongly acidic.' },
  biology: { q: 'Where does aerobic respiration mainly happen?', options: ['Chloroplast', 'Mitochondrion'], right: 1, why: 'Chloroplasts make food.' },
  english: { q: 'Nearest in meaning to “abundant”?', options: ['Scarce', 'Plentiful'], right: 1, why: 'Scarce is the opposite.' },
  economics: { q: 'Price rises, all else equal. Quantity demanded?', options: ['Rises', 'Falls'], right: 1, why: 'That’s supply, not demand.' },
}

export function SubjectDemo({ subject }: { subject: SubjectId }) {
  const ref = useRef<HTMLDivElement>(null)
  const [marked, setMarked] = useState(false)
  const d = DEMOS[subject]

  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      const r = ref.current?.getBoundingClientRect()
      if (r) setMarked(r.top + r.height / 2 < window.innerHeight * 0.55)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} className="sd" data-marked={marked}>
      <p className="sd-q">{d.q}</p>
      {d.options.map((o, i) => (
        <p key={o} className={`sd-opt ${i === d.right ? 'sd-right' : 'sd-wrong'}`}>
          {o}
          <span aria-hidden>{i === d.right ? '✓' : '✕'}</span>
        </p>
      ))}
      <p className="sd-why">{d.why}</p>
    </div>
  )
}
