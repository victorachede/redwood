/**
 * Auth: Neon when env is configured, else localStorage fallback.
 * Pages use async signUp/signIn/signOut; getSession remains sync-friendly via cache.
 */

import { createBrowserClient, isCloudConfigured } from '@/app/lib/backend'

export type LocalUser = {
  id: string
  email: string
  displayName: string
  createdAt: number
  school?: string
  examFocus?: string
  /** Subjects picked during onboarding — real signal, used to order the
   *  dashboard's subject list, not just stored for show. */
  focusSubjects?: string[]
  plan?: 'free' | 'pro' | 'voice'
}

type Store = {
  users: Array<LocalUser & { password: string }>
  sessionUserId: string | null
}

const KEY = 'ewin-auth-v1'
const CACHE_KEY = 'ewin-session-cache'

function read(): Store {
  if (typeof window === 'undefined') return { users: [], sessionUserId: null }
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{"users":[],"sessionUserId":null}') as Store
  } catch {
    return { users: [], sessionUserId: null }
  }
}

function write(store: Store) {
  localStorage.setItem(KEY, JSON.stringify(store))
  window.dispatchEvent(new Event('ewin-auth'))
}

function uid() {
  return `local_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`
}

function toPublic(u: LocalUser & { password: string }): LocalUser {
  const { password: _, ...user } = u
  return user
}

function cacheSession(user: LocalUser | null) {
  if (typeof window === 'undefined') return
  const next = user ? JSON.stringify(user) : null
  // Announce real changes only. Listeners answer by re-reading the profile,
  // which lands back here, so announcing every read never stops.
  if (next === localStorage.getItem(CACHE_KEY)) return
  if (next) localStorage.setItem(CACHE_KEY, next)
  else localStorage.removeItem(CACHE_KEY)
  window.dispatchEvent(new Event('ewin-auth'))
}

function readCache(): LocalUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw) as LocalUser) : null
  } catch {
    return null
  }
}

/** Sync session read for UI (uses cache; call refreshSession on mount for accuracy). */
export function getSession(): LocalUser | null {
  if (isCloudConfigured) {
    return readCache()
  }
  const s = read()
  if (!s.sessionUserId) return null
  const u = s.users.find((x) => x.id === s.sessionUserId)
  if (!u) return null
  return toPublic(u)
}

/** Pull latest session from the server into local cache. */
export async function refreshSession(): Promise<LocalUser | null> {
  if (!isCloudConfigured) return getSession()
  const sb = createBrowserClient()
  if (!sb) return null
  const { data } = await sb.auth.getSession()
  const session = data.session
  if (!session?.user) {
    cacheSession(null)
    return null
  }
  const user = await profileFromAuthUser(session.user.id, session.user.email, session.user.user_metadata)
  cacheSession(user)
  return user
}

async function profileFromAuthUser(
  id: string,
  email: string | undefined,
  meta: Record<string, unknown> | undefined,
): Promise<LocalUser> {
  const sb = createBrowserClient()
  let displayName =
    [meta?.display_name, meta?.displayName, meta?.name].find((v): v is string => typeof v === 'string' && v !== '') ||
    (email ? email.split('@')[0] : 'Student')
  let plan: 'free' | 'pro' | 'voice' = 'free'
  let examFocus = 'JAMB'
  let school: string | undefined
  let focusSubjects: string[] | undefined
  // A fixed fallback, so two reads of the same account compare as equal.
  let createdAt = 0

  if (sb) {
    const { data } = await sb.from('profiles').select('*').eq('id', id).maybeSingle()
    if (!data && email) {
      // First sign-in: make the student's row.
      await sb.from('profiles').upsert({ id, email, display_name: displayName })
    }
    if (data) {
      displayName = data.display_name || displayName
      plan = data.plan === 'pro' ? 'pro' : data.plan === 'voice' ? 'voice' : 'free'
      examFocus = data.exam_focus || examFocus
      school = data.school || undefined
      focusSubjects = Array.isArray(data.focus_subjects) ? (data.focus_subjects as string[]) : undefined
      createdAt = data.created_at ? new Date(data.created_at).getTime() : createdAt
    }
  }

  return {
    id,
    email: email || '',
    displayName,
    createdAt,
    examFocus,
    school,
    focusSubjects,
    plan,
  }
}

