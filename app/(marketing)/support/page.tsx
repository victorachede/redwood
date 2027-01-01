import Link from 'next/link'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { Lifebuoy } from '@/components/PageArt'
import '@/components/pages.css'
import '@/components/pick.css'

export default function SupportPage() {
  return (
    <main className="min-h-dvh bg-paper text-ink">
      <SiteHeader />
      <header className="pg-top">
        <h1>
          We <em>reply.</em>
        </h1>
        <Lifebuoy />
        <p>Stuck on a lesson, billing, or a bug? Reach us through any of these channels — we actually reply.</p>
      </header>

      <div className="mx-auto max-w-2xl px-5 py-8 sm:px-6">
        <ul className="pg-cards">
          <li style={{ background: '#e8e0ff' }}>
            <b>Discord</b>
            <p className="mt-1 text-ink-muted">Fastest for students — ask in #help.</p>
            <a
              href="https://discord.gg/ewin"
              target="_blank"
              rel="noopener noreferrer"
              className="pk-go pk-alt press"
            >
              Join the server
            </a>
          </li>
          <li style={{ background: '#ffefc0' }}>
            <b>Email</b>
            <p className="mt-1 text-ink-muted">For account and payment issues.</p>
            <a href="mailto:support@ewin.academy" className="pk-go pk-alt press">
              support@ewin.academy
            </a>
          </li>
        </ul>
        <p className="mt-10 text-sm">
          <Link href="/" className="text-primary no-underline hover:underline">
            Home
          </Link>
        </p>
      </div>
      <SiteFooter />
    </main>
  )
}
