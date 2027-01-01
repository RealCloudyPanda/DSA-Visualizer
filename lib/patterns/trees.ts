import type { Pattern } from './types'

export const TREE_PATTERNS: Pattern[] = [
  {
    id: 'tree-dfs',
    name: 'Post-order tree DFS',
    topic: 'Trees',
    signals: ['Answer depends on both subtrees', 'Depth, diameter or path sums', 'Validate a property at every node'],
    python: `def dfs(node):
    if node is None:
        return 0
    left = dfs(node.left)
    right = dfs(node.right)
    return 1 + max(left, right)`,
    typescript: `type Tree = { val: number; left: Tree | null; right: Tree | null }

function dfs(node: Tree | null): number {
  if (!node) return 0
  const left = dfs(node.left)
  const right = dfs(node.right)
  return 1 + Math.max(left, right)
}`,
    time: 'O(n)',
    space: 'O(height)',
    pitfalls: ['Separate the value returned upward from the global best', 'Skewed trees can overflow recursion; know the iterative form'],
  },
  {
    id: 'trie',
    name: 'Trie with end markers',
    topic: 'Tries and strings',
    signals: ['Prefix queries or autocomplete', 'Many words searched against one board', 'Shared prefixes dominate memory'],
    python: `class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['$'] = True

    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return False
            node = node[ch]
        return True`,
    typescript: `type TrieNode = { next: Map<string, TrieNode>; end: boolean }

class Trie {
  private root: TrieNode = { next: new Map(), end: false }
  insert(word: string) {
    let n = this.root
    for (const ch of word) {
      if (!n.next.has(ch)) n.next.set(ch, { next: new Map(), end: false })
      n = n.next.get(ch)!
    }
    n.end = true
  }
  startsWith(prefix: string): boolean {
    let n = this.root
    for (const ch of prefix) { const m = n.next.get(ch); if (!m) return false; n = m }
    return true
  }
}`,
    time: 'O(length) per operation',
    space: 'O(total characters)',
    pitfalls: ['Mark word ends explicitly', 'Prune finished branches during board searches'],
  },
  {
    id: 'kmp',
    name: 'Prefix function (KMP)',
    topic: 'String matching',
    signals: ['Find one pattern in a long text', 'Shortest repeating unit of a string', 'Longest prefix that is also a suffix'],
    python: `def prefix_function(s):
    fail = [0] * len(s)
    for i in range(1, len(s)):
        k = fail[i - 1]
        while k and s[i] != s[k]:
            k = fail[k - 1]
        fail[i] = k + (s[i] == s[k])
    return fail`,
    typescript: `function prefixFunction(s: string): number[] {
  const fail = new Array<number>(s.length).fill(0)
  for (let i = 1; i < s.length; i++) {
    let k = fail[i - 1]
    while (k > 0 && s[i] !== s[k]) k = fail[k - 1]
    fail[i] = s[i] === s[k] ? k + 1 : 0
  }
  return fail
}`,
    time: 'O(n)',
    space: 'O(n)',
    pitfalls: ['Fall back through the table, not to zero', 'To search, run it on pattern + separator + text'],
  },
]
