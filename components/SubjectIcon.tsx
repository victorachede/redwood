import { Doodle } from '@/components/ui/Doodle'
import type { DoodleName } from '@/app/lib/doodles'
import type { SubjectIconName } from '@/app/lib/subjects'

const DRAWINGS: Record<SubjectIconName, DoodleName> = {
  Sigma: 'mathematics',
  Atom: 'physics',
  FlaskConical: 'chemistry',
  Leaf: 'biology',
  PenLine: 'english',
  TrendingUp: 'economics',
}

/**
 * A subject's drawing on a tile washed in its accent. `tone="solid"` gives the
 * tile an ink edge for use on cards; `tone="soft"` keeps it quiet in lists.
 */
export function SubjectIcon({
  icon,
  accent,
  size = 40,
  tone = 'soft',
  className = '',
}: {
  icon: SubjectIconName
  accent: string
  size?: number
  tone?: 'soft' | 'solid'
  className?: string
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl ${className}`}
      style={{
        width: size,
        height: size,
        background: `color-mix(in srgb, ${accent} 16%, #ffffff)`,
        border: tone === 'solid' ? '2px solid #1a1714' : undefined,
      }}
      aria-hidden
    >
      <Doodle name={DRAWINGS[icon] ?? 'mathematics'} size={Math.round(size * 0.74)} colour={accent} />
    </span>
  )
}
