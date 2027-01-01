import Link from 'next/link'
import { StreakFlame } from '@/components/StreakFlame'

/** The day count at the top. Nothing to show until there is a streak. */
export function StreakPill({ days }: { days: number }) {
  if (days < 1) return null
  return (
    <Link href="/settings" className="pk-streak">
      <StreakFlame lit size={22} />
      {days} {days === 1 ? 'day' : 'days'}
    </Link>
  )
}
