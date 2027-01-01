import drawings from './subject-drawings.json'
import './subject-drawings.css'

/** One subject's ink drawing, moving. `n` is its place in SUBJECTS. */
export function SubjectDrawing({ n, decor = true, className }: { n: number; decor?: boolean; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="12 14 276 244"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: drawings.subjects[n] + (decor ? drawings.decor : '') }}
    />
  )
}
