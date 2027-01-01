'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Lock } from '@/components/icons'
import { Medal, Crown } from '@/components/ui/Medal'
import { LEAGUES, leagueFor, nextLeague } from '@/app/lib/leagues'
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
  const myScore = me?.correct ?? 0
  const league = leagueFor(myScore)
  const next = nextLeague(myScore)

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
        <header className="lb-league">
          <span className="lb-medal">
            <Medal league={league} size={210} />
          </span>
          <h2>{league.name} league</h2>
          <span className="lb-days">
            {days} {days === 1 ? 'day' : 'days'} left
          </span>

          {/* How far to the next one: the big number, then the road to it. */}
          {next ? (
            <>
              <p className="lb-need">
                <b className="tnum">{next.needed}</b>
                right answers to {next.league.name}
              </p>
              <div
                className="lb-road"
                role="progressbar"
                aria-label={`Progress to ${next.league.name}`}
                aria-valuemin={league.min}
                aria-valuemax={next.league.min}
                aria-valuenow={myScore}
                style={{ '--at': `${((myScore - league.min) / (next.league.min - league.min)) * 100}%`, '--fill': league.colour } as React.CSSProperties}
              >
                <i />
                <span aria-hidden>
                  <svg viewBox="0 0 26 26" width="26" height="26">
                    <path d="M8 9v3M18 9v3M7 16Q13 22 19 16" fill="none" stroke="#161613" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </span>
                <Medal league={next.league} size={46} />
              </div>
            </>
          ) : (
            <p className="lb-need">Top league. Hold it till Monday.</p>
          )}

          <ol className="lb-ladder" aria-label="Leagues">
            {LEAGUES.map((l) => (
              <li key={l.id} data-reached={myScore >= l.min} data-now={l.id === league.id}>
                <Medal league={l} size={44} />
                {l.name}
              </li>
            ))}
          </ol>
        </header>

        {!optedIn && (
          <section className="lb-join">
            <p>
              {joinable
                ? 'Students see your first name, streak and scores, never your school, email or photo. Leave any time and you disappear.'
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

        {rival && myRow && (
          <Link href={`/u/${rival.userId}`} className="lb-rival press">
            <Avatar name={rival.name} size={36} color={rival.avatarColor ?? colorForName(rival.name)} />
            <span>
              <b>
                {rival.score - myRow.score + 1} more to pass {rival.name}
              </b>
              You are #{myRow.rank}
            </span>
          </Link>
        )}

        {shownRows === null ? (
          <ul className="mt-4 space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="skeleton h-[62px] rounded-2xl" />
            ))}
          </ul>
        ) : list.length === 0 ? (
          <div className="lb-empty">
            <p>
              {unreachable
                ? 'Could not reach the board just now.'
                : tab === 'flames'
                  ? 'No flames yet. Light yours.'
                  : 'The top spot is empty. Take it.'}
            </p>
          </div>
        ) : (
          <>
            <ol className="lb-top">
              {[1, 0, 2].map((i) => {
                const r = list[i]
                return (
                  <li key={i} data-place={i + 1}>
                    {r ? (
                      <Link href={`/u/${r.userId}`} className="press">
                        {i === 0 && <Crown />}
                        <Avatar name={r.name} size={i === 0 ? 68 : 52} color={r.avatarColor ?? colorForName(r.name)} />
                        <span>{r.isMe ? 'You' : r.name}</span>
                        <b className="tnum">{r.score}</b>
                      </Link>
                    ) : (
                      <span>Open</span>
                    )}
                  </li>
                )
              })}
            </ol>

            {list.length > 3 && (
              <ul className="lb-list">
                {list.slice(3).map((r) => (
                  <li key={r.userId}>
                    <Link href={`/u/${r.userId}`} data-me={r.isMe}>
                      <span className="tnum">{r.rank}</span>
                      <Avatar name={r.name} size={36} color={r.avatarColor ?? colorForName(r.name)} />
                      <span className="lb-who">
                        {r.isMe ? 'You' : r.name}
                        <small>
                          {r.sub}
                          {tab !== 'flames' && r.streak > 0 ? ` · ${r.streak} day streak` : ''}
                        </small>
                      </span>
                      <b className="tnum">{r.score}</b>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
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

        <p className="lb-note">Your score is the questions you got right since Monday.</p>
      </div>
    </main>
  )
}
