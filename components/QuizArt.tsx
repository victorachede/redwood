/* The drawn pieces of a practice question. */

const LINE = 'M6 13 C40 10 70 15.5 106 12.5 S176 10 214 13.5 S270 11 294 12'

/** A pen line that fills as you go. */
export function ProgressLine({ value, label }: { value: number; label: string }) {
  return (
    <svg
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      className="pq-line"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
    >
      <path d={LINE} fill="none" stroke="#161613" strokeWidth="16" strokeLinecap="round" />
      <path d={LINE} fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" />
      <path
        d={LINE}
        fill="none"
        stroke="#ffcb45"
        strokeWidth="12"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${value * 100} 200`}
        style={{ opacity: value ? 1 : 0, transition: 'stroke-dasharray .45s cubic-bezier(.3, 1.4, .5, 1)' }}
      />
    </svg>
  )
}

/** A big tick or cross that pops in, with sparks. */
export function Verdict({ right }: { right: boolean }) {
  const blob = 'M60 14 C86 13 106 34 105 60 C106 87 85 107 58 106 C32 106 13 86 14 59 C14 33 34 14 63 15Z'
  return (
    <svg viewBox="0 0 120 120" className="pq-verdict" aria-hidden>
      <g strokeLinecap="round" strokeLinejoin="round" stroke="#161613">
        <g className="pq-blob">
          <path d={blob} fill={right ? '#2fa86e' : '#e86a45'} stroke="none" transform="translate(5 5)" />
          <path d={blob} fill={right ? '#6fd39b' : '#ff9e7d'} strokeWidth="2.4" />
          <path
            className="pq-stroke"
            pathLength={1}
            d={right ? 'M36 62 L53 79 L86 42' : 'M42 42 L78 78 M78 42 L42 78'}
            fill="none"
            strokeWidth="9"
          />
        </g>
        <path className="pq-sparks" d="M8 24 L18 31 M13 60 H3 M110 22 L101 31 M108 92 L117 98" fill="none" strokeWidth="3.4" />
      </g>
    </svg>
  )
}
