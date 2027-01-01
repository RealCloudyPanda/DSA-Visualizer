import { expect, it } from 'vitest'
import { EMPTY_FILTERS, isEmpty, normalize, parseFilters } from '@/lib/catalog/search'

const parse = (query: string) => parseFilters(new URLSearchParams(query))

it('ignores inherited object keys in the time filter', () => {
  expect(parse('time=toString,short').duration).toEqual(['short'])
})

it('collapses repeated values', () => {
  expect(parse('format=Quant,Quant&lang=Go,Go')).toMatchObject({ formats: ['Quant'], languages: ['Go'] })
})

it('caps very long searches', () => {
  expect(parse(`q=${'a'.repeat(500)}`).q).toHaveLength(120)
})

it('strips accents', () => {
  expect(normalize('Café  Müller')).toBe('cafe muller')
})

it('knows when nothing is filtered', () => {
  expect(isEmpty(EMPTY_FILTERS)).toBe(true)
  expect(isEmpty({ ...EMPTY_FILTERS, starred: true })).toBe(false)
})
