'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import { useAuthCta } from '@/components/useAuthCta'
import { Words, burst } from './Motion'

const CHOICES = [
  { x: '8', say: 'You added 5. Take it away instead.' },
  { x: '3', say: 'Yes! 2 × 3 + 5 = 11.' },
  { x: '6', say: 'That is 2x. Now halve it.' },
]
const RIGHT = '3'

/** The surprise: stop reading and solve one, right here on the page. */
export function YourTurn() {
  const cta = useAuthCta('/signup')
  const card = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [tries, setTries] = useState(0)
  const solved = picked === RIGHT
  const choice = CHOICES.find((c) => c.x === picked)

  const pick = (x: string) => {
    setPicked(x)
    setTries((t) => t + 1)
    if (x === RIGHT) burst(card.current, 48)
  }

  return (
    <section className="lpx-sheet lpx-screen lpx-turn">
      <h2>
        <Words text="Wait." />
        <Words text="Your turn." from={1} />
      </h2>
      <div ref={card} className="lpx-card" data-show="">
        <p className="lpx-sum">2x + 5 = 11</p>
        <div className="lpx-choices">
          {CHOICES.map((c) => (
            <button
              // A new key replays the shake each time the same wrong one is tapped.
              key={picked === c.x ? `${c.x}-${tries}` : c.x}
              type="button"
              className={picked !== c.x ? undefined : c.x === RIGHT ? 'right' : 'wrong'}
              aria-pressed={picked === c.x}
              onClick={() => pick(c.x)}
            >
              x = {c.x}
            </button>
          ))}
        </div>
        <p className="lpx-say" aria-live="polite">
          {choice ? choice.say : 'Tap your answer.'}
        </p>
      </div>
      {solved && (
        <Link href={cta.href} className="lpx-btn press">
          {cta.signedIn ? 'Back to Today' : 'Give me more'}
        </Link>
      )}
    </section>
  )
}
