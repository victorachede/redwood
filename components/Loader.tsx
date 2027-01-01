import './pages.css'

/** The one thing shown while anything loads: a book reading itself. */
export function Loader({ full = false, label = 'Loading' }: { full?: boolean; label?: string }) {
  return (
    <div className={full ? 'pg-load pg-load-full' : 'pg-load'} role="status">
      <svg viewBox="0 0 300 220" className="pg-book" aria-hidden>
        <g stroke="#161613" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path fill="none" d="M52 206C112 204.5 196 207 250 205" />
          <ellipse className="pg-shadow" cx="150" cy="196" rx="70" ry="4" fill="#f3f3f1" stroke="none" />
          <g className="pg-float">
            <path fill="#5A97E0" d="M44 90Q102 72 150 98Q198 72 256 90L252 176Q198 160 150 184Q102 160 48 176Z" />
            <path fill="#fff" d="M56 82Q108 64 150 90L150 170Q106 148 58 164Z" />
            <path fill="#fff" d="M244 82Q192 64 150 90L150 170Q194 148 242 164Z" />
            <path fill="none" strokeWidth="3" d="M72 132q28-8 60 5M74 147q24-6 52 4M168 137q30-13 58-5M172 152q24-10 52-4" />
            <path className="pg-page" fill="#FFCB45" d="M150 90Q186 58 232 66L232 142Q190 138 150 170Z" />
            <g className="pg-blink" fill="#161613" stroke="none">
              <ellipse cx="101" cy="108" rx="5" ry="8" />
              <ellipse cx="199" cy="108" rx="5" ry="8" />
            </g>
            <path fill="#FF9E7D" stroke="none" d="M78 118a8 5 0 1 0 .1 0ZM222 118a8 5 0 1 0 .1 0Z" />
          </g>
          <path className="pg-star" fill="#FFCB45" d="M92 24l5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" />
          <path className="pg-star pg-late" fill="#6FD39B" d="M206 14l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" />
          <path className="pg-star pg-later" fill="#B7A4F7" d="M152 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
        </g>
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  )
}
