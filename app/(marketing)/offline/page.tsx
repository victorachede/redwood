import Link from 'next/link'
import { LoosePlug } from '@/components/PageArt'
import '@/components/pages.css'
import '@/components/pick.css'

export const metadata = { title: 'Offline' }

/**
 * Shown when a page is requested with no connection and nothing cached.
 *
 * It names what still works rather than just apologising — cards and practice
 * are on the device, so a student who lost signal on the bus can still do
 * something useful with the next ten minutes.
 */
export default function Offline() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-paper px-5 text-center text-ink">
      <div className="pg-top w-full">
        <h1>
          No <em>connection.</em>
        </h1>
        <LoosePlug />
      </div>
      <p className="mx-auto mt-4 max-w-sm text-[15.5px] leading-relaxed text-ink-muted">
        The lesson needs a signal, but your cards and practice questions are saved on this
        phone — those still work.
      </p>
      <div className="mt-4 w-full max-w-sm">
        <Link href="/cards" className="pk-go press">
          Review cards
        </Link>
        <Link href="/practice/mathematics" className="pk-go pk-alt press">
          Practice offline
        </Link>
      </div>
      <p className="mt-7 text-[13px] text-ink-faint">
        Anything you do now syncs when you are back on.
      </p>
    </main>
  )
}
