import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const COOKIE = 'ns_guest'
const DEV_SECRET = 'nightshift-local-development-secret-not-for-production'

export function secret() {
  const s = process.env.NIGHTSHIFT_SESSION_SECRET
  if (s && s.length >= 32) return s
  if (process.env.NODE_ENV === 'production') throw new Error('NIGHTSHIFT_SESSION_SECRET must be at least 32 characters in production')
  return DEV_SECRET
}

const sign = (id: string, key: string) => createHmac('sha256', key).update(id).digest('base64url')

export const issue = (key = secret()) => { const id = randomBytes(18).toString('base64url'); return { id, token: `${id}.${sign(id, key)}` } }

export function verify(token: string | undefined, key = secret()): string | undefined {
  if (!token) return undefined
  const [id, mac] = token.split('.')
  if (!id || !mac || id.length > 64) return undefined
  const a = Buffer.from(mac), b = Buffer.from(sign(id, key))
  return a.length === b.length && timingSafeEqual(a, b) ? id : undefined
}

export const cookieHeader = (token: string, secure: boolean) => `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure ? '; Secure' : ''}`

export function readCookie(header: string | null, name = COOKIE) {
  if (!header) return undefined
  for (const part of header.split(';')) { const [k, ...v] = part.trim().split('='); if (k === name) return v.join('=') }
  return undefined
}
