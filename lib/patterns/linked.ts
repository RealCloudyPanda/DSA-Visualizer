import type { Pattern } from './types'

export const LINKED_PATTERNS: Pattern[] = [
  {
    id: 'fast-slow',
    name: 'Fast and slow pointers',
    topic: 'Linked structures',
    signals: ['Cycle detection', 'Middle of a list in one pass', 'Reverse or reorder in place'],
    python: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    typescript: `type Node = { val: number; next: Node | null }

function hasCycle(head: Node | null): boolean {
  let slow = head, fast = head
  while (fast && fast.next) {
    slow = slow!.next
    fast = fast.next.next
    if (slow === fast) return true
  }
  return false
}`,
    time: 'O(n)',
    space: 'O(1)',
    pitfalls: ['Check fast and fast.next before stepping', 'Use a dummy head when the first node may change'],
  },
  {
    id: 'design-api',
    name: 'Stateful API with a map and order',
    topic: 'Simulation and APIs',
    signals: ['get, put and evict operations', 'Timestamps, versions or time to live', 'Each call must be O(1) or O(log n)'],
    python: `from collections import OrderedDict

class LRU:
    def __init__(self, capacity):
        self.cap = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.cap:
            self.data.popitem(last=False)`,
    typescript: `class LRU<K, V> {
  private data = new Map<K, V>()
  constructor(private cap: number) {}
  get(key: K): V | undefined {
    if (!this.data.has(key)) return undefined
    const v = this.data.get(key)!
    this.data.delete(key); this.data.set(key, v)
    return v
  }
  put(key: K, value: V): void {
    this.data.delete(key); this.data.set(key, value)
    if (this.data.size > this.cap) this.data.delete(this.data.keys().next().value as K)
  }
}`,
    time: 'O(1) per call',
    space: 'O(capacity)',
    pitfalls: ['Overwrites must refresh recency', 'Define behavior for capacity zero and repeated keys'],
  },
]
