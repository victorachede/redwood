import '@/components/listen.css'

/* Sound bars. They only move while something is being read out. */
const BARS = [10, 18, 26, 16, 30, 22, 12, 24, 18, 28, 14, 20]

export function Wave({ on, bars = BARS.length }: { on: boolean; bars?: number }) {
  return (
    <span className={`wv ${on ? 'wv-on' : ''}`} aria-hidden>
      {BARS.slice(0, bars).map((h, i) => (
        <i key={i} style={{ height: h, animationDelay: `${(i % 5) * -0.17}s` }} />
      ))}
    </span>
  )
}

export function PlayMark({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden>
      <path d={on ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z'} />
    </svg>
  )
}
