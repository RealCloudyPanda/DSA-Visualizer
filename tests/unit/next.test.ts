import { describe, expect, it } from 'vitest'
import { nextInList, nextInRoadmap } from '@/lib/catalog/next'

describe('next question', () => {
  const r = { stages: [{ title: 'A', items: ['a', 'b'] }, { title: 'B', items: ['b', 'c'] }] }
  it('walks across stages', () => expect(nextInRoadmap(r, 'b')).toBe('c'))
  it('skips repeated items', () => expect(nextInRoadmap(r, 'a')).toBe('b'))
  it('ends at the last item', () => expect(nextInRoadmap(r, 'c')).toBeUndefined())
  it('ignores unknown ids', () => expect(nextInRoadmap(r, 'z')).toBeUndefined())
  it('walks a flat list', () => expect(nextInList(['x', 'y'], 'x')).toBe('y'))
})
