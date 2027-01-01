import '@/components/listen.css'

/* A pen line of sound. It only jumps while something is being read out. */
export function Squiggle({ on, wide = false }: { on: boolean; wide?: boolean }) {
  const d = wide
    ? 'M4 20 Q11.6 14 19.2 20 Q26.7 32 34.3 20 Q41.9 2 49.5 20 Q57.1 30 64.7 20 Q72.2 -8 79.8 20 Q87.4 36 95.0 20 Q102.6 -12 110.2 20 Q117.7 40 125.3 20 Q132.9 -6 140.5 20 Q148.1 32 155.7 20 Q163.2 2 170.8 20 Q178.4 26 186.0 20'
    : 'M3 20 Q7.8 12 12.7 20 Q17.5 38 22.3 20 Q27.2 -8 32.0 20 Q36.8 34 41.7 20 Q46.5 -2 51.3 20 Q56.2 28 61.0 20'
  return (
    <svg className={`sq ${on ? 'sq-on' : ''}`} viewBox={wide ? '0 0 190 40' : '0 0 64 40'} width={wide ? 190 : 52} height={wide ? 40 : 32} aria-hidden>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
