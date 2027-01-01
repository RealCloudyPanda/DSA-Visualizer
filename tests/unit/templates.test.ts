import { expect, it } from 'vitest'
import ts from 'typescript'
import { patternById } from '@/lib/patterns'

/** Compiles the TypeScript shown to readers and returns one of its declarations. */
function load(id: string, name: string) {
  const js = ts.transpile(patternById(id)!.typescript, { target: ts.ScriptTarget.ES2022 })
  return new Function(`${js}\nreturn ${name}`)()
}

it('hash-lookup template', () => {
  const solve = load('hash-lookup', 'solve')
  expect(solve([2, 7, 11], 9)).toEqual([0, 1])
  expect(solve([3], 6)).toBeNull()
})

it('prefix-sum template', () => {
  const countSubarrays = load('prefix-sum', 'countSubarrays')
  expect(countSubarrays([1, 1, 1], 2)).toBe(2)
  expect(countSubarrays([1, -1, 0], 0)).toBe(3)
})
