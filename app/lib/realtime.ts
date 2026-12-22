/**
 * Study rooms' live channel. Neon has no equivalent we use yet, so presence
 * and chat still travel over Supabase Realtime. Nothing is stored there.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
let client: SupabaseClient | null = null

export function realtimeClient(): SupabaseClient | null {
  if (!url || !anon || typeof window === 'undefined') return null
  client ??= createClient(url, anon, { auth: { persistSession: false } })
  return client
}
