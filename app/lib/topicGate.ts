/**
 * Topics open in order. The next one opens when the teacher marks the one
 * before it as solid; jumping further means passing a test made from the
 * questions of the topics being skipped.
 */
import type { PastQuestion } from '@/app/lib/questions'

export const UNLOCK_KEY = 'ewin-unlocked'

/** Share of the test that has to be right. */
const PASS = 0.8

export const passMark = (total: number) => Math.ceil(total * PASS)

/** Questions on every topic before `index`. */
export function testFor(topics: readonly string[], index: number, bank: PastQuestion[]) {
  const earlier = new Set(topics.slice(0, index))
  return bank.filter((q) => q.topic && earlier.has(q.topic))
}

/**
 * How far down the list is open, as the index of the last open topic.
 * `started` keeps open whatever a student had already begun.
 */
export function openUpTo(
  topics: readonly string[],
  solid: ReadonlySet<string>,
  started: ReadonlySet<string>,
  passed: number,
) {
  let open = Math.max(0, passed)
  topics.forEach((t, i) => {
    if (started.has(t)) open = Math.max(open, i)
    if (solid.has(t)) open = Math.max(open, i + 1)
  })
  return Math.min(open, topics.length - 1)
}

export function passedIndex(subjectId: string): number {
  try {
    return (JSON.parse(localStorage.getItem(UNLOCK_KEY) || '{}') as Record<string, number>)[subjectId] ?? 0
  } catch {
    return 0
  }
}

export function savePass(subjectId: string, index: number) {
  try {
    const all = JSON.parse(localStorage.getItem(UNLOCK_KEY) || '{}') as Record<string, number>
    all[subjectId] = Math.max(all[subjectId] ?? 0, index)
    localStorage.setItem(UNLOCK_KEY, JSON.stringify(all))
  } catch {
    /* private mode: the test can be taken again */
  }
}
