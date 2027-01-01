'use client'

import Link from 'next/link'
import { useAuthCta } from '@/components/useAuthCta'
import art from './art.json'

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
    <section className="lpx-wont lpx-butter">
      <h2>
        What EWIN <span>won&rsquo;t do.</span>
      </h2>
      <ul>
        {WONT.map((line, n) => (
          <li key={line}>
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
    <section className="lpx-screen lpx-lilac">
      {drawing(art.night)}
      <h2>
        The exam is coming <span>either way.</span>
      </h2>
      <p className="lpx-lead">Ten honest minutes tonight beat three hours of cramming the week before.</p>
      <Link href={cta.href} className="lpx-btn lpx-btn-blue press">
        {cta.signedIn ? 'Back to Today' : 'Start with one topic'}
      </Link>
    </section>
  )
}
