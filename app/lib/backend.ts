/**
 * The browser's door to Neon: sign-in through our own /api/auth (so the
 * session cookie is first-party, which iPhones require) and rows through the
 * Data API, where row-level security decides what each student can see.
 */
import { createClient, SupabaseAuthAdapter } from '@neondatabase/neon-js'
import type { Database } from './database.types'

const dataApi = process.env.NEXT_PUBLIC_NEON_DATA_API_URL

export const isCloudConfigured = Boolean(dataApi)

function make(url: string) {
  return createClient<Database>({
    auth: { adapter: SupabaseAuthAdapter(), url: `${window.location.origin}/api/auth` },
    dataApi: { url },
  })
}

export type Db = ReturnType<typeof make>

let client: Db | null = null

/** One client per tab. Accounts live in the browser, so the server gets null. */
export function createBrowserClient(): Db | null {
  if (!dataApi || typeof window === 'undefined') return null
  client ??= make(dataApi)
  return client
}
