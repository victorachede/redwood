/**
 * Ewin's own streak flame: a hand-drawn character, not a stock icon. Awake and
 * coloured while a streak is alive, asleep and pale when there isn't one.
 */
export function StreakFlame({ lit, size = 48, face = true, className }: { lit: boolean; size?: number; face?: boolean; className?: string }) {
  const ink = lit ? '#1a1714' : '#8b8577'
  return (
    <svg viewBox="0 0 100 112" width={size} height={size * 1.12} className={`sf ${lit ? 'sf-lit' : ''} ${className ?? ''}`} aria-hidden>
      <path
        d="M52 5c3 17 14 23 24 35 9 11 14 21 13 34-2 21-18 34-39 34S11 94 11 73c0-13 6-23 15-31 0 8 3 13 9 15-3-22 4-40 17-52Z"
        fill={lit ? '#e4503a' : '#e9e4d8'}
        stroke={ink}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        className="sf-core"
        d="M50 50c3 11 21 19 21 36 0 11-9 18-21 18s-21-7-21-18c0-9 5-14 10-19 0 5 2 8 5 9-1-11 1-19 6-26Z"
        fill={lit ? '#ffe3c2' : '#f7f4ec'}
      />
      {face && (
        <g stroke={ink} strokeWidth="3.6" strokeLinecap="round" fill="none">
          {lit ? <path d="M42 80v4M59 80v4M43 92c4 5 11 5 15 0" /> : <path d="M38 82c3 3 6 3 9 0M54 82c3 3 6 3 9 0M46 94h9" />}
        </g>
      )}
    </svg>
  )
}
