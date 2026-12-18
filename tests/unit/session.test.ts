import { describe, expect, it } from 'vitest'
import { cookieHeader, issue, readCookie, verify } from '@/server/session'

describe('guest session', () => {
  it('verifies its own tokens and rejects tampering', () => {
    const s = issue('k'.repeat(40))
    expect(verify(s.token, 'k'.repeat(40))).toBe(s.id)
    expect(verify(s.token, 'x'.repeat(40))).toBeUndefined()
    expect(verify(`other.${s.token.split('.')[1]}`, 'k'.repeat(40))).toBeUndefined()
    expect(verify('garbage', 'k'.repeat(40))).toBeUndefined()
    expect(verify(undefined)).toBeUndefined()
  })
  it('reads cookies and writes secure attributes', () => {
    expect(readCookie('a=1; ns_guest=abc.def; b=2')).toBe('abc.def')
    expect(cookieHeader('t', true)).toContain('Secure')
    expect(cookieHeader('t', false)).not.toContain('Secure')
  })
})
