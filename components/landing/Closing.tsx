'use client'

import Link from 'next/link'
import { useAuthCta } from '@/components/useAuthCta'
import art from './art.json'
import { Words } from './Motion'

const WONT = [
  'Give you answers to copy into your assignment.',
  'Replace your teacher, or your textbook.',
  'Sit the exam for you. That part is yours.',
]

const drawing = (html: string) => (
  <svg className="lpx-art" viewBox="22 2 256 212" aria-hidden dangerouslySetInnerHTML={{ __html: html }} />
)

export function WontDo() {
  return (
    <section className="lpx-sheet lpx-wont lpx-butter">
      <h2>
        <Words text="What EWIN" /> <Words text="won’t do." from={2} accent />
      </h2>
      <ul>
        {WONT.map((line, n) => (
          <li key={line} data-show="" className="lpx-drop">
            {drawing(art.stops[n])}
            <p>{line}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Closing() {
  const cta = useAuthCta('/signup')

  return (
    <section className="lpx-sheet lpx-screen lpx-lilac">
      <div className="lpx-stagebox lpx-drop" data-show="">{drawing(art.night)}</div>
      <h2>
        <Words text="The exam is coming" /> <Words text="either way." from={4} accent />
      </h2>
      <p className="lpx-lead">Ten honest minutes tonight beat three hours of cramming the week before.</p>
      <Link href={cta.href} className="lpx-btn lpx-btn-blue press">
        {cta.signedIn ? 'Back to Today' : 'Start with one topic'}
      </Link>
    </section>
  )
}
