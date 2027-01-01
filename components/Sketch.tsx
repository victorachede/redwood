import type { ReactNode } from 'react'

/*
 * Hand-drawn pieces in the same pen as the home page: a wobbly ink line with
 * the colour sitting slightly off it.
 */

const ink = '#161613'

function Off({ d, fill, shade, by = 5 }: { d: string; fill: string; shade: string; by?: number }) {
  return (
    <>
      <path d={d} fill={shade} stroke="none" transform={`translate(${by} ${by * 0.7})`} />
      <path d={d} fill={fill} />
    </>
  )
}

// [filled shape, loose lines, fill, colour off the line]. The paths wobble
// and overshoot on purpose, the way a pen does.
const TAB = {
  today: [
    'M5 15 Q9 13 17 4 Q21 9 29 15 L25.5 15.5 Q27 20 25.5 28 Q17 26.5 8 28.5 Q6 22 8 15.5Z',
    'M13.5 27.5 Q12 19 17 19.5 Q21.5 19 20 27 M3 16.5 L7 13 M23 7 L23.5 11',
    '#ffe0d6', '#ff9a6b',
  ],
  learn: [
    'M3 8 Q11 2.5 16.5 10 Q23 3.5 30 7 Q28.5 16 30.5 25 Q22 21 17 28 Q11 21.5 3.5 26 Q5 17 3 8Z',
    'M16.5 10 Q15 19 17.5 29 M7 12.5 Q10 11 12.5 13.5 M7 17.5 Q9.5 16 12 18 M21 13 Q24 10.5 27 12',
    '#d6f3e3', '#6fd19b',
  ],
  practice: [
    'M17 4 Q29 6 28.5 17 Q27 29.5 14 28.5 Q3 25.5 4.5 15 Q7 3 19 4.5',
    'M16 11 Q23 12 21 18 Q18 23 12.5 20 Q9 14 16.5 11.5 M16 17 Q21 11 29 3 M24 3.5 L24.5 8 L29.5 8.5',
    '#e8e0ff', '#b7a4f7',
  ],
  cards: [
    'M6 11 Q16 8 24.5 10 Q23.5 19 25.5 28 Q15 27 7.5 29.5 Q7.5 19 6 11Z',
    'M10 9 L10.5 5 Q20 5.5 29 3.5 Q27.5 14 29.5 22 L25 23 M10.5 17 Q16 15 21 16.5 M11 22.5 Q14 21 17.5 22',
    '#ffefc0', '#ffc93d',
  ],
  me: [
    'M17 3.5 Q25 4.5 23.5 12 Q22 19 15.5 18 Q8.5 16.5 9.5 10 Q11 3 19 4',
    'M3.5 30 Q5 19.5 16 21 Q28 19.5 29.5 29.5 M13.5 10 v.5 M19.5 10 v.5 M13 13.5 Q16.5 16.5 20 13',
    '#dcebff', '#8fbaff',
  ],
} as const

export type TabName = keyof typeof TAB

export function TabIcon({ name, on }: { name: TabName; on: boolean }) {
  const [shape, lines, fill, shade] = TAB[name]
  return (
    <svg viewBox="0 0 34 34" width="30" height="30" aria-hidden style={{ overflow: 'visible' }}>
      {/* The peach dot behind the tab you are on. */}
      <circle className="tb-dot" cx="21" cy="19" r="13" fill="#ff9e7d" opacity={on ? 1 : 0} />
      <g stroke={ink} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
        <Off d={shape} fill={on ? fill : '#fff'} shade={on ? shade : '#fff'} by={2} />
        <path d={lines} fill="none" />
      </g>
    </svg>
  )
}

const plus = (x: number, y: number, s: number) => <path d={`M${x - s} ${y}h${2 * s}M${x} ${y - s}v${2 * s}`} fill="none" />

