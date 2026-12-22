/** Hand-drawn margin doodles: one ink line and a single red-pen dot. */
const SHAPES = {
  bulb: 'M50 12c-18 0-30 13-29 29 1 10 8 15 12 22 2 4 2 7 2 10h30c0-3 0-6 2-10 4-7 12-12 12-22 1-16-11-29-29-29M37 80c9 2 18 1 27-1M41 89c6 2 13 1 19 0',
  pencil: 'M18 82l6-22 44-45c3-3 7-3 10 0l8 8c3 3 3 7 0 10L41 77 18 82M24 60l17 17M60 23l18 18',
  book: 'M50 28C40 19 25 18 12 22v54c13-4 28-3 38 6 10-9 25-10 38-6V22c-13-4-28-3-38 6v54M22 36c7-1 13 0 19 3M22 50c7-1 13 0 19 3M61 39c6-3 12-4 18-3',
  star: 'M50 13l10 24 27 3-20 18 6 27-23-14-24 14 7-27-20-18 27-3 10-24',
} as const

export function Doodle({ name, className, ink = '#161613' }: { name: keyof typeof SHAPES; className?: string; ink?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`doodle ${className ?? ''}`} aria-hidden fill="none">
      <path d={SHAPES[name]} stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="88" cy="12" r="6" fill="#c4342b" />
    </svg>
  )
}
