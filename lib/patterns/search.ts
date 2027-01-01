import type { Pattern } from './types'

export const SEARCH_PATTERNS: Pattern[] = [
  {
    id: 'binary-search-boundary',
    name: 'Binary search for the first true',
    topic: 'Binary search',
    signals: ['Sorted or rotated input', 'Minimize a maximum or find the smallest feasible value', 'A yes or no test that flips exactly once'],
    python: `def first_true(lo, hi, ok):
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
    typescript: `function firstTrue(lo: number, hi: number, ok: (x: number) => boolean): number {
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    if (ok(mid)) hi = mid
    else lo = mid + 1
  }
  return lo
}`,
    time: 'O(log range × cost of ok)',
    space: 'O(1)',
    pitfalls: ['Prove ok is monotone before searching', 'Choose hi as a value known to be feasible'],
  },
  {
    id: 'interval-sweep',
    name: 'Sort then sweep intervals',
    topic: 'Intervals',
    signals: ['Overlapping meetings or bookings', 'Merge, insert or count concurrent ranges', 'Half-open versus closed boundaries matter'],
    python: `def merge(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
    typescript: `function merge(intervals: [number, number][]): [number, number][] {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0])
  const out: [number, number][] = []
  for (const [start, end] of sorted) {
    const last = out[out.length - 1]
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else out.push([start, end])
  }
  return out
}`,
    time: 'O(n log n)',
    space: 'O(n)',
    pitfalls: ['Agree whether touching endpoints overlap', 'For counts, sort start and end events separately'],
  },
  {
    id: 'top-k-heap',
    name: 'Size-k heap',
    topic: 'Heaps',
    signals: ['K largest, smallest or most frequent', 'Running median or stream order', 'Repeatedly take the cheapest next item'],
    python: `import heapq

def top_k(items, k):
    heap = []
    for x in items:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted(heap, reverse=True)`,
    typescript: `function topK(items: number[], k: number): number[] {
  if (k <= 0) return []
  const heap: number[] = []
  const up = (i: number) => { while (i > 0) { const p = (i - 1) >> 1; if (heap[p] <= heap[i]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p } }
  const down = (i: number) => { for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l] < heap[m]) m = l; if (r < heap.length && heap[r] < heap[m]) m = r; if (m === i) return; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m } }
  for (const x of items) {
    heap.push(x); up(heap.length - 1)
    if (heap.length > k) { heap[0] = heap.pop()!; down(0) }
  }
  return heap.sort((a, b) => b - a)
}`,
    time: 'O(n log k)',
    space: 'O(k)',
    pitfalls: ['A min-heap keeps the k largest', 'Break ties deterministically when output order matters'],
  },
  {
    id: 'quickselect',
    name: 'Quickselect',
    topic: 'Selection',
    signals: ['Kth smallest or largest, order not needed', 'Median of an unsorted array', 'Average linear time is acceptable'],
    python: `import random

def kth_smallest(a, k):
    pivot = random.choice(a)
    less = [x for x in a if x < pivot]
    equal = [x for x in a if x == pivot]
    if k < len(less):
        return kth_smallest(less, k)
    if k < len(less) + len(equal):
        return pivot
    greater = [x for x in a if x > pivot]
    return kth_smallest(greater, k - len(less) - len(equal))`,
    typescript: `// k is zero-based.
function kthSmallest(a: number[], k: number): number {
  const pivot = a[Math.floor(Math.random() * a.length)]
  const less = a.filter(x => x < pivot)
  const equal = a.length - less.length - a.filter(x => x > pivot).length
  if (k < less.length) return kthSmallest(less, k)
  if (k < less.length + equal) return pivot
  return kthSmallest(a.filter(x => x > pivot), k - less.length - equal)
}`,
    time: 'O(n) average, O(n²) worst',
    space: 'O(n), or O(1) partitioning in place',
    pitfalls: ['Random pivots avoid the sorted-input worst case', 'Group equal values or duplicates can recurse forever'],
  },
]
