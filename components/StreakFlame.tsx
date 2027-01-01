import { Flame } from '@/components/Drawings'

/** The streak flame: burning while a streak is alive, grey and asleep when there isn't one. */
export function StreakFlame({ lit, size = 48, className = '' }: { lit: boolean; size?: number; className?: string }) {
  return <Flame lit={lit} size={size} className={className} />
}
