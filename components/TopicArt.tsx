/* The topic list drawing: a signpost on a hill, its boards swaying. */

type Tone = [fill: string, shade: string]

function Bit({ d, tone, by = 5 }: { d: string; tone: Tone; by?: number }) {
  return (
    <>
      <path d={d} fill={tone[1]} stroke="none" transform={`translate(${by} ${by})`} />
      <path d={d} fill={tone[0]} />
    </>
  )
}

const spark = (x: number, y: number, late: number) => (
  <path className="qs-twk" style={{ animationDelay: `${-late}s` }} fill="none" strokeWidth="2.4" d={`M${x - 7} ${y}h14M${x} ${y - 7}v14`} />
)

export function Signpost() {
  return (
    <svg viewBox="0 0 300 190" className="tp-scene" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <Bit d="M54 178C84 142 124 140 152 152C182 137 222 146 248 178C200 176.5 110 180 54 178Z" tone={['#6FD39B', '#2FA86E']} />
        <Bit d="M144 40L157 40L159 156L143 157Z" tone={['#FFEBD0', '#C9A06A']} by={4} />
        <g className="tp-sway" style={{ transformOrigin: '150px 62px' }}>
          <Bit d="M104 48C140 46 176 49 202 47L222 63L202 79C170 77 136 81 104 79Z" tone={['#FF9E7D', '#E86A45']} />
          <path fill="none" d="M122 63C140 62 162 65 188 63" />
        </g>
        <g className="tp-sway tp-late" style={{ transformOrigin: '150px 104px' }}>
          <Bit d="M196 90C162 88 128 92 100 90L80 105L100 121C132 119 166 123 196 120Z" tone={['#FFCB45', '#E8A100']} />
          <path fill="none" d="M114 105C136 104 158 107 180 105" />
        </g>
        <path fill="#fff" d="M60 60C60 48 78 46 82 55C92 50 102 60 94 68C80 70 68 69 60 68C52 68 52 61 60 60Z" className="tp-drift" />
        <path fill="#fff" d="M228 118C228 108 244 106 248 114C257 110 265 119 258 126C247 128 237 127 228 126C221 126 221 119 228 118Z" className="tp-drift tp-late" />
        {spark(52, 110, 0)}
        {spark(250, 44, 0.9)}
      </g>
    </svg>
  )
}
