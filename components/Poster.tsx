import type { ReactNode } from 'react'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import { SUBJECTS } from '@/app/lib/subjects'
import '@/components/poster.css'

/** One pale fill per subject, in SUBJECTS order. */
export const TINTS = ['#dcebff', '#e8e0ff', '#d6f3e3', '#e9f3c9', '#ffe0d6', '#ffefc0']

const pen = { stroke: '#161613', strokeWidth: 3.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const ART = {
  cards: (
    <g {...pen}>
      <g className="po-lean-l"><path d="M60 78 Q96 66 134 62 Q142 120 150 176 Q112 184 76 190 Q66 134 60 78Z" fill="#e8e0ff" /></g>
      <g className="po-lean-r"><path d="M166 62 Q204 68 242 80 Q232 136 224 192 Q188 184 150 176 Q158 120 166 62Z" fill="#d6f3e3" /></g>
      <g className="po-float"><path d="M102 46 Q150 40 198 47 Q202 112 199 176 Q150 182 101 175 Q97 110 102 46Z" fill="#fff" />
        <path d="M122 82 Q150 78 178 83 M122 104 Q146 101 168 105" fill="none" />
        <path d="M128 140 l14 14 30 -32" fill="none" stroke="#22457f" strokeWidth={6} /></g>
    </g>
  ),
  voice: (
    <g {...pen}>
      <g className="po-float"><path d="M74 132 Q70 52 150 48 Q232 50 226 132" fill="none" strokeWidth={9} />
        <rect x="56" y="120" width="44" height="70" rx="20" fill="#ffe0d6" />
        <rect x="200" y="120" width="44" height="70" rx="20" fill="#ffe0d6" />
        <path d="M222 190 Q218 214 172 212" fill="none" /><rect x="138" y="200" width="36" height="24" rx="12" fill="#ffefc0" /></g>
      <g className="po-pulse" fill="none"><path d="M136 112 Q126 138 136 164" /><path d="M164 112 Q174 138 164 164" /><path d="M150 124 V152" /></g>
    </g>
  ),
  book: (
    <g {...pen}>
      <path d="M44 70 Q100 52 150 78 Q202 52 256 68 Q260 128 258 188 Q204 174 150 200 Q98 174 42 190 Q40 128 44 70Z" fill="#fff" />
      <path d="M150 78 Q148 138 150 200" fill="none" />
      <path d="M68 100 Q98 92 126 104 M68 126 Q98 118 126 130 M68 152 Q90 146 112 152" fill="none" />
      <g className="po-write"><path d="M188 152 L240 60 L262 72 L210 164 L186 176Z" fill="#ffefc0" /><path d="M188 152 L210 164" fill="none" /></g>
    </g>
  ),
  table: (
    <g {...pen}>
      <path d="M48 150 Q150 138 254 150 L250 170 Q150 160 52 170Z" fill="#ffe0d6" />
      <path d="M78 170 L68 220 M224 170 L236 220" fill="none" />
      <g className="po-float"><circle cx="96" cy="88" r="26" fill="#dcebff" /><path d="M62 146 Q66 112 96 114 Q128 112 132 143" fill="#dcebff" />
        <path d="M86 86 h1 M106 86 h1 M88 98 Q96 104 106 97" fill="none" /></g>
      <g className="po-float po-late"><circle cx="204" cy="88" r="26" fill="#d6f3e3" /><path d="M168 143 Q170 112 204 114 Q234 112 240 146" fill="#d6f3e3" />
        <path d="M194 86 h1 M214 86 h1 M194 97 Q204 105 212 98" fill="none" /></g>
    </g>
  ),
} as const

export type ArtName = keyof typeof ART

export function Art({ name }: { name: ArtName }) {
  return (
    <svg className="po-art" viewBox="30 30 240 200" aria-hidden>
      {ART[name]}
    </svg>
  )
}

/** One big drawing on a soft shape, a short title, then whatever comes next. */
export function Poster({
  art,
  subject,
  tint,
  title,
  note,
  children,
}: {
  art?: ArtName
  /** A subject id, to use that subject's own drawing and colour. */
  subject?: string
  tint?: string
  title?: ReactNode
  note?: ReactNode
  children?: ReactNode
}) {
  const n = SUBJECTS.findIndex((s) => s.id === subject)
  return (
    <section className="po">
      <div className="po-blob" style={{ background: tint ?? TINTS[n] ?? '#ffefc0' }}>
        {n >= 0 ? <SubjectDrawing n={n} className="po-art" /> : <Art name={art ?? 'book'} />}
      </div>
      {title && <h2 className="po-title">{title}</h2>}
      {note && <p className="po-note">{note}</p>}
      {children}
    </section>
  )
}
