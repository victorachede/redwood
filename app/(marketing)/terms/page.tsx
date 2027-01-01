import Link from 'next/link'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { Scroll } from '@/components/PageArt'
import '@/components/pages.css'
import '@/components/pick.css'

export default function TermsPage() {
  return (
    <main className="min-h-dvh bg-paper text-ink">
      <SiteHeader />
      <header className="pg-top">
        <h1>
          The <em>terms.</em>
        </h1>
        <Scroll />
        <p>Last updated: August 2026</p>
      </header>

      <article className="mx-auto max-w-2xl px-5 py-8 sm:px-6">
        <div className="prose-ewin space-y-5">
          <p>
            EWIN is an AI study tool for JAMB (UTME) preparation. By
            using the service you agree to these terms.
          </p>
          <h2 className="font-display text-[1.15rem] text-ink">Not the exam boards</h2>
          <p>
            EWIN is not affiliated with, endorsed by, or connected to JAMB. Practice
            questions are for learning only. Do not use EWIN inside an exam hall.
          </p>
          <h2 className="font-display text-[1.15rem] text-ink">Accounts &amp; billing</h2>
          <p>
            Free features are available without payment. Pro features are billed through Paystack.
            You are responsible for the accuracy of the payment email you provide.
          </p>
          <h2 className="font-display text-[1.15rem] text-ink">Acceptable use</h2>
          <p>
            Do not abuse the tutor with spam, harassment, or attempts to extract answer keys for
            live examinations. We may suspend accounts that break this rule.
          </p>
          <h2 className="font-display text-[1.15rem] text-ink">Contact</h2>
          <p>
            Questions about these terms:{" "}
            <a href="mailto:support@ewin.academy" className="text-primary">
              support@ewin.academy
            </a>
            .
          </p>
        </div>
        <p className="mt-10 text-sm">
          <Link href="/" className="text-primary no-underline hover:underline">
            Home
          </Link>
        </p>
      </article>
      <SiteFooter />
    </main>
  )
}
