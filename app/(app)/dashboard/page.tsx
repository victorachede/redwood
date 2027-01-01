'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Gabarito } from 'next/font/google'
import { TickIcon, Phone } from '@/components/icons'
import { SUBJECTS, getSubject } from '@/app/lib/subjects'
import { Wordmark } from '@/components/Mark'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import { StreakFlame } from '@/components/StreakFlame'
import { Avatar } from '@/components/ui/Avatar'
import { Portrait } from '@/components/cast/Portrait'
import { defaultTeacher, getCharacter, teacherFor, type Character } from '@/app/lib/cast'
import { StreakPop } from '@/components/StreakPop'
import { dayKey as studyDay } from '@/app/lib/progress'
import { kemiLine } from '@/app/lib/kemi'
import {
  getStreakInfo,
  loadPractice,
  loadSessions,
  loadMisses,
  loadMastery,
  hydrateProgressFromCloud,
  type PracticeRecord,
  type SessionRecord,
} from '@/app/lib/progress'
import { dueCards } from '@/app/lib/cards'
import { getSession, type LocalUser } from '@/app/lib/auth'
import { loadNextClass, type NextClass } from '@/app/lib/classSchedule'
import { openAssignments, type Assignment } from '@/app/lib/assignments'
import { reopenWork } from '@/app/lib/workGate'
import { cachedBoard, isOptedIn } from '@/app/lib/leaderboard'
import { onSync } from '@/app/lib/sync'
import { MilestonePopup, useMilestoneCheck } from '@/components/MilestonePopup'
import { InstallPrompt } from '@/components/InstallPrompt'
import '@/components/today.css'

const gabarito = Gabarito({ subsets: ['latin'], weight: ['400', '500', '700'] })

/** Behind each subject's drawing, in SUBJECTS order. */
const TINTS = ['#dcebff', '#e8e0ff', '#d6f3e3', '#e9f3c9', '#ffe0d6', '#ffefc0']

/** "Tuesday, 3 September" — the date a student would write in the margin. */
function todayLabel() {
  return new Date().toLocaleDateString('en-NG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function dayKey(d: Date) {
  return d.toISOString().slice(0, 10)
}

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/**
 * The current week's Mon–Sun strip, each day marked studied, today, or
 * unknown. `getStreakInfo` only ever preserves the current unbroken run —
 * there is no per-day log — so a day only reads as studied when it falls
 * inside that run counting back from `last`. Anything the streak can't
 * vouch for renders as a plain dot, not a false "missed".
 */
function useWeekStrip(count: number, last: string | null) {
  return useMemo(() => {
    const today = new Date()
    const monday = new Date(today)
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
    const lastDate = last ? new Date(`${last}T00:00:00`) : null

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const key = dayKey(d)
      const isToday = key === dayKey(today)
      let studied = false
      if (lastDate && count > 0) {
        const diff = Math.round((lastDate.getTime() - d.getTime()) / 86400000)
        studied = diff >= 0 && diff < count
      }
      return { letter: DAY_LETTERS[i], isToday, studied }
    })
  }, [count, last])
}

/** "2 hours ago", "yesterday", "4 days ago". */
function ago(at: number) {
  const mins = Math.round((Date.now() - at) / 60000)
  if (mins < 60) return mins <= 1 ? 'just now' : `${mins} minutes ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return hours === 1 ? 'an hour ago' : `${hours} hours ago`
  const days = Math.round(hours / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`
}

/** Every subject's teacher, from the defaults; the student's own picks are
 *  read from storage after mount so the server and first render agree. */
const DEFAULT_TEACHERS: Record<string, Character> = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, defaultTeacher(s.id)]),
)

const KEMI = getCharacter('kemi')
const CHIDI = getCharacter('chidi')