export async function signUp(input: {
  email: string
  password: string
  displayName: string
}): Promise<{ ok: true; user: LocalUser } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase()
  const password = input.password
  const displayName = input.displayName.trim() || email.split('@')[0]

  if (!email.includes('@')) return { ok: false, error: 'Enter a valid email.' }
  if (password.length < 8) return { ok: false, error: 'Password must be at least 8 characters.' }

  if (isCloudConfigured) {
    const sb = createBrowserClient()
    if (!sb) return { ok: false, error: 'Auth is not configured.' }
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { displayName } },
    })
    const found = error ? await sessionAfter(sb, error.message) : data.user
    if (!found) return { ok: false, error: error?.message ?? 'Could not create account.' }

    // Ensure profile row (trigger should do this; upsert as backup)
    await sb.from('profiles').upsert({
      id: found.id,
      email,
      display_name: displayName,
    })

    const user = await profileFromAuthUser(found.id, email, { display_name: displayName })
    cacheSession(user)
    return { ok: true, user }
  }

  // Local fallback
  const s = read()
  if (s.users.some((u) => u.email === email)) {
    return { ok: false, error: 'An account with this email already exists.' }
  }
  const user: LocalUser & { password: string } = {
    id: uid(),
    email,
    displayName,
    password,
    createdAt: Date.now(),
    examFocus: 'JAMB',
    plan: 'free',
  }
  s.users.push(user)
  s.sessionUserId = user.id
  write(s)
  cacheSession(toPublic(user))
  return { ok: true, user: toPublic(user) }
}

/** The account service can accept a password and then answer "nobody" for a
 *  moment. Ask again before telling a signed-in student something failed. */
async function sessionAfter(sb: NonNullable<ReturnType<typeof createBrowserClient>>, message: string) {
  if (!/retrieve user session/i.test(message)) return null
  for (const wait of [500, 1200, 2500]) {
    await new Promise((r) => setTimeout(r, wait))
    const { data } = await sb.auth.getSession()
    if (data.session?.user) return data.session.user
  }
  return null
}

export async function signIn(input: {
  email: string
  password: string
}): Promise<{ ok: true; user: LocalUser } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase()
  const password = input.password

  if (isCloudConfigured) {
    const sb = createBrowserClient()
    if (!sb) return { ok: false, error: 'Auth is not configured.' }
    const { data, error } = await sb.auth.signInWithPassword({ email, password })
    const found = error ? await sessionAfter(sb, error.message) : data.user
    if (!found) return { ok: false, error: error?.message ?? 'Sign in failed.' }
    const user = await profileFromAuthUser(found.id, found.email, found.user_metadata)
    cacheSession(user)
    return { ok: true, user }
  }

  const s = read()
  const u = s.users.find((x) => x.email === email)
  if (!u || u.password !== password) {
    return { ok: false, error: 'Wrong email or password.' }
  }
  s.sessionUserId = u.id
  write(s)
  cacheSession(toPublic(u))
  return { ok: true, user: toPublic(u) }
}

/**
 * Google sign-in, via Supabase OAuth.
 *
 * Returns only on failure — on success the browser is already navigating to
 * Google, so there is nothing to return to.
 *
 * Requires the Google provider to be enabled in the Supabase dashboard and
 * this origin to be in the allowed redirect list. Without that the call comes
 * back with a provider error rather than failing silently, which is why the
 * message is surfaced rather than swallowed.
 */
