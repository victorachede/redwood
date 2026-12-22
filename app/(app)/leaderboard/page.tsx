'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { BarsIcon, Lock } from '@/components/icons'
import { Medal, Crown } from '@/components/ui/Medal'
import { leagueFor, nextLeague } from '@/app/lib/leagues'
import { SUBJECTS, type SubjectId } from '@/app/lib/subjects'
import { StreakFlame } from '@/components/StreakFlame'
import { AppHeader } from '@/components/ui/AppHeader'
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

type Tab = 'all' | 'flames' | SubjectId
type Row = { rank: number; userId: string; name: string; avatarColor: string | null; isMe: boolean; score: number; sub: string; streak: number }

const PODIUM = ['#f2c14e', '#b9c4cf', '#e9a06b']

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
    <main className="bg-paper text-ink">
      <AppHeader title="Leaderboard" back="/dashboard" />

      <div className="mx-auto max-w-2xl px-4 pb-6 pt-6">
        {/* ── Your league this week ───────────────────────────────────── */}
        <header className="league-card sticker mb-6" style={{ '--sticker': league.colour, background: league.tint } as React.CSSProperties}>
          <Medal league={league} size={78} />
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.12em]">
              {days} {days === 1 ? 'day' : 'days'} left this week
            </p>
            <h2 className="font-display text-[28px] font-extrabold leading-tight">{league.name} league</h2>
            <p className="text-[13.5px] leading-snug">
              {next ? `${next.needed} more right answers to reach ${next.league.name}.` : 'Top league. Hold it till Monday.'}
            </p>
            {next && (
              <span className="league-bar" aria-hidden>
                <i style={{ width: `${Math.round(((myScore - league.min) / (next.league.min - league.min)) * 100)}%` }} />
              </span>
            )}
          </div>
        </header>

        {/* ── Join ─────────────────────────────────────────────────────── */}
        {!optedIn && (
          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 shrink-0" style={{ color: 'var(--streak)' }}>
                <BarsIcon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] font-medium text-ink">
                  {joinable ? 'You are not on the board' : 'Sign in to join the board'}
                </p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
                  {joinable
                    ? 'Students see your first name, streak and scores, never your school, email or photo. Leave any time and you disappear.'
                    : 'The board ranks accounts, so your work follows you between devices.'}
                </p>
                {joinable ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOptedIn(true)
                      setOpted(true)
                      void fetchBoard().then((r) => r && setRows(r))
                    }}
                    className="press mt-4 rounded-full bg-primary px-5 py-2.5 text-[13.5px] font-semibold text-on-primary"
                  >
                    Join the board
                  </button>
                ) : (
                  <Link
                    href="/signup"
                    className="press mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-[13.5px] font-semibold text-on-primary no-underline"
                  >
                    Create an account
                  </Link>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── Boards ───────────────────────────────────────────────────── */}
        <div className="board-tabs" role="group" aria-label="Board">
          {[{ id: 'all', name: 'All subjects' }, { id: 'flames', name: 'Flames' }, ...SUBJECTS].map((t) => (
            <button
              key={t.id}
              type="button"
              className="spot-chip press"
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
          <Link href={`/u/${rival.userId}`} className="rival sticker press">
            <Avatar name={rival.name} size={36} color={rival.avatarColor ?? colorForName(rival.name)} />
            <span>
              <b>{rival.score - myRow.score + 1} more to pass {rival.name}</b>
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
          <div className="mt-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/trophy.svg" alt="" className="mx-auto h-[150px]" />
            <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
              {unreachable
                ? 'Could not reach the board just now. Your practice still counts.'
                : tab === 'flames'
                  ? 'No flames on the board yet. Light yours.'
                  : 'The top spot is empty. Take it.'}
            </p>
          </div>
        ) : (
          <>
            <ol className="podium">
              {[1, 0, 2].map((i) => {
                const r = list[i]
                return (
                  <li key={i} data-place={i + 1}>
                    {r ? (
                      <Link href={`/u/${r.userId}`} className="press">
                        {i === 0 && <Crown />}
                        <Avatar name={r.name} size={i === 0 ? 68 : 54} color={r.avatarColor ?? colorForName(r.name)} />
                        <span className="podium-name">{r.isMe ? 'You' : r.name}</span>
                      </Link>
                    ) : (
                      <span className="podium-name text-ink-faint">Open</span>
                    )}
                    <div className="podium-block" style={{ background: PODIUM[i] }}>
                      <b>{i + 1}</b>
                      {r && <span className="tnum">{r.score}</span>}
                    </div>
                  </li>
                )
              })}
            </ol>

            <ul className="mt-4 space-y-2">
              {list.slice(3).map((r) => (
                <li key={r.userId}>
                  <Link href={`/u/${r.userId}`} className="board-row press" data-me={r.isMe}>
                    <span className="tnum w-7 shrink-0 text-center font-display text-[18px] font-bold">{r.rank}</span>
                    <Avatar name={r.name} size={36} color={r.avatarColor ?? colorForName(r.name)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14.5px] font-semibold">{r.isMe ? 'You' : r.name}</span>
                      <span className="flex items-center gap-2 text-[12px] text-ink-muted">
                        <span className="tnum">{r.sub}</span>
                        {tab !== 'flames' && r.streak > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <StreakFlame lit size={11} face={false} />
                            <span className="tnum">{r.streak}</span>
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="tnum shrink-0 font-display text-[20px] font-bold">{r.score}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        {optedIn && !me && !loading && (
          <Link
            href="/practice/mathematics"
            className="press mt-4 block rounded-full bg-primary py-3.5 text-center text-[15px] font-semibold text-on-primary no-underline"
          >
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
            className="press mt-6 flex items-center gap-2 text-[13px] font-medium text-ink-muted"
          >
            <Lock className="h-3.5 w-3.5" />
            Leave the board
          </button>
        )}

        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-faint">
          Weekly score is the number of questions you answered correctly since Monday.
        </p>
      </div>
    </main>
  )
}
