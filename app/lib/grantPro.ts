import { serverSql } from '@/app/lib/serverDb'

/** Mark a profile as Pro by email (Paystack verify / webhook). */
export async function grantProByEmail(
  email: string,
  opts?: { interval?: string; reference?: string },
): Promise<{ ok: boolean; error?: string }> {
  const sql = serverSql()
  if (!sql) return { ok: false, error: 'Database not configured' }

  const interval = opts?.interval === 'yearly' ? 'yearly' : 'monthly'
  try {
    // No matching profile is fine: the Paystack receipt still stands.
    await sql`
      UPDATE profiles SET plan = 'pro', plan_interval = ${interval}, plan_updated_at = now(), updated_at = now()
      WHERE lower(email) = ${email.trim().toLowerCase()}`
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Update failed' }
  }
}
