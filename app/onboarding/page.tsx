'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Gabarito } from 'next/font/google'
import { updateProfile } from '@/app/lib/auth'
import { SUBJECTS } from '@/app/lib/subjects'
import art from '@/components/landing/art.json'
import { outline } from '@/components/landing/engine'
import '@/components/auth.css'

const gabarito = Gabarito({ subsets: ['latin'], weight: ['400', '500', '700'] })

/** The landing page's subject drawings, at rest and in SUBJECTS order. */
const DRAWINGS = art.subjects.map((a) => ({
  ...a,
  d: outline(a.pts),
  // The flask is white inside, which would not show as a chosen tile.
  tint: a.fill.toLowerCase() === '#ffffff' || a.fill === '#fff' ? '#d6f3e3' : a.fill,
}))

export default function OnboardingPage() {
  const router = useRouter()
  const [subjects, setSubjects] = useState<string[]>([])

  function finish(patch: { focusSubjects?: string[] }) {
    updateProfile(patch)
    router.push('/dashboard')
  }

  function toggleSubject(id: string) {
    setSubjects((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  }

  return (
    <main className={`lps ${gabarito.className}`}>
      <div className="lps-column">
        <div className="lps-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ewin-logo.svg" alt="EWIN" width={92} height={30} />
          <button type="button" className="lps-skip" onClick={() => finish({})}>
            Skip
          </button>
        </div>

        <h1>
          Tap your <span>subjects.</span>
        </h1>

        <div className="lps-subjects">
          {SUBJECTS.map((s, n) => {
            const on = subjects.includes(s.id)
            const a = DRAWINGS[n]
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                style={on ? { background: a.tint } : undefined}
                onClick={() => toggleSubject(s.id)}
              >
                <svg viewBox="32 4 236 218" aria-hidden>
                  <path d={a.d} fill={a.sh} transform="translate(5 5)" />
                  <path d={a.d} fill={a.fill} stroke="#161613" strokeWidth="3.4" strokeLinejoin="round" />
                  <g dangerouslySetInnerHTML={{ __html: a.parts }} />
                </svg>
                <span>{s.name}</span>
                {on && <i aria-hidden>✓</i>}
              </button>
            )
          })}
        </div>

        <div className="lps-go">
          <button type="button" className="lps-submit press" onClick={() => finish({ focusSubjects: subjects })}>
            Let&rsquo;s go
          </button>
        </div>
      </div>
    </main>
  )
}
