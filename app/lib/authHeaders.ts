import { accessToken, isCloudConfigured } from './backend'

/** The signed-in student's token, for routes that check who is asking. */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = isCloudConfigured ? await accessToken() : null
  return token ? { Authorization: `Bearer ${token}` } : {}
}
