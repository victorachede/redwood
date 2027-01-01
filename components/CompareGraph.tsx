'use client'

import { useState } from 'react'

export type Line = { name: string; colour: string; values: number[] }

const W = 350
const H = 190
const L = 38
const R = 10
const T = 12
const B = 24

const label = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** Fine lines on one scale. Touch or hover a day to read it. */
export function CompareGraph({ days, lines }: { days: string[]; lines: Line[] }) {
  const [at, setAt] = useState<number | null>(null)
  const top = Math.max(1, Math.ceil(Math.max(...lines.flatMap((l) => l.values)) / 100)) * 100
  const x = (i: number) => L + (i * (W - L - R)) / (days.length - 1)
  const y = (v: number) => T + (1 - v / top) * (H - T - B)
  const shown = at ?? days.length - 1

  function point(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const i = Math.round(((((e.clientX - box.left) / box.width) * W - L) / (W - L - R)) * (days.length - 1))
    setAt(Math.min(days.length - 1, Math.max(0, i)))
  }

  return (
    <figure className="vs-graph">
      <ul className="vs-key">
        {lines.map((l) => (
          <li key={l.name}>
            <i style={{ background: l.colour }} aria-hidden />
            {l.name} <b className="tnum">{l.values[shown]} XP</b>
          </li>
        ))}
      </ul>
      <p className="vs-day">{at === null ? 'So far' : `By ${label(days[shown])}`}</p>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`XP over ${days.length} days: ${lines.map((l) => `${l.name} ${l.values.at(-1)}`).join(', ')}`} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)}>
        {[0, top / 2, top].map((v) => (
          <g key={v}>
            <path d={`M${L} ${y(v)}H${W - R}`} stroke="#e6e6e2" strokeWidth="1" />
            <text x={L - 7} y={y(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {[0, days.length - 1].map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i ? 'end' : 'start'}>
            {i ? 'Today' : label(days[i])}
          </text>
        ))}
        {at !== null && <path d={`M${x(at)} ${T}V${H - B}`} stroke="#161613" strokeWidth="1" strokeDasharray="3 4" />}
        {lines.map((l) => (
          <g key={l.name}>
            <path className="vs-line" pathLength={1} d={l.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')} fill="none" stroke={l.colour} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={x(shown)} cy={y(l.values[shown])} r="4.5" fill={l.colour} stroke="#fff" strokeWidth="2" />
          </g>
        ))}
      </svg>
      <details>
        <summary>See the numbers</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Day</th>
              {lines.map((l) => (
                <th scope="col" key={l.name}>
                  {l.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((d, i) => (
              <tr key={d}>
                <th scope="row">{label(d)}</th>
                {lines.map((l) => (
                  <td key={l.name}>{l.values[i]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
