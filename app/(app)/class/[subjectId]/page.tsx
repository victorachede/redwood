'use client'

import Link from 'next/link'
import { FormEvent, use, useEffect, useMemo, useRef, useState } from 'react'
import { Filter } from 'bad-words'
import '@/components/pick.css'
import '@/components/duo.css'
import { Ink } from '@/components/Ink'
import { HandsUp } from '@/components/DuoArt'
import { Squiggle } from '@/components/Wave'
import { Finish } from '@/components/QuizScene'
import { Avatar } from '@/components/ui/Avatar'
import { Portrait } from '@/components/cast/Portrait'
import { useCharacterVoice } from '@/components/cast/useCharacterVoice'
import { StreakPop } from '@/components/StreakPop'
import { Crown } from '@/components/ui/Medal'
import { getSession } from '@/app/lib/auth'
import { colorForName } from '@/app/lib/avatar'
import { teacherFor, defaultTeacher } from '@/app/lib/cast'
import { getSubject } from '@/app/lib/subjects'
import { lessonFor } from '@/app/lib/lessons'
import { questionsForSubject } from '@/app/lib/questions'
import { questionCount } from '@/app/lib/groupClass'
import { useGroupClass } from '@/app/lib/useGroupClass'
import { touchStreak } from '@/app/lib/progress'

const NAMES_KEY = 'ewin_class_names'
const filter = new Filter()

