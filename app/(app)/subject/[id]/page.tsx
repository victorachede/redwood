'use client'

import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { SUBJECTS, getSubject } from '@/app/lib/subjects'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import { StreakPill } from '@/components/StreakPill'
import { ArrowLeft } from '@/components/icons'
import { defaultTeacher, teacherFor } from '@/app/lib/cast'
import { getStreakInfo, loadSessions, type SessionRecord } from '@/app/lib/progress'
import { openAssignments, type Assignment } from '@/app/lib/assignments'
import { reopenWork } from '@/app/lib/workGate'
import { loadNextClass, type NextClass } from '@/app/lib/classSchedule'
import { onSync } from '@/app/lib/sync'
import '@/components/pick.css'

/** One subject: its drawing, the next lesson, and practice. */
export default function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const subject = getSubject(id)
  const [streak, setStreak] = useState(0)
  const [last, setLast] = useState<SessionRecord | null>(null)
  const [work, setWork] = useState<Assignment[]>([])
  const [nextClass, setNextClass] = useState<NextClass | null>(null)
  const [teacher, setTeacher] = useState(() => defaultTeacher(id))

  useEffect(() => {
    const load = () => {
      setStreak(getStreakInfo().count)
      setLast(loadSessions().find((s) => s.subjectId === id) ?? null)
      setWork(openAssignments().filter((a) => a.subjectId === id))
      const next = loadNextClass()
      setNextClass(next?.subjectId === id ? next : null)
      setTeacher(teacherFor(id))
    }
    // Browser storage, read after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
    return onSync(load)
  }, [id])

  if (!subject) {
    return (
      <main className="pk">
        <div className="pk-in">
          <h1>
            No such <em>subject.</em>
          </h1>
          <Link href="/dashboard" className="pk-go">
            Back to Today
          </Link>
        </div>
      </main>
    )
  }

  const n = SUBJECTS.findIndex((s) => s.id === id)
  const short = id === 'mathematics' ? 'Maths' : subject.name

  return (
    <main className="pk min-h-dvh">
      <div className="pk-in">
        <header className="pk-bar">
          <Link href="/dashboard" aria-label="Back to Today" className="pk-back press">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <span className="pk-right">
            <StreakPill days={streak} />
          </span>
        </header>

        <h1>
          {short}
          <em>.</em>
        </h1>
        <SubjectDrawing n={n} className="pk-hero" />
        <p className="pk-topic">{last ? last.topic : 'Your first lesson'}</p>
        <p className="pk-sub">
          with {teacher.name}
          {nextClass &&
            ` · next class ${new Date(nextClass.at).toLocaleString('en-NG', { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`}
        </p>

        {work.slice(0, 2).map((a) => (
          <button key={a.id} type="button" onClick={() => reopenWork(a)} className="pk-go pk-work press">
            Do your {a.kind}
          </button>
        ))}
        <Link href={`/learn/${id}`} className="pk-go press">
          {last ? 'Continue lesson' : 'Start lesson'}
        </Link>
        <Link href={`/practice/${id}`} className="pk-go pk-alt press">
          Practise questions
        </Link>
        <Link href={`/call/${id}`} className="pk-foot">
          Call {teacher.name}
        </Link>
      </div>
    </main>
  )
}
