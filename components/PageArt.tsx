/* Drawings for the quiet pages: a lifebuoy, a padlock, a scroll, a loose plug. */

const Frame = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 300 180" className="pg-art" aria-hidden>
    <g stroke="#161613" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path fill="none" d="M44 170C100 168.5 190 171 258 169" />
      {children}
    </g>
  </svg>
)

const ring = 'M150 22a64 64 0 1 0 .1 0ZM150 58a28 28 0 1 1-.1 0Z'

export function Lifebuoy() {
  return (
    <Frame>
      <g className="pg-bob">
        <path fill="#E86A45" stroke="none" fillRule="evenodd" transform="translate(6 5)" d={ring} />
        <path fill="#fff" fillRule="evenodd" d={ring} />
        <path fill="#FF9E7D" d="M127 26L140 59Q150 56 160 59L173 26Q150 18 127 26ZM127 146L140 113Q150 116 160 113L173 146Q150 154 127 146ZM90 63L123 76Q120 86 123 96L90 109Q82 86 90 63ZM210 63L177 76Q180 86 177 96L210 109Q218 86 210 63Z" />
      </g>
    </Frame>
  )
}

export function Padlock() {
  return (
    <Frame>
      <g className="pg-bob">
        <path fill="none" strokeWidth="16" d="M122 84V62C122 24 178 24 178 62V84" />
        <path fill="none" stroke="#fff" strokeWidth="11" d="M122 84V62C122 24 178 24 178 62V84" />
        <path fill="#E8A100" stroke="none" d="M107 86h98v74h-98Z" />
        <path fill="#FFCB45" d="M100 80C132 77 168 83 200 79L198 154C166 157 132 151 102 155Z" />
        <path fill="#161613" d="M150 101a10 10 0 0 1 5 19l4 18h-18l4-18a10 10 0 0 1 5-19Z" />
      </g>
    </Frame>
  )
}

export function Scroll() {
  return (
    <Frame>
      <g className="pg-bob">
        <path fill="#5A97E0" stroke="none" d="M110 40h100v116H110Z" />
        <path fill="#fff" d="M102 34C134 31 170 37 202 33L200 148C168 151 134 145 104 149Z" />
        <path fill="none" strokeWidth="3" d="M118 62C136 60 162 64 186 61M118 84C140 82 158 86 186 83M118 106C134 104 150 108 162 105" />
        <path fill="#8FC2FF" d="M90 22C130 19 172 25 212 21a9 9 0 0 1 0 18C172 43 130 37 90 40a9 9 0 0 1 0-18ZM90 140C130 137 172 143 212 139a9 9 0 0 1 0 18C172 161 130 155 90 158a9 9 0 0 1 0-18Z" />
        <path fill="#FF9E7D" d="M186 118a14 14 0 1 0 .1 0Z" />
      </g>
    </Frame>
  )
}

export function LoosePlug() {
  return (
    <Frame>
      <path fill="#B7A4F7" d="M218 74C240 72 252 74 262 73V132C250 131 238 134 218 132Z" />
      <path fill="none" strokeWidth="4" d="M233 91v10M233 106v10" />
      <g className="pg-pull">
        <path fill="none" strokeWidth="6" d="M108 103C70 103 88 160 40 164" />
        <path fill="#FF9E7D" d="M108 78C140 74 158 82 158 103S140 130 108 128Z" />
        <path fill="#fff" d="M158 90h26v8h-26ZM158 110h26v8h-26Z" />
      </g>
      <path className="pg-spark" fill="none" strokeWidth="3" d="M196 84l8-14M200 103h14M196 122l8 14" />
    </Frame>
  )
}

export function Signpost() {
  return (
    <Frame>
      <path fill="#FFCB45" d="M145 60h11l2 108h-14Z" />
      <g className="pg-swing">
        <path fill="#2FA86E" stroke="none" d="M99 37h104l24 20-24 20H99Z" />
        <path fill="#6FD39B" d="M93 32C128 29 165 35 196 32L221 52L197 72C160 69 128 75 95 71Z" />
        <path fill="none" strokeWidth="3" d="M140 44c2-9 22-9 21 1 0 7-10 6-10 13M151 64v1" />
      </g>
      <path fill="#8FC2FF" d="M207 86C180 84 140 90 103 87L80 105L104 124C140 121 175 127 206 123Z" />
      <path fill="none" strokeWidth="3" d="M118 106c20-3 50 3 72-1" />
    </Frame>
  )
}

export function SnappedPencil() {
  return (
    <Frame>
      <g className="pg-left">
        <path fill="#E8A100" stroke="none" d="M68 101l67-14-6 14 12 8-64 13Z" />
        <path fill="#FFCB45" d="M62 96l70-15-6 15 12 8-68 15Z" />
        <path fill="#FF9E7D" d="M62 96l-16 4q-8 13 2 26l22-7Z" />
      </g>
      <g className="pg-right">
        <path fill="#FFCB45" d="M158 76l60-13 8 23-62 13 6-13Z" />
        <path fill="#fff" d="M218 63l38 3-30 20Z" />
        <path fill="#161613" d="M244 65l12 1-10 7Z" />
      </g>
      <path className="pg-spark" fill="none" strokeWidth="3" d="M146 66l-4-18M158 62l10-15M146 120l-6 16" />
    </Frame>
  )
}

export function Writing() {
  return (
    <Frame>
      <path className="pg-line" pathLength={100} fill="none" stroke="#22457f" strokeWidth="4" d="M70 148c14-16 24 10 38-4s24 8 40-4 26 10 42-2 26 2 40-4" />
      <g className="pg-write">
        <path fill="#FFCB45" d="M70 148l6-26 58-70 20 17-58 70Z" />
        <path fill="#FF9E7D" d="M134 52l10-12q14 0 20 17l-10 12Z" />
        <path fill="#161613" d="M70 148l3-13 9 8Z" />
      </g>
    </Frame>
  )
}
