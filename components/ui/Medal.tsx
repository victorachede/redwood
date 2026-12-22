import type { League } from '@/app/lib/leagues'

const INK = '#1a1714'

/** A league medal, drawn for EWIN: white shapes, an ink line and a splash of colour set off-register. */
export function Medal({ league, size = 64, className = '' }: { league: League; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 80 92" width={size} height={size * 1.15} className={className} aria-hidden>
      <circle cx="45" cy="57" r="27" fill={league.colour} />
      <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 6 36 32M57 6 44 32M23 6h14l8 17M57 6H43" fill="none" />
        <path d="M40 28c16-1 27 11 27 25 1 15-12 27-27 27S12 69 13 54c0-15 11-27 27-26Z" fill="#fff" />
        <path d="m40 39 4.6 9.6 10.4 1.3-7.7 7.2 2 10.4-9.3-5.2-9.3 5.2 2-10.4-7.7-7.2 10.4-1.3Z" fill={league.tint} />
        <path d="M70 26l5-4M72 36h6M8 24l-4-4" fill="none" />
      </g>
    </svg>
  )
}

export function Crown({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 36" width={size} height={size * 0.75} aria-hidden>
      <path d="M9 31 6 11l11 8 9-15 8 15 11-7-4 19Z" fill="#f2c14e" transform="translate(2.5 2.5)" />
      <path d="M8 30 4 9l11 8 9-14 9 14 11-8-4 21c-10 2-22 2-32 0Z" fill="#fff" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  )
}
