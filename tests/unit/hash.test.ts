import { expect, it } from 'vitest'
import { legacyHash, parseLegacyHash } from '@/lib/visualizers/hash'

const known = (id: string) => id === '02-binary-search'

it('round-trips input and step', () => {
  const link = { id: '02-binary-search', input: '1,2 & 3', step: 4 }
  expect(parseLegacyHash(legacyHash(link), known)).toEqual(link)
})

it('rejects unknown and malformed ids', () => {
  expect(parseLegacyHash('#nope', known)).toBeNull()
  expect(parseLegacyHash('#<script>', known)).toBeNull()
  expect(parseLegacyHash('', known)).toBeNull()
})
