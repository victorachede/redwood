import { Doodle } from '@/components/ui/Doodle'
import type { League } from '@/app/lib/leagues'

const star = 'M0-22L6.5-8L22-6L10.5 4.5L13.5 20L0 12.5L-13.5 20L-10.5 4.5L-22-6L-6.5-8Z'

/** What is stamped on the medal. A different shape for each league, not only a colour. */
const EMBLEMS: Record<string, string> = {
  bronze: star,
  silver: 'M-14-20L-9-9L3-8L-6 0L-3 12L-14 6L-25 12L-22 0L-31-8L-19-9Z M14-6L19 5L31 6L22 14L25 26L14 20L3 26L6 14L-3 6L9 5Z',
  gold: 'M-24 14L-28-16L-12-3L0-24L12-3L28-16L24 14Q0 10-24 14Z',
  diamond: 'M-14-20H14L28-4L0 24L-28-4Z M-28-4H28 M-14-20L-8-4L0 24L8-4L14-20',
}

/** EWIN's own medal: white and ink, with just a touch of the league's colour. */
export function Medal({ league, size = 64, className = '', place }: { league: League; size?: number; className?: string; place?: number }) {
  return (
    <svg viewBox="0 0 200 230" width={size} height={size * 1.15} className={className} aria-hidden style={{ overflow: 'visible' }}>
      <g stroke="#161613" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path fill="#fff" d="M48 8L86 6L112 78L78 92Z" />
        <path fill="#fff" d="M152 8L114 6L88 78L122 92Z" />
        <path fill="none" stroke={league.colour} strokeWidth="9" d="M67 11L94 80M133 11L106 80" />
        <path fill={league.colour} stroke="none" d="M109 82C142 80 172 110 171 147C170 185 141 213 104 212C70 211 44 183 45 148C46 112 74 84 109 82Z" />
        <path fill="#fff" d="M101 75C136 73 166 103 165 141C164 180 134 208 98 207C63 206 36 177 37 141C38 106 66 77 101 75Z" />
        <path fill="none" strokeWidth="2" d="M101 91C127 90 149 114 149 142C148 171 126 192 99 192C73 191 53 169 53 142C54 115 74 92 101 91Z" />
        {place ? (
          <text x="101" y="165" textAnchor="middle" fontSize="66" fontWeight="700" fill="#161613" stroke="none">
            {place}
          </text>
        ) : (
          <path fill={league.tint} transform="translate(101 142)" d={EMBLEMS[league.id] ?? star} />
        )}
        <path fill="none" stroke="#161613" strokeWidth="2.4" d="M62 124Q68 108 82 101" />
        <path className="qs-twk" fill="none" d="M22 92h18M31 83v18" />
        <path className="qs-twk" style={{ animationDelay: '-.9s' }} fill="none" d="M170 196h18M179 187v18" />
      </g>
    </svg>
  )
}

export function Crown({ size = 34 }: { size?: number }) {
  return <Doodle name="crown" size={size} />
}
