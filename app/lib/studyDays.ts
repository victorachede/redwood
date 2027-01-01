/** One square per day, laid out like a contribution graph: weeks across, Monday to Sunday down. */

export type Day = { key: string; count: number; level: 0 | 1 | 2 | 3; isToday: boolean; future: boolean }

const DAY_MS = 86400000

/** Days are UTC `YYYY-MM-DD` keys, the same ones the streak is counted in. */
const shift = (key: string, by: number) => new Date(Date.parse(`${key}T00:00:00Z`) + by * DAY_MS).toISOString().slice(0, 10)

/**
 * The logged days, plus what older records can still prove: lessons and
 * practice carry a time, and an unbroken streak means every day in it was
 * studied. Nothing else is filled in.
 */
export function studiedDays(
  log: Record<string, number>,
  times: number[],
  streak: { count: number; last: string | null },
): Record<string, number> {
  const seen: Record<string, number> = {}
  for (const at of times) {
    const key = new Date(at).toISOString().slice(0, 10)
    seen[key] = (seen[key] || 0) + 1
  }
  if (streak.last) for (let i = 0; i < streak.count; i++) seen[shift(streak.last, -i)] ||= 1
  for (const [key, n] of Object.entries(log)) seen[key] = Math.max(n, seen[key] || 0)
  return seen
}

export function heatmap(days: Record<string, number>, today: string, weeks: number): Day[][] {
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7
  const start = shift(today, -weekday - (weeks - 1) * 7)
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const key = shift(start, w * 7 + d)
      const count = days[key] || 0
      const level = count === 0 ? 0 : count === 1 ? 1 : count < 4 ? 2 : 3
      return { key, count, level, isToday: key === today, future: key > today }
    }),
  )
}