export async function signInWithGoogle(
  redirectPath = '/dashboard',
): Promise<{ ok: false; error: string } | void> {
  if (!isCloudConfigured) {
    return { ok: false, error: 'Google sign-in is not set up yet.' }
  }
  const sb = createBrowserClient()
  if (!sb) return { ok: false, error: 'Google sign-in is not set up yet.' }

  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}${redirectPath}`,
      // Always show the chooser: students share devices, and silently
      // reusing whoever signed in last is how work lands in a sibling's
      // account.
      queryParams: { prompt: 'select_account' },
    },
  })
  if (error) return { ok: false, error: error.message }
}

export async function signOut(): Promise<void> {
  if (isCloudConfigured) {
    const sb = createBrowserClient()
    await sb?.auth.signOut()
  }
  const s = read()
  s.sessionUserId = null
  write(s)
  cacheSession(null)
}

/**
 * Signs out and returns the user to the homepage.
 *
 * Uses a full navigation rather than a client-side push: sign-out has to
 * clear Supabase state, the local store and the session cache, and a soft
 * navigation can leave stale auth state in memory on the page you land on.
 */
export async function signOutAndGoHome(): Promise<void> {
  await signOut()
  if (typeof window !== 'undefined') window.location.href = '/'
}

/**
 * Patches only the plan on the cached session — an instant local reflection
 * of a plan change (Paystack confirm, downgrade) so gating sees it before
 * the next full refreshSession() round trip to Postgres.
 */
export function setSessionPlan(plan: 'free' | 'pro' | 'voice') {
  const current = getSession()
  if (!current) return
  cacheSession({ ...current, plan })
}

export function updateProfile(
  patch: Partial<Pick<LocalUser, 'displayName' | 'school' | 'examFocus' | 'focusSubjects'>>,
): { ok: true; user: LocalUser } | { ok: false; error: string } {
  const current = getSession()
  if (!current) return { ok: false, error: 'Not signed in.' }

  if (isCloudConfigured) {
    const sb = createBrowserClient()
    if (sb) {
      void sb
        .from('profiles')
        .update({
          display_name: patch.displayName ?? current.displayName,
          school: patch.school ?? current.school ?? null,
          exam_focus: patch.examFocus ?? current.examFocus ?? null,
          focus_subjects: patch.focusSubjects ?? current.focusSubjects ?? [],
          updated_at: new Date().toISOString(),
        })
        .eq('id', current.id)
        // The query is only sent once something waits for it.
        .then(({ error }) => {
          if (error) console.warn('[auth] profile save failed', error)
        })
    }
    const next = { ...current, ...patch }
    cacheSession(next)
    return { ok: true, user: next }
  }

  const s = read()
  const idx = s.users.findIndex((x) => x.id === current.id)
  if (idx < 0) return { ok: false, error: 'Not signed in.' }
  s.users[idx] = {
    ...s.users[idx],
    displayName: patch.displayName ?? s.users[idx].displayName,
    school: patch.school ?? s.users[idx].school,
    examFocus: patch.examFocus ?? s.users[idx].examFocus,
    focusSubjects: patch.focusSubjects ?? s.users[idx].focusSubjects,
  }
  write(s)
  const pub = toPublic(s.users[idx])
  cacheSession(pub)
  return { ok: true, user: pub }
}

type AuthResult = Promise<{ error: { message?: string } | null }>

/** Password calls the Supabase-style adapter does not cover. */
function passwordApi() {
  const auth = createBrowserClient()?.auth as unknown as
    | {
        getBetterAuthInstance(): {
          changePassword(input: { currentPassword: string; newPassword: string }): AuthResult
          resetPassword(input: { newPassword: string; token: string }): AuthResult
        }
      }
    | undefined
  return auth?.getBetterAuthInstance()
}

export async function changePassword(input: {
  current: string
  next: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (input.next.length < 8) return { ok: false, error: 'New password must be at least 8 characters.' }
  if (isCloudConfigured) {
    const auth = passwordApi()
    if (!auth) return { ok: false, error: 'Auth is not configured.' }
    const { error } = await auth.changePassword({ currentPassword: input.current, newPassword: input.next })
    if (error) return { ok: false, error: error.message || 'Could not change the password.' }
    return { ok: true }
  }
  const current = getSession()
  if (!current) return { ok: false, error: 'Not signed in.' }
  const s = read()
  const u = s.users.find((x) => x.id === current.id)
  if (!u || u.password !== input.current) return { ok: false, error: 'Current password is wrong.' }
  u.password = input.next
  write(s)
  return { ok: true }
}

export function deleteAccount(
  password: string,
): { ok: true } | { ok: false; error: string } {
  if (isCloudConfigured) {
    // Client cannot delete auth user without service role; sign out and clear local
    void signOut()
    return { ok: true }
  }
  const current = getSession()
  if (!current) return { ok: false, error: 'Not signed in.' }
  const s = read()
  const u = s.users.find((x) => x.id === current.id)
  if (!u || u.password !== password) return { ok: false, error: 'Password is wrong.' }
  s.users = s.users.filter((x) => x.id !== current.id)
  s.sessionUserId = null
  write(s)
  cacheSession(null)
  return { ok: true }
}



/** Send password reset email (Supabase) or mark local account for reset. */
export async function requestPasswordReset(
  emailRaw: string,
): Promise<{ ok: true; message: string } | { ok: false; error: string }> {
  const email = emailRaw.trim().toLowerCase()
  if (!email.includes('@')) return { ok: false, error: 'Enter a valid email.' }

  if (isCloudConfigured) {
    const sb = createBrowserClient()
    if (!sb) return { ok: false, error: 'Auth is not configured.' }
    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}/reset-password`
        : undefined
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo,
    })
    if (error) return { ok: false, error: error.message }
    return {
      ok: true,
      message: 'If an account exists for that email, a reset link is on the way. Check your inbox.',
    }
  }

  const s = read()
  const u = s.users.find((x) => x.email === email)
  if (!u) {
    // Same message as success to avoid account enumeration
    return {
      ok: true,
      message: 'If an account exists for that email on this device, you can set a new password next.',
    }
  }
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('ewin-reset-email', email)
  }
  return {
    ok: true,
    message: 'Account found on this device. Set a new password on the next screen.',
  }
}

