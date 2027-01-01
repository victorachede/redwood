/* One drawing each: podium (board), hourglass (room), coin jar (pricing). */

const star = (x: number, y: number, late: number) => (
  <path className="qs-twk" style={{ animationDelay: `${-late}s` }} fill="#FFCB45" d={`M${x} ${y - 11}l3.5 7 7.5 1-5.5 5.5 1.5 8-7-4-7 4 1.5-8-5.5-5.5 7.5-1Z`} />
)

const block = (x: number, y: number, fill: string, shade: string, n: string) => (
  <g>
    <path fill={shade} stroke="none" d={`M${x + 5} ${y + 5}h62V${170}h-62Z`} />
    <path fill={fill} d={`M${x} ${y}C${x + 20} ${y - 3} ${x + 44} ${y + 2} ${x + 62} ${y - 1}L${x + 63} 166L${x - 1} 167Z`} />
    <text x={x + 31} y={y + 34} textAnchor="middle" fontSize="24" fontWeight="700" fill="#161613" stroke="none">{n}</text>
  </g>
)

export function Podium() {
  return (
    <svg viewBox="0 0 300 180" className="lz-art" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {block(52, 106, '#B7A4F7', '#8B72E0', '2')}
        {block(119, 72, '#FFCB45', '#E8A100', '1')}
        {block(186, 124, '#FF9E7D', '#E86A45', '3')}
        <g className="lz-hop">
          <path fill="#fff" d="M150 28c12 0 20 9 20 21s-8 20-20 20-20-8-20-20 8-21 20-21Z" />
          <path fill="none" d="M143 45v2M157 45v2M141 55q9 8 18 0" />
        </g>
        <path fill="none" d="M30 170C100 168.5 190 171 272 169" />
        {star(70, 60, 0)}
        {star(232, 70, 0.8)}
      </g>
    </svg>
  )
}

export function Hourglass() {
  return (
    <svg viewBox="0 0 160 190" className="lz-art lz-small" aria-hidden>
      <g stroke="#161613" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M18 180C60 178.5 100 181 142 179" />
        <g className="lz-tip">
          <path fill="#dcebff" d="M44 30C44 66 70 82 74 95C70 108 44 124 44 160L116 160C116 124 90 108 86 95C90 82 116 66 116 30Z" />
          <path fill="#FFCB45" d="M58 62Q80 58 103 62Q94 78 83 90L77 90Q64 78 58 62Z" />
          <path fill="#FFCB45" d="M52 158Q58 132 80 126Q104 134 108 158Z" />
          <path className="lz-sand" fill="none" stroke="#E8A100" strokeWidth="3" strokeDasharray="4 7" d="M80 94V126" />
          <path fill="#FF9E7D" d="M34 18C64 15 100 21 126 18L126 31C96 34 62 29 34 32Z" />
          <path fill="#FF9E7D" d="M34 158C64 155 100 161 126 158L126 172C96 175 62 170 34 173Z" />
        </g>
      </g>
    </svg>
  )
}

const coin = (late: number) => (
  <g className="lz-coin" style={{ animationDelay: `${-late}s` }}>
    <path fill="#FFCB45" d="M150 12a17 17 0 1 0 .1 0Z" />
    <path fill="none" d="M145 37V21l10 16V21M141 27h18M141 31h18" />
  </g>
)

export function CoinJar() {
  return (
    <svg viewBox="0 0 300 200" className="lz-art" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {coin(0)}
        {coin(1.2)}
        <path fill="#5A97E0" stroke="none" d="M114 74h86q14 12 13 34l-2 62q-2 16-18 16h-72q-15 0-16-16l-1-62q0-22 10-34Z" />
        <path fill="#dcebff" d="M108 68C136 66 166 71 192 68Q206 80 205 102L203 164Q202 180 186 180C162 179 138 182 114 180Q99 180 98 164L97 102Q97 80 108 68Z" />
        <path fill="#FF9E7D" d="M104 54C134 51 166 57 196 53L197 69C166 72 134 67 104 70Z" />
        {[[128, 162], [160, 165], [182, 156], [144, 148], [116, 146]].map(([x, y]) => (
          <path key={`${x}`} fill="#FFCB45" d={`M${x - 18} ${y}C${x - 14} ${y - 9} ${x + 14} ${y - 9} ${x + 18} ${y}C${x + 14} ${y + 9} ${x - 14} ${y + 9} ${x - 18} ${y}Z`} />
        ))}
        <path fill="none" stroke="#fff" strokeWidth="6" d="M110 94Q109 118 110 134" />
        <path fill="none" d="M44 188C110 186.5 190 189 262 187" />
        <path className="qs-twk" fill="none" strokeWidth="2.4" d="M58 80h16M66 72v16" />
        <path className="qs-twk" style={{ animationDelay: '-.9s' }} fill="none" strokeWidth="2.4" d="M234 120h16M242 112v16" />
      </g>
    </svg>
  )
}
