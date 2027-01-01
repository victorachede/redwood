'use client'

import '@/components/poster.css'
import Link from 'next/link'
import { useState } from 'react'
import { AppHeader } from '@/components/ui/AppHeader'
import { Portrait } from '@/components/cast/Portrait'
import { Check, X } from '@/components/icons'
import { StreakPop } from '@/components/StreakPop'
import { getCharacter } from '@/app/lib/cast'
import { SPOTS } from '@/app/lib/spot'
import { SUBJECTS } from '@/app/lib/subjects'
import { touchStreak } from '@/app/lib/progress'
import { Art } from '@/components/Drawings'

const CHIDI = getCharacter('chidi')!

export default function SpotPage() {
  const [subjectId, setSubjectId] = useState<string>(SUBJECTS[0].id)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const list = SPOTS.filter((s) => s.subjectId === subjectId)
  const spot = list[index]
  const caught = picked !== null && spot && picked === spot.wrong

  const line = !spot
    ? 'That is all my working for this subject. Try another one.'
    : picked === null
      ? CHIDI.lines.hello
      : caught
        ? CHIDI.lines.right
        : 'Not that line. That one I actually got right!'

  function pick(i: number) {
    if (picked !== null) return
    setPicked(i)
    // Finishing a subject's set counts as studying today.
    if (index === list.length - 1) touchStreak()
  }

  function go(id: string) {
    setSubjectId(id)
    setIndex(0)
    setPicked(null)
  }

  return (
    <main className="min-h-dvh bg-paper text-ink">
      <AppHeader title="Spot my mistake" back="/dashboard" />
      <div className="mx-auto max-w-2xl px-4 pb-10 pt-5">
        <div className="po-blob po-small mb-4" style={{ background: '#e8e0ff' }}><Art name="magnify" /></div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Subject">
          {SUBJECTS.map((s) => (
            <button key={s.id} type="button" onClick={() => go(s.id)} aria-pressed={s.id === subjectId} className="spot-chip press">
              {s.name}
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-end gap-3">
          <Portrait character={CHIDI} className="spot-face" />
          <p className="spot-bubble" aria-live="polite">{line}</p>
        </div>

        {spot ? (
          <>
            <p className="mt-5 margin-label">
              Question {index + 1} of {list.length}
            </p>
            <h2 className="mt-2 font-display text-[20px] leading-snug">{spot.question}</h2>
            <p className="mt-1 text-[13px] text-ink-muted">Tap the line where Chidi goes wrong.</p>

            <ol className="mt-4 flex flex-col gap-2.5">
              {spot.steps.map((step, i) => {
                const state = picked === null ? 'open' : i === spot.wrong ? 'wrong' : i === picked ? 'missed' : 'done'
                return (
                  <li key={step}>
                    <button type="button" onClick={() => pick(i)} disabled={picked !== null} data-state={state} className="spot-step press">
                      <span className="spot-num">{state === 'wrong' ? <X className="h-3.5 w-3.5" /> : state === 'done' && i < spot.wrong ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>
                      <span className="min-w-0 flex-1">{step}</span>
                    </button>
                  </li>
                )
              })}
            </ol>

            {picked !== null && (
              <div className="rise mt-4 rounded-2xl bg-correct-soft px-4 py-3.5">
                <p className="text-[13px] font-semibold text-ink">{caught ? 'You caught it' : `It was line ${spot.wrong + 1}`}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink">{spot.fix}</p>
              </div>
            )}
            {picked !== null && (
              <button
                type="button"
                onClick={() => {
                  setIndex(index + 1)
                  setPicked(null)
                }}
                className="press mt-4 w-full rounded-full bg-primary py-3.5 text-[15px] font-semibold text-on-primary"
              >
                {index + 1 < list.length ? 'Next one' : 'Finish'}
              </button>
            )}
          </>
        ) : (
          <>
          <StreakPop />
          <div className="po-blob mt-6" style={{ background: '#ffefc0' }}><Art name="trophy" /></div>
          <Link href="/dashboard" className="press mt-6 block rounded-full border border-line py-3.5 text-center text-[15px] font-semibold text-ink no-underline">
            Back to Today
          </Link>
          </>
        )}
      </div>
    </main>
  )
}
