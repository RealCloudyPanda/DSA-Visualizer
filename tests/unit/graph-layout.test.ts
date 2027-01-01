import { expect, it } from 'vitest'
import { levelsFor, place } from '@/components/graph/layout'

it.each([0, 1, 2, 7, 12, 30])('places each of %i stages once, in order', count => {
  expect(levelsFor(count).flat()).toEqual(Array.from({ length: count }, (_, i) => i))
  expect(place(count).nodes).toHaveLength(count)
})

it('centres wide levels and links neighbours', () => {
  const { nodes, edges } = place(4)
  expect(nodes[1]!.x + nodes[2]!.x).toBe(-200)
  expect(edges).toEqual([[0, 1], [0, 2], [1, 3], [2, 3]])
})
