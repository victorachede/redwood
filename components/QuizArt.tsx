/* The progress line of a practice round. */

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
