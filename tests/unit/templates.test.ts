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

it('two-pointers template', () => {
  const twoPointers = load('two-pointers', 'twoPointers')
  expect(twoPointers([1, 2, 4, 6], 8)).toEqual([1, 3])
  expect(twoPointers([1, 2], 9)).toBeNull()
})

it('sliding-window template', () => {
  const longestValid = load('sliding-window', 'longestValid')
  expect(longestValid('abcabcbb')).toBe(3)
  expect(longestValid('')).toBe(0)
})

it('monotonic-stack template', () => {
  const nextGreater = load('monotonic-stack', 'nextGreater')
  expect(nextGreater([2, 1, 3, 3])).toEqual([2, 2, -1, -1])
})

it('binary-search-boundary template', () => {
  const firstTrue = load('binary-search-boundary', 'firstTrue')
  expect(firstTrue(0, 10, (x: number) => x >= 7)).toBe(7)
  expect(firstTrue(0, 10, () => false)).toBe(10)
})

it('interval-sweep template', () => {
  const merge = load('interval-sweep', 'merge')
  expect(merge([[5, 6], [1, 3], [2, 4]])).toEqual([[1, 4], [5, 6]])
})

it('top-k-heap template', () => {
  const topK = load('top-k-heap', 'topK')
  expect(topK([5, 1, 9, 3], 2)).toEqual([9, 5])
  expect(topK([5, 1], 0)).toEqual([])
})

it('fast-slow template', () => {
  const hasCycle = load('fast-slow', 'hasCycle')
  const a = { val: 1, next: null as unknown }, b = { val: 2, next: null as unknown }
  a.next = b
  expect(hasCycle(a)).toBe(false)
  b.next = a
  expect(hasCycle(a)).toBe(true)
})

it('design-api template', () => {
  const LRU = load('design-api', 'LRU')
  const cache = new LRU(2)
  cache.put('a', 1); cache.put('b', 2); cache.get('a'); cache.put('c', 3)
  expect(cache.get('b')).toBeUndefined()
  expect(cache.get('a')).toBe(1)
})

it('tree-dfs template', () => {
  const dfs = load('tree-dfs', 'dfs')
  const leaf = { val: 1, left: null, right: null }
  expect(dfs({ val: 2, left: { val: 3, left: leaf, right: null }, right: null })).toBe(3)
  expect(dfs(null)).toBe(0)
})

it('trie template', () => {
  const Trie = load('trie', 'Trie')
  const trie = new Trie()
  trie.insert('apple')
  expect(trie.startsWith('app')).toBe(true)
  expect(trie.startsWith('b')).toBe(false)
})

it('grid-bfs template', () => {
  const bfs = load('grid-bfs', 'bfs')
  const dist = bfs([['.', '#'], ['.', '.']], [[0, 0]])
  expect(dist.get('1,1')).toBe(2)
  expect(dist.has('0,1')).toBe(false)
})

it('topological-sort template', () => {
  const topo = load('topological-sort', 'topo')
  expect(topo(3, [[2, 1], [1, 0]])).toEqual([2, 1, 0])
  expect(topo(2, [[0, 1], [1, 0]])).toBeNull()
})

it('union-find template', () => {
  const DSU = load('union-find', 'DSU')
  const dsu = new DSU(3)
  expect(dsu.union(0, 1)).toBe(true)
  expect(dsu.union(1, 0)).toBe(false)
  expect(dsu.find(2)).not.toBe(dsu.find(0))
})

it('backtracking template', () => {
  const subsets = load('backtracking', 'subsets')
  expect(subsets([1, 2])).toEqual([[1, 2], [1], [2], []])
})

it('greedy-exchange template', () => {
  const canReachEnd = load('greedy-exchange', 'canReachEnd')
  expect(canReachEnd([2, 3, 1, 1, 4])).toBe(true)
  expect(canReachEnd([3, 2, 1, 0, 4])).toBe(false)
})

it('linear-dp template', () => {
  const rob = load('linear-dp', 'rob')
  expect(rob([2, 7, 9, 3, 1])).toBe(12)
  expect(rob([])).toBe(0)
})

it('grid-dp template', () => {
  const lcs = load('grid-dp', 'lcs')
  expect(lcs('abcde', 'ace')).toBe(3)
  expect(lcs('', 'a')).toBe(0)
})

it('bit-tricks template', () => {
  const single = load('bit-tricks', 'single')
  expect(single([4, 1, 2, 1, 2])).toBe(4)
})

it('dijkstra template', () => {
  const dijkstra = load('dijkstra', 'dijkstra')
  expect(dijkstra([[[1, 4], [2, 1]], [], [[1, 2]], []], 0)).toEqual([0, 3, 1, Infinity])
})

it('monotonic-queue template', () => {
  const windowMax = load('monotonic-queue', 'windowMax')
  expect(windowMax([1, 3, -1, -3, 5, 3, 6, 7], 3)).toEqual([3, 3, 5, 5, 6, 7])
  expect(windowMax([2, 1], 1)).toEqual([2, 1])
})

it('difference-array template', () => {
  const applyUpdates = load('difference-array', 'applyUpdates')
  expect(applyUpdates(5, [[1, 3, 2], [2, 4, 3]])).toEqual([0, 2, 5, 5, 3])
})

it('quickselect template', () => {
  const kthSmallest = load('quickselect', 'kthSmallest')
  expect([0, 1, 2, 3].map(k => kthSmallest([7, 2, 7, 4], k))).toEqual([2, 4, 7, 7])
})

it('kmp template', () => {
  const prefixFunction = load('kmp', 'prefixFunction')
  expect(prefixFunction('aabaaab')).toEqual([0, 1, 0, 1, 2, 2, 3])
})
