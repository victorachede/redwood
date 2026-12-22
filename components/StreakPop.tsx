'use client'

import { useEffect, useState } from 'react'
import { StreakFlame } from '@/components/StreakFlame'
import { getStreakInfo, takeFlamePop, dayKey } from '@/app/lib/progress'
import { kemiLine } from '@/app/lib/kemi'

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/**
 * The full-screen moment when today's study lights the flame. Placed where a
 * session ends, so it never interrupts a lesson or a question.
 */
export function StreakPop() {
  const [count, setCount] = useState<number | null>(null)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    // Only readable in the browser, so read once after mount.
    const n = takeFlamePop()
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (n) { setCount(n); setShown(Math.max(0, n - 1)) }
  }, [])

  // The number ticks up from yesterday's after the flame lands.
  useEffect(() => {
    if (count === null) return
    const t = setTimeout(() => setShown(count), 700)
    return () => clearTimeout(t)
  }, [count])

  if (count === null) return null

  const todayIndex = (new Date().getDay() + 6) % 7
  const today = dayKey(new Date())

  return (
    <div className="pop" role="dialog" aria-modal="true" aria-label={`${count} day streak`}>
      <div className="pop-inner">
        <div className="pop-flame">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} className="pop-spark" style={{ '--a': `${i * 36}deg` } as React.CSSProperties} aria-hidden />
          ))}
          <StreakFlame lit size={168} />
        </div>
        <p className="pop-count tnum" key={shown}>{shown}</p>
        <p className="pop-title">day streak</p>
        <ol className="pop-week" aria-hidden>
          {LETTERS.map((letter, i) => {
            const lit = i <= todayIndex && todayIndex - i < count
            return (
              <li key={i} data-today={i === todayIndex}>
                <StreakFlame lit={lit} size={28} face={false} />
                <span>{letter}</span>
              </li>
            )
          })}
        </ol>
        <p className="pop-say">{kemiLine({ count, last: getStreakInfo().last, today, hasStudied: true })}</p>
        <button type="button" autoFocus onClick={() => setCount(null)} className="pop-go press">
          Keep it burning
        </button>
      </div>
    </div>
  )
}