export default function TodayPage() {
  const [sessions, setSessions] = useState<SessionRecord[]>([])
  const [practice, setPractice] = useState<PracticeRecord[]>([])
  const [streak, setStreak] = useState(0)
  const [streakLast, setStreakLast] = useState<string | null>(null)
  const [due, setDue] = useState(0)
  const [weak, setWeak] = useState<{ subjectId: string; topic: string }[]>([])
  const [user, setUser] = useState<LocalUser | null>(null)
  const [work, setWork] = useState<Assignment[]>([])
  const [rank, setRank] = useState<number | null>(null)
  const [teachers, setTeachers] = useState<Record<string, Character>>(DEFAULT_TEACHERS)
  const [ready, setReady] = useState(false)
  const [nextClass, setNextClass] = useState<NextClass | null>(null)

  useEffect(() => {
    const load = () => {
      setSessions(loadSessions())
      setNextClass(loadNextClass())
      setPractice(loadPractice())
      const info = getStreakInfo()
      setStreak(info.count)
      setStreakLast(info.last)
      setDue(dueCards().length)
      setWork(openAssignments())
      const board = isOptedIn() ? cachedBoard() : []
      setRank(board.find((r) => r.isMe)?.rank ?? null)
      const misses = loadMisses()
      const struggling = loadMastery().filter((m) => m.level === 'struggling')
      const seen = new Set<string>()
      setWeak(
        [
          ...struggling.map((m) => ({ subjectId: m.subjectId, topic: m.topic })),
          ...misses.filter((m) => m.topic).map((m) => ({ subjectId: m.subjectId, topic: m.topic as string })),
        ]
          .filter((w) => {
            const k = `${w.subjectId}:${w.topic}`
            if (seen.has(k)) return false
            seen.add(k)
            return true
          })
          .slice(0, 3),
      )
      setTeachers(Object.fromEntries(SUBJECTS.map((s) => [s.id, teacherFor(s.id)])))
    }
    load()
    // Everything here lives in browser storage, which the server render cannot
    // see, so it is read once after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUser(getSession())
    setReady(true)
    void hydrateProgressFromCloud().then(load)
    // Assignments and cards are pulled by CloudSync in the shell, not here;
    // this re-reads once that lands so Today is not a frame behind.
    return onSync(load)
  }, [])

  const last = sessions[0]
  const week = useWeekStrip(streak, streakLast)

  const practiceBySubject = useMemo(
    () =>
      SUBJECTS.map((s) => {
        const pr = practice.find((p) => p.subjectId === s.id)
        return { subject: s, pct: pr && pr.total ? Math.round((pr.correct / pr.total) * 100) : null, total: pr?.total ?? 0 }
      }),
    [practice],
  )
  const practiced = practiceBySubject.filter((x) => x.pct !== null) as { subject: (typeof SUBJECTS)[number]; pct: number; total: number }[]
  const accuracy = useMemo(() => {
    const correct = practice.reduce((a, p) => a + p.correct, 0)
    const total = practice.reduce((a, p) => a + p.total, 0)
    return total ? Math.round((correct / total) * 100) : null
  }, [practice])
  const answered = practice.reduce((a, p) => a + p.total, 0)

  /** Subjects picked at onboarding surface first; every subject still shows. */
  const orderedSubjects = useMemo(() => {
    const focus = user?.focusSubjects ?? []
    if (focus.length === 0) return SUBJECTS
    return [...SUBJECTS].sort((a, b) => {
      const ai = focus.indexOf(a.id)
      const bi = focus.indexOf(b.id)
      if (ai === -1 && bi === -1) return 0
      if (ai === -1) return 1
      if (bi === -1) return -1
      return ai - bi
    })
  }, [user])

  const todaysSession = sessions.find((s) => dayKey(new Date(s.at)) === dayKey(new Date()))

  /** The one next thing: carry on from the last lesson, or start in the
   *  student's first focus subject. */
  const nextSubjectId = last?.subjectId ?? orderedSubjects[0].id
  const nextSubject = getSubject(nextSubjectId) ?? SUBJECTS[0]
  const nextTeacher = teachers[nextSubjectId] ?? defaultTeacher(nextSubjectId)

  const planCount = work.length + (due > 0 ? 1 : 0) + (todaysSession ? 1 : 0)
  const planDone = todaysSession ? 1 : 0

  const status = (() => {
    const bits: string[] = []
    if (work.length) bits.push(`${plural(work.length, 'piece')} of work due`)
    if (due) bits.push(`${plural(due, 'card')} to review`)
    if (!bits.length) return todaysSession ? 'You’ve studied today. Anything more is a bonus.' : 'Nothing due today. A good day to get ahead.'
    return `You have ${bits.join(' and ')}.`
  })()

  const { current: milestone, dismiss: dismissMilestone } = useMilestoneCheck(`${ready}-${streak}`)

  const drawingOf = (id: string) => SUBJECTS.findIndex((x) => x.id === id)
  const started = streak > 0 || sessions.length > 0 || practice.length > 0

  return (
    <main className={`td ${gabarito.className}`}>
      <StreakPop />
      {milestone && <MilestonePopup milestone={milestone} onDismiss={dismissMilestone} />}

      <div className="td-in">
        <header className="td-bar">
          <span className="td-logo">
            <Wordmark size={30} />
          </span>
          {user && (
            <Link href="/settings" aria-label="Your profile" className="td-me press">
              <Avatar name={user.displayName} size={36} />
            </Link>
          )}
        </header>

        <div className="td-hello">
          <small>{todayLabel()}</small>
          <h2 className="td-hi">
            {greeting()}
            {user && (
              <>
                , <span>{user.displayName.split(' ')[0]}</span>
              </>
            )}
          </h2>
          {ready && (work.length > 0 || due > 0 || todaysSession) && <p className="td-status">{status}</p>}
        </div>

        <div className="td-grid">
          <div className="td-stack">
            {/* The lesson comes first, so its button is there without scrolling. */}
            <section className="td-box td-next" aria-label="Up next">
              <p className="td-eyebrow">Up next · {nextSubject.name}</p>
              <SubjectDrawing key={nextSubjectId} n={drawingOf(nextSubject.id)} />
              <div className="td-panel">
                <div className="td-who">
                  <Portrait character={nextTeacher} className="td-face" />
                  <h3 className="td-topic">{last ? last.topic : 'Your first lesson'}</h3>
                </div>
                <p className="td-desc">
                  {last
                    ? `Last studied ${ago(last.at)}. ${nextTeacher.name} picks up where you stopped.`
                    : `${nextTeacher.name} teaches one idea at a time, then checks you’ve got it.`}
                </p>
                <Link href={`/learn/${nextSubjectId}`} className="td-btn td-btn-main">
                  {last ? 'Continue lesson' : 'Start lesson'}
                </Link>
                <Link href={`/call/${nextSubjectId}`} className="td-btn">
                  <Phone className="h-4 w-4" />
                  Call {nextTeacher.name}
                </Link>
              </div>
            </section>

            {/* Nothing to show a flame for until a first lesson or practice is done. */}
            {ready && started && (
              <section className="td-box td-fire" aria-label="Your streak">
                <div className="td-fire-top">
                  <StreakFlame lit={streak > 0} size={36} />
                  <p>{streak > 0 ? `${streak} day streak` : 'Light your flame'}</p>
                </div>
                <ol className="td-week" aria-label="This week">
                  {week.map((d, i) => (
                    <li key={i} data-today={d.isToday} data-studied={d.studied} aria-label={`${d.letter}${d.studied ? ', studied' : ''}${d.isToday ? ', today' : ''}`}>
                      {d.letter}
                    </li>
                  ))}
                </ol>
                {KEMI && (
                  <div className="td-kemi">
                    <Portrait character={KEMI} className="td-face" />
                    <p>
                      <b>Coach Kemi</b>
                      {kemiLine({ count: streak, last: streakLast, today: studyDay(), hasStudied: sessions.length + practice.length > 0 })}
                    </p>
                  </div>
                )}
              </section>
            )}

            <InstallPrompt />

            {/* ── Today's plan: real work only, never invented counts ───── */}
            {(planCount > 0 || nextClass) && (
              <section aria-labelledby="plan-h">
                <div className="td-head">
                  <h2 id="plan-h" className="td-label">Today&rsquo;s plan</h2>
                  {planCount > 0 && <span className="tnum">{planDone} of {planCount} done</span>}
                </div>
                <ul className="td-box td-items">
                  {nextClass && (
                    <li>
                      <Link href={`/call/${nextClass.subjectId}`} className="td-item">
                        <span>
                          <b>{getSubject(nextClass.subjectId)?.name} class with {nextClass.teacherName}</b>
                          <small>
                            {new Date(nextClass.at).toLocaleString('en-NG', { weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                          </small>
                        </span>
                      </Link>
                    </li>
                  )}
                  {todaysSession && (
                    <li>
                      <div className="td-item">
                        <span className="td-check td-check-done" aria-hidden><TickIcon size={11} /></span>
                        <span>
                          <b className="line-through">{todaysSession.topic}</b>
                          <small>{todaysSession.subjectName} · lesson done</small>
                        </span>
                      </div>
                    </li>
                  )}
                  {work.slice(0, 4).map((a) => {
                    const s = a.subjectId ? getSubject(a.subjectId) : undefined
                    const t = a.subjectId ? teachers[a.subjectId] : undefined
                    return (
                      <li key={a.id}>
                        <button type="button" onClick={() => reopenWork(a)} className="td-item">
                          <span className="td-check" aria-hidden />
                          <span>
                            <b>
                              <span className="capitalize">{a.kind}</span>
                              {a.topic ? ` · ${a.topic}` : ''}
                            </b>
                            <small className="truncate">
                              {a.brief ?? s?.name}
                              {t ? ` · set by ${t.name}` : ''}
                            </small>
                          </span>
                          <span className="td-due">Due</span>
                        </button>
                      </li>
                    )
                  })}
                  {due > 0 && (
                    <li>
                      <Link href="/cards" className="td-item">
                        <span className="td-check" aria-hidden />
                        <span>
                          <b>Review {plural(due, 'study card')}</b>
                          <small>A few minutes, and they stick</small>
                        </span>
                      </Link>
                    </li>
                  )}
                </ul>
              </section>
            )}

            {/* ── What tripped you up ──────────────────────────────────── */}
            {weak.length > 0 && (
              <section aria-labelledby="weak-h">
                <div className="td-head">
                  <h2 id="weak-h" className="td-label">Worth another look</h2>
                </div>
                <ul className="td-box td-items">
                  {weak.map((w, i) => {
                    const s = getSubject(w.subjectId)
                    const t = teachers[w.subjectId]
                    return (
                      <li key={`${w.subjectId}-${w.topic}-${i}`}>
                        <Link href={`/learn/${w.subjectId}?topic=${encodeURIComponent(w.topic)}`} className="td-item">
                          {t && <Portrait character={t} className="td-face" />}
                          <span>
                            <b>{w.topic}</b>
                            <small>
                              {s?.name}
                              {t ? ` · go over it with ${t.name}` : ''}
                            </small>
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}
          </div>

          <div className="td-stack">
            {CHIDI && (
              <Link href="/spot" className="td-box td-spot press">
                <Portrait character={CHIDI} className="td-face" />
                <span>
                  <b>Spot Chidi&rsquo;s mistake</b>
                  <small>He solved it. One line is wrong. Find it.</small>
                </span>
              </Link>
            )}

            <div className="td-duo">
              <Link href="/rooms" className="td-box press" style={{ background: '#ffefc0' }}>
                <svg viewBox="0 0 96 76" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <g className="td-bob">
                    <path d="M8 14q0-7 8-7h34q8 0 8 8v14q0 8-8 8H30L16 48l2-11q-10 0-10-9z" fill="#fff" />
                    <path d="M19 18h28M19 27h17" />
                  </g>
                  <g className="td-bob td-late">
                    <path d="M36 45q0-6 7-6h38q7 0 7 7v8q0 7-7 7h-2l2 9-13-9H43q-7 0-7-7z" fill="#22457f" />
                    <path d="M51 50h.1M62 50h.1M73 50h.1" stroke="#fff" strokeWidth="5" />
                  </g>
                </svg>
                <b>Group class</b>
                <small>Learn with friends</small>
              </Link>
              <Link href="/listen" className="td-box press" style={{ background: '#d6f3e3' }}>
                <svg viewBox="0 0 96 76" fill="none" stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M22 46V35a26 26 0 0 1 52 0v11" />
                  <rect x="14" y="43" width="17" height="27" rx="8" fill="#fff" />
                  <rect x="65" y="43" width="17" height="27" rx="8" fill="#fff" />
                  <path className="td-bob" d="M48 38v24M40 45v10M56 45v10" />
                </svg>
                <b>Listen</b>
                <small>Audio lessons</small>
              </Link>
            </div>

            {/* ── Subjects ─────────────────────────────────────────────── */}
            <section aria-labelledby="subj-h">
              <div className="td-head">
                <h2 id="subj-h" className="td-label">Your subjects</h2>
                <span className="flex gap-4">
                  <Link href="/onboarding">Change subjects</Link>
                  <Link href="/cast">Change teachers</Link>
                </span>
              </div>
              <ul className="td-subjects">
                {orderedSubjects.map((s) => {
                  const done = new Set(sessions.filter((x) => x.subjectId === s.id).map((x) => x.topic)).size
                  const pr = practiceBySubject.find((x) => x.subject.id === s.id)
                  const t = teachers[s.id]
                  const n = drawingOf(s.id)
                  return (
                    <li key={s.id}>
                      <Link href={`/learn/${s.id}`} className="td-box td-subject press">
                        <span className="td-art" style={{ background: TINTS[n] }}>
                          <SubjectDrawing n={n} />
                        </span>
                        <span>
                          <b>{s.name}</b>
                          <small>{done ? `${done} of ${s.topics.length} topics` : `with ${t?.name}`}</small>
                          {done > 0 && (
                            <span className="td-track" aria-hidden>
                              <i style={{ width: `${Math.round((done / s.topics.length) * 100)}%` }} />
                            </span>
                          )}
                        </span>
                        {pr?.pct != null && <span className="td-pct tnum">{pr.pct}%</span>}
                        {t && <Portrait character={t} className="td-face" />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>

            {/* ── Practice accuracy, labelled per subject ──────────────── */}
            {accuracy !== null && (
              <section className="td-box td-acc" aria-labelledby="acc-h">
                <h2 id="acc-h" className="td-label">Practice accuracy</h2>
                <p>
                  <b className="tnum">{accuracy}%</b>
                  across {plural(answered, 'question')}
                </p>
                <ul>
                  {practiced.map(({ subject, pct, total }) => (
                    <li key={subject.id}>
                      <span className="truncate">{subject.name}</span>
                      <span className="td-track" title={`${pct}% of ${total} questions`}>
                        <i style={{ width: `${pct}%` }} />
                      </span>
                      <b className="tnum">{pct}%</b>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
