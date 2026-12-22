/**
 * Who may spend AI credit, and how much of it in a day.
 *
 * Server only. With accounts set up a caller must send their own token, and
 * each account gets a daily allowance counted in Postgres.
 */
import { NextResponse } from 'next/server'
import { serverSql, userFromRequest } from './serverDb.ts'

export type AiKind = 'tutor' | 'questions'

export const DAILY_LIMITS: Record<AiKind, { free: number; paid: number }> = {
  tutor: { free: 40, paid: 300 },
  questions: { free: 10, paid: 40 },
}

/**
 * Returns a refusal to send back, or null when the request may go ahead (and
 * has been counted). With no database there are no accounts to check, so local
 * development passes through.
 */
export async function guardAi(req: Request, kind: AiKind): Promise<NextResponse | null> {
  const sql = serverSql()
  if (!sql) return null
  const userId = await userFromRequest(req)
  if (!userId) {
    return NextResponse.json({ error: 'Please sign in again to carry on.' }, { status: 401 })
  }

  const [profile] = await sql`SELECT plan FROM profiles WHERE id = ${userId}`
  const limit = DAILY_LIMITS[kind][profile?.plan === 'pro' || profile?.plan === 'voice' ? 'paid' : 'free']

  // One statement, so two requests at once cannot both take the last place.
  const taken = await sql`
    INSERT INTO ai_usage (user_id, kind, day, used)
    VALUES (${userId}, ${kind}, (now() AT TIME ZONE 'Africa/Lagos')::date, 1)
    ON CONFLICT (user_id, kind, day) DO UPDATE SET used = ai_usage.used + 1
      WHERE ai_usage.used < ${limit}
    RETURNING used`
  if (taken.length) return null
  return NextResponse.json({ error: 'You’ve reached today’s limit. It resets at midnight.' }, { status: 429 })
}
