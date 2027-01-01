'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Loader2 } from '@/components/icons'
import { SiteHeader } from '@/components/SiteHeader'
import { PLANS, formatNgn, setPlan as savePlan, type PlanId } from '@/app/lib/billing'
import { getSession, refreshSession } from '@/app/lib/auth'
import { SiteFooter } from '@/components/SiteFooter'
import { Art } from '@/components/Poster'

export default function PricingPage() {
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly')
  const [plan, setPlan] = useState<PlanId>('free')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  /** Voice includes everything Pro has, so a Voice subscriber has already
   *  satisfied the Pro card too — it should read as included, not as an
   *  active upgrade prompt they haven't taken yet. */
  const hasPro = plan === 'pro' || plan === 'voice'


  async function confirmPayment(reference: string | null) {
    if (!reference) {
      if (process.env.NODE_ENV === 'production') return
      // demo success without ref
      savePlan({ plan: 'pro', interval })
      setPlan('pro')
      setMsg('Pro activated (demo). Add Paystack keys to take real payments.')
      return
    }
    try {
      const payEmail = email.trim() || getSession()?.email || ''
      const q = new URLSearchParams({ reference })
      if (payEmail) q.set('email', payEmail)
      const res = await fetch(`/api/paystack/verify?${q.toString()}`)
      const data = await res.json()
      if (data.ok || data.status === 'success') {
        savePlan({ plan: 'pro', interval: data.interval === 'yearly' ? 'yearly' : 'monthly' })
        setPlan('pro')
        setMsg(data.demo ? 'Pro activated in demo mode.' : 'Payment confirmed. Welcome to Pro.')
      } else {
        setMsg(data.error || 'Could not verify payment.')
      }
    } catch {
      setMsg('Verification failed. Try again or contact support.')
    }
  }

  useEffect(() => {
    setPlan(getSession()?.plan ?? 'free')
    const u = getSession()
    if (u?.email) setEmail(u.email)
    // Landing here directly (not through the app shell, which keeps the
    // session fresh via CloudSync) can mean the cached plan predates a
    // change made elsewhere — pull the real value from Postgres.
    void refreshSession().then((fresh) => {
      if (fresh) setPlan(fresh.plan ?? 'free')
    })

    const params = new URLSearchParams(window.location.search)
    const ref = params.get('reference') || params.get('trxref')
    if (params.get('paid') === '1' || ref) {
      void confirmPayment(ref)
    }
  }, [])


  async function upgrade() {
    setLoading(true)
    setMsg(null)
    const userEmail = email.trim() || getSession()?.email || ''
    if (!userEmail.includes('@')) {
      setMsg('Enter the email you will pay with (Paystack receipt).')
      setLoading(false)
      return
    }
    try {
      const res = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          plan: 'pro',
          interval,
          callbackUrl: `${window.location.origin}/pricing?paid=1`,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMsg(data.error || 'Could not start checkout.')
        setLoading(false)
        return
      }
      if (data.authorization_url) {
        window.location.href = data.authorization_url
        return
      }
      // Demo mode — no Paystack keys yet
      if (data.demo) {
        savePlan({ plan: 'pro', interval })
        setPlan('pro')
        if (userEmail) {
          void fetch(
            `/api/paystack/verify?reference=${encodeURIComponent(data.reference)}&email=${encodeURIComponent(userEmail)}`,
          )
        }
        setMsg(
          'Pro unlocked in demo mode (Paystack keys not set yet). When your keys land, real charges will go through.'
        )
      }
    } catch {
      setMsg('Network error starting checkout.')
    }
    setLoading(false)
  }

  function stayFree() {
    savePlan({ plan: 'free', interval: 'monthly' })
    setPlan('free')
    setMsg('You are on the Free plan.')
  }

  const proPrice =
    interval === 'yearly' ? PLANS.pro.priceYearlyNgn : PLANS.pro.priceMonthlyNgn

  return (
    <main className="min-h-dvh bg-paper text-ink">
      <SiteHeader />

      {/* ═══ Hero band ═══════════════════════════════════════════════════ */}
      {/* An inverted surface, so --hero. Using --primary here put white
          text on a light blue band in dark mode, where the action colour
          inverts and the surface pair does not. */}
      <section className="po">
        
        <div className="mx-auto max-w-5xl px-5 pt-8 text-center sm:px-8">
          <div className="po-blob" style={{ background: '#d6f3e3' }}>
            <Art name="book" />
          </div>
          
            <h1 className="po-title">
              Simple pricing
            </h1>
            <p className="po-note">
              Free to start. Pro when you want timed mocks for JAMB.
            </p>

            {/* Interval toggle */}
            <div className="po-box mt-6 inline-flex p-1 text-[13px]">
              <button
                type="button"
                onClick={() => setInterval('monthly')}
                className={`rounded-full px-5 py-2 font-medium transition-all duration-300 ${
                  interval === 'monthly'
                    ? 'bg-primary text-on-primary'
                    : 'text-ink'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setInterval('yearly')}
                className={`rounded-full px-5 py-2 font-medium transition-all duration-300 ${
                  interval === 'yearly'
                    ? 'bg-primary text-on-primary'
                    : 'text-ink'
                }`}
              >
                Yearly
                <span className="ml-1.5 text-[11px] opacity-75">save ~33%</span>
              </button>
            </div>
          
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
        {msg && (
          <p className="mx-auto mb-10 max-w-lg rounded-xl border border-streak/30 bg-streak/[0.08] px-4 py-3 text-center text-[13px] text-ink">
            {msg}
          </p>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* ── Free ─────────────────────────────────────────────────── */}
          
            <div
              className="po-box h-full p-7 sm:p-8"
            >
              <div className="po-blob po-small mb-3" style={{ background: '#d6f3e3' }}><Art name="sprout" /></div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Free
              </p>
              <p className="mt-3 font-display text-4xl">
                {formatNgn(0)}
              </p>
              <p className="mt-2 text-[14px] text-ink-muted">{PLANS.free.blurb}</p>

              <ul className="mt-7 space-y-3">
                {PLANS.free.features.map((f) => (
                  <li key={f} className="flex gap-3 text-[13.5px] text-ink">
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-sunken">
                      <Check className="h-3 w-3 text-ink-muted" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={stayFree}
                className="mt-8 w-full rounded-xl border border-line py-3 text-[14px] font-medium transition-colors hover:bg-sunken"
              >
                {plan === 'free' ? 'Current plan' : PLANS.free.cta}
              </button>
            </div>
          

          {/* ── Pro ──────────────────────────────────────────────────── */}
          
            <div className="po-box relative h-full p-6 sm:p-7" style={{ background: '#ffefc0' }} data-plan="pro">
              <span className="absolute -top-3 left-7 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-on-primary">
                Most popular
              </span>

              <div className="po-blob po-small mb-3" style={{ background: '#fff' }}><Art name="rocket" /></div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-primary">
                Pro
              </p>
              <p className="mt-3 font-display text-4xl">
                {formatNgn(proPrice)}
                <span className="ml-1 text-base font-normal text-ink-muted">
                  /{interval === 'yearly' ? 'year' : 'month'}
                </span>
              </p>
              <p className="mt-2 text-[14px] text-ink-muted">{PLANS.pro.blurb}</p>

              <ul className="mt-7 space-y-3">
                {PLANS.pro.features.map((f) => (
                  <li key={f} className="flex gap-3 text-[13.5px] text-ink">
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-streak/15">
                      <Check className="h-3 w-3 text-correct" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              {!hasPro && (
                <label className="mt-6 block">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                    Paystack email
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3.5 py-3 text-[14.5px] outline-none transition-shadow focus:border-streak focus:shadow-[0_0_0_4px_rgba(201,168,76,0.15)]"
                  />
                </label>
              )}

              <button
                type="button"
                disabled={loading || hasPro}
                onClick={upgrade}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-[14px] font-semibold text-on-primary shadow-[var(--shadow-md)] transition-transform duration-200 hover:scale-[1.01] active:scale-100 disabled:opacity-60 disabled:hover:scale-100"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {plan === 'pro'
                  ? 'You are on Pro'
                  : plan === 'voice'
                    ? 'Included in Voice'
                    : PLANS.pro.cta}
              </button>

              <p className="mt-3.5 text-center text-[11.5px] text-ink-muted">
                Secured by Paystack · NGN
              </p>
            </div>


          {/* ── Voice ────────────────────────────────────────────────── */}

            <div
              className="po-box relative h-full p-7 sm:p-8" style={{ background: '#e8e0ff' }}
            >
              <div className="po-blob po-small mb-3" style={{ background: '#fff' }}><Art name="voice" /></div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                Voice
              </p>
              <p className="mt-3 font-display text-4xl">
                {formatNgn(PLANS.voice.priceMonthlyNgn)}
                <span className="ml-1 text-base font-normal text-ink-muted">/month</span>
              </p>
              <p className="mt-2 text-[14px] text-ink-muted">{PLANS.voice.blurb}</p>

              <ul className="mt-7 space-y-3">
                {PLANS.voice.features.map((f) => (
                  <li key={f} className="flex gap-3 text-[13.5px] text-ink">
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-sunken">
                      <Check className="h-3 w-3 text-ink-muted" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled
                className="mt-8 w-full cursor-not-allowed rounded-xl border border-line py-3 text-[14px] font-medium text-ink-muted"
              >
                {plan === 'voice' ? 'You are on Voice' : PLANS.voice.cta}
              </button>
              <p className="mt-3.5 text-center text-[11.5px] text-ink-muted">
                {plan === 'voice'
                  ? 'The call screen is built — the connection is still being wired up.'
                  : "In development — we'll let you know when it's ready."}
              </p>
            </div>

        </div>

        
          <p className="mt-12 text-center text-[12px] text-ink-muted">
            Not affiliated with JAMB. Practice materials are for learning only.
          </p>
          <p className="mt-3 text-center">
            <Link
              href="/dashboard"
              className="text-[14px] font-medium text-primary no-underline hover:underline"
            >
              Back to dashboard
            </Link>
          </p>
        
      </div>

      <SiteFooter />
    </main>
  )
}
