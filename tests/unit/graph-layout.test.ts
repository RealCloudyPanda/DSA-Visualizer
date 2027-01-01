import { expect, it } from 'vitest'
import { levelsFor, place } from '@/components/graph/layout'

it.each([0, 1, 2, 7, 12, 30])('places each of %i stages once, in order', count => {
  expect(levelsFor(count).flat()).toEqual(Array.from({ length: count }, (_, i) => i))
  expect(place(count).nodes).toHaveLength(count)
})
