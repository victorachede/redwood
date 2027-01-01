'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, useEffect, useState } from 'react'
import { getSession, refreshSession, signIn, subscribeToAuth } from '@/app/lib/auth'
import { Gabarito } from 'next/font/google'
import { AuthError } from '@/components/AuthShell'
import { Eye, EyeOff, Loader2 } from '@/components/icons'
import { Padlock } from '@/components/Padlock'
import '@/components/auth.css'

const gabarito = Gabarito({ subsets: ['latin'], weight: ['400', '500', '700'] })

function safeNext(raw: string | null): string {
  // Only same-origin paths: a `next` that accepts anything is an open
  // redirect, and this one comes straight off the query string.
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/dashboard'
  return raw
}

export default function LoginPage() {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [shown, setShown] = useState(false)
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    void refreshSession().then((u) => {
      if (u || getSession()) router.replace(next)
    })
    return subscribeToAuth(() => {
      if (getSession()) router.replace(next)
    })
  }, [router, next])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signIn({ email, password })
    setLoading(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setUnlocked(true)
    router.push(next)
  }

  return (
    <main className={`lps ${gabarito.className}`}>
      <div className="lps-column">
        <Link href="/" className="lps-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ewin-logo.svg" alt="EWIN home" width={92} height={30} />
        </Link>

        <Padlock near={email.length > 1} turned={password.length > 0} open={unlocked} shake={Boolean(error)} />

        <h1>
          Welcome <span>back.</span>
        </h1>

        <form onSubmit={onSubmit}>
          <div className="lps-field">
            <input id="email" type="email" autoComplete="email" placeholder=" " required value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="email">Email</label>
          </div>
          <div className="lps-field lps-password">
            <input
              id="password"
              type={shown ? 'text' : 'password'}
              autoComplete="current-password"
              required
              placeholder=" "
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label htmlFor="password">Password</label>
            <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? 'Hide password' : 'Show password'}>
              {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          <p className="lps-forgot">
            <Link href="/forgot-password">Forgot password?</Link>
          </p>

          {error && <AuthError>{error}</AuthError>}

          <button type="submit" className="lps-submit press" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="lps-foot">
          No account? <Link href="/signup">Sign up</Link>
        </p>
      </div>
    </main>
  )
}
