import { Doodle } from '@/components/ui/Doodle'

/** The streak flame: burning while a streak is alive, grey and asleep when there isn't one. */
export function StreakFlame({ lit, size = 48, className = '' }: { lit: boolean; size?: number; className?: string }) {
  return <Doodle name={lit ? 'flame' : 'emberOff'} size={size} className={`${lit ? 'sf-lit' : ''} ${className}`} />
}
