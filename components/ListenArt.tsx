/* Headphones on a hill of sound, notes floating off. */

const note = (x: number, y: number, late: number) => (
  <g className="la-note" style={{ animationDelay: `${-late}s` }}>
    <path d={`M${x} ${y}V${y - 26}L${x + 16} ${y - 31}V${y - 6}`} fill="none" />
    <path d={`M${x - 11} ${y + 2}a6 5 0 1 0 12 -2a6 5 0 1 0 -12 2Z M${x + 5} ${y - 3}a6 5 0 1 0 12 -2a6 5 0 1 0 -12 2Z`} fill="#161613" />
  </g>
)

const cup = 'M0 10C0 2 6 0 16 0L26 1C32 2 33 6 33 12L32 46C32 54 28 57 20 57L10 56C2 55 0 52 0 44Z'

export function Headphones() {
  return (
    <svg viewBox="0 0 300 190" className="la-scene" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M34 178C100 176.5 190 179 268 177" />
        <g className="la-bop">
          <path fill="none" strokeWidth="12" d="M98 106C96 46 118 26 150 26C184 26 206 48 202 106" />
          <path fill="none" stroke="#fff" strokeWidth="7" d="M98 106C96 46 118 26 150 26C184 26 206 48 202 106" />
          {[[78, 94], [189, 94]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d={cup} fill="#E86A45" stroke="none" transform="translate(5 5)" />
              <path d={cup} fill="#FF9E7D" />
              <path d="M8 12C8 30 8 36 9 44" fill="none" stroke="#fff" strokeWidth="4" />
            </g>
          ))}
        </g>
        {note(46, 100, 0)}
        {note(246, 72, 1.3)}
        {note(252, 150, 2.2)}
      </g>
    </svg>
  )
}
