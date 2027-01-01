/* The tape playing your lesson. The reels turn while the teacher talks. */

const reel = (x: number, on: boolean) => (
  <g>
    <path d={`M${x} 66a24 24 0 1 0 1 0Z`} fill="#fff" />
    <g className={on ? 'cs-reel cs-on' : 'cs-reel'} style={{ transformOrigin: `${x}px 90px` }}>
      <path d={`M${x} 72v10M${x} 98v10M${x - 18} 90h10M${x + 8} 90h10`} fill="none" strokeWidth="4" />
      <path d={`M${x} 83a7 7 0 1 0 1 0Z`} fill="#161613" />
    </g>
  </g>
)

export function Cassette({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 300 190" className="cs" aria-hidden>
      <g stroke="#161613" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M26 180C100 178.5 190 181 276 179" />
        <g className={on ? 'cs-body cs-on' : 'cs-body'}>
          <path fill="#6f52d9" stroke="none" transform="translate(7 6)" d="M46 28C110 24 190 31 254 27Q266 27 266 39C263 80 268 120 264 156Q264 168 252 167C190 165 110 170 48 166Q36 166 36 154C39 116 33 76 35 40Q35 28 46 28Z" />
          <path fill="#b7a4f7" d="M46 28C110 24 190 31 254 27Q266 27 266 39C263 80 268 120 264 156Q264 168 252 167C190 165 110 170 48 166Q36 166 36 154C39 116 33 76 35 40Q35 28 46 28Z" />
          <path fill="#fff7d6" d="M60 44C120 41 180 47 242 43L240 124C180 127 120 121 62 125Z" />
          <path fill="none" stroke="#ff9e7d" strokeWidth="7" d="M70 55C130 52 180 58 232 54" />
          {reel(106, on)}
          {reel(196, on)}
          <path fill="#ffcb45" d="M96 166L110 140C140 138 170 143 192 140L206 166" />
          <path fill="none" d="M120 154v.5M150 152v.5M180 154v.5" strokeWidth="5" />
        </g>
        <path className="qs-twk" fill="none" strokeWidth="2.4" d="M12 60h14M19 53v14" />
        <path className="qs-twk" style={{ animationDelay: '-.9s' }} fill="none" strokeWidth="2.4" d="M276 100h14M283 93v14" />
      </g>
    </svg>
  )
}
