/** Turning answer rows into the two lines and the subject scores on a profile. */

export type CompareRow = { day: string; subjectId: string; theirs: boolean; correct: number; total: number }

export const XP_PER_ANSWER = 10
export const DAYS = 14

/** Today's date in Lagos, which is the day the database counts by. */
export function lagosToday(now = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })
}

export function lastDays(today: string, n = DAYS): string[] {
  const end = Date.parse(`${today}T00:00:00Z`)
  return Array.from({ length: n }, (_, i) => new Date(end - (n - 1 - i) * 86400000).toISOString().slice(0, 10))
}

/** XP built up over the days, one number per day. */
export function running(rows: CompareRow[], days: string[], theirs: boolean): number[] {
  let sum = 0
  return days.map((day) => {
    for (const r of rows) if (r.theirs === theirs && r.day === day) sum += r.correct * XP_PER_ANSWER
    return sum
  })
}

export function bySubject(rows: CompareRow[]): { subjectId: string; mine: number; theirs: number }[] {
  const out = new Map<string, { subjectId: string; mine: number; theirs: number }>()
  for (const r of rows) {
    const s = out.get(r.subjectId) ?? { subjectId: r.subjectId, mine: 0, theirs: 0 }
    s[r.theirs ? 'theirs' : 'mine'] += r.correct * XP_PER_ANSWER
    out.set(r.subjectId, s)
  }
  return [...out.values()].sort((a, b) => b.mine + b.theirs - (a.mine + a.theirs))
}

export function accuracy(rows: CompareRow[], theirs: boolean): number | null {
  let c = 0
  let t = 0
  for (const r of rows) {
    if (r.theirs !== theirs) continue
    c += r.correct
    t += r.total
  }
  return t ? Math.round((100 * c) / t) : null
}
