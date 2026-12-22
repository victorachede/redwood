'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { SubjectId } from '@/app/lib/subjects'

/**
 * The real thing, laid over each subject drawing. When a card reaches the
 * middle of the screen the drawing washes out and one idea from that subject
 * builds itself: working for maths, a labelled cell for biology, and so on.
 */

/** Delay, in seconds, before a part draws or appears. */
const at = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

/** A line that draws itself. */
const Line = ({ d, delay, c, w = 2.5 }: { d: string; delay: number; c: string; w?: number }) => (
  <path className="sv-draw" style={at(delay)} d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
)

/** Anything that fades in. */
const In = ({ delay, children }: { delay: number; children: ReactNode }) => (
  <g className="sv-in" style={at(delay)}>{children}</g>
)

const INK = '#1a1714'

const SCENES: Record<SubjectId, (c: string) => ReactNode> = {
  mathematics: (c) => (
    <>
      {['x² − 5x + 6 = 0', '(x − 2)(x − 3) = 0', 'x = 2  or  x = 3'].map((t, i) => (
        <In key={t} delay={0.2 + i * 0.7}>
          <text x="22" y={70 + i * 48} fontSize="19" fontWeight="700" fill={i === 2 ? c : INK}>{t}</text>
        </In>
      ))}
      <Line d="M232 168H384M245 204V36" delay={0.2} c="#8a8275" w={1.5} />
      <Line d="M245.5 48Q307.5 304 369.5 48" delay={0.9} c={c} w={3} />
      <In delay={2}>
        <circle cx="292" cy="168" r="5" fill={c} />
        <circle cx="323" cy="168" r="5" fill={c} />
        <text x="284" y="160" fontSize="12" fontWeight="700" fill={INK}>2</text>
        <text x="325" y="160" fontSize="12" fontWeight="700" fill={INK}>3</text>
      </In>
    </>
  ),
  physics: (c) => (
    <>
      <Line d="M24 196H356" delay={0} c={INK} w={2} />
      <Line d="M40 196Q190 -84 340 196" delay={0.3} c={c} w={2} />
      {[0, 0.2, 0.4, 0.5, 0.6, 0.8, 1].map((t, i) => (
        <In key={t} delay={0.4 + i * 0.2}>
          <circle cx={40 + 300 * t} cy={196 - 560 * t * (1 - t)} r="8" fill={c} />
        </In>
      ))}
      <In delay={1.9}>
        <path d="M190 56h46m-9-6l9 6-9 6M96 100l26-49m-12 4l12-4 1 13M284 100l26 49m-12-4l12 4 1-13" fill="none" stroke={INK} strokeWidth="2" />
        <text x="178" y="42" fontSize="13" fontWeight="700" fill={INK}>v = u cos θ</text>
        <text x="190" y="128" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>g = 10 m/s² ↓</text>
        <text x="190" y="220" textAnchor="middle" fontSize="13" fontWeight="700" fill={c}>R = u² sin 2θ / g</text>
      </In>
    </>
  ),
  chemistry: (c) => (
    <>
      <In delay={0.1}>
        <circle cx="104" cy="96" r="46" fill="none" stroke={c} strokeWidth="2" />
        <circle cx="276" cy="96" r="46" fill="none" stroke={c} strokeWidth="2" />
        <text x="104" y="103" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>Na</text>
        <text x="276" y="103" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>Cl</text>
        {[45, 90, 135, 225, 270, 315, 0].map((a) => (
          <circle key={a} cx={276 + 46 * Math.cos((a * Math.PI) / 180)} cy={96 + 46 * Math.sin((a * Math.PI) / 180)} r="5" fill={INK} />
        ))}
        <circle className="sv-electron" cx="150" cy="96" r="6" fill="#c4342b" />
      </In>
      <In delay={2.1}>
        <text x="104" y="38" textAnchor="middle" fontSize="16" fontWeight="700" fill={c}>Na⁺</text>
        <text x="276" y="38" textAnchor="middle" fontSize="16" fontWeight="700" fill={c}>Cl⁻</text>
      </In>
      <In delay={2.5}>
        <text x="190" y="196" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>2Na + Cl₂ → 2NaCl</text>
      </In>
    </>
  ),
  biology: (c) => (
    <>
      <Line d="M130 28c58-14 122 6 128 66s-24 112-92 114-126-24-128-86S72 42 130 28z" delay={0} c={c} w={3.5} />
      <In delay={0.8}>
        <circle cx="112" cy="104" r="34" fill="#bfe3cb" stroke={c} strokeWidth="2.5" />
        <circle cx="120" cy="98" r="11" fill={c} />
      </In>
      <In delay={1.2}>
        <ellipse cx="192" cy="158" rx="32" ry="16" fill="#f6d9bd" stroke="#b96a2b" strokeWidth="2.5" />
        <path d="M167 158l8-8 8 14 9-15 9 15 8-13 8 7" fill="none" stroke="#b96a2b" strokeWidth="2" />
        {[[180, 62], [204, 90], [76, 158], [108, 178], [222, 116], [156, 46]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.5" fill={INK} />
        ))}
      </In>
      <In delay={1.7}>
        <path d="M134 88L268 52M222 162l46 8M255 110h13" stroke={INK} strokeWidth="1.5" fill="none" />
        <text x="272" y="56" fontSize="13" fontWeight="700" fill={INK}>Nucleus</text>
        <text x="272" y="114" fontSize="13" fontWeight="700" fill={INK}>Membrane</text>
        <text x="272" y="174" fontSize="13" fontWeight="700" fill={INK}>Mitochondrion</text>
      </In>
    </>
  ),
  english: (c) => (
    <>
      {([['The', 'article', 22, 36], ['quick', 'adjective', 72, 62], ['boy', 'noun', 152, 44], ['ran', 'verb', 214, 40], ['home.', 'adverb', 272, 72]] as const).map(([word, part, x, w], i) => (
        <g key={word}>
          <In delay={0.1 + i * 0.15}>
            <text x={x + w / 2} y="106" textAnchor="middle" fontSize="24" fontWeight="700" fill={INK}>{word}</text>
          </In>
          <Line d={`M${x} 118h${w}`} delay={1 + i * 0.35} c={c} w={3.5} />
          <In delay={1.2 + i * 0.35}>
            <text x={x + w / 2} y={i % 2 ? 164 : 140} textAnchor="middle" fontSize="13" fontWeight="700" fill={c}>{part}</text>
          </In>
        </g>
      ))}
    </>
  ),
  economics: (c) => (
    <>
      <Line d="M64 24V194H330" delay={0} c={INK} w={2} />
      <In delay={0.3}>
        <text x="40" y="34" fontSize="13" fontWeight="700" fill={INK}>P</text>
        <text x="334" y="199" fontSize="13" fontWeight="700" fill={INK}>Q</text>
      </In>
      <Line d="M90 46L290 174" delay={0.5} c="#2f64c8" w={3.5} />
      <Line d="M90 174L290 46" delay={1.1} c={c} w={3.5} />
      <In delay={1.5}>
        <text x="296" y="178" fontSize="13" fontWeight="700" fill="#2f64c8">Demand</text>
        <text x="296" y="50" fontSize="13" fontWeight="700" fill={c}>Supply</text>
      </In>
      <In delay={2}>
        <path d="M64 110H190V194" fill="none" stroke={INK} strokeWidth="1.5" strokeDasharray="5 4" />
        <circle cx="190" cy="110" r="7" fill={INK} />
        <text x="38" y="115" fontSize="13" fontWeight="700" fill={INK}>Pe</text>
        <text x="182" y="212" fontSize="13" fontWeight="700" fill={INK}>Qe</text>
        <text x="190" y="76" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>Equilibrium</text>
      </In>
    </>
  ),
}

export function SubjectLive({ subject, accent }: { subject: SubjectId; accent: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    let frame = 0
    const check = () => {
      frame = 0
      const r = ref.current?.getBoundingClientRect()
      if (r) setOn(r.top + r.height / 2 < window.innerHeight * 0.72)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={ref} className="sv" data-on={on} aria-hidden>
      <svg viewBox="0 0 380 230" className="h-full w-full">{SCENES[subject](accent)}</svg>
    </div>
  )
}
