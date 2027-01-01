'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Lock } from '@/components/icons'
import { Medal } from '@/components/ui/Medal'
import { LEAGUES } from '@/app/lib/leagues'
import { SUBJECTS, type SubjectId } from '@/app/lib/subjects'
import { Avatar } from '@/components/ui/Avatar'
import { colorForName } from '@/app/lib/avatar'
import {
  cachedBoard,
  fetchBoard,
  fetchFlames,
  isOptedIn,
  setOptedIn,
  canJoin,
  daysLeftInWeek,
  type LeaderboardRow,
} from '@/app/lib/leaderboard'
import { onSync } from '@/app/lib/sync'
import '@/components/screens.css'
import { Ink } from '@/components/Ink'
import '@/components/pick.css'
import '@/components/last.css'

type Tab = 'all' | 'flames' | SubjectId
/** First wears gold, second silver, third bronze; drawn second, first, third. */
const PLACES = [
  { place: 2, league: LEAGUES[1] },
  { place: 1, league: LEAGUES[2] },
  { place: 3, league: LEAGUES[0] },
]

type Row = { rank: number; userId: string; name: string; avatarColor: string | null; isMe: boolean; score: number; sub: string; streak: number }

/**
 * The weekly board.
 *
 * Deliberately ranked on this week only. An all-time board would mean anyone
 * joining later is permanently invisible behind whoever was early, which is
 * the thing that makes a leaderboard discouraging rather than motivating —
 * and this app's whole argument is that showing up again tomorrow is what
 * works. Every Monday, everyone is level.
 *
 * A student appears only if they switched it on, and only their display name
 * leaves their device. They are fourteen to eighteen; that is not a default
 * anyone else gets to pick for them.
 */
