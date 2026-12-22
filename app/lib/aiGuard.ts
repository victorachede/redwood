/**
 * Who may spend AI credit, and how much of it in a day.
 *
 * Server only. With Supabase configured a caller must send their own access
 * token, and each account gets a daily allowance. The count is kept in
 * Postgres (ai_usage_take); until that migration has run, it falls back to a
 * per-server-instance counter, which slows abuse without stopping it.
 */
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServiceClient, isSupabaseConfigured } from './supabase.ts'

export type AiKind = 'tutor' | 'questions'

export const DAILY_LIMITS: Record<AiKind, { free: number; paid: number }> = {
  tutor: { free: 40, paid: 300 },
  questions: { free: 10, paid: 40 },
}

const memory = new Map<string, number>()

/** Days roll over at midnight in Nigeria. */
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' })

export function countInMemory(userId: string, kind: AiKind, limit: number): boolean {
  if (memory.size > 5000) memory.clear()
  const key = `${today()}|${userId}|${kind}`
  const used = memory.get(key) ?? 0
  if (used >= limit) return false
  memory.set(key, used + 1)
  return true
}

/** The signed-in caller, or null. */
async function caller(req: Request): Promise<string | null> {
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if (!token) return null
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await sb.auth.getUser(token)
  return error ? null : (data.user?.id ?? null)
}

/**
 * Returns a refusal to send back, or null when the request may go ahead (and
 * has been counted). Without Supabase there are no accounts to check, so local
 * development passes through.
 */
export async function guardAi(req: Request, kind: AiKind): Promise<NextResponse | null> {
  if (!isSupabaseConfigured) return null
  const userId = await caller(req)
  if (!userId) {
    return NextResponse.json({ error: 'Please sign in again to carry on.' }, { status: 401 })
  }

  const sb = createServiceClient()
  let paid = false
  if (sb) {
    const { data } = await sb.from('profiles').select('plan').eq('id', userId).maybeSingle()
    paid = data?.plan === 'pro' || data?.plan === 'voice'
  }
  const limit = DAILY_LIMITS[kind][paid ? 'paid' : 'free']

  let allowed: boolean | null = null
  if (sb) {
    const { data, error } = await sb.rpc('ai_usage_take' as never, { p_user: userId, p_kind: kind, p_day: today(), p_limit: limit } as never)
    if (!error) allowed = Boolean(data)
  }
  if (allowed ?? countInMemory(userId, kind, limit)) return null
  return NextResponse.json(
    { error: 'You’ve reached today’s limit. It resets at midnight.' },
    { status: 429 },
  )
}
