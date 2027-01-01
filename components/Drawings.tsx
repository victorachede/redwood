import '@/components/poster.css'

/*
 * EWIN's own drawings. Wobbly ink lines, pale fills, one small movement each.
 * Scenes share a 300 × 260 sheet; the flame has its own square one.
 */

const pen = { stroke: '#161613', strokeWidth: 3.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const spark = (x: number, y: number, s: number, late = false) => (
  <path className={`po-twinkle${late ? ' po-late' : ''}`} style={{ transformOrigin: `${x}px ${y}px` }}
    d={`M${x} ${y - s} Q${x + 1} ${y - 1} ${x + s} ${y} Q${x + 1} ${y + 1} ${x} ${y + s} Q${x - 1} ${y + 1} ${x - s} ${y} Q${x - 1} ${y - 1} ${x} ${y - s}Z`}
    fill="#ffd466" strokeWidth={2.5} />
)

const ART = {
  cards: (
    <>
      <g className="po-lean-l"><path d="M60 78 Q96 66 134 62 Q142 120 150 176 Q112 184 76 190 Q66 134 60 78Z" fill="#e8e0ff" /></g>
      <g className="po-lean-r"><path d="M166 62 Q204 68 242 80 Q232 136 224 192 Q188 184 150 176 Q158 120 166 62Z" fill="#d6f3e3" /></g>
      <g className="po-float"><path d="M102 46 Q150 40 198 47 Q202 112 199 176 Q150 182 101 175 Q97 110 102 46Z" fill="#fff" />
        <path d="M122 82 Q150 78 178 83 M122 104 Q146 101 168 105" fill="none" />
        <path d="M128 140 l14 14 30 -32" fill="none" stroke="#22457f" strokeWidth={6} /></g>
      {spark(58, 52, 11)}{spark(248, 48, 8, true)}
    </>
  ),
  voice: (
    <>
      <g className="po-float"><path d="M74 132 Q70 52 150 48 Q232 50 226 132" fill="none" strokeWidth={9} />
        <rect x="56" y="120" width="44" height="70" rx="20" fill="#ffe0d6" />
        <rect x="200" y="120" width="44" height="70" rx="20" fill="#ffe0d6" />
        <path d="M222 190 Q218 214 172 212" fill="none" /><rect x="138" y="200" width="36" height="24" rx="12" fill="#ffefc0" /></g>
      <g className="po-pulse" fill="none"><path d="M136 112 Q126 138 136 164" /><path d="M164 112 Q174 138 164 164" /><path d="M150 124 V152" /></g>
      {spark(54, 62, 9)}{spark(250, 74, 11, true)}
    </>
  ),
  book: (
    <>
      <path d="M44 70 Q100 52 150 78 Q202 52 256 68 Q260 128 258 188 Q204 174 150 200 Q98 174 42 190 Q40 128 44 70Z" fill="#fff" />
      <path d="M150 78 Q148 138 150 200" fill="none" />
      <path d="M68 100 Q98 92 126 104 M68 126 Q98 118 126 130 M68 152 Q90 146 112 152" fill="none" />
      <g className="po-write"><path d="M188 152 L240 60 L262 72 L210 164 L186 176Z" fill="#ffefc0" /><path d="M188 152 L210 164 M228 82 L250 94" fill="none" /></g>
      {spark(108, 48, 10)}{spark(258, 40, 8, true)}
    </>
  ),
  table: (
    <>
      <path d="M48 150 Q150 138 254 150 L250 170 Q150 160 52 170Z" fill="#ffe0d6" />
      <path d="M78 170 L68 220 M224 170 L236 220" fill="none" />
      <g className="po-float"><circle cx="96" cy="88" r="26" fill="#dcebff" /><path d="M62 146 Q66 112 96 114 Q128 112 132 143" fill="#dcebff" />
        <path d="M86 86 h1 M106 86 h1 M88 98 Q96 104 106 97" fill="none" /></g>
      <g className="po-float po-late"><circle cx="204" cy="88" r="26" fill="#d6f3e3" /><path d="M168 143 Q170 112 204 114 Q234 112 240 146" fill="#d6f3e3" />
        <path d="M194 86 h1 M214 86 h1 M194 97 Q204 105 212 98" fill="none" /></g>
      {spark(150, 62, 12)}
    </>
  ),
  trophy: (
    <>
      <g className="po-float">
        <path d="M98 74 Q54 68 62 104 Q70 132 110 130 M202 74 Q246 68 238 104 Q230 132 190 130" fill="none" strokeWidth={8} />
        <path d="M94 52 Q150 44 206 52 Q206 132 165 152 Q150 158 135 152 Q94 132 94 52Z" fill="#ffd466" />
        <path d="M135 153 Q140 176 128 190 L172 190 Q160 176 165 153" fill="#ffd466" />
        <path d="M108 190 Q150 184 192 190 L198 218 Q150 224 102 218Z" fill="#e8e0ff" />
        <path d="M150 74 L158 92 L178 94 L163 107 L168 127 L150 116 L132 127 L137 107 L122 94 L142 92Z" fill="#fff" />
      </g>
      {spark(58, 52, 13)}{spark(244, 44, 10, true)}{spark(250, 170, 8)}
    </>
  ),
  target: (
    <>
      <path d="M104 196 L86 224 M196 196 L214 224" fill="none" strokeWidth={6} />
      <circle cx="150" cy="130" r="86" fill="#ffe0d6" /><circle cx="150" cy="130" r="60" fill="#fff" />
      <circle cx="150" cy="130" r="36" fill="#ffe0d6" /><circle cx="150" cy="130" r="13" fill="#22457f" />
      <g className="po-nudge"><path d="M162 118 L230 52" fill="none" strokeWidth={6} />
        <path d="M218 64 L214 36 L232 48 L250 30 L248 60 L262 72 L232 78Z" fill="#d6f3e3" /></g>
      {spark(54, 58, 11)}{spark(254, 150, 9, true)}
    </>
  ),
  sprout: (
    <>
      <path d="M100 160 Q150 152 200 160 L186 222 Q150 228 114 222Z" fill="#ffe0d6" />
      <path d="M88 142 Q150 132 212 142 L208 164 Q150 158 92 164Z" fill="#ffd0c2" />
      <g className="po-sway"><path d="M150 140 Q146 112 152 84" fill="none" strokeWidth={5} />
        <path d="M150 110 Q104 116 88 76 Q132 66 150 110Z" fill="#d6f3e3" />
        <path d="M152 88 Q158 42 210 44 Q204 90 152 88Z" fill="#b9ebd0" /></g>
      <path d="M132 188 h1 M168 188 h1 M138 201 Q150 210 162 201" fill="none" />
      {spark(232, 112, 10)}{spark(70, 128, 8, true)}
    </>
  ),
  magnify: (
    <>
      <path d="M52 56 Q118 44 190 52 Q196 130 190 210 Q120 216 54 208 Q46 130 52 56Z" fill="#fff" />
      <path d="M76 88 Q112 84 148 90 M76 118 Q104 114 130 118 M76 178 Q110 174 146 180" fill="none" />
      <path d="M78 140 l24 22 M102 140 l-24 22" fill="none" stroke="#c23b26" strokeWidth={5} />
      <g className="po-seek"><path d="M212 172 L248 214" fill="none" strokeWidth={15} /><path d="M212 172 L248 214" fill="none" stroke="#ffd466" strokeWidth={8} />
        <circle cx="182" cy="136" r="48" fill="#dcebff" fillOpacity=".75" strokeWidth={7} />
        <path d="M156 122 Q164 104 182 104" fill="none" stroke="#fff" strokeWidth={6} /></g>
      {spark(230, 58, 12)}
    </>
  ),
  radio: (
    <>
      <path d="M92 96 L178 40" fill="none" /><circle cx="181" cy="38" r="7" fill="#ffe0d6" />
      <g className="po-bounce"><path d="M54 96 Q150 88 246 96 Q252 152 246 208 Q150 214 54 208 Q48 150 54 96Z" fill="#e8e0ff" />
        <circle cx="106" cy="152" r="34" fill="#fff" /><circle cx="106" cy="152" r="16" fill="#ffefc0" />
        <path d="M166 124 H222 M166 142 H222" fill="none" /><circle cx="176" cy="178" r="13" fill="#d6f3e3" /><circle cx="214" cy="178" r="13" fill="#ffe0d6" /></g>
      <g className="po-note"><path d="M236 70 V38 L262 32 V62" fill="none" /><ellipse cx="229" cy="71" rx="8" ry="6" fill="#161613" /><ellipse cx="255" cy="64" rx="8" ry="6" fill="#161613" /></g>
      <g className="po-note po-late"><path d="M58 66 V34" fill="none" /><ellipse cx="51" cy="67" rx="8" ry="6" fill="#161613" /><path d="M58 34 Q72 38 70 52" fill="none" /></g>
    </>
  ),
  lamp: (
    <>
      <path d="M40 212 Q150 204 262 212" fill="none" />
      <path className="po-glow" d="M96 98 L64 206 L190 206 L146 78Z" fill="#ffefc0" stroke="none" />
      <path d="M214 206 Q222 160 196 128 L150 74" fill="none" strokeWidth={7} />
      <path d="M190 206 Q214 192 240 206Z" fill="#22457f" />
      <path d="M112 44 Q160 40 172 80 L90 112 Q78 66 112 44Z" fill="#d6f3e3" />
      <g className="po-float"><path d="M74 170 Q100 162 124 172 Q148 162 174 170 L174 204 Q148 196 124 206 Q100 196 74 204Z" fill="#fff" /><path d="M124 172 V204" fill="none" /></g>
      {spark(238, 70, 12)}{spark(54, 120, 9, true)}
    </>
  ),
  rocket: (
    <>
      <g className="po-float">
        <path d="M150 34 Q196 70 188 156 Q150 166 112 156 Q104 70 150 34Z" fill="#fff" />
        <path d="M114 120 Q78 134 78 184 Q100 168 118 166 M186 120 Q222 134 222 184 Q200 168 182 166" fill="#ffe0d6" />
        <circle cx="150" cy="96" r="20" fill="#dcebff" />
        <path d="M124 161 H176 L170 176 H130Z" fill="#e8e0ff" />
        <path className="po-flicker" d="M134 178 Q130 204 150 228 Q170 204 166 178 Q158 192 150 182 Q142 192 134 178Z" fill="#ffd466" />
      </g>
      {spark(62, 76, 13)}{spark(238, 60, 10, true)}{spark(244, 122, 7)}
    </>
  ),
  mail: (
    <>
      <g className="po-float"><path d="M62 88 Q150 82 238 88 Q242 140 238 196 Q150 202 62 196 Q58 142 62 88Z" fill="#fff" />
        <path d="M63 90 L150 152 L237 90" fill="#dcebff" /><path d="M64 194 L122 140 M236 194 L178 140" fill="none" />
        <circle cx="150" cy="152" r="17" fill="#ffe0d6" /></g>
      <path className="po-dash" d="M44 62 Q90 30 130 56" fill="none" strokeDasharray="2 12" />
      {spark(232, 56, 12)}
    </>
  ),
  lost: (
    <>
      <path d="M52 78 L116 58 L184 80 L248 60 L246 188 L184 208 L116 186 L54 206Z" fill="#fff" />
      <path d="M116 58 V186 M184 80 V208" fill="none" />
      <path d="M72 174 Q96 120 134 138 Q176 162 208 112" fill="none" stroke="#22457f" strokeDasharray="3 12" />
      <g className="po-float"><path d="M208 112 Q182 82 188 62 Q194 42 210 42 Q230 44 232 64 Q232 84 208 112Z" fill="#ffe0d6" />
        <path d="M201 60 Q204 50 213 52 Q222 58 212 66 L210 74 M210 84 v1" fill="none" /></g>
      {spark(66, 46, 11, true)}
    </>
  ),
  plug: (
    <>
      <g className="po-nudge"><path d="M40 196 Q40 140 96 138" fill="none" strokeWidth={8} />
        <path d="M94 112 Q128 108 134 120 V158 Q128 170 94 164 Q86 138 94 112Z" fill="#e8e0ff" />
        <path d="M134 126 H156 M134 152 H156" fill="none" strokeWidth={7} /></g>
      <path d="M260 70 Q262 136 206 138" fill="none" strokeWidth={8} />
      <path d="M208 112 Q174 108 168 120 V158 Q174 170 208 164 Q216 138 208 112Z" fill="#d6f3e3" />
      {spark(152, 92, 12)}{spark(160, 190, 9, true)}{spark(132, 72, 7)}
    </>
  ),
} as const

export type ArtName = keyof typeof ART

export function Art({ name }: { name: ArtName }) {
  return (
    <svg className="po-art" viewBox="30 24 240 210" aria-hidden>
      <g {...pen}>{ART[name]}</g>
    </svg>
  )
}

/** The streak campfire: ink line, colour sitting off it. Burnt low and dozing
 *  when there is no streak. */
export function Flame({ lit, size = 48, className = '' }: { lit: boolean; size?: number; className?: string }) {
  const small = size < 32
  const outer = 'M48 6 C51 20 72 29 72 54 C72 70 61 78 49 78 C37 78 26 70 26 56 C26 45 31 39 36 34 C36 44 40 47 43 47 C38 30 41 17 48 6Z'
  const inner = 'M50 42 C52 51 61 53 60.5 63 C60.5 71 55 75 49 75 C43 75 38 71 38.5 64 C39 55 47 52 50 42Z'
  const logs = ['M9 81 L16 72 L90 90 L85 99Z', 'M84 72 L91 81 L15 99 L10 90Z']
  return (
    <svg className={`fl ${lit ? 'fl-lit' : 'fl-off'} ${className}`} width={size} height={size} viewBox="0 0 100 106" aria-hidden>
      <g stroke="#161613" strokeWidth={small ? 5 : 2.6} strokeLinecap="round" strokeLinejoin="round">
        {lit && (
          <>
            <path className="fl-lick" d="M31 74 C20 66 20 54 27 44 C28 54 34 54 36 58 C40 65 38 72 31 74Z" fill="#ff9e7d" />
            <path className="fl-lick fl-lick-2" d="M68 74 C79 67 81 54 74 42 C73 53 67 54 65 59 C60 66 62 72 68 74Z" fill="#ff9e7d" />
          </>
        )}
        <g className="fl-body">
          <path d={outer} fill={lit ? '#e86a45' : '#dedcd6'} stroke="none" transform="translate(4 3)" />
          <path d={outer} fill={lit ? '#ff9e7d' : '#f4f3ef'} />
          <g className="fl-core">
            <path d={inner} fill={lit ? '#e8a100' : '#dedcd6'} stroke="none" transform="translate(3 2.5)" />
            <path d={inner} fill={lit ? '#ffcb45' : '#fff'} />
          </g>
        </g>
        {logs.map((d) => (
          <g key={d}>
            <path d={d} fill={lit ? '#c9a06a' : '#dedcd6'} stroke="none" transform="translate(3 3)" />
            <path d={d} fill={lit ? '#ffebd0' : '#f4f3ef'} />
          </g>
        ))}
        {lit && !small && (
          <g fill="#ffcb45" strokeWidth={1.6}>
            {[[36, 34, 0], [62, 30, 0.7], [50, 14, 1.3], [30, 50, 1.8], [70, 48, 0.4]].map(([x, y, wait]) => (
              <circle key={x} className="fl-spark" cx={x} cy={y} r="2.4" style={{ animationDelay: `-${wait}s` }} />
            ))}
          </g>
        )}
        {!small && (
          <g fill="none">
            <path d="M6 105 Q50 103.5 96 105" />
            {lit ? (
              <>
                <path className="fl-ember" d="M10 36h10M15 31v10" />
                <path className="fl-ember fl-ember-2" d="M82 22h9M86.5 17.5v9" />
                <path className="fl-ember" d="M80 56h8M84 52v8" />
              </>
            ) : (
              <>
                <path className="fl-zz" d="M74 34 h10 l-10 11 h10" />
                <path className="fl-zz fl-ember-2" d="M88 17 h7 l-7 8 h7" />
              </>
            )}
          </g>
        )}
      </g>
    </svg>
  )
}
