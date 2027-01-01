'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, Check, LayersIcon, LogOut, PencilIcon, Lock } from '@/components/icons'
import { EwinAvatar } from '@/components/EwinAvatar'
import {
  changePassword,
  deleteAccount,
  getSession,
  signOutAndGoHome,
  updateProfile,
  subscribeToAuth,
  type LocalUser,
} from '@/app/lib/auth'
import { clearStudyData, dayKey, getStreakInfo, getUsageStats, loadPractice, loadSessions, loadStudyDays, type UsageStats } from '@/app/lib/progress'
import { PasswordField } from '@/components/PasswordField'
import { AvatarPicker } from '@/components/ui/AvatarPicker'
import { AppHeader } from '@/components/ui/AppHeader'
import { StreakFlame } from '@/components/StreakFlame'
import { StreakGrid } from '@/components/StreakGrid'
import { heatmap, studiedDays, type Day } from '@/app/lib/studyDays'

function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2500)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div
      role="status"
      className="rise fixed bottom-8 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[13px] font-medium text-on-primary shadow-[var(--shadow-lg)]"
    >
      <Check className="h-3.5 w-3.5 text-correct" />
      {message}
    </div>
  )
}

function Row({
  children,
  last,
}: {
  children: React.ReactNode
  last?: boolean
}) {
  return (
    <div
      className={`px-4 py-4 transition-colors ${last ? '' : 'border-b border-line'}`}
    >
      {children}
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
      <span className="w-28 shrink-0 text-[13px] text-ink-muted">{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </label>
  )
}

const inputClass =
  'w-full rounded-xl border border-line bg-paper px-3.5 py-3 text-[15px] text-ink outline-none transition-colors focus:border-primary'

/** One line of the menu; tapping it opens its form underneath. */
function Panel({ title, sub, icon, open, onToggle, children }: {
  title: string
  sub?: string
  icon: React.ReactNode
  open: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="border-b border-line last:border-b-0">
      <button type="button" onClick={onToggle} aria-expanded={open} className="set-row press">
        <span className="set-icon">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-ink">{title}</span>
          {sub && <span className="block truncate text-[12.5px] text-ink-muted">{sub}</span>}
        </span>
      </button>
      {open && <div className="border-t border-line bg-paper/60">{children}</div>}
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<LocalUser | null>(null)
  const [stats, setStats] = useState<UsageStats | null>(null)
  const [weeks, setWeeks] = useState<Day[][]>([])
  const [toast, setToast] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)

  const [displayName, setDisplayName] = useState('')
  const [school, setSchool] = useState('')
  const [profileErr, setProfileErr] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [curPass, setCurPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [passErr, setPassErr] = useState<string | null>(null)

  const [delPass, setDelPass] = useState('')
  const [delStep, setDelStep] = useState(0)
  const [delErr, setDelErr] = useState<string | null>(null)
  const [clearStep, setClearStep] = useState(0)

  const [open, setOpen] = useState<'profile' | 'password' | 'data' | null>(null)
  const flip = (k: 'profile' | 'password' | 'data') => setOpen((o) => (o === k ? null : k))

  function refresh() {
    const u = getSession()
    setUser(u)
    if (u) {
      setDisplayName(u.displayName)
      setSchool(u.school || '')
    }
    setStats(getUsageStats())
    const at = [...loadSessions(), ...loadPractice()].map((r) => r.at)
    setWeeks(heatmap(studiedDays(loadStudyDays(), at, getStreakInfo()), dayKey(), 18))
  }

  useEffect(() => {
    refresh()
    setHydrated(true)
    return subscribeToAuth(refresh)
  }, [])

  function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setProfileErr(null)
    const res = updateProfile({ displayName, school })
    setSaving(false)
    if (!res.ok) {
      setProfileErr(res.error)
      return
    }
    setUser(res.user)
    setToast('Saved')
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault()
    setPassErr(null)
    const res = await changePassword({ current: curPass, next: newPass })
    if (!res.ok) {
      setPassErr(res.error)
      return
    }
    setCurPass('')
    setNewPass('')
    setToast('Password updated')
  }

  function clearHistory() {
    if (clearStep === 0) {
      setClearStep(1)
      return
    }
    clearStudyData()
    setStats(getUsageStats())
    setClearStep(0)
    setToast('History cleared')
  }

  function removeAccount() {
    setDelErr(null)
    if (delStep === 0) {
      setDelStep(1)
      return
    }
    if (delStep === 1) {
      if (!delPass.trim()) {
        setDelErr('Enter your password')
        return
      }
      setDelStep(2)
      return
    }
    const res = deleteAccount(delPass)
    if (!res.ok) {
      setDelErr(res.error)
      setDelStep(1)
      return
    }
    clearStudyData()
    router.push('/')
  }

  if (hydrated && !user) {
    return (
      <main className="min-h-dvh bg-paper text-ink">
        <AppHeader title="Me" />
        <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
          <EwinAvatar size={56} />
          <h1 className="mt-6 font-display text-[22px] text-ink">Sign in for settings</h1>
          <p className="mx-auto mt-2 max-w-xs text-[14.5px] leading-relaxed text-ink-muted">
            Your profile, photo and account controls live in your account.
          </p>
          <div className="mt-7 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/login"
              className="press rounded-full bg-primary px-6 py-3 text-[14.5px] font-medium text-on-primary no-underline"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="press rounded-full border border-line bg-surface px-6 py-3 text-[14.5px] font-medium text-ink no-underline"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-dvh bg-paper text-ink">
      <AppHeader title="Me" subtitle={user?.displayName} />
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}

      <div className="mx-auto max-w-lg px-4 py-5">
        {/* Who you are, and how you are doing */}
        <section className="set-hero">
          <AvatarPicker name={user?.displayName || 'You'} onDone={(m) => setToast(m)} />
          <p className="mt-4 font-display text-[22px] leading-tight text-ink">{user?.displayName}</p>
          <p className="truncate text-[13px] text-ink-muted">{user?.email}</p>
          <dl className="set-stats">
            <div>
              <dt>Day streak</dt>
              <dd>
                <StreakFlame lit={(stats?.streak ?? 0) > 0} size={22} />
                {stats?.streak ?? 0}
              </dd>
            </div>
            <div>
              <dt>Topics</dt>
              <dd>{stats?.topicCount ?? 0}</dd>
            </div>
            <div>
              <dt>Accuracy</dt>
              <dd>{stats?.accuracyPct != null ? `${stats.accuracyPct}%` : '—'}</dd>
            </div>
          </dl>
        </section>

        {/* Days studied */}
        {weeks.length > 0 && (
          <section className="mt-5" aria-label="Your streak">
            <h2 className="text-center font-display text-[22px]">Your streak</h2>
            <StreakGrid weeks={weeks} />
          </section>
        )}

        <div className="set-menu">
          <Panel title="Your details" sub={school || 'Name and school'} icon={<PencilIcon size={17} />} open={open === 'profile'} onToggle={() => flip('profile')}>
              <form onSubmit={saveProfile}>
                <Row>
                  <Field label="Name">
                    <input
                      className={inputClass}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </Field>
                </Row>
                <Row>
                  <Field label="School">
                    <input
                      className={inputClass}
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="Optional"
                    />
                  </Field>
                </Row>
                <Row last>
                  {profileErr && (
                    <p className="mb-2 text-[13px] text-red-700">{profileErr}</p>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-full bg-primary px-4 py-2 text-[13px] font-medium text-on-primary disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                </Row>
              </form>
          </Panel>
          <Panel title="Password" icon={<Lock className="h-[17px] w-[17px]" />} open={open === 'password'} onToggle={() => flip('password')}>
              <form onSubmit={savePassword}>
                <Row>
                  <PasswordField
                    label="Current"
                    value={curPass}
                    onChange={setCurPass}
                    autoComplete="current-password"
                    required={false}
                  />
                </Row>
                <Row>
                  <PasswordField
                    id="new-password"
                    name="new-password"
                    label="New"
                    value={newPass}
                    onChange={setNewPass}
                    autoComplete="new-password"
                    minLength={8}
                    required={false}
                  />
                </Row>
                <Row last>
                  {passErr && <p className="mb-2 text-[13px] text-red-700">{passErr}</p>}
                  <button
                    type="submit"
                    className="rounded-full bg-paper px-4 py-2 text-[13px] font-medium text-ink ring-1 ring-line"
                  >
                    Update password
                  </button>
                </Row>
              </form>
          </Panel>
          <Link href="/cast" className="set-row press border-b border-line no-underline">
            <span className="set-icon"><BookOpen className="h-[17px] w-[17px]" /></span>
            <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">Your teachers</span>
          </Link>
          <Panel title="History and account" sub="Clear your history or delete your account" icon={<LayersIcon size={17} />} open={open === 'data'} onToggle={() => flip('data')}>
          <Row>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[14px] font-medium">Clear study history</p>
                <p className="text-[12px] text-ink-muted">Lessons, practice, streak on this device</p>
              </div>
              {clearStep === 0 ? (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="shrink-0 self-start rounded-full px-3.5 py-1.5 text-[13px] font-medium text-ink ring-1 ring-line hover:ring-accent"
                >
                  Clear
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={clearHistory}
                    className="press rounded-xl bg-wrong px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setClearStep(0)}
                    className="rounded-xl px-4 py-2 text-[13px] text-ink-muted transition-colors hover:bg-sunken"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </Row>
          {user && (
            <Row last>
              <div>
                <p className="text-[14px] font-medium text-red-800">Delete account</p>
                <p className="text-[12px] text-ink-muted">
                  Removes sign-in and study data from this browser
                </p>
                {delStep >= 1 && (
                  <div className="mt-2">
                    <PasswordField
                      id="del-password"
                      name="del-password"
                      label="Password"
                      value={delPass}
                      onChange={setDelPass}
                      autoComplete="current-password"
                      required={false}
                    />
                  </div>
                )}
                {delErr && <p className="mt-1.5 text-[13px] text-red-700">{delErr}</p>}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={removeAccount}
                    className="press rounded-xl bg-wrong px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    {delStep === 0 ? 'Delete' : delStep === 1 ? 'Continue' : 'Delete forever'}
                  </button>
                  {delStep > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setDelStep(0)
                        setDelPass('')
                        setDelErr(null)
                      }}
                      className="rounded-xl px-4 py-2 text-[13px] text-ink-muted transition-colors hover:bg-sunken"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </Row>
          )}
          </Panel>
        </div>

        <button type="button" onClick={() => void signOutAndGoHome()} className="set-out press">
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </main>
  )
}