const WAYS: Record<'spot' | 'listen' | 'group', ReactNode> = {
  spot: (
    <>
      <Off d="M34 18 Q66 12 100 18 Q104 60 100 106 Q66 110 34 106 Q28 62 34 18Z" fill="#fff" shade="#c9bdfb" />
      <path d="M48 42h36M48 62h22M48 88h30" fill="none" />
      <Off d="M88 54 Q112 54 112 78 Q111 102 88 102 Q64 101 64 78 Q65 55 88 54Z" fill="#dcebff" shade="#8fbaff" by={4} />
      <path d="M106 96 L126 118" fill="none" strokeWidth={9} />
    </>
  ),
  listen: (
    <>
      <path d="M30 78 Q24 18 74 18 Q124 18 118 78" fill="none" strokeWidth={7} />
      <Off d="M20 70 h20 q8 0 8 10 v26 q0 10 -8 10 h-12 q-8 0 -8 -10Z" fill="#ffe0d6" shade="#ff9a6b" />
      <Off d="M106 70 h20 v36 q0 10 -8 10 h-12 q-8 0 -8 -10 v-26 q0 -10 8 -10Z" fill="#ffe0d6" shade="#ff9a6b" />
      <path d="M74 66v38M63 76v18M85 76v18" fill="none" />
    </>
  ),
  group: (
    <>
      <Off d="M46 24 Q66 25 65 43 Q64 61 46 61 Q28 60 28 43 Q29 25 46 24Z" fill="#dcebff" shade="#8fbaff" by={4} />
      <Off d="M100 24 Q120 25 119 43 Q118 61 100 61 Q82 60 82 43 Q83 25 100 24Z" fill="#d6f3e3" shade="#6fd19b" by={4} />
      <path d="M20 90 Q22 68 46 68 Q68 68 72 88 M76 88 Q78 68 100 68 Q124 68 128 90" fill="none" />
      <Off d="M8 90 Q74 82 140 90 L138 103 Q74 96 10 103Z" fill="#ffefc0" shade="#ffc93d" by={3} />
      <path d="M28 103 L22 124 M120 103 L126 124" fill="none" />
    </>
  ),
}

export function Way({ name }: { name: keyof typeof WAYS }) {
  return (
    <svg viewBox="0 0 150 136" aria-hidden>
      <g stroke={ink} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
        {WAYS[name]}
        {plus(10, 30, 6)}
        {plus(138, 44, 8)}
      </g>
    </svg>
  )
}

const ROW = {
  details: ['M6 27 L9 18.5 L24 4 Q29 5.5 30 10 L15.5 25Z', 'M20.5 7.5 L26.5 13.5 M9 18.5 L15.5 25 M19 30 Q25 28 31 30', '#ffefc0', '#ffc93d'],
  password: ['M7 15 Q17 13 27.5 15 Q29 23 27 30 Q17 31.5 7.5 30 Q5.5 23 7 15Z', 'M11 14.5 Q9.5 4 17.5 4 Q25 4.5 23 14.5 M17.5 20 V25', '#e8e0ff', '#b7a4f7'],
  teachers: ['M17 5 Q26 5 25 15 Q23.5 24 16.5 23 Q9 21.5 9.5 13 Q11 4.5 19 5.5', 'M4 31 Q8 25 17 26 Q27 25 30.5 31 M8 12 Q13 13 20 8 Q22 12 26 12 M14 16 v.5 M21 16 v.5', '#d6f3e3', '#6fd19b'],
  history: ['M5 11 Q17 9 29 11 Q28 21 28.5 30 Q17 31.5 6 30 Q6.5 20 5 11Z', 'M3.5 11 L5 5 Q17 3.5 29 5 L30.5 11 M13 17 Q17 16 21.5 17', '#ffe0d6', '#ff9a6b'],
} as const

export function RowIcon({ name }: { name: keyof typeof ROW }) {
  const [shape, lines, fill, shade] = ROW[name]
  return (
    <svg viewBox="0 0 34 34" width="40" height="40" aria-hidden style={{ overflow: 'visible', flex: 'none' }}>
      <g stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Off d={shape} fill={fill} shade={shade} by={2.6} />
        <path d={lines} fill="none" />
      </g>
    </svg>
  )
}