/** A teacher, a lesson, and everyone in the class answering in turn by name. */
export default function ClassPage({ params }: { params: Promise<{ subjectId: string }> }) {
  const { subjectId } = use(params)
  const subject = getSubject(subjectId)
  const lesson = lessonFor(subjectId)
  const bank = useMemo(() => questionsForSubject(subjectId), [subjectId])
  const plan = useMemo(
    () => ({ lines: lesson?.lines.length ?? 0, questions: bank.length, answers: bank.map((q) => q.answer) }),
    [lesson, bank],
  )

  const [teacher, setTeacher] = useState(() => defaultTeacher(subjectId))
  const [code, setCode] = useState('')
  const [drafts, setDrafts] = useState<string[]>([''])
  const [names, setNames] = useState<string[] | null>(null)
  const [problem, setProblem] = useState('')
  const [muted, setMuted] = useState(false)
  const [copied, setCopied] = useState(false)
  const { say, stop, talking } = useCharacterVoice()
  const { state, host, device, send } = useGroupClass(`${subjectId}-${code}`, code ? names : null, plan)

  useEffect(() => {
    // The class code, remembered names and chosen teacher are browser-only.
    const url = new URL(window.location.href)
    let c = url.searchParams.get('c') ?? ''
    if (!/^[a-z0-9]{4,10}$/.test(c)) {
      c = Math.random().toString(36).slice(2, 8)
      url.searchParams.set('c', c)
      window.history.replaceState(null, '', url)
    }
    let kept: string[] = []
    try {
      kept = JSON.parse(localStorage.getItem(NAMES_KEY) || '[]') as string[]
    } catch {
      /* start fresh */
    }
    const mine = getSession()?.displayName.split(' ')[0]
    /* eslint-disable react-hooks/set-state-in-effect */
    setCode(c)
    setDrafts(kept.length ? kept : [mine ?? ''])
    setTeacher(teacherFor(subjectId))
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [subjectId])

  const turn = state.students.find((s) => s.id === state.turnId)
  const q = bank[state.question]
  const right = state.picked !== null && state.picked === q?.answer
  const everyone = state.students.map((s) => s.name).join(', ')
  const myTurn = turn?.device === device

  /** What the teacher is saying right now. */
  const speech = (() => {
    if (!names) return 'Hello! Before we start, what should I call you?'
    if (state.phase === 'lobby') return everyone ? `Good to meet you, ${everyone}. Start when everyone is in.` : 'Taking the register…'
    if (state.phase === 'teach') return lesson?.lines[state.line] ?? ''
    if (state.phase === 'ask') return `${turn?.name ?? 'Next'}, this one is yours. ${q?.question ?? ''}`
    if (state.phase === 'feedback') return right ? `Correct, ${turn?.name}! ${q?.explanation}` : `Not quite, ${turn?.name}. ${q?.explanation}`
    return `That is our class. Well done, ${everyone}.`
  })()

  useEffect(() => {
    if (!names || muted) return
    say(teacher, speech)
    return stop
  }, [speech, names, muted, teacher, say, stop])

  // While teaching, the host moves to the next line when the teacher finishes.
  const spoke = useRef(false)
  useEffect(() => {
    if (talking) {
      spoke.current = true
      return
    }
    if (!spoke.current || !host || muted || state.phase !== 'teach') return
    const t = setTimeout(() => {
      spoke.current = false
      send({ type: 'next' })
    }, 900)
    return () => clearTimeout(t)
  }, [talking, host, muted, state.phase, send])

  // Sitting through a class counts as studying today.
  useEffect(() => {
    if (state.phase === 'recap') touchStreak()
  }, [state.phase])

  function join(e: FormEvent) {
    e.preventDefault()
    const clean = drafts.map((n) => n.trim().slice(0, 20)).filter(Boolean)
    if (!clean.length) return setProblem('Type a name so I can call on you.')
    if (clean.some((n) => filter.isProfane(n))) return setProblem('Use your real first name, please.')
    localStorage.setItem(NAMES_KEY, JSON.stringify(clean))
    setProblem('')
    setNames(clean)
  }

  async function invite() {
    try {
      if (navigator.share) await navigator.share({ title: `Join my ${subject?.name} class on EWIN`, url: window.location.href })
      else {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // Closing the share sheet is not an error.
    }
  }

  if (!subject || !lesson) {
    return (
      <main className="min-h-dvh bg-paper px-4 py-16 text-center text-ink">
        <p>There is no class for that subject yet.</p>
        <Link href="/rooms" className="mt-4 inline-block font-semibold text-primary">Back to rooms</Link>
      </main>
    )
  }

  const total = questionCount(state.students.length, bank.length)

  return (
    <main className="pk">
      <div className="pk-in">
        <div className="pk-bar">
          <Link href="/rooms" className="pk-back press" aria-label="Back">
            <Ink name="back" />
          </Link>
        </div>
        {!names ? (
          <>
            <h1>
              Class is <em>on.</em>
            </h1>
            <HandsUp />
            <p className="pk-topic">{lesson.title}</p>
            <p className="pk-sub">
              {teacher.name} · {subject.name}
            </p>
            <form onSubmit={join}>
              {drafts.map((n, i) => (
                <input
                  key={i}
                  value={n}
                  onChange={(e) => setDrafts(drafts.map((d, j) => (j === i ? e.target.value : d)))}
                  maxLength={20}
                  aria-label={i === 0 ? 'Your name' : `Name of person ${i + 1}`}
                  placeholder={i === 0 ? 'Your name' : 'Their name'}
                  className="gc-input"
                />
              ))}
              {drafts.length < 6 && (
                <button type="button" onClick={() => setDrafts([...drafts, ''])} className="gc-add press">
                  Add someone sitting with you
                </button>
              )}
              {problem && <p role="alert" className="gc-note text-wrong">{problem}</p>}
              <button type="submit" className="pk-go press">Join the class</button>
            </form>
          </>
        ) : (
          <>
            {state.phase !== 'recap' && (
              <>
                <Portrait character={teacher} talking={talking} className="gc-teacher" />
                <p className="gc-name">
                  {teacher.name} · {lesson.title}
                </p>
                <p className="gc-speech" aria-live="polite">
                  {state.phase === 'ask' ? `${turn?.name ?? 'Next'}, this one is yours.` : state.phase === 'feedback' ? (right ? `Correct, ${turn?.name}!` : `Not quite, ${turn?.name}.`) : speech}
                </p>
                <button type="button" className="gc-voice press" aria-pressed={muted} onClick={() => { if (!muted) stop(); setMuted(!muted) }}>
                  <Squiggle on={talking && !muted} />
                  {muted ? 'Voice off' : 'Voice on'}
                </button>
                <ul className="gc-roster">
                  {state.students.map((s) => (
                    <li key={s.id} data-turn={s.id === state.turnId}>
                      <Avatar name={s.name} size={46} color={colorForName(s.name)} />
                      <span>{s.name}</span>
                      <b className="tnum">{s.score}</b>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {state.phase === 'lobby' && (
              <>
                <button type="button" onClick={() => send({ type: 'start' })} disabled={!state.students.length} className="pk-go press">
                  Start the class
                </button>
                <button type="button" onClick={invite} className="pk-go pk-alt press">{copied ? 'Link copied' : 'Invite friends'}</button>
              </>
            )}

            {state.phase === 'teach' && (
              <>
                <p className="gc-note">
                  Point {state.line + 1} of {lesson.lines.length}
                </p>
                <button type="button" onClick={() => send({ type: 'next' })} className="pk-go press">
                  {state.line + 1 < lesson.lines.length ? 'Next point' : 'Ask us questions'}
                </button>
              </>
            )}

            {(state.phase === 'ask' || state.phase === 'feedback') && q && (
              <section>
                <p className="gc-note">
                  Question {state.question + 1} of {total}
                </p>
                <h2 className="sp-q">{q.question}</h2>
                <div className="pq-options">
                  {(['A', 'B', 'C', 'D'] as const).map((letter) => {
                    const mark = state.phase !== 'feedback' ? undefined : letter === q.answer ? 'right' : letter === state.picked ? 'wrong' : undefined
                    return (
                      <button
                        key={letter}
                        type="button"
                        className="pq-option press"
                        data-mark={mark}
                        disabled={state.phase !== 'ask' || !myTurn}
                        onClick={() => send({ type: 'answer', device, letter })}
                      >
                        <b>{letter}</b>
                        <span>{q.options[letter]}</span>
                      </button>
                    )
                  })}
                </div>
                {state.phase === 'feedback' && (
                  <div className="pq-why">
                    <p>{q.explanation}</p>
                  </div>
                )}
                {state.phase === 'ask' && !myTurn && <p className="gc-note">Waiting for {turn?.name}…</p>}
                <button type="button" onClick={() => send({ type: 'next' })} className={state.phase === 'feedback' ? 'pk-go press' : 'pk-go pk-alt press'}>
                  {state.phase === 'feedback' ? (state.question + 1 < total ? 'Next person' : 'See how we did') : 'Skip this one'}
                </button>
              </section>
            )}

            {state.phase === 'recap' && (
              <section>
                <StreakPop />
                <h1>
                  Well <em>done.</em>
                </h1>
                <Finish />
                <ol className="gc-scores">
                  {[...state.students].sort((a, b) => b.score - a.score).map((s, i) => (
                    <li key={s.id}>
                      {i === 0 ? <Crown /> : <span style={{ flex: '0 0 34px', textAlign: 'center' }}>{i + 1}</span>}
                      <Avatar name={s.name} size={40} color={colorForName(s.name)} />
                      <span>{s.name}</span>
                      <b className="tnum">
                        {s.score} of {s.asked}
                      </b>
                    </li>
                  ))}
                </ol>
                <button type="button" onClick={() => send({ type: 'again' })} className="pk-go press">Run it again</button>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  )
}
