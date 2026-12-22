import { createHash } from 'node:crypto'
import { createNeonAuth } from '@neondatabase/auth/next/server'
import { NextRequest, NextResponse } from 'next/server'

/** Passes sign-in requests to Neon Auth so its cookie is set on our own domain. */
function handlers() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL
  const database = process.env.DATABASE_URL
  if (!baseUrl || !database) return null
  // The cookie signing key only has to be long, private and stable, so it is
  // derived from the database secret instead of being one more to manage.
  const secret = process.env.NEON_AUTH_COOKIE_SECRET || createHash('sha256').update(`cookie:${database}`).digest('hex')
  return createNeonAuth({ baseUrl, cookies: { secret } }).handler()
}

type Ctx = { params: Promise<{ path: string[] }> }
const off = () => NextResponse.json({ error: 'Accounts are not set up.' }, { status: 503 })

export const GET = (req: NextRequest, ctx: Ctx) => handlers()?.GET(req, ctx) ?? off()
export const POST = (req: NextRequest, ctx: Ctx) => handlers()?.POST(req, ctx) ?? off()
