import 'server-only'
import { createNeonAuth } from '@neon/auth/next/server'

export function accountAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL
  const secret = process.env.NEON_AUTH_COOKIE_SECRET
  if (!baseUrl || !secret || secret.length < 32 || !process.env.DATABASE_URL) return null
  return createNeonAuth({ baseUrl, cookies: { secret } })
}
