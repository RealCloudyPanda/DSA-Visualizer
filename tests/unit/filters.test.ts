import { expect, it } from 'vitest'
import { EMPTY_FILTERS, isEmpty, normalize, parseFilters } from '@/lib/catalog/search'

const parse = (query: string) => parseFilters(new URLSearchParams(query))

it('ignores inherited object keys in the time filter', () => {
  expect(parse('time=toString,short').duration).toEqual(['short'])
})
