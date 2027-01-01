import { expect, it } from 'vitest'
import { clampStep, legacyHash, MAX_INPUT, MAX_STEP, parseLegacyHash } from '@/lib/visualizers/hash'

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

it.each([['-3', 0], ['1.5', 0], ['abc', 0], ['999999999', MAX_STEP]])('step=%s becomes %i', (step, expected) => {
  expect(parseLegacyHash(`#02-binary-search?step=${step}`, known)?.step).toBe(expected)
})

it('rejects input over the limit', () => {
  expect(parseLegacyHash(`#02-binary-search?in=${'1'.repeat(MAX_INPUT + 1)}`, known)).toBeNull()
})

it('clamps steps, including when there are no frames', () => {
  expect(clampStep(9, 5)).toBe(4)
  expect(clampStep(-1, 5)).toBe(0)
  expect(clampStep(3, 0)).toBe(0)
})
