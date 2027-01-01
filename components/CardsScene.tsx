/* The Cards drawings: a box the cards jump out of while the deck is empty,
 * and a tied-up bundle hopping when there is nothing left to review. */

type Tone = [fill: string, shade: string]
const PEACH: Tone = ['#FF9E7D', '#E86A45']
const GREEN: Tone = ['#6FD39B', '#2FA86E']
const GOLD: Tone = ['#FFCB45', '#E8A100']
const BLUE: Tone = ['#8FC2FF', '#5A97E0']
const LAV: Tone = ['#B7A4F7', '#8B72E0']

function Bit({ d, tone, by = 5 }: { d: string; tone: Tone; by?: number }) {
  return (
    <>
      <path d={d} fill={tone[1]} stroke="none" transform={`translate(${by} ${by})`} />
      <path d={d} fill={tone[0]} />
    </>
  )
}

const CARD = 'M-30 -40 C-10 -42 12 -39 30 -41 Q36 -41 36 -35 C35 -10 37 16 35 38 Q35 44 29 43 C8 42 -12 45 -31 43 Q-36 43 -36 37 C-35 14 -37 -12 -35 -35 Q-35 -40 -30 -40Z'
const spark = (x: number, y: number, late: number) => (
  <path className="qs-twk" style={{ animationDelay: `${-late}s` }} fill="none" strokeWidth="2.4" d={`M${x - 7} ${y}h14M${x} ${y - 7}v14`} />
)

function Face({ x, y, turn, tone, mark, className }: { x: number; y: number; turn: number; tone: Tone; mark: string; className?: string }) {
  return (
    <g className={className}>
      <g transform={`translate(${x} ${y}) rotate(${turn})`}>
        <Bit d={CARD} tone={['#fff', tone[0]]} />
        <text y="4" textAnchor="middle" fontSize="34" fontWeight="700" fill={tone[1]} stroke="none">{mark}</text>
        <path fill="none" d="M-20 22C-6 20 8 24 20 21" />
      </g>
    </g>
  )
}

export function CardsScene({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 300 220" className="cd-scene" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M26 204 C90 202.5 190 205.5 276 203" />
        {done ? (
          <g className="qs-hop">
            <Face x={136} y={132} turn={-14} tone={LAV} mark="" />
            <Face x={164} y={130} turn={12} tone={BLUE} mark="" />
            <Face x={150} y={136} turn={-1} tone={GOLD} mark="" />
            <path fill="#FF9E7D" d="M113 128C140 126 168 131 187 128L187 142C165 145 138 140 113 143Z" />
            <g className="qs-flag" style={{ transformOrigin: '150px 134px' }}>
              <Bit d="M150 134C132 112 118 128 134 136C122 150 138 156 150 136C162 156 178 148 166 136C182 126 166 112 150 134Z" tone={PEACH} by={3} />
            </g>
            <g className="cd-stamp">
              <path fill="#fff" d="M214 74C230 73 240 85 239 99C239 114 227 124 213 123C199 123 188 112 189 98C189 84 200 73 216 74Z" />
              <path fill="none" stroke="#1f9d62" strokeWidth="8" d="M200 99L210 109L229 86" />
            </g>
          </g>
        ) : (
          <>
            <Face x={104} y={100} turn={-18} tone={BLUE} mark="?" className="cd-rise" />
            <Face x={152} y={80} turn={3} tone={GOLD} mark="A" className="cd-rise cd-r1" />
            <Face x={198} y={102} turn={18} tone={GREEN} mark="!" className="cd-rise cd-r2" />
            <Bit d="M74 132C110 129 190 134 228 131C227 152 222 178 220 198Q219 203 212 202C170 201 130 205 88 202Q82 202 81 196C79 176 75 154 74 132Z" tone={PEACH} by={6} />
            <Bit d="M74 132C98 133 110 134 120 132C124 152 178 150 182 132C196 131 210 133 228 131" tone={PEACH} by={0} />
            <path fill="#FFEBD0" d="M122 168C140 166 162 170 180 167L180 185C160 187 140 183 122 186Z" />
            <path fill="none" d="M134 177C146 176 156 179 168 176" />
          </>
        )}
        {spark(44, 70, 0)}
        {spark(262, 58, 0.6)}
        {spark(48, 160, 1.2)}
        {spark(256, 150, 0.3)}
      </g>
    </svg>
  )
}
