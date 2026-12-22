'use client'

import Link from 'next/link'
import { FormEvent, use, useEffect, useMemo, useRef, useState } from 'react'
import { Filter } from 'bad-words'
import { AppHeader } from '@/components/ui/AppHeader'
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
    <main className="min-h-dvh bg-paper text-ink">
      <AppHeader title={`${subject.name} class`} subtitle={lesson.title} back="/rooms" />
      <div className="mx-auto max-w-2xl px-4 pb-10 pt-4">
        {/* ── The teacher ─────────────────────────────────────────────── */}
        <section className="sticker class-board" style={{ '--sticker': subject.accent, background: teacher.bg } as React.CSSProperties}>
          <Portrait character={teacher} talking={talking} className="class-teacher" />
          <p className="class-teacher-name">{teacher.name}</p>
          <p className="class-speech" aria-live="polite">{speech}</p>
          {names && (
            <button type="button" className="class-mute press" aria-pressed={muted} onClick={() => { if (!muted) stop(); setMuted(!muted) }}>
              {muted ? 'Voice off' : 'Voice on'}
            </button>
          )}
        </section>

        {!names && (
          <form onSubmit={join} className="mt-5 space-y-2.5">
            {drafts.map((n, i) => (
              <input
                key={i}
                value={n}
                onChange={(e) => setDrafts(drafts.map((d, j) => (j === i ? e.target.value : d)))}
                maxLength={20}
                aria-label={i === 0 ? 'Your name' : `Name of person ${i + 1}`}
                placeholder={i === 0 ? 'Your name' : 'Their name'}
                className="class-input"
              />
            ))}
            {drafts.length < 6 && (
              <button type="button" onClick={() => setDrafts([...drafts, ''])} className="press text-[13px] font-semibold text-primary">
                Add someone sitting with you
              </button>
            )}
            {problem && <p role="alert" className="text-[13px] font-medium text-wrong">{problem}</p>}
            <button type="submit" className="class-go press">Join the class</button>
          </form>
        )}

        {/* ── Who is here, and how they are doing ─────────────────────── */}
        {names && (
          <ul className="class-roster">
            {state.students.map((s) => (
              <li key={s.id} data-turn={s.id === state.turnId && state.phase !== 'recap'}>
                <Avatar name={s.name} size={38} color={colorForName(s.name)} />
                <span>{s.name}</span>
                <b className="tnum">{s.score}</b>
              </li>
            ))}
          </ul>
        )}

        {names && state.phase === 'lobby' && (
          <div className="mt-5 space-y-3">
            <button type="button" onClick={invite} className="class-second press">{copied ? 'Link copied' : 'Invite friends to this class'}</button>
            <button type="button" onClick={() => send({ type: 'start' })} disabled={!state.students.length} className="class-go press">
              Start the class
            </button>
          </div>
        )}

        {state.phase === 'teach' && (
          <>
            <p className="mt-4 text-center text-[12.5px] text-ink-muted">Point {state.line + 1} of {lesson.lines.length}</p>
            <button type="button" onClick={() => send({ type: 'next' })} className="class-go press mt-2">
              {state.line + 1 < lesson.lines.length ? 'Next point' : 'Ask us questions'}
            </button>
          </>
        )}

        {(state.phase === 'ask' || state.phase === 'feedback') && q && (
          <section className="mt-5">
            <p className="margin-label">Question {state.question + 1} of {total}</p>
            <p className="mt-2 font-display text-[19px] leading-snug">{q.question}</p>
            <div className="mt-3 space-y-2.5">
              {(['A', 'B', 'C', 'D'] as const).map((letter) => {
                const mark = state.phase !== 'feedback' ? 'open' : letter === q.answer ? 'right' : letter === state.picked ? 'wrong' : 'open'
                return (
                  <button
                    key={letter}
                    type="button"
                    className="class-option press"
                    data-mark={mark}
                    disabled={state.phase !== 'ask' || !myTurn}
                    onClick={() => send({ type: 'answer', device, letter })}
                  >
                    <b>{letter}</b>
                    {q.options[letter]}
                  </button>
                )
              })}
            </div>
            {state.phase === 'ask' && !myTurn && <p className="mt-3 text-center text-[13px] text-ink-muted">Waiting for {turn?.name}…</p>}
            <button type="button" onClick={() => send({ type: 'next' })} className={state.phase === 'feedback' ? 'class-go press mt-4' : 'class-second press mt-4'}>
              {state.phase === 'feedback' ? (state.question + 1 < total ? 'Next person' : 'See how we did') : 'Skip this one'}
            </button>
          </section>
        )}

        {state.phase === 'recap' && (
          <section className="mt-5">
            <StreakPop />
            <ol className="space-y-2.5">
              {[...state.students].sort((a, b) => b.score - a.score).map((s, i) => (
                <li key={s.id} className="sticker class-result" style={{ '--sticker': i === 0 ? '#f2c14e' : '#a9d5b5' } as React.CSSProperties}>
                  {i === 0 ? <Crown /> : <span className="w-[34px] text-center font-display text-[20px]">{i + 1}</span>}
                  <Avatar name={s.name} size={38} color={colorForName(s.name)} />
                  <span className="min-w-0 flex-1 truncate font-semibold">{s.name}</span>
                  <b className="tnum">{s.score} of {s.asked}</b>
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => send({ type: 'again' })} className="class-go press mt-5">Run it again</button>
          </section>
        )}
      </div>
    </main>
  )
}
