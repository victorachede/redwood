import { DOODLES, type DoodleName } from '@/app/lib/doodles'

/** One of Ewin's drawings. The markup is our own constant, never user input. */
export function Doodle({ name, size = 24, colour, className = '' }: { name: DoodleName; size?: number; colour?: string; className?: string }) {
  return (
    <svg
      viewBox="-2 -2 104 104"
      width={size}
      height={size}
      className={`art shrink-0 ${size < 34 ? 'art-small' : ''} ${className}`}
      style={colour ? ({ '--c': colour } as React.CSSProperties) : undefined}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: DOODLES[name] }}
    />
  )
}
