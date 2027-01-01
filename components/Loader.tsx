import './pages.css'

/** The one thing shown while anything loads: the school bag being packed. */
export function Loader({ full = false, label = 'Loading' }: { full?: boolean; label?: string }) {
  return (
    <div className={full ? 'pg-load pg-load-full' : 'pg-load'} role="status">
      <svg viewBox="0 0 300 260" className="pg-bag" aria-hidden>
        <g stroke="#161613" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path fill="none" d="M46 244C110 242 198 246 256 243" />
          {/* the carry handle behind the bag */}
          <path fill="none" strokeWidth="11" d="M118 142C114 88 186 88 182 142" />
          <path fill="none" stroke="#E86A45" strokeWidth="6" d="M118 142C114 88 186 88 182 142" />
          {/* the dark mouth of the bag, behind whatever drops in */}
          <path fill="#161613" d="M92 140Q150 120 208 140Q150 158 92 140Z" />
          <g className="pg-drop">
            <path fill="#6FD39B" d="M122 54L176 50L180 120L126 124Z" />
            <path fill="#fff" d="M132 64L168 61L169 76L133 79Z" />
          </g>
          <g className="pg-drop pg-second">
            <path fill="#fff" d="M139 48h22v26l22 38q6 14-9 14h-48q-15 0-9-14l22-38Z" />
            <path fill="#B7A4F7" d="M127 102h46l8 13q3 9-7 9h-48q-10 0-7-9Z" />
          </g>
          <g className="pg-drop pg-third">
            <path fill="#FFCB45" d="M140 60l20-4 12 66-20 4Z" />
            <path fill="#FF9E7D" d="M140 60l-3-14q8-10 20-4l3 14Z" />
            <path fill="#fff" d="M152 126l20-4-6 20Z" />
          </g>
          <g className="pg-bounce">
            {/* side pockets */}
            <path fill="#8FC2FF" d="M90 178Q68 180 70 206L73 232Q76 242 92 238ZM210 178Q232 180 230 206L227 232Q224 242 208 238Z" />
            <path fill="#E86A45" stroke="none" d="M96 148Q156 168 216 148L220 224Q222 246 198 246L116 246Q94 246 96 224Z" />
            <path fill="#FF9E7D" d="M92 140Q150 162 208 140L212 220Q214 242 190 242L110 242Q86 242 88 220Z" />
            {/* zip and its pull */}
            <path fill="none" strokeDasharray="1 7" d="M98 158Q150 176 202 158" />
            <path fill="#fff" d="M196 160l9 2-1 18-9-2Z" />
            <path fill="#FFCB45" d="M108 188Q150 180 192 188L190 226Q188 234 176 234L122 234Q110 234 110 226Z" />
            <path fill="none" d="M110 200Q150 192 191 200" />
            <path fill="#6FD39B" d="M150 206l5 9 10 2-7 7 1 10-9-4-9 4 1-10-7-7 10-2Z" />
          </g>
        </g>
      </svg>
      <p className="pg-wait" aria-hidden>Packing your things…</p>
      <span className="sr-only">{label}</span>
    </div>
  )
}
