'use client'

import { Loader } from '@/components/Loader'
import Link from 'next/link'
import { use, useEffect, useState } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { Ink } from '@/components/Ink'
import { CompareGraph } from '@/components/CompareGraph'
import { colorForName } from '@/app/lib/avatar'
import { getSession } from '@/app/lib/auth'
import { accuracy, bySubject, lagosToday, lastDays, running, XP_PER_ANSWER, type CompareRow } from '@/app/lib/compare'
import { fetchCompare, fetchProfile, type StudentProfile } from '@/app/lib/leaderboard'
import { getSubject } from '@/app/lib/subjects'
import '@/components/pick.css'
import '@/components/last.css'
import '@/components/versus.css'

const THEIRS = '#e0603a'
const MINE = '#2f5fb3'

type Data = {
  them: StudentProfile | 'private' | null
  me: StudentProfile | null
  rows: CompareRow[] | null
}

function Face({ p, name }: { p: StudentProfile; name: string }) {
  return (
    <figure>
      <Avatar name={p.name} size={82} color={p.avatarColor ?? colorForName(p.name)} />
      <figcaption>{name}</figcaption>
    </figure>
  )
}

/** Another student's page: how they are doing, beside how you are. */
export default function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [data, setData] = useState<Data | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let live = true
    const mine = getSession()?.id
    void Promise.all([fetchProfile(id), mine && mine !== id ? fetchProfile(mine) : null, fetchCompare(id)]).then(([them, me, rows]) => {
      if (live) setData({ them, me: typeof me === 'object' ? me : null, rows })
    })
    return () => {
      live = false
    }
  }, [id])

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: 'My EWIN flame', url })
      else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // Closing the share sheet is not an error.
    }
  }

  const them = data && typeof data.them === 'object' ? data.them : null
  const me = them && !them.isMe ? (data?.me ?? null) : null
  const rows = data?.rows ?? null
  const days = lastDays(lagosToday())

  const gap = them && me ? (me.weekCorrect - them.weekCorrect) * XP_PER_ANSWER : 0
  const stats = them
    ? [
        { label: 'XP this week', mine: me ? me.weekCorrect * XP_PER_ANSWER : null, theirs: them.weekCorrect * XP_PER_ANSWER, unit: '' },
        { label: 'Day streak', mine: me ? me.streak : null, theirs: them.streak, unit: '' },
        { label: 'Accuracy, 14 days', mine: rows ? accuracy(rows, false) : null, theirs: rows ? accuracy(rows, true) : null, unit: '%' },
        { label: 'XP in all', mine: me ? me.allCorrect * XP_PER_ANSWER : null, theirs: them.allCorrect * XP_PER_ANSWER, unit: '' },
      ]
    : []

  const lines = them
    ? [
        // On your own page both lines would be you, so there is only one.
        ...(them.isMe ? [] : [{ name: 'You', colour: MINE, values: running(rows ?? [], days, false) }]),
        { name: them.isMe ? 'You' : them.name, colour: them.isMe ? MINE : THEIRS, values: running(rows ?? [], days, true) },
      ]
    : []
  const subjects = rows ? bySubject(rows) : []

  return (
    <main className="min-h-dvh bg-paper text-ink">
      <div className="mx-auto max-w-md px-5 pb-10">
        <div className="lz-bar">
          <Link href="/leaderboard" className="pk-back press" aria-label="Back">
            <Ink name="back" />
          </Link>
        </div>

        {!data && <Loader />}

        {data && !them && (
          <p className="lz-sub">{data.them === null ? 'Could not load this profile just now.' : 'This student keeps their profile private.'}</p>
        )}

        {them && (
          <>
            <h1 className="lz-h">
              {them.isMe ? (
                <>
                  Your <em>record.</em>
                </>
              ) : (
                <>
                  You vs <em>{them.name}.</em>
                </>
              )}
            </h1>
            <div className="vs-faces">
              {me && (
                <>
                  <Face p={me} name="You" />
                  <svg viewBox="0 0 54 84" className="vs-bolt" aria-hidden>
                    <path d="M34 4L10 46H26L18 80L46 34H29Z" fill="#ffcb45" stroke="#161613" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                </>
              )}
              <Face p={them} name={them.isMe ? 'You' : them.name} />
            </div>
            {me && (
              <p className="lz-sub mt-3">
                {gap === 0 ? 'Level this week.' : gap > 0 ? `You are ${gap} XP ahead this week.` : `${them.name} is ${-gap} XP ahead this week.`}
              </p>
            )}

            <ul className="vs-stats">
              {stats.map((s) => (
                <li key={s.label}>
                  {me ? (
                    <b className="tnum" data-win={s.mine !== null && s.theirs !== null && s.mine > s.theirs ? '' : undefined}>
                      {s.mine === null ? '–' : `${s.mine}${s.unit}`}
                    </b>
                  ) : (
                    <span />
                  )}
                  <span>{s.label}</span>
                  <b className="tnum" data-win={me && s.mine !== null && s.theirs !== null && s.theirs > s.mine ? '' : undefined}>
                    {s.theirs === null ? '–' : `${s.theirs}${s.unit}`}
                  </b>
                </li>
              ))}
            </ul>

            <h2 className="vs-head">Last 14 days</h2>
            {rows ? <CompareGraph days={days} lines={lines} /> : <p className="lz-sub mt-3">The graph could not be loaded just now.</p>}

            {me && subjects.length > 0 && (
              <>
                <h2 className="vs-head">Subject by subject</h2>
                <ul className="vs-stats">
                  {subjects.map((s) => (
                    <li key={s.subjectId}>
                      <b className="tnum" data-win={s.mine > s.theirs ? '' : undefined}>
                        {s.mine}
                      </b>
                      <span>{getSubject(s.subjectId)?.name ?? s.subjectId}</span>
                      <b className="tnum" data-win={s.theirs > s.mine ? '' : undefined}>
                        {s.theirs}
                      </b>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {!them.isMe && (
              <Link href="/practice/mathematics" className="pk-go press mt-8">
                Go and earn XP
              </Link>
            )}
            {them.isMe && !them.onBoard && (
              <p className="lz-sub mt-6">
                Only you can see this. <Link href="/leaderboard" className="font-semibold text-primary">Join the board</Link> to show it to others.
              </p>
            )}
            {them.isMe && them.onBoard && (
              <button type="button" onClick={share} className="pk-go press mt-8">
                {copied ? 'Link copied' : 'Share my profile'}
              </button>
            )}
          </>
        )}
      </div>
    </main>
  )
}
