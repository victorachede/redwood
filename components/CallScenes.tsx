/* A phone ringing before the call, a mug cooling after it, and a marked page. */

export function RingingPhone() {
  return (
    <svg viewBox="0 0 300 200" className="vk-art" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M40 188C100 186.5 190 189 262 187" />
        <g className="vk-ring">
          <path fill="#E86A45" stroke="none" d="M105 110H208Q222 140 226 182H97Q95 140 105 110Z" />
          <path fill="#FF9E7D" d="M98 104C130 101 170 106 200 102Q214 130 218 176Q218 184 208 183C170 180 130 186 92 182Q84 182 84 174Q86 132 98 104Z" />
          <path fill="#fff" d="M150 116a30 30 0 1 0 .1 0Z" />
          <path fill="none" strokeWidth="5" d="M150 127v.5M166 134v.5M171 149v.5M163 163v.5M137 163v.5M129 149v.5M134 134v.5" />
          <path fill="#FFCB45" d="M150 140a7 7 0 1 0 .1 0Z" />
          <path fill="#FF9E7D" d="M66 74C70 46 110 40 150 40C192 40 232 48 236 74Q240 94 224 96L204 94Q194 92 196 78C180 66 122 66 104 78Q106 94 94 94L76 96Q62 94 66 74Z" />
        </g>
        <g className="vk-waves" fill="none" strokeWidth="3">
          <path d="M48 50Q36 66 40 88M30 38Q10 64 18 102M252 50Q264 66 260 88M270 38Q290 64 282 102" />
        </g>
      </g>
    </svg>
  )
}

export function CoolingMug() {
  return (
    <svg viewBox="0 0 300 200" className="vk-art" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M40 188C100 186.5 190 189 262 187" />
        <path fill="none" strokeWidth="14" d="M188 114C224 108 228 154 188 156" />
        <path fill="none" stroke="#6FD39B" strokeWidth="9" d="M188 114C224 108 228 154 188 156" />
        <path fill="#2FA86E" stroke="none" d="M108 96h92v70q-2 22-24 22h-44q-22 0-24-22Z" />
        <path fill="#6FD39B" d="M100 90C130 87 162 93 192 89L190 164Q188 184 168 183C150 181 136 185 122 183Q104 182 102 164Z" />
        <path fill="none" stroke="#fff" strokeWidth="6" d="M114 106Q113 134 116 158" />
        <path fill="none" d="M134 134v3M160 134v3M134 151q13 11 26 0" />
        <g fill="none" strokeWidth="3">
          {[126, 148, 170].map((x, i) => (
            <path key={x} className="vk-steam" style={{ animationDelay: `${i * -0.8}s` }} d={`M${x} 74q-10-12 0-24t0-24`} />
          ))}
        </g>
      </g>
    </svg>
  )
}

export function MarkedPage() {
  return (
    <svg viewBox="0 0 300 200" className="vk-art" aria-hidden>
      <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" d="M40 188C100 186.5 190 189 262 187" />
        <path fill="#8B72E0" stroke="none" d="M92 28C140 25 180 32 220 27L224 184C180 187 130 182 94 186Z" />
        <path fill="#fff" d="M84 20C130 17 170 24 212 19Q218 19 218 25C215 76 220 124 216 176Q216 182 210 181.5C166 179 126 184 86 181Q80 181 80 175C83 124 77 76 79 26Q79 20 84 20Z" />
        <path fill="none" stroke="#FF9E7D" d="M104 22V180" />
        <path fill="none" strokeWidth="3" d="M116 52C136 50 160 54 182 51M116 86C140 84 158 88 190 85M116 120C132 118 148 122 168 119" />
        <g fill="none" stroke="#e5484d" strokeWidth="4">
          <path className="lc-chalk" pathLength={1} d="M188 44l7 10l16-22" />
          <path className="lc-chalk" style={{ animationDelay: '.4s' }} pathLength={1} d="M194 78l7 10l16-22" />
        </g>
        <g className="lc-piece">
          <path fill="#FF9E7D" d="M198 150L236 108L250 120L212 163L194 169Z" />
          <path fill="none" d="M228 117L242 129" />
        </g>
      </g>
    </svg>
  )
}
