/* Spot: a magnifying glass sweeping over Chidi's working.
 * Class: three hands up. */

export function Hunting() {
  return (
    <svg viewBox="0 0 300 180" className="sp-scene" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M30 170C100 168.5 190 171 272 169" />
        <path fill="#5A97E0" stroke="none" d="M72 22C130 19 180 26 232 21L236 160C180 163 120 158 74 162Z" />
        <path fill="#fff" d="M65 16C125 13 175 20 225 15Q231 15 231 21C228 66 233 108 229 153Q229 159 223 158.5C170 156 120 161 67 158Q61 158 61 152C64 108 58 66 60 22Q60 16 65 16Z" />
        <path fill="none" stroke="#FF9E7D" d="M88 18L86 157" />
        <path fill="none" strokeWidth="3" d="M100 48C126 45 150 51 178 47M100 78C132 76 160 82 206 77M100 108C120 105 140 110 164 107M100 136C116 134 128 138 142 135" />
        <g className="sp-lens">
          <path fill="none" strokeWidth="13" d="M196 118L232 152" />
          <path fill="none" stroke="#FFCB45" strokeWidth="8" d="M196 118L232 152" />
          <path fill="#bfe0ff" fillOpacity=".65" strokeWidth="5" d="M172 62C196 62 211 79 210 98C209 119 192 131 171 130C150 129 137 114 138 95C139 76 152 62 175 62" />
          <path fill="none" stroke="#fff" strokeWidth="5" d="M153 86Q158 74 170 73" />
        </g>
        <path className="qs-twk" fill="none" strokeWidth="2.4" d="M30 56h14M37 49v14" />
        <path className="qs-twk" style={{ animationDelay: '-.9s' }} fill="none" strokeWidth="2.4" d="M262 40h14M269 33v14" />
      </g>
    </svg>
  )
}

const hand = (x: number, fill: string, late: number) => (
  <g className="sp-hand" style={{ animationDelay: `${-late}s` }} transform={`translate(${x} 0)`}>
    <path fill={fill} d="M-13 172L-12 96C-22 90 -27 78 -25 68Q-22 62 -17 67L-11 78L-11 46Q-7 40 -3 46L-2 66L0 38Q4 32 8 38L8 66L11 44Q15 39 18 45L17 70L21 56Q25 52 27 58C26 80 24 90 16 98L15 172Z" />
  </g>
)

export function HandsUp() {
  return (
    <svg viewBox="0 0 300 180" className="sp-scene" aria-hidden>
      <g stroke="#161613" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {hand(74, '#FF9E7D', 0)}
        {hand(150, '#FFCB45', 0.5)}
        {hand(226, '#8FC2FF', 1)}
        <path fill="#fff" stroke="none" d="M20 150h260v30H20Z" />
        <path fill="none" d="M28 150C100 148 190 152 274 149" />
        <path className="qs-twk" fill="none" strokeWidth="2.4" d="M28 54h14M35 47v14" />
        <path className="qs-twk" style={{ animationDelay: '-.9s' }} fill="none" strokeWidth="2.4" d="M258 66h14M265 59v14" />
      </g>
    </svg>
  )
}

/** A red ring scrawled round the slip, and a tick for the lines that were fine. */
export function Ring() {
  return (
    <svg className="sp-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path d="M14 20C38 3 88 5 96 38C104 74 66 96 34 93C4 90 -4 62 6 38C14 20 36 10 62 10" fill="none" stroke="#e5484d" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
      <path d="M4 13Q7 15 9.5 19Q13 10 21 4" fill="none" stroke="#2fa86e" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
