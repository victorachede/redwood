'use client'

import Link from 'next/link'
import { use, useEffect, useMemo, useState } from 'react'
import { Calculator } from '@/components/Calculator'
import { ArrowLeft, Check, Clock, X } from '@/components/icons'
import { getSubject } from '@/app/lib/subjects'
import {
  questionsForSubject,
  SECONDS_PER_QUESTION,
  type PastQuestion,
} from '@/app/lib/questions'
import { StreakPop } from '@/components/StreakPop'
import { savePractice, saveMisses } from '@/app/lib/progress'
import { MilestonePopup, useMilestoneCheck } from '@/components/MilestonePopup'
import { Diagram } from '@/components/Diagram'
import { canAccessTimedMocks, isPro } from '@/app/lib/billing'
import { getSession } from '@/app/lib/auth'
import { PracticeScene } from '@/components/PracticeScene'
import { ProgressLine } from '@/components/QuizArt'
import { Finish, Right, Thinking, Wrong } from '@/components/QuizScene'
import '@/components/pick.css'

type Phase = 'idle' | 'active' | 'done'

/** Fisher-Yates. A fresh order each round so the seed bank never leads. */
function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function PracticePage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = use(params)
  const meta = getSubject(subject)
  const subjectLabel = meta?.name ?? subject

  const [timed, setTimed] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)

  // Only the hand-written questions. A fresh order each round.
  const bank = useMemo(() => shuffle(questionsForSubject(subject)), [subject])

  const [phase, setPhase] = useState<Phase>('idle')
  const { current: milestone, dismiss: dismissMilestone } = useMilestoneCheck(phase)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [misses, setMisses] = useState<PastQuestion[]>([])

  const q: PastQuestion | undefined = bank[index]
  const total = bank.length
  const perQ = SECONDS_PER_QUESTION

  useEffect(() => {
    if (phase !== 'active' || !timed || revealed) return
    if (secondsLeft <= 0) {
      // auto-miss on timeout
      if (q && !revealed) {
        setRevealed(true)
        setMisses((m) => [...m, q])
      }
      return
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, timed, secondsLeft, revealed, q])

  /** Records which questions were actually missed, so the tutor can reteach
   *  them later. Aggregates alone could never support that. */
  function persistMisses(list: PastQuestion[]) {
    saveMisses(
      list.map((m) => ({
        subjectId: subject,
        questionId: m.id,
        question: m.question,
        picked: m.options[m.answer] ? m.answer : '',
        correct: m.answer,
        topic: m.topic,
      })),
    )
  }

  function start() {
    if (!bank.length) return
    window.scrollTo(0, 0)
    setPhase('active')
    setIndex(0)
    setPicked(null)
    setCorrectCount(0)
    setRevealed(false)
    setMisses([])
    if (timed) setSecondsLeft(perQ)
  }

  function choose(opt: string) {
    if (revealed || !q) return
    setPicked(opt)
    setRevealed(true)
    if (opt === q.answer) setCorrectCount((c) => c + 1)
    else setMisses((m) => [...m, q])
  }

  function next() {
    if (!q) return
    if (index + 1 >= total) {
      savePractice({
        subjectId: subject,
        correct: correctCount,
        total,
        at: Date.now(),
      })
      persistMisses(misses)
      setPhase('done')
      return
    }
    setIndex((i) => i + 1)
    setPicked(null)
    setRevealed(false)
    if (timed) setSecondsLeft(perQ)
  }

  function finishEarly() {
    const attempted = index + (revealed ? 1 : 0)
    savePractice({
      subjectId: subject,
      correct: correctCount,
      total: Math.max(attempted, 1),
      at: Date.now(),
    })
    persistMisses(misses)
    setPhase('done')
  }

  if (!questionsForSubject(subject).length) {
    return (
      <main className="min-h-dvh bg-paper px-4 py-16 text-center text-ink">
        <p className="text-sm text-ink-muted">No practice questions for this subject yet.</p>
        <Link href="/dashboard" className="mt-4 inline-block text-sm text-primary">
          Dashboard
        </Link>
      </main>
    )
  }

  if (phase === 'idle') {
    return (
      <main className="pk min-h-dvh">
        <div className="pk-in">
          <header className="pk-bar">
            <Link href={`/subject/${subject}`} aria-label={`Back to ${subjectLabel}`} className="pk-back press">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </header>

          <h1>
            {total} {subject === 'mathematics' ? 'Maths' : subjectLabel} <em>questions.</em>
          </h1>
          <PracticeScene timed={timed} />

          <div className="pz-timed">
            <div>
              <b>Beat the clock</b>
              <small>
                {perQ}s a question
                {!isPro() && (
                  <Link href="/pricing" className="ml-1.5 inline-block py-2 font-bold text-primary no-underline">
                    Pro
                  </Link>
                )}
              </small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={timed}
              aria-label="Timed mode"
              onClick={() => {
                if (!timed && !canAccessTimedMocks()) {
                  window.location.href = '/pricing'
                  return
                }
                setTimed(!timed)
              }}
              className="pz-switch"
            >
              <span />
            </button>
          </div>

          <button type="button" onClick={start} disabled={!total} className="pk-go press">
            Start
          </button>
        </div>
      </main>
    )
  }

  if (phase === 'done') {
    const attempted = Math.max(index + (revealed ? 1 : 0), 1)
    const pct = Math.round((correctCount / attempted) * 100)

    return (
      <main className="pk min-h-dvh">
        <StreakPop />
        {milestone && <MilestonePopup milestone={milestone} onDismiss={dismissMilestone} />}

        <div className="pk-in">
          <div className="pt-6">
            <Finish />
          </div>
          <h1>
            {correctCount} of <em>{attempted}.</em>
          </h1>
          <p className="pk-sub">
            {pct >= 70 ? 'That was strong.' : pct >= 50 ? 'Halfway there.' : 'Tough round. Go again.'}
          </p>

          <Link
            href={
              misses.length
                ? `/learn/${subject}?focus=${encodeURIComponent(misses[0].question)}${
                    misses[0].topic ? `&topic=${encodeURIComponent(misses[0].topic)}` : ''
                  }`
                : `/learn/${subject}`
            }
            className="pk-go press"
          >
            {misses.length ? 'Go over what I missed' : 'Learn with EWIN'}
          </Link>
          <button type="button" onClick={() => setPhase('idle')} className="pk-go pk-alt press">
            Practise again
          </button>

          {misses.length > 0 && (
            <section className="pq-missed">
              <h2>What you missed</h2>
              <ul>
                {misses.map((m) => (
                  <li key={m.id}>
                    <p>
                      <b>{m.question}</b>
                    </p>
                    <p>
                      <strong>{m.options[m.answer]}</strong>. {m.explanation}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    )
  }

  // ── Active ────────────────────────────────────────────────────────────────
  const progress = total ? (index + (revealed ? 1 : 0)) / total : 0
  const right = !!q && picked === q.answer

  return (
    <main className="pk pq">
      <header className="pq-top">
        <button type="button" onClick={finishEarly} aria-label="End practice" className="pk-back press">
          <X className="h-5 w-5" />
        </button>
        <ProgressLine value={progress} label={`Question ${index + 1} of ${total}`} />
        {timed && <span className={`pq-time tnum ${secondsLeft <= 10 ? 'pq-low' : ''}`}>{secondsLeft}s</span>}
        {subject !== 'english' && <Calculator />}
      </header>

      <div className="pq-body">
        {q && (
          <div key={q.id} className="pq-card rise">
            {!revealed && !q.figure && <Thinking />}
            {revealed && <div className="pq-react">{right ? <Right /> : <Wrong />}</div>}
            <h2>{q.question}</h2>

            {q.figure && (
              <div className="mt-3.5">
                <Diagram spec={q.figure} />
              </div>
            )}

            <div className="pq-options">
              {(['A', 'B', 'C', 'D'] as const).map((key) => {
                const isAnswer = q.answer === key
                const showWrong = revealed && picked === key && !isAnswer
                // Once answered, only what you picked and the answer stay.
                if (revealed && !isAnswer && !showWrong) return null

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={revealed}
                    onClick={() => choose(key)}
                    className={`pq-option press ${showWrong ? 'shake' : ''}`}
                    data-mark={revealed ? (isAnswer ? 'right' : 'wrong') : undefined}
                  >
                    <b>{key}</b>
                    <span>{q.options[key]}</span>
                    {revealed && (isAnswer ? <Check className="h-6 w-6 shrink-0" /> : <X className="h-6 w-6 shrink-0" />)}
                  </button>
                )
              })}
            </div>

            {revealed && (
              <div className="pq-why" aria-live="polite">
                <h3>{right ? 'Correct!' : picked ? 'Not quite.' : 'Time up.'}</h3>
                <p>{q.explanation}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {revealed && (
        <div className="pq-foot pb-safe">
          <button type="button" onClick={next} className="pk-go press">
            {index + 1 >= total ? 'See results' : 'Next question'}
          </button>
        </div>
      )}
    </main>
  )
}
