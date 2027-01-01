import { expect, it } from 'vitest'
import { hours } from '@/lib/progress'

it('formats minutes as hours', () => {
  expect([45, 60, 95].map(hours)).toEqual(['45 min', '1 h', '1 h 35 min'])
})
