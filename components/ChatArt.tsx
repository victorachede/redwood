/* The lesson drawings: a board being chalked while the first lesson is on
 * its way, and a pen scribbling while the teacher types. */

const line = (d: string, i: number) => <path key={d} className="lc-chalk" style={{ animationDelay: `${i * 0.5}s` }} pathLength={1} d={d} />

export function Chalking() {
  return (
    <svg viewBox="0 0 300 210" className="lc-board" role="img" aria-label="Getting your lesson ready">
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M30 196C100 194.5 190 197 272 195M74 160L62 194M224 160L238 194" />
        <path fill="#2FA86E" stroke="none" d="M55 35C120 32 190 37 249 34L251 160C180 163 110 158 56 162Z" />
        <path fill="#6FD39B" d="M48 28C114 25 184 30 242 27Q250 27 250 35C248 70 252 110 249 148Q249 156 241 155.5C176 153 112 158 54 154Q46 154 46 146C48 110 44 70 45 36Q45 28 48 28Z" />
        <g fill="none" stroke="#fff" strokeWidth="5">
          {['M74 60C104 56 130 63 160 58', 'M74 88C110 86 146 92 192 87', 'M74 116C96 113 110 119 132 115'].map(line)}
        </g>
        <g className="lc-piece">
          <path fill="#FFCB45" d="M196 122L214 104L226 116L208 134L193 137Z" />
          <path fill="#FF9E7D" d="M214 104L221 97Q225 94 229 98L232 101Q236 105 233 109L226 116Z" />
        </g>
        <path className="qs-twk" fill="none" strokeWidth="2.4" d="M270 60h14M277 53v14" />
        <path className="qs-twk" style={{ animationDelay: '-.9s' }} fill="none" strokeWidth="2.4" d="M20 110h14M27 103v14" />
      </g>
    </svg>
  )
}

export function Scribbling() {
  return (
    <svg viewBox="0 0 90 44" width="90" height="44" role="img" aria-label="Typing" className="lc-scribble">
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path className="lc-chalk" pathLength={1} stroke="#161613" strokeWidth="2.4" d="M8 32C14 18 20 38 27 28S38 18 44 30S56 36 62 26" />
        <g className="lc-pen" stroke="#161613" strokeWidth="1.6">
          <path fill="#FFCB45" d="M10 30L13 21L28 6L34 12L19 27Z" />
          <path fill="#FF9E7D" d="M28 6L31 3Q33 2 35 4L36 5Q38 7 37 9L34 12Z" />
        </g>
      </g>
    </svg>
  )
}
