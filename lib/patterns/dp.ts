import type { Pattern } from './types'

export const DP_PATTERNS: Pattern[] = [
  {
    id: 'backtracking',
    name: 'Choose, explore, unchoose',
    topic: 'Backtracking',
    signals: ['Generate all subsets, permutations or placements', 'Constraint satisfaction with pruning', 'Output size is exponential anyway'],
    python: `def subsets(nums):
    out, path = [], []

    def go(i):
        if i == len(nums):
            out.append(path[:])
            return
        path.append(nums[i])
        go(i + 1)
        path.pop()
        go(i + 1)

    go(0)
    return out`,
    typescript: `function subsets(nums: number[]): number[][] {
  const out: number[][] = [], path: number[] = []
  const go = (i: number) => {
    if (i === nums.length) { out.push([...path]); return }
    path.push(nums[i]); go(i + 1); path.pop()
    go(i + 1)
  }
  go(0)
  return out
}`,
    time: 'O(2^n × n)',
    space: 'O(n) besides output',
    pitfalls: ['Copy the path when recording it', 'Sort first and skip equal siblings to avoid duplicates'],
  },
  {
    id: 'greedy-exchange',
    name: 'Greedy with an exchange argument',
    topic: 'Greedy',
    signals: ['Pick locally best item after sorting', 'Reachability or minimum jumps', 'You can argue swapping into the greedy choice never hurts'],
    python: `def can_reach_end(jumps):
    furthest = 0
    for i, j in enumerate(jumps):
        if i > furthest:
            return False
        furthest = max(furthest, i + j)
    return True`,
    typescript: `function canReachEnd(jumps: number[]): boolean {
  let furthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i > furthest) return false
    furthest = Math.max(furthest, i + jumps[i])
  }
  return true
}`,
    time: 'O(n) or O(n log n) with a sort',
    space: 'O(1)',
    pitfalls: ['Write the exchange argument before coding', 'Try a small counterexample against your sort key'],
  },
  {
    id: 'linear-dp',
    name: 'Linear DP with rolling state',
    topic: 'Linear DP',
    signals: ['Best or count over a prefix', 'Take or skip each item', 'Answer at i depends on a few earlier answers'],
    python: `def rob(values):
    take, skip = 0, 0
    for v in values:
        take, skip = skip + v, max(take, skip)
    return max(take, skip)`,
    typescript: `function rob(values: number[]): number {
  let take = 0, skip = 0
  for (const v of values) [take, skip] = [skip + v, Math.max(take, skip)]
  return Math.max(take, skip)
}`,
    time: 'O(n)',
    space: 'O(1)',
    pitfalls: ['Define the state in one sentence first', 'Unbounded versus 0/1 choice changes loop order'],
  },
  {
    id: 'grid-dp',
    name: 'Two-dimensional DP table',
    topic: 'Multidimensional DP',
    signals: ['Compare two strings', 'Paths through a grid', 'Interval or knapsack capacity dimension'],
    python: `def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]`,
    typescript: `function lcs(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1])
  return dp[a.length][b.length]
}`,
    time: 'O(n × m)',
    space: 'O(n × m), or O(m) with two rows',
    pitfalls: ['Offset by one so row zero means the empty prefix', 'Only roll rows when you never need the full table'],
  },
  {
    id: 'bit-tricks',
    name: 'Bit manipulation identities',
    topic: 'Bits and numeric reasoning',
    signals: ['Find the element without a pair', 'Count set bits or subsets by mask', 'Overflow, parity or power-of-two checks'],
    python: `def single(nums):
    x = 0
    for n in nums:
        x ^= n
    return x

def bits(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
    typescript: `function single(nums: number[]): number {
  return nums.reduce((x, n) => x ^ n, 0)
}

function bits(n: number): number {
  let count = 0
  while (n) { n &= n - 1; count++ }
  return count
}`,
    time: 'O(n) and O(set bits)',
    space: 'O(1)',
    pitfalls: ['JavaScript bitwise operators truncate to 32-bit signed integers', 'State signed versus unsigned assumptions'],
  },
]
