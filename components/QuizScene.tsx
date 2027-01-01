/* Practice drawings, made the Dataguy way: thin wobbly ink on a ground line,
 * solid colour sitting off it, and something always moving. */

type Tone = [fill: string, shade: string]
const PEACH: Tone = ['#FF9E7D', '#E86A45']
const GREEN: Tone = ['#6FD39B', '#2FA86E']
const GOLD: Tone = ['#FFCB45', '#E8A100']
const BLUE: Tone = ['#8FC2FF', '#5A97E0']
const WHITE: Tone = ['#fff', '#8FC2FF']

function Bit({ d, tone, by = 4 }: { d: string; tone: Tone; by?: number }) {
  return (
    <>
      <path d={d} fill={tone[1]} stroke="none" transform={`translate(${by} ${by})`} />
      <path d={d} fill={tone[0]} />
    </>
  )
}

const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}C${x + w * 0.4} ${y - 1.5} ${x + w * 0.7} ${y + 1.5} ${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}C${x + w + 1.2} ${y + h * 0.4} ${x + w - 1.2} ${y + h * 0.7} ${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}C${x + w * 0.6} ${y + h + 1.5} ${x + w * 0.3} ${y + h - 1.5} ${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}C${x - 1.2} ${y + h * 0.6} ${x + 1.2} ${y + h * 0.3} ${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`

const dot = (x: number, y: number, r: number) =>
  `M${x} ${y - r}C${x + r * 0.6} ${y - r} ${x + r} ${y - r * 0.55} ${x + r} ${y}C${x + r} ${y + r * 0.6} ${x + r * 0.5} ${y + r} ${x} ${y + r}C${x - r * 0.6} ${y + r} ${x - r} ${y + r * 0.55} ${x - r} ${y}C${x - r} ${y - r * 0.6} ${x - r * 0.5} ${y - r * 1.05} ${x + 1} ${y - r}Z`

function Spark({ x, y, late = 0 }: { x: number; y: number; late?: number }) {
  return <path className="qs-twk" style={{ animationDelay: `${-late}s` }} fill="none" strokeWidth="2.4" d={`M${x - 7} ${y}h14M${x} ${y - 7}v14`} />
}

function Scene({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 300 180" className="qs" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M24 166 C90 164.5 190 167.5 278 165" />
        {children}
      </g>
    </svg>
  )
}

/** Thinking: a lamp that sways and lights, question bubbles popping. */
export function Thinking() {
  return (
    <Scene>
      <g className="qs-swing">
        <path fill="none" d="M150 4 C151 14 149 22 150 32" />
        <Bit d={box(137, 30, 26, 16, 5)} tone={BLUE} />
        <g className="qs-glow" fill="none" strokeWidth="3">
          <path d="M98 66L84 60M106 106L94 116M202 66L216 60M194 106L206 116" />
        </g>
        <Bit d="M139 46C136 58 118 66 119 89C119 108 133 120 150 120C168 120 182 107 181 88C181 66 164 58 161 46Z" tone={GOLD} />
        <path fill="none" stroke="#fff" strokeWidth="4" d="M132 86C132 77 137 71 142 68" />
        <path fill="none" d="M140 97L146 86L153 96L160 85" />
      </g>
      <g className="qs-pop">
        <Bit d="M40 74C60 70 86 72 90 86C94 104 84 114 68 114L50 130L52 113C36 111 30 103 31 92C31 82 33 76 40 74Z" tone={WHITE} />
        <text x="61" y="104" textAnchor="middle" fontSize="30" fontWeight="700" fill="#161613" stroke="none">?</text>
      </g>
      <g className="qs-pop qs-late">
        <Bit d="M224 98C240 94 262 96 266 108C269 122 260 132 248 132L250 148L234 133C220 131 212 124 213 115C213 106 216 100 224 98Z" tone={WHITE} />
        <text x="240" y="123" textAnchor="middle" fontSize="24" fontWeight="700" fill="#161613" stroke="none">?</text>
      </g>
      <Spark x={250} y={44} />
      <Spark x={56} y={40} late={0.9} />
    </Scene>
  )
}

/** Right: a paper plane loops up with a tick stamped beside it. */
export function Right() {
  return (
    <Scene>
      <path className="qs-trail" fill="none" strokeDasharray="3 9" d="M34 150C66 152 96 134 92 112C88 92 62 104 76 122C90 140 122 118 140 96" />
      <g className="qs-fly">
        <Bit d="M118 78C140 62 226 24 238 30C250 38 212 110 202 120C194 130 194 100 184 92C172 84 108 88 118 78Z" tone={GREEN} by={6} />
        <path fill="none" d="M233 33L184 92L176 116L192 103" />
      </g>
      <g className="qs-stamp">
        <Bit d={dot(232, 128, 27)} tone={WHITE} />
        <path fill="none" stroke="#1f9d62" strokeWidth="8" d="M218 128L228 139L249 113" />
      </g>
      <Spark x={60} y={46} />
      <Spark x={104} y={28} late={0.6} />
      <Spark x={266} y={66} late={1.2} />
    </Scene>
  )
}

/** Wrong: an eraser rubs the cross away, crumbs dropping. */
export function Wrong() {
  return (
    <Scene>
      <Bit d={box(70, 30, 150, 128, 10)} tone={WHITE} by={5} />
      <path fill="none" d="M92 56C120 54 160 58 196 55M92 134C114 132 132 136 154 134" />
      <path className="qs-fade" fill="none" stroke="#E86A45" strokeWidth="10" d="M122 72L168 118M169 73L123 119" />
      <g className="qs-rub">
        <g transform="translate(182 94) rotate(-32)">
          <Bit d={box(-22, -22, 62, 38, 8)} tone={PEACH} />
          <Bit d={box(12, -23, 34, 40, 5)} tone={BLUE} />
        </g>
      </g>
      {[[130, 132], [152, 140], [168, 128]].map(([x, y], i) => (
        <path key={x} className="qs-crumb" style={{ animationDelay: `${i * 0.3}s` }} fill="#FF9E7D" d={dot(x, y, 4)} />
      ))}
      <Spark x={42} y={66} />
      <Spark x={258} y={48} late={0.9} />
    </Scene>
  )
}

/** Finished: the cup hops under swaying bunting while stars pop. */
export function Finish() {
  const flags: [number, number, Tone][] = [[46, 20, PEACH], [92, 28, GOLD], [138, 32, BLUE], [184, 29, GREEN], [230, 22, PEACH]]
  return (
    <Scene>
      <path fill="none" d="M18 10C90 34 200 36 282 10" />
      {flags.map(([x, y, tone], i) => (
        <g key={x} className="qs-flag" style={{ animationDelay: `${i * -0.4}s`, transformOrigin: `${x + 10}px ${y}px` }}>
          <Bit d={`M${x} ${y - 1}L${x + 21} ${y + 1}L${x + 10} ${y + 24}Z`} tone={tone} by={3} />
        </g>
      ))}
      <g className="qs-hop">
        <path fill="none" strokeWidth="3" d="M118 78C92 74 94 108 126 112M182 78C208 74 206 108 174 112" />
        <Bit d="M115 66C136 63 166 69 186 65C188 100 176 126 150 128C124 127 112 100 115 66Z" tone={GOLD} by={5} />
        <Bit d={box(141, 127, 18, 18, 3)} tone={GOLD} />
        <Bit d={box(122, 143, 56, 19, 5)} tone={PEACH} />
        <path fill="#fff" d="M150 78L155 89L167 90L158 98L161 110L150 103L139 110L142 98L133 90L145 89Z" />
      </g>
      <Spark x={60} y={96} />
      <Spark x={244} y={84} late={0.6} />
      <Spark x={80} y={140} late={1.2} />
      <Spark x={230} y={138} late={0.3} />
    </Scene>
  )
}
