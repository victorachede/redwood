import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkBadge01Icon, Layers01Icon, Rocket01Icon, Target02Icon, ThumbsUpIcon } from '@hugeicons/core-free-icons'
import { StreakFlame } from '@/components/StreakFlame'

/** A Hugeicons line drawing over an off-register splash of colour, so icons sit
 *  with the hand-drawn scenes. The flame is our own character. */
const MARKS = {
  nice: { icon: ThumbsUpIcon, tint: '#a9d5b5' },
  keep: { icon: Rocket01Icon, tint: '#f6b9a0' },
  done: { icon: CheckmarkBadge01Icon, tint: '#c9dcea' },
  target: { icon: Target02Icon, tint: '#f6b9a0' },
  cards: { icon: Layers01Icon, tint: '#ecd9a8' },
} as const

export type MarkName = 'flame' | keyof typeof MARKS

export function Mark({ name, size = 24 }: { name: MarkName; size?: number }) {
  if (name === 'flame') return <StreakFlame lit size={size} face={size > 28} />
  const mark = MARKS[name]
  if (!mark) return <StreakFlame lit size={size} face={false} />
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }} aria-hidden>
      <span
        className="absolute rounded-[46%_54%_50%_50%]"
        style={{ inset: '18% -6% -6% 18%', background: mark.tint }}
      />
      <HugeiconsIcon icon={mark.icon} size={size} strokeWidth={1.6} className="relative text-ink" />
    </span>
  )
}
