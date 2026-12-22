import { Doodle } from '@/components/ui/Doodle'
import type { League } from '@/app/lib/leagues'

/** Each league has its own drawing, so they differ by shape and not only colour. */
export function Medal({ league, size = 64, className = '' }: { league: League; size?: number; className?: string }) {
  return <Doodle name={league.id} size={size} className={className} />
}

export function Crown({ size = 34 }: { size?: number }) {
  return <Doodle name="crown" size={size} />
}