/** Set a new password after reset (Supabase recovery session or local flagged email). */
export async function setNewPassword(
  next: string,
  opts?: { email?: string },
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (next.length < 8) return { ok: false, error: 'Password must be at least 8 characters.' }

  if (isCloudConfigured) {
    const auth = passwordApi()
    if (!auth) return { ok: false, error: 'Auth is not configured.' }
    // The emailed link carries a one-time token.
    const token = new URLSearchParams(window.location.search).get('token')
    if (!token) return { ok: false, error: 'Open the reset link from your email again.' }
    const { error } = await auth.resetPassword({ newPassword: next, token })
    if (error) return { ok: false, error: error.message || 'That link has expired.' }
    return { ok: true }
  }

  const email =
    opts?.email?.trim().toLowerCase() ||
    (typeof window !== 'undefined' ? sessionStorage.getItem('ewin-reset-email') : null)
  if (!email) return { ok: false, error: 'Start from “Forgot password” with your email first.' }
  const s = read()
  const idx = s.users.findIndex((x) => x.email === email)
  if (idx < 0) return { ok: false, error: 'No account found for that email on this device.' }
  s.users[idx] = { ...s.users[idx], password: next }
  write(s)
  if (typeof window !== 'undefined') sessionStorage.removeItem('ewin-reset-email')
  return { ok: true }
}

/**
 * Subscribe to auth changes (local + Supabase).
 *
 * Deliberately not a React hook despite living beside them — it takes no
 * hook dependencies and is called from inside effects, so the `use` prefix
 * would be a lie the lint rules rightly complain about.
 */
export function subscribeToAuth(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const handler = () => onChange()
  window.addEventListener('ewin-auth', handler)
  // Supabase auth state
  let unsub: (() => void) | undefined
  if (isCloudConfigured) {
    const sb = createBrowserClient()
    if (sb) {
      const { data } = sb.auth.onAuthStateChange(() => {
        void refreshSession().then(() => onChange())
      })
      unsub = () => data.subscription.unsubscribe()
    }
  }
  return () => {
    window.removeEventListener('ewin-auth', handler)
    unsub?.()
  }
}
