import { Doodle } from '@/components/ui/Doodle'

export type MarkName = 'flame' | 'nice' | 'keep' | 'done' | 'target' | 'cards'

/** A drawn reaction or milestone. */
export function Mark({ name, size = 24 }: { name: MarkName; size?: number }) {
  return <Doodle name={name} size={size} />
}
