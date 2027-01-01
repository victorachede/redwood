/* The practice drawing: a paper being marked against the clock. Drawn the
 * Dataguy way (thin wobbly ink, solid colour sitting off it) and every part
 * moves. The clock shakes hard when timed mode is on. */

function Bit({ d, fill, shade, className }: { d: string; fill: string; shade: string; className?: string }) {
  return (
    <g className={className}>
      <path d={d} fill={shade} stroke="none" transform="translate(5 5)" />
      <path d={d} fill={fill} />
    </g>
  )
}

const ROWS = [78, 118, 158]

export function PracticeScene({ timed }: { timed: boolean }) {
  return (
    <svg viewBox="0 0 300 230" className="pz" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M18 214 C80 212.6 190 215.4 284 213" />

        <g className="pz-paper">
          <Bit d="M66 30 C100 27.5 150 31 190 29 Q199 29.5 199 39 C197.5 90 201 150 198 196 Q197.5 205 189 204.5 C150 202.5 100 206 66 204 Q57 203.5 57.5 195 C59.5 150 55.5 90 58 39 Q58 30.5 66 30Z" fill="#fff" shade="#8FC2FF" />
          <path fill="none" strokeWidth="3" d="M78 51 C100 50 122 52 142 50.5" />
          {ROWS.map((y, i) => (
            <g key={y}>
              <path fill="#fff" d={`M78 ${y} C82 ${y - 10} 98 ${y - 9} 98 ${y + 1} C97 ${y + 12} 79 ${y + 11} 78 ${y}Z`} />
              <path fill="none" d={`M108 ${y - 3} C130 ${y - 5} 155 ${y - 1} 180 ${y - 3.5} M108 ${y + 6} C124 ${y + 5} 136 ${y + 8} 152 ${y + 6}`} />
              <path className={`pz-tick pz-t${i}`} fill="none" stroke="#1f9d62" strokeWidth="5" d={`M82 ${y} L88 ${y + 6} L101 ${y - 12}`} />
            </g>
          ))}
        </g>

        <g className="pz-pencil">
          <g transform="translate(101 66) rotate(40)">
            <Bit d="M0 0 C4 -9 7 -14 10 -19 L14 -74 Q2 -78 -12 -74 L-9 -19 C-6 -13 -3 -8 0 0Z" fill="#FFCB45" shade="#E8A100" />
            <path fill="#FFEBD0" d="M-9 -19 C-2 -22 4 -17 10 -19 L0 0Z" />
            <path fill="#161613" d="M-3.4 -7 L3.6 -7.4 L0 0Z" />
            <Bit d="M-12 -74 Q-13 -89 1 -89 Q15 -90 14 -74 Q2 -78 -12 -74Z" fill="#FF9E7D" shade="#E86A45" />
          </g>
        </g>

        <g className={timed ? 'pz-clock pz-ring' : 'pz-clock'}>
          <path fill="none" strokeWidth="3" d="M240 120 V110 M231 108 C237 106.5 244 108 250 107 M263 128 L270 121" />
          <Bit d="M240 121 C262 120 277 137 276 158 C277 179 261 195 239 194 C218 195 203 179 204 157 C203 137 219 121 240 121Z" fill={timed ? '#FF9E7D' : '#6FD39B'} shade={timed ? '#E86A45' : '#2FA86E'} />
          <path fill="#fff" d="M240 132 C255 131.5 265 143 264.5 158 C265 172 254 183.5 240 183 C226 184 215 172 215.5 157.5 C215 143 226 132 240 132Z" />
          <path className="pz-hand" fill="none" strokeWidth="3.4" d="M240 158 V139" />
          <path fill="none" strokeWidth="3.4" d="M240 158 L251 164" />
        </g>

        <g fill="none" strokeWidth="2.4">
          <path className="pz-spark" d="M27 66 H41 M34 59 V73" />
          <path className="pz-spark pz-s1" d="M256 44 H272 M264 36 V52" />
          <path className="pz-spark pz-s2" d="M30 160 H40 M35 155 V165" />
          <path className="pz-spark pz-s1" d="M214 78 L224 68 M222 88 L236 84 M208 68 L210 55" />
        </g>
      </g>
    </svg>
  )
}
