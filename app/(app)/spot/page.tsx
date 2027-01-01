'use client'

import '@/components/pick.css'
import '@/components/duo.css'
import Link from 'next/link'
import { useState } from 'react'
import { Portrait } from '@/components/cast/Portrait'
import { StreakPop } from '@/components/StreakPop'
import { getCharacter } from '@/app/lib/cast'
import { SPOTS } from '@/app/lib/spot'
import { SUBJECTS } from '@/app/lib/subjects'
import { touchStreak } from '@/app/lib/progress'
import { Ink } from '@/components/Ink'
import { Hunting, Ring, Tick } from '@/components/DuoArt'
import { Finish } from '@/components/QuizScene'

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
    <main className="pk">
      <div className="pk-in">
        <div className="pk-bar">
          <Link href="/dashboard" className="pk-back press" aria-label="Back">
            <Ink name="back" />
          </Link>
        </div>
        <h1>
          Catch <em className="sp-red">Chidi.</em>
        </h1>
        <Hunting />

        <div className="sp-subjects" role="group" aria-label="Subject">
          {SUBJECTS.map((s) => (
            <button key={s.id} type="button" onClick={() => go(s.id)} aria-pressed={s.id === subjectId} className="press">
              {s.name}
            </button>
          ))}
        </div>

        <div className="sp-say">
          <Portrait character={CHIDI} className="sp-face" />
          <p aria-live="polite">
            <small>{CHIDI.name}</small>
            {line}
          </p>
        </div>

        {spot ? (
          <>
            <h2 className="sp-q">{spot.question}</h2>
            <p className="gc-note">
              {index + 1} of {list.length} · Tap the line where Chidi goes wrong
            </p>

            <ol className="sp-page">
              {spot.steps.map((step, i) => (
                <li key={step}>
                  <button type="button" onClick={() => pick(i)} disabled={picked !== null}>
                    <span className="sp-no">{picked !== null && i < spot.wrong ? <Tick /> : i + 1}</span>
                    <span className="sp-text">
                      {step}
                      {picked !== null && i === spot.wrong && <Ring />}
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            {picked !== null && (
              <div className="rise pq-why">
                <h3>{caught ? 'You caught it!' : `It was line ${spot.wrong + 1}.`}</h3>
                <p>{spot.fix}</p>
                <button
                  type="button"
                  className="pk-go press"
                  onClick={() => {
                    setIndex(index + 1)
                    setPicked(null)
                  }}
                >
                  {index + 1 < list.length ? 'Next one' : 'Finish'}
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <StreakPop />
            <Finish />
            <Link href="/dashboard" className="pk-go pk-alt press">
              Back to Today
            </Link>
          </>
        )}
      </div>
    </main>
  )
}
