import { Doodle } from '@/components/ui/Doodle'
import { SubjectDrawing } from '@/components/SubjectDrawing'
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

/** Behind each drawing, in the same order as DRAWINGS. */
const TINTS = ['#dcebff', '#e8e0ff', '#d6f3e3', '#e9f3c9', '#ffe0d6', '#ffefc0']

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
  // The full drawing needs room; tiny inline marks keep the simple one.
  if (size >= 40) {
    const n = Object.keys(DRAWINGS).indexOf(icon)
    const box = Math.round(size * 1.35)
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${className}`}
        style={{ width: box, height: box, background: TINTS[n] ?? TINTS[0], border: tone === 'solid' ? '2px solid #161613' : undefined }}
        aria-hidden
      >
        <span style={{ display: 'block', width: box - 10 }}>
          <SubjectDrawing n={Math.max(n, 0)} />
        </span>
      </span>
    )
  }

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
