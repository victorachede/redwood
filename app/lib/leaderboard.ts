/**
 * Weekly leaderboard.
 *
 * All the rules live in Postgres (see the leaderboard_week migration) rather
 * than here, because a score the client computes is a score the client can
 * make up. This module only fetches and caches.
 */

import { createBrowserClient, isCloudConfigured } from '@/app/lib/backend'
import { getSession } from '@/app/lib/auth'
import type { CompareRow } from '@/app/lib/compare'
import { readLocal, writeLocal, isCloud, push, db } from '@/app/lib/sync'

const CACHE = 'ewin-leaderboard-v1'
const OPT_IN = 'ewin-leaderboard-optin-v1'

export type LeaderboardRow = {
  rank: number
  userId: string
  avatarColor: string | null
  name: string
  correct: number
  total: number
  accuracy: number
  streak: number
  isMe: boolean
}

/** Monday in Lagos, matching the week the database ranks on. */
export function weekStart(): Date {
  const now = new Date()
  const lagos = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Lagos' }))
  // getDay(): 0 Sun … 6 Sat. Monday is the start, so Sunday counts back six.
  const back = (lagos.getDay() + 6) % 7
  lagos.setDate(lagos.getDate() - back)
  lagos.setHours(0, 0, 0, 0)
  return lagos
}

export function daysLeftInWeek(): number {
  const end = weekStart()
  end.setDate(end.getDate() + 7)
  return Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86400000))
}

export function cachedBoard(): LeaderboardRow[] {
  return readLocal<LeaderboardRow[]>(CACHE, [])
}

/**
 * Returns null when the board could not be reached, and [] only when it was
 * genuinely empty.
 *
 * The distinction is the difference between "nobody has played yet, be first"
 * and "you are offline" — telling a student the first when the truth is the
 * second is a small lie the UI has no business telling.
 */
export async function fetchBoard(subject: string | null = null, limit = 50): Promise<LeaderboardRow[] | null> {
  if (!isCloudConfigured) return null
  const sb = createBrowserClient()
  if (!sb) return null

  const { data, error } = await sb.rpc('board_week', { subject, limit_n: limit })
  if (error || !data) return null

  const rows: LeaderboardRow[] = data.map((r) => ({
    rank: Number(r.rank),
    userId: r.user_id,
    avatarColor: r.avatar_color,
    name: r.display_name,
    correct: Number(r.correct),
    total: Number(r.total),
    accuracy: r.total ? Math.round((100 * Number(r.correct)) / Number(r.total)) : 0,
    streak: Number(r.streak ?? 0),
    isMe: Boolean(r.is_me),
  }))

  // Today reads the cached rank, which is always the all-subjects one.
  if (!subject) writeLocal(CACHE, rows)
  return rows
}

export type FlameRow = { rank: number; userId: string; name: string; avatarColor: string | null; streak: number; isMe: boolean }

export async function fetchFlames(limit = 50): Promise<FlameRow[] | null> {
  const sb = isCloudConfigured ? createBrowserClient() : null
  if (!sb) return null
  const { data, error } = await sb.rpc('board_flames', { limit_n: limit })
  if (error || !data) return null
  return data.map((r) => ({
    rank: Number(r.rank),
    userId: r.user_id,
    name: r.display_name,
    avatarColor: r.avatar_color,
    streak: Number(r.streak),
    isMe: Boolean(r.is_me),
  }))
}

export type StudentProfile = {
  name: string
  avatarColor: string | null
  streak: number
  weekCorrect: number
  allCorrect: number
  allTotal: number
  joined: string
  onBoard: boolean
  isMe: boolean
}

/** 'private' covers both "does not exist" and "has not joined the board". */
export async function fetchProfile(id: string): Promise<StudentProfile | 'private' | null> {
  const sb = isCloudConfigured ? createBrowserClient() : null
  if (!sb) return null
  if (!/^[0-9a-f-]{36}$/i.test(id)) return 'private'
  const { data, error } = await sb.rpc('student_profile', { uid: id })
  if (error || !data) return null
  const r = data[0]
  if (!r) return 'private'
  return {
    name: r.display_name,
    avatarColor: r.avatar_color,
    streak: Number(r.streak),
    weekCorrect: Number(r.week_correct),
    allCorrect: Number(r.all_correct),
    allTotal: Number(r.all_total),
    joined: r.joined,
    onBoard: Boolean(r.on_board),
    isMe: Boolean(r.is_me),
  }
}

/** Null when it could not be fetched, so the page never draws an empty graph as fact. */
export async function fetchCompare(id: string): Promise<CompareRow[] | null> {
  const sb = isCloudConfigured ? createBrowserClient() : null
  if (!sb || !/^[0-9a-f-]{36}$/i.test(id)) return null
  const { data, error } = await sb.rpc('student_compare', { uid: id })
  if (error || !data) return null
  return data.map((r) => ({
    day: String(r.day).slice(0, 10),
    subjectId: r.subject_id,
    theirs: Boolean(r.is_theirs),
    correct: Number(r.correct),
    total: Number(r.total),
  }))
}

/* ── Opt-in ───────────────────────────────────────────────────────────── */

export function isOptedIn(): boolean {
  return readLocal<boolean>(OPT_IN, false)
}

/**
 * Opting in is the only way a student's name reaches anyone else's screen, so
 * it defaults to off and stays a single explicit switch rather than something
 * buried in a settings sub-page.
 */
export function setOptedIn(on: boolean) {
  writeLocal(OPT_IN, on)
  push('leaderboard opt-in', () =>
    db()!
      .from('profiles')
      .update({ leaderboard_opt_in: on })
      .eq('id', getSession()!.id),
  )
}

export async function hydrateOptInFromCloud(): Promise<void> {
  if (!isCloud()) return
  const sb = db()
  if (!sb) return
  const { data } = await sb
    .from('profiles')
    .select('leaderboard_opt_in')
    .eq('id', getSession()!.id)
    .maybeSingle()
  if (data) writeLocal(OPT_IN, Boolean(data.leaderboard_opt_in))
}

/** The board needs an account: there is no way to rank an anonymous device. */
export function canJoin(): boolean {
  return isCloud()
}
