'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useRef, useState } from 'react'
import { getSession, refreshSession, signUp, subscribeToAuth } from '@/app/lib/auth'
import { Gabarito } from 'next/font/google'
import { AuthError } from '@/components/AuthShell'
import { Eye, EyeOff, Loader2 } from '@/components/icons'
import { SchoolBag } from '@/components/SchoolBag'
import '@/components/auth.css'

const gabarito = Gabarito({ subsets: ['latin'], weight: ['400', '500', '700'] })

export default function SignupPage() {
  const router = useRouter()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [shown, setShown] = useState(false)
  // A fresh signUp() fires the same auth-change event the listener below
  // reacts to, which would race it to /dashboard before the explicit
  // post-signup push to /onboarding lands. This flag tells the listener
  // to sit out while a signup submit is in flight.
  const submittingRef = useRef(false)

  useEffect(() => {
    void refreshSession().then((u) => {
      if (u || getSession()) router.replace('/dashboard')
    })
    return subscribeToAuth(() => {
      if (submittingRef.current) return
      if (getSession()) router.replace('/dashboard')
    })
  }, [router])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    submittingRef.current = true
    const res = await signUp({ email, password, displayName })
    setLoading(false)
    if (!res.ok) {
      submittingRef.current = false
      setError(res.error)
      return
    }
    router.push('/onboarding')
  }

  return (
    <main className={`lps ${gabarito.className}`}>
      <div className="lps-column">
        <Link href="/" className="lps-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ewin-logo.svg" alt="EWIN home" width={92} height={30} />
        </Link>

        <SchoolBag book={displayName.trim().length > 1} pen={email.length > 1} full={password.length >= 8} />

        <h1>
          Start <span>for free.</span>
        </h1>

        <form onSubmit={onSubmit}>
          {/* The input comes first and holds a blank placeholder, so CSS can
              lift the label out of the way once there is something typed. */}
          <div className="lps-field">
            <input id="name" autoComplete="name" placeholder=" " value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            <label htmlFor="name">Name</label>
          </div>
          <div className="lps-field">
            <input id="email" type="email" autoComplete="email" placeholder=" " required value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="email">Email</label>
          </div>
          <div className="lps-field lps-password">
            <input
              id="password"
              type={shown ? 'text' : 'password'}
              autoComplete="new-password"
              required
              placeholder=" "
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label htmlFor="password">Password, 8 or more characters</label>
            <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? 'Hide password' : 'Show password'}>
              {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          {error && <AuthError>{error}</AuthError>}

          <button type="submit" className="lps-submit press" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Creating…' : 'Create account'}
          </button>
        </form>

        <p className="lps-foot">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </main>
  )
}
