import Link from 'next/link'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { Signpost } from '@/components/PageArt'
import '@/components/pages.css'
import '@/components/pick.css'

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col bg-paper text-ink">
      <SiteHeader />

      <section className="pg-lost">
        <div className="pg-top">
          <h1>
            That page is not in the <em>syllabus.</em>
          </h1>
          <Signpost />
          <p>The link may be old or mistyped. Everything you can study is one tap away.</p>
        </div>
        <div className="mt-6">
          <Link href="/dashboard" className="pk-go press">
            Go to Today
          </Link>
          <Link href="/" className="pk-go pk-alt press">
            Back home
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
