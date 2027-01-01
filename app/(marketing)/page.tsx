'use client'

import { Gabarito } from 'next/font/google'
import { useRef } from 'react'
import { SUBJECTS } from '@/app/lib/subjects'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { Hero } from '@/components/landing/Hero'
import { HowItGoes } from '@/components/landing/HowItGoes'
import { Subjects } from '@/components/landing/Subjects'
import { TryFirst } from '@/components/landing/TryFirst'
import { Closing, WontDo } from '@/components/landing/Closing'
import { Ribbon, useShowtime } from '@/components/landing/Motion'
import { YourTurn } from '@/components/landing/YourTurn'
import '@/components/landing/landing.css'

/**
 * The landing page: one big ink drawing to a screen, and as few words as the
 * point needs.
 */

const face = Gabarito({ variable: '--font-landing', subsets: ['latin'], weight: ['600', '700'], display: 'swap' })

/** The subject list is a real course catalog — JAMB syllabus per
 *  subject, already modelled in subjects.ts — so it earns Course markup
 *  rather than being decorative. Built from the same data the page
 *  renders, not a separate copy that could drift out of sync. */
const courseListSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: SUBJECTS.map((s, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Course',
      name: `${s.name} — JAMB`,
      description: s.blurb,
      provider: { '@type': 'EducationalOrganization', name: 'EWIN', url: 'https://ewin.academy' },
    },
  })),
}

export default function Home() {
  const page = useRef<HTMLElement>(null)
  useShowtime(page)

  return (
    <main ref={page} className={`lpx ${face.variable}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseListSchema) }}
      />
      <SiteHeader />
      <Hero />
      <Ribbon words={SUBJECTS.map((s) => s.name)} />
      <HowItGoes />
      <Subjects />
      <TryFirst />
      <YourTurn />
      <Ribbon words={['Try first', 'Then check', 'Fix the step', 'Again']} back />
      <WontDo />
      <Closing />
      <SiteFooter />
    </main>
  )
}
