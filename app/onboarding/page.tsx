'use client'

import { useRef, useState, type PointerEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Gabarito } from 'next/font/google'
import { updateProfile } from '@/app/lib/auth'
import { burst } from '@/components/landing/Motion'
import { SUBJECTS } from '@/app/lib/subjects'
import art from '@/components/landing/art.json'
import { outline } from '@/components/landing/engine'
import '@/components/landing/landing.css'
import '@/components/auth.css'

const gabarito = Gabarito({ subsets: ['latin'], weight: ['400', '500', '700'] })

/** The landing page's subject drawings, at rest and in SUBJECTS order. */
const DRAWINGS = art.subjects.map((a) => ({
  ...a,
  d: outline(a.pts),
  // The flask is white inside, which would not show as a chosen tile.
  tint: a.fill.toLowerCase() === '#ffffff' || a.fill === '#fff' ? '#d6f3e3' : a.fill,
}))

function Drawing({ n }: { n: number }) {
  const a = DRAWINGS[n]
  return (
    <svg viewBox="32 4 236 218" aria-hidden>
      <path d={a.d} fill={a.sh} transform="translate(5 5)" />
      <path d={a.d} fill={a.fill} stroke="#161613" strokeWidth="2.8" strokeLinejoin="round" />
      <g dangerouslySetInnerHTML={{ __html: a.parts }} />
    </svg>
  )
}

/** How far a card has to be dragged before letting go counts as an answer. */
const FAR = 90

export default function OnboardingPage() {
  const router = useRouter()
  const [subjects, setSubjects] = useState<string[]>([])
  const [at, setAt] = useState(0)
  const [leaving, setLeaving] = useState<'yes' | 'no' | null>(null)
  const [drag, setDrag] = useState(0)
  const start = useRef<number | null>(null)
  const deck = useRef<HTMLDivElement>(null)
  const done = at >= SUBJECTS.length
  const subject = SUBJECTS[at]

  function finish(patch: { focusSubjects?: string[] }) {
    updateProfile(patch)
    router.push('/dashboard')
  }

  function answer(yes: boolean) {
    if (leaving || done) return
    setDrag(0)
    setLeaving(yes ? 'yes' : 'no')
    if (yes) {
      setSubjects((s) => [...s, subject.id])
      burst(deck.current, 30)
    }
    // Long enough for the card to fly off before the next one takes its place.
    setTimeout(() => {
      setAt((i) => i + 1)
      setLeaving(null)
    }, 320)
  }

  function again() {
    setSubjects([])
    setAt(0)
  }

  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (leaving) return
    start.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    if (start.current !== null) setDrag(e.clientX - start.current)
  }
  const drop = () => {
    if (start.current === null) return
    start.current = null
    if (Math.abs(drag) > FAR) answer(drag > 0)
    else setDrag(0)
  }

  return (
    <main className={`lps lps-deckpage ${gabarito.className}`}>
      <div className="lps-column">
        <div className="lps-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ewin-logo.svg" alt="EWIN" width={92} height={30} />
          <button type="button" className="lps-skip" onClick={() => finish({})}>
            Skip
          </button>
        </div>

        <div className="lps-progress" aria-hidden>
          {SUBJECTS.map((s, n) => (
            <span key={s.id} className={subjects.includes(s.id) ? 'yes' : n < at ? 'no' : undefined} />
          ))}
        </div>

        <h1>
          {done ? 'Your ' : 'Writing this '}
          <span>{done ? 'line-up.' : 'one?'}</span>
        </h1>

        <div ref={deck} className="lps-deck">
          {done ? (
            <div className="lps-lineup">
              {subjects.length === 0 && <p>Nothing picked. All six are still open to you.</p>}
              {SUBJECTS.map((s, n) =>
                subjects.includes(s.id) ? (
                  <figure key={s.id} style={{ background: DRAWINGS[n].tint, animationDelay: `${subjects.indexOf(s.id) * 90}ms` }}>
                    <Drawing n={n} />
                    <figcaption>{s.name}</figcaption>
                  </figure>
                ) : null,
              )}
            </div>
          ) : (
            <>
              {at + 1 < SUBJECTS.length && <div className="lps-under" style={{ background: DRAWINGS[at + 1].tint }} />}
              <div
                key={subject.id}
                className={`lps-card${leaving ? ` lps-fly-${leaving}` : ''}${drag ? ' lps-held' : ''}`}
                style={{ background: DRAWINGS[at].tint, transform: drag ? `translateX(${drag}px) rotate(${drag / 18}deg)` : undefined }}
                onPointerDown={grab}
                onPointerMove={move}
                onPointerUp={drop}
                onPointerCancel={drop}
              >
                {drag !== 0 && (
                  <b className={drag > 0 ? 'lps-stamp yes' : 'lps-stamp no'} style={{ opacity: Math.min(1, Math.abs(drag) / FAR) }}>
                    {drag > 0 ? 'Mine' : 'Nope'}
                  </b>
                )}
                <Drawing n={at} />
                <h2>{subject.name}</h2>
              </div>
            </>
          )}
        </div>

        {done ? (
          <>
            <button type="button" className="lps-submit press" onClick={() => finish({ focusSubjects: subjects })}>
              Let&rsquo;s go
            </button>
            <p className="lps-foot">
              <button type="button" className="lps-skip" onClick={again}>
                Pick again
              </button>
            </p>
          </>
        ) : (
          <div className="lps-answers">
            <button type="button" className="press" onClick={() => answer(false)}>
              Not mine
            </button>
            <button type="button" className="press yes" onClick={() => answer(true)}>
              I&rsquo;m writing it
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
