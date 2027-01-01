import { expect, it } from 'vitest'
import { hours, pct } from '@/lib/progress'

it('formats minutes as hours', () => {
  expect([45, 60, 95].map(hours)).toEqual(['45 min', '1 h', '1 h 35 min'])
})

it('handles an empty roadmap', () => {
  expect(pct(0, 0)).toBe(0)
  expect(pct(1, 3)).toBe(33)
})
