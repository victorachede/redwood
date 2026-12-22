/**
 * The browser's door to Neon: sign-in through our own /api/auth (so the
 * session cookie is first-party, which iPhones require) and rows through the
 * Data API, where row-level security decides what each student can see.
 */
import { createClient, SupabaseAuthAdapter } from '@neondatabase/neon-js'
import type { Database } from './database.types'

const dataApi = process.env.NEXT_PUBLIC_NEON_DATA_API_URL

export const isCloudConfigured = Boolean(dataApi)

let token: { value: string; until: number } | null = null

/** The signed JWT the database checks. The session's own token is not one. */
export async function accessToken(): Promise<string | null> {
  if (token && token.until > Date.now()) return token.value
  const res = await fetch('/api/auth/token', { cache: 'no-store' })
  const value = res.ok ? ((await res.json()) as { token?: string }).token : undefined
  // Neon's tokens last 15 minutes; fetch a new one well before that.
  token = value ? { value, until: Date.now() + 5 * 60_000 } : null
  return token?.value ?? null
}

function make(url: string) {
  const { auth } = createClient<Database>({
    auth: { adapter: SupabaseAuthAdapter(), url: `${window.location.origin}/api/auth` },
    dataApi: { url },
  })
  // Signing in or out changes who the token is for.
  auth.onAuthStateChange(() => {
    token = null
  })
  const data = createClient<Database>({ dataApi: { url, getToken: async () => (await accessToken()) ?? '' } })
  return { auth, from: data.from.bind(data), rpc: data.rpc.bind(data) }
}

export type Db = ReturnType<typeof make>

let client: Db | null = null

/** One client per tab. Accounts live in the browser, so the server gets null. */
export function createBrowserClient(): Db | null {
  if (!dataApi || typeof window === 'undefined') return null
  client ??= make(dataApi)
  return client
}
