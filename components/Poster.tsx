import type { ReactNode } from 'react'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import { SUBJECTS } from '@/app/lib/subjects'
import { Art, type ArtName } from '@/components/Drawings'
import '@/components/poster.css'

export { Art, type ArtName }

/** One pale fill per subject, in SUBJECTS order. */
export const TINTS = ['#dcebff', '#e8e0ff', '#d6f3e3', '#e9f3c9', '#ffe0d6', '#ffefc0']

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
