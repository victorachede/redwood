/* EWIN's own icons: drawn with a wobbly pen, colour sitting just off the line. */

type Shape = { d: string; fill: string; shade: string; lines?: string }

const ICONS: Record<'camera' | 'clip' | 'send' | 'calc' | 'phone' | 'back' | 'play' | 'pause' | 'exit', Shape> = {
  camera: {
    d: 'M4 11 Q7 9.5 10 10 L12.5 6 Q17 5 21.5 6 L24 10 Q27.5 9.5 29 11.5 Q30 19 28.5 27 Q17 28.5 4.5 27 Q3 19 4 11Z',
    lines: 'M16.5 13.5 C20 13.5 22.5 16 22 19.5 C21.5 23 18 24.5 15 23.5 C11.5 22.5 10.5 18.5 12 16 C13 14.5 14.5 13.5 17.5 13.8',
    fill: '#bfe0ff',
    shade: '#5a97e0',
  },
  clip: {
    d: 'M7 4 Q15 3 21 4 L27 10 Q26.5 20 27 29 Q17 30.5 7 29 Q6 17 7 4Z',
    lines: 'M21 4.5 L20.5 10.5 L27 10 M11.5 16 Q16 15 22 16 M11.5 21.5 Q15 20.8 18.5 21.6',
    fill: '#ffefc0',
    shade: '#e8a100',
  },
  send: {
    d: 'M3 15 Q16 9 30 3.5 Q26 17 20.5 29 Q18 23 15.5 19 Q9 17.5 3 15Z',
    lines: 'M15.5 19 L29 5',
    fill: '#fff',
    shade: '#ff9e7d',
  },
  calc: {
    d: 'M8 3.5 Q17 2.5 25.5 3.5 Q27 16 26 29.5 Q17 31 7.5 29.5 Q6.5 17 8 3.5Z',
    lines: 'M11.5 8 Q17 7.4 22 8 L22 12.5 L11.5 12.8Z M12 18.5v.4 M17 18.3v.4 M22 18.5v.4 M12 24.5v.4 M17 24.3v.4 M22 24.5v.4',
    fill: '#d6f3e3',
    shade: '#2fa86e',
  },
  phone: {
    d: 'M8 4 Q11 3 12.5 5 L15 10.5 Q14.5 13 12 14 Q15 20 20.5 22.5 Q22 20 24.5 20.5 L29 23.5 Q30 26 27.5 28.5 Q23 32 16 27.5 Q8.5 22 5 14 Q3.5 8 8 4Z',
    lines: 'M20 5 Q27 7 28.5 14 M20 10 Q23 11 23.5 14',
    fill: '#ffe0d6',
    shade: '#ff9a6b',
  },
  exit: {
    d: 'M4 4.5 Q11 3.5 18.5 4.5 Q19.5 16 18.5 29.5 Q11 30.5 4 29.5 Q3 17 4 4.5Z',
    lines: 'M14.5 17v.5 M18.5 16.8 Q24 16 31 17 M26.5 11.5 Q29 14.8 31.5 17 Q29 19.5 26.5 22.5 M2 30 Q17 29.2 30 30',
    fill: '#ffcb45',
    shade: '#e8a100',
  },
  back: { d: '', lines: 'M27 17 Q17 16 6 17.5 M13 9 Q9 13.5 5.5 17.3 Q9.5 21 13.5 25.5', fill: 'none', shade: 'none' },
  play: { d: 'M9 5 Q11 4 13 5 Q21 10.5 28 15.5 Q29.5 17 28 18.5 Q20 24 12.5 29 Q9.5 30 9 27 Q8 16 9 5Z', fill: '#fff', shade: '#ffcb45' },
  pause: {
    d: 'M8 5 Q11 4 13.5 5 Q14.5 16 13.5 29 Q11 30 8 29 Q7 17 8 5Z M20 5 Q23 4 25.5 5 Q26.5 17 25.5 29 Q23 30 20 29 Q19 16 20 5Z',
    fill: '#fff',
    shade: '#ffcb45',
  },
}

export function Ink({ name, size = 26 }: { name: keyof typeof ICONS; size?: number }) {
  const { d, lines, fill, shade } = ICONS[name]
  return (
    <svg viewBox="0 0 34 34" width={size} height={size} aria-hidden style={{ overflow: 'visible', flex: 'none' }}>
      <g stroke="#161613" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        {d && <path d={d} fill={shade} stroke="none" transform="translate(2.4 2)" />}
        {d && <path d={d} fill={fill} />}
        {lines && <path d={lines} fill="none" />}
      </g>
    </svg>
  )
}
