import { createBrowserClient } from './supabase'

/** The signed-in student's token, for routes that check who is asking. */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = (await createBrowserClient()?.auth.getSession())?.data.session?.access_token
  return token ? { Authorization: `Bearer ${token}` } : {}
}
