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
    void fetch('/api/client-error', {
      method: 'POST',
      keepalive: true,
      body: JSON.stringify({
        path: window.location.pathname,
        message: `${error.name}: ${error.message}`.slice(0, 300),
        stack: error.stack?.slice(0, 900),
      }),
    }).catch(() => {})
    // After an update, a page left open can ask for files that no longer exist.
    // Loading it afresh fixes that; once a minute at most, so it cannot loop.
    if (!/ChunkLoadError|Loading chunk|dynamically imported module|Failed to load chunk/i.test(`${error.name} ${error.message}`)) return
    const last = Number(sessionStorage.getItem('ewin-reloaded') ?? 0)
    if (Date.now() - last < 60_000) return
    sessionStorage.setItem('ewin-reloaded', String(Date.now()))
    window.location.reload()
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
        <p className="mt-4 break-words font-mono text-[11px] text-ink-faint">
          {error.digest ? `ref ${error.digest}` : error.message.slice(0, 160)}
        </p>
      </div>
    </main>
  )
}
