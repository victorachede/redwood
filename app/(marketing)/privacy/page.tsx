import Link from 'next/link'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'
import { Padlock } from '@/components/PageArt'
import '@/components/pages.css'
import '@/components/pick.css'

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh bg-paper text-ink">
      <SiteHeader />
      <header className="pg-top">
        <h1>
          Your <em>privacy.</em>
        </h1>
        <Padlock />
      </header>

      <article className="mx-auto max-w-2xl px-5 py-8 sm:px-6">
        <div className="prose-ewin">
        <div className="mt-8 space-y-5 text-[14px] leading-relaxed text-ink-muted">
          <p>
            We collect the minimum needed to run EWIN: account email and display name if you sign
            up, lesson progress on your device, and payment references if you upgrade via Paystack.
          </p>
          <p>
            Tutor messages are sent to our AI provider to generate replies. Do not paste sensitive
            personal data into the chat.
          </p>
          <p>
            When you are signed in, your progress is saved on our servers so you can continue on another phone. You can
            ask us to delete it by emailing support.
          </p>
          <p>
            If you join the leaderboard, other students can see your first name, flame, scores and daily progress. They
            never see your email or school. You can leave the board at any time.
          </p>
          <p>
            In study rooms and group classes, people there can see your name. Room chat is not saved, except a message
            you report.
          </p>
          <p>
            Contact:{" "}
            <a href="mailto:support@ewin.academy" className="text-primary">
              support@ewin.academy
            </a>
          </p>
        </div>
        <p className="mt-10 text-sm">
          <Link href="/" className="text-primary no-underline hover:underline">
            Home
          </Link>
        </p>
        </div>
      </article>
      <SiteFooter />
    </main>
  )
}
