/** Server only: the database owner's connection, which row security does not apply to. */
import { neon } from '@neondatabase/serverless'
import { createRemoteJWKSet, jwtVerify } from 'jose'

export function serverSql() {
  const url = process.env.DATABASE_URL
  return url ? neon(url) : null
}

let keys: ReturnType<typeof createRemoteJWKSet> | null = null

/** The student a request's token belongs to, or null if it does not check out. */
export async function userFromRequest(req: Request): Promise<string | null> {
  const base = process.env.NEON_AUTH_BASE_URL
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if (!base || !token) return null
  keys ??= createRemoteJWKSet(new URL(`${base}/.well-known/jwks.json`))
  try {
    const { payload } = await jwtVerify(token, keys, { issuer: new URL(base).origin })
    return payload.sub ?? null
  } catch {
    return null
  }
}
