'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SUBJECTS } from '@/app/lib/subjects'
import { Wordmark } from '@/components/Mark'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import { StreakPill } from '@/components/StreakPill'
import { Avatar } from '@/components/ui/Avatar'
import { StreakPop } from '@/components/StreakPop'
import { MilestonePopup, useMilestoneCheck } from '@/components/MilestonePopup'
import { InstallPrompt } from '@/components/InstallPrompt'
import { getStreakInfo, loadSessions, hydrateProgressFromCloud } from '@/app/lib/progress'
import { getSession, type LocalUser } from '@/app/lib/auth'
import { openAssignments } from '@/app/lib/assignments'
import { onSync } from '@/app/lib/sync'
import '@/components/pick.css'

/** Today asks one thing: which subject. */
export default function TodayPage() {
  const [user, setUser] = useState<LocalUser | null>(null)
  const [streak, setStreak] = useState(0)
  const [last, setLast] = useState<string | null>(null)
  const [due, setDue] = useState<string[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const load = () => {
      setStreak(getStreakInfo().count)
      setLast(loadSessions()[0]?.subjectId ?? null)
      setDue(openAssignments().flatMap((a) => (a.subjectId ? [a.subjectId] : [])))
    }
    load()
    // Everything here lives in browser storage, which the server render cannot
    // see, so it is read once after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUser(getSession())
    setReady(true)
    void hydrateProgressFromCloud().then(load)
    return onSync(load)
  }, [])

  const { current: milestone, dismiss } = useMilestoneCheck(`${ready}-${streak}`)

  // The subjects in their bag, in the order they chose them, plus any other
  // with classwork waiting so it is never out of reach.
  const chosen = user?.focusSubjects?.length ? user.focusSubjects : SUBJECTS.map((s) => s.id)
  const bag = [...new Set([...chosen, ...due, ...(last ? [last] : [])])]
    .map((id) => SUBJECTS.findIndex((s) => s.id === id))
    .filter((n) => n >= 0)

  return (
    <main className="pk">
      <StreakPop />
      {milestone && <MilestonePopup milestone={milestone} onDismiss={dismiss} />}
      <div className="pk-in">
        <header className="pk-bar">
          <Wordmark size={30} />
          <span className="pk-right">
            <StreakPill days={streak} />
            {user && (
              <Link href="/settings" aria-label="Your profile" className="pk-me press">
                <Avatar name={user.displayName} size={40} />
              </Link>
            )}
          </span>
        </header>

        <h1>
          Pick <em>one.</em>
        </h1>
        <ul className="pk-grid">
          {ready &&
            bag.map((n) => {
              const s = SUBJECTS[n]
              return (
                <li key={s.id}>
                  <Link href={`/subject/${s.id}`} className="press">
                    <SubjectDrawing n={n} className="pk-art" />
                    <span className="block">{s.name}</span>
                    {due.includes(s.id) ? (
                      <span className="pk-tag pk-due">Classwork</span>
                    ) : (
                      last === s.id && <span className="pk-tag">Carry on</span>
                    )}
                  </Link>
                </li>
              )
            })}
        </ul>
        <Link href="/onboarding" className="pk-foot">
          Change subjects
        </Link>
        <InstallPrompt />
      </div>
    </main>
  )
}
