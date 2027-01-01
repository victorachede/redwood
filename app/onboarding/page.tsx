'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import { Gabarito } from 'next/font/google'
import { getSession, updateProfile } from '@/app/lib/auth'
import { burst } from '@/components/landing/Motion'
import { SUBJECTS } from '@/app/lib/subjects'
import { SchoolBag } from '@/components/SchoolBag'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import '@/components/landing/landing.css'
import '@/components/auth.css'

const gabarito = Gabarito({ subsets: ['latin'], weight: ['400', '500', '700'] })

export default function OnboardingPage() {
  const router = useRouter()
  const [subjects, setSubjects] = useState<string[]>([])
  const bag = useRef<HTMLDivElement>(null)
  // How far each drawing has to travel to land in the bag.
  const [way, setWay] = useState<Record<string, CSSProperties>>({})

  // Coming back to change them: the bag already holds what was picked before.
  useEffect(() => {
    // Browser storage, so it can only be read once the page is on screen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSubjects(getSession()?.focusSubjects ?? [])
  }, [])

  function finish(patch: { focusSubjects?: string[] }) {
    updateProfile(patch)
    router.push('/dashboard')
  }

  function toggle(id: string, from: HTMLElement) {
    if (subjects.includes(id)) {
      setSubjects((s) => s.filter((x) => x !== id))
      return
    }
    const a = from.getBoundingClientRect()
    const b = bag.current!.getBoundingClientRect()
    const x = b.left + b.width / 2 - (a.left + a.width / 2)
    const y = b.top + b.height / 2 - (a.top + a.height / 2)
    setWay((w) => ({ ...w, [id]: { '--x': `${x}px`, '--y': `${y}px` } as CSSProperties }))
    setSubjects((s) => [...s, id])
    // Confetti as it lands, not as it leaves.
    setTimeout(() => burst(bag.current, 18), 420)
  }

  const count = subjects.length

  return (
    <main className={`lps ${gabarito.className}`}>
      <div className="lps-column">
        <div className="lps-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ewin-logo.svg" alt="EWIN" width={92} height={30} />
          <button type="button" className="lps-skip" onClick={() => finish({})}>
            Skip
          </button>
        </div>

        <h1>
          Pack your <span>bag.</span>
        </h1>

        <div className="lps-shelf">
          {SUBJECTS.map((s, n) => {
            const packed = subjects.includes(s.id)
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={packed}
                className={packed ? 'packed' : undefined}
                style={way[s.id]}
                onClick={(e) => toggle(s.id, e.currentTarget)}
              >
                <span className="lps-item3">
                  <SubjectDrawing n={n} decor={false} />
                </span>
                <span className="lps-name">
                  {s.name}
                  {packed && <i> {subjects.indexOf(s.id) + 1}</i>}
                </span>
              </button>
            )
          })}
        </div>

        <div className="lps-go">
          <div ref={bag} className="lps-bagspot">
            <SchoolBag book={count > 0} pen={count > 1} full={count > 2} />
            <b key={count} aria-live="polite" aria-label={`${count} subjects packed`}>
              {count}
            </b>
          </div>
          <button type="button" className="lps-submit press" onClick={() => finish({ focusSubjects: subjects })}>
            Let&rsquo;s go
          </button>
        </div>
      </div>
    </main>
  )
}
