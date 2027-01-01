import type { Pattern } from './types'

export const ARRAY_PATTERNS: Pattern[] = [
  {
    id: 'hash-lookup',
    name: 'Hash lookup',
    topic: 'Hashing',
    signals: ['Find a pair or complement', 'Group items that share a key', 'Count occurrences before deciding'],
    python: `def solve(items, target):
    seen = {}
    for i, x in enumerate(items):
        need = target - x
        if need in seen:
            return seen[need], i
        seen[x] = i
    return None`,
    typescript: `function solve(items: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>()
  for (let i = 0; i < items.length; i++) {
    const j = seen.get(target - items[i])
    if (j !== undefined) return [j, i]
    seen.set(items[i], i)
  }
  return null
}`,
    time: 'O(n)',
    space: 'O(n)',
    pitfalls: ['Insert after the lookup so an element never pairs with itself', 'Pick a key that makes equal keys imply a match'],
  },
  {
    id: 'prefix-sum',
    name: 'Prefix sum with a count map',
    topic: 'Prefix sums',
    signals: ['Subarray sum equals a value', 'Range queries on a static array', 'Balance of two kinds of items'],
    python: `def count_subarrays(nums, k):
    counts = {0: 1}
    total = answer = 0
    for x in nums:
        total += x
        answer += counts.get(total - k, 0)
        counts[total] = counts.get(total, 0) + 1
    return answer`,
    typescript: `function countSubarrays(nums: number[], k: number): number {
  const counts = new Map<number, number>([[0, 1]])
  let total = 0, answer = 0
  for (const x of nums) {
    total += x
    answer += counts.get(total - k) ?? 0
    counts.set(total, (counts.get(total) ?? 0) + 1)
  }
  return answer
}`,
    time: 'O(n)',
    space: 'O(n)',
    pitfalls: ['Seed the empty prefix with count 1', 'Negative values break the sliding window shortcut, not this one'],
  },
  {
    id: 'two-pointers',
    name: 'Opposite-end two pointers',
    topic: 'Two pointers',
    signals: ['Sorted input with a pair condition', 'Palindrome or symmetric check', 'Shrink a search space from both sides'],
    python: `def two_pointers(a, target):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        s = a[lo] + a[hi]
        if s == target:
            return lo, hi
        if s < target:
            lo += 1
        else:
            hi -= 1
    return None`,
    typescript: `function twoPointers(a: number[], target: number): [number, number] | null {
  let lo = 0, hi = a.length - 1
  while (lo < hi) {
    const s = a[lo] + a[hi]
    if (s === target) return [lo, hi]
    if (s < target) lo++
    else hi--
  }
  return null
}`,
    time: 'O(n)',
    space: 'O(1)',
    pitfalls: ['State which pair can be discarded on each move and why', 'Skip duplicates after a match when results must be unique'],
  },
  {
    id: 'sliding-window',
    name: 'Variable sliding window',
    topic: 'Windows',
    signals: ['Longest or shortest contiguous range', 'At most k distinct or k replacements', 'Every element non-negative'],
    python: `def longest_valid(s):
    count = {}
    left = best = 0
    for right, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        while count[ch] > 1:
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
    typescript: `function longestValid(s: string): number {
  const count = new Map<string, number>()
  let left = 0, best = 0
  for (let right = 0; right < s.length; right++) {
    const ch = s[right]
    count.set(ch, (count.get(ch) ?? 0) + 1)
    while ((count.get(ch) ?? 0) > 1) {
      count.set(s[left], (count.get(s[left]) ?? 0) - 1)
      left++
    }
    best = Math.max(best, right - left + 1)
  }
  return best
}`,
    time: 'O(n)',
    space: 'O(alphabet)',
    pitfalls: ['The window must be monotone: growing never fixes an invalid window', 'Update the answer only while valid'],
  },
  {
    id: 'monotonic-stack',
    name: 'Monotonic stack',
    topic: 'Stacks',
    signals: ['Next greater or smaller element', 'Span or width bounded by a taller bar', 'Matching brackets or undo history'],
    python: `def next_greater(a):
    out = [-1] * len(a)
    stack = []
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            out[stack.pop()] = i
        stack.append(i)
    return out`,
    typescript: `function nextGreater(a: number[]): number[] {
  const out = new Array<number>(a.length).fill(-1)
  const stack: number[] = []
  for (let i = 0; i < a.length; i++) {
    while (stack.length && a[stack[stack.length - 1]] < a[i]) out[stack.pop()!] = i
    stack.push(i)
  }
  return out
}`,
    time: 'O(n)',
    space: 'O(n)',
    pitfalls: ['Store indices, not values, when widths matter', 'Decide strict or non-strict comparison for equal heights'],
  },
  {
    id: 'monotonic-queue',
    name: 'Monotonic queue',
    topic: 'Window extremes',
    signals: ['Maximum or minimum of every window of size k', 'A DP transition takes the best of the last k states', 'A heap works but leaves stale entries'],
    python: `from collections import deque

def window_max(a, k):
    queue, out = deque(), []
    for i, x in enumerate(a):
        while queue and a[queue[-1]] <= x:
            queue.pop()
        queue.append(i)
        if queue[0] <= i - k:
            queue.popleft()
        if i >= k - 1:
            out.append(a[queue[0]])
    return out`,
    typescript: `function windowMax(a: number[], k: number): number[] {
  const queue: number[] = [], out: number[] = []
  let head = 0
  for (let i = 0; i < a.length; i++) {
    while (queue.length > head && a[queue[queue.length - 1]] <= a[i]) queue.pop()
    queue.push(i)
    if (queue[head] <= i - k) head++
    if (i >= k - 1) out.push(a[queue[head]])
  }
  return out
}`,
    time: 'O(n)',
    space: 'O(n) here, O(k) with a real deque',
    pitfalls: ['Store indices so expired items can be detected', 'Record an answer only once the first window is full'],
  },
  {
    id: 'difference-array',
    name: 'Difference array',
    topic: 'Range updates',
    signals: ['Many range additions, then one read', 'Count how many intervals cover each point', 'Bookings or capacity over time'],
    python: `def apply_updates(n, updates):
    diff = [0] * (n + 1)
    for left, right, delta in updates:
        diff[left] += delta
        diff[right + 1] -= delta
    out, total = [], 0
    for i in range(n):
        total += diff[i]
        out.append(total)
    return out`,
    typescript: `function applyUpdates(n: number, updates: [number, number, number][]): number[] {
  const diff = new Array<number>(n + 1).fill(0)
  for (const [left, right, delta] of updates) { diff[left] += delta; diff[right + 1] -= delta }
  const out: number[] = []
  let total = 0
  for (let i = 0; i < n; i++) { total += diff[i]; out.push(total) }
  return out
}`,
    time: 'O(n + updates)',
    space: 'O(n)',
    pitfalls: ['Allocate one extra slot for ranges ending at the last index', 'Use a Fenwick tree when reads and updates interleave'],
  },
]