export default function LeaderboardPage() {
  const [tab, setTab] = useState<Tab>('all')
  const [shownRows, setShownRows] = useState<Row[] | null>(null)
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [optedIn, setOpted] = useState(false)
  const [joinable, setJoinable] = useState(true)
  const [loading, setLoading] = useState(true)
  const [unreachable, setUnreachable] = useState(false)
  const [days, setDays] = useState(7)
  
  useEffect(() => {
    const load = () => {
      setRows(cachedBoard())
      setOpted(isOptedIn())
      setJoinable(canJoin())
      setDays(daysLeftInWeek())
      void fetchBoard().then((r) => {
        if (r === null) setUnreachable(true)
        else {
          setUnreachable(false)
          setRows(r)
        }
        setLoading(false)
      })
    }
    load()
    return onSync(load)
  }, [])

  const me = rows.find((r) => r.isMe)

  // The list under the tabs. The all-subjects rows above also drive "your week".
  useEffect(() => {
    let live = true
    const work = (r: LeaderboardRow[] | null): Row[] | null =>
      r && r.map((x) => ({ ...x, score: x.correct, sub: `${x.accuracy}% of ${x.total}` }))
    const run =
      tab === 'flames'
        ? fetchFlames().then((r) => r && r.map((x) => ({ ...x, score: x.streak, sub: 'days in a row' })))
        : fetchBoard(tab === 'all' ? null : tab).then(work)
    void run.then((r) => {
      if (live) setShownRows(r ?? [])
    })
    return () => {
      live = false
    }
  }, [tab, optedIn])

  const list = shownRows ?? []
  const myRow = list.find((r) => r.isMe)
  // The person directly above, for a target worth chasing.
  const rival = myRow ? [...list].reverse().find((r) => r.score > myRow.score) : undefined
  // A right answer is worth 10 XP. The flames board counts days instead.
  const flames = tab === 'flames'
  const points = (n: number) => (flames ? `${n} ${n === 1 ? 'day' : 'days'}` : `${n * 10} XP`)

  return (
    <main className="lb">
      <div className="lb-in">
        <div className="lz-bar">
          <Link href="/dashboard" className="pk-back press" aria-label="Back">
            <Ink name="back" />
          </Link>
        </div>
        <h1 className="lz-h">
          This week&rsquo;s <em>race.</em>
        </h1>
        <p className="lb-days">
          {days} {days === 1 ? 'day' : 'days'} left
        </p>

        {/* Three medals. They belong to whoever is ahead right now. */}
        <ol className="lb-medals" aria-label="Medals">
          {PLACES.map(({ place, league }) => {
            const r = list[place - 1]
            const inner = (
              <>
                <Medal league={league} place={place} size={place === 1 ? 138 : 100} className={r ? 'lb-swing' : 'lb-unwon'} />
                {r && <Avatar name={r.name} size={place === 1 ? 52 : 42} color={r.avatarColor ?? colorForName(r.name)} />}
                <span>{r ? (r.isMe ? 'You' : r.name) : 'Up for grabs'}</span>
                {r && <b className="tnum">{points(r.score)}</b>}
              </>
            )
            return (
              <li key={place} data-place={place}>
                {r ? (
                  <Link href={`/u/${r.userId}`} className="press">
                    {inner}
                  </Link>
                ) : (
                  <div>{inner}</div>
                )}
              </li>
            )
          })}
        </ol>
        <p className="lb-rule">{unreachable ? 'Could not reach the board just now.' : 'No medal is yours to keep. Relax and someone takes it.'}</p>

        {rival && myRow && (
          <Link href={`/u/${rival.userId}`} className="lb-rival press">
            <Avatar name={rival.name} size={36} color={rival.avatarColor ?? colorForName(rival.name)} />
            <span>
              <b>
                {points(rival.score - myRow.score + 1)} more to {rival.rank <= 3 ? 'take the medal from' : 'pass'} {rival.name}
              </b>
              You are #{myRow.rank}
            </span>
          </Link>
        )}

        <div className="lb-tabs" role="group" aria-label="Board">
          {[{ id: 'all', name: 'All subjects' }, { id: 'flames', name: 'Flames' }, ...SUBJECTS].map((t) => (
            <button
              key={t.id}
              type="button"
              className="press"
              aria-pressed={tab === t.id}
              onClick={() => {
                if (tab === t.id) return
                setShownRows(null)
                setTab(t.id as Tab)
              }}
            >
              {t.name}
            </button>
          ))}
        </div>

        {shownRows === null ? (
          <ul className="mt-4 space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="skeleton h-[62px] rounded-full" />
            ))}
          </ul>
        ) : (
          list.length > 3 && (
            <ul className="lb-list">
              {list.slice(3).map((r) => (
                <li key={r.userId}>
                  <Link href={`/u/${r.userId}`} data-me={r.isMe}>
                    <span className="tnum">{r.rank}</span>
                    <Avatar name={r.name} size={38} color={r.avatarColor ?? colorForName(r.name)} />
                    <span className="lb-who">
                      {r.isMe ? 'You' : r.name}
                      {!flames && r.streak > 0 && <small>{r.streak} day streak</small>}
                    </span>
                    <b className="tnum">{points(r.score)}</b>
                  </Link>
                </li>
              ))}
            </ul>
          )
        )}

        {!optedIn && (
          <section className="lb-join">
            <p>
              {joinable
                ? 'Students see your first name, streak, scores and daily progress, never your school, email or photo. Leave any time and you disappear.'
                : 'Make an account to join the board.'}
            </p>
            {joinable ? (
              <button
                type="button"
                onClick={() => {
                  setOptedIn(true)
                  setOpted(true)
                  void fetchBoard().then((r) => r && setRows(r))
                }}
                className="cs-go press"
              >
                Join the board
              </button>
            ) : (
              <Link href="/signup" className="cs-go press">
                Create an account
              </Link>
            )}
          </section>
        )}

        {optedIn && !me && !loading && (
          <Link href="/practice/mathematics" className="cs-go press">
            Answer questions to get on the board
          </Link>
        )}

        {optedIn && (
          <button
            type="button"
            onClick={() => {
              setOptedIn(false)
              setOpted(false)
              void fetchBoard().then((r) => r && setRows(r))
            }}
            className="lb-leave press"
          >
            <Lock className="h-3.5 w-3.5" />
            Leave the board
          </button>
        )}

        <p className="lb-note">Each right answer is 10 XP. It starts again every Monday.</p>
      </div>
    </main>
  )
}
