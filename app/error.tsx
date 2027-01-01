'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { SnappedPencil } from '@/components/PageArt'
import '@/components/pages.css'
import '@/components/pick.css'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('page error', error)
  }, [error])

  return (
    <main className="flex min-h-dvh flex-col bg-paper text-ink">
      <div className="pg-lost">
        <div className="pg-top">
          <h1>
            Something broke on <em>our side.</em>
          </h1>
          <SnappedPencil />
          <p>Not your fault. Try again — and if it keeps happening, tell us on Discord.</p>
        </div>
        <div className="mt-6">
          <button type="button" onClick={reset} className="pk-go press">
            Try again
          </button>
          <Link href="/dashboard" className="pk-go pk-alt press">
            Back to Today
          </Link>
        </div>
        {error.digest && <p className="mt-4 font-mono text-[11px] text-ink-faint">ref {error.digest}</p>}
      </div>
    </main>
  )
}
