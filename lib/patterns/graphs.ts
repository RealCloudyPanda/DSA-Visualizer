import type { Pattern } from './types'

export const GRAPH_PATTERNS: Pattern[] = [
  {
    id: 'grid-bfs',
    name: 'Multi-source grid BFS',
    topic: 'Grid traversal',
    signals: ['Shortest steps on an unweighted grid', 'Spread from several starting cells', 'Count connected regions'],
    python: `from collections import deque

def bfs(grid, sources):
    rows, cols = len(grid), len(grid[0])
    dist = {s: 0 for s in sources}
    queue = deque(sources)
    while queue:
        r, c = queue.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != '#' and (nr, nc) not in dist:
                dist[(nr, nc)] = dist[(r, c)] + 1
                queue.append((nr, nc))
    return dist`,
    typescript: `function bfs(grid: string[][], sources: [number, number][]): Map<string, number> {
  const rows = grid.length, cols = grid[0].length
  const dist = new Map<string, number>(sources.map(([r, c]) => [\`\${r},\${c}\`, 0]))
  const queue = [...sources]
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head]
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc, key = \`\${nr},\${nc}\`
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] === '#' || dist.has(key)) continue
      dist.set(key, dist.get(\`\${r},\${c}\`)! + 1)
      queue.push([nr, nc])
    }
  }
  return dist
}`,
    time: 'O(rows × cols)',
    space: 'O(rows × cols)',
    pitfalls: ['Mark visited when enqueuing, not when dequeuing', 'Seed every source at distance zero'],
  },
  {
    id: 'topological-sort',
    name: "Kahn's topological sort",
    topic: 'Graph dependencies',
    signals: ['Prerequisites or build order', 'Detect a cycle in a directed graph', 'Process work in waves'],
    python: `from collections import deque

def topo(n, edges):
    graph = [[] for _ in range(n)]
    indegree = [0] * n
    for a, b in edges:
        graph[a].append(b)
        indegree[b] += 1
    queue = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while queue:
        u = queue.popleft()
        order.append(u)
        for v in graph[u]:
            indegree[v] -= 1
            if indegree[v] == 0:
                queue.append(v)
    return order if len(order) == n else None`,
    typescript: `function topo(n: number, edges: [number, number][]): number[] | null {
  const graph: number[][] = Array.from({ length: n }, () => [])
  const indegree = new Array<number>(n).fill(0)
  for (const [a, b] of edges) { graph[a].push(b); indegree[b]++ }
  const queue = indegree.flatMap((d, i) => (d === 0 ? [i] : []))
  const order: number[] = []
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head]
    order.push(u)
    for (const v of graph[u]) if (--indegree[v] === 0) queue.push(v)
  }
  return order.length === n ? order : null
}`,
    time: 'O(V + E)',
    space: 'O(V + E)',
    pitfalls: ['A short order means a cycle', 'Edge direction must match "a before b"'],
  },
  {
    id: 'union-find',
    name: 'Union-find with path compression',
    topic: 'Connectivity and cost',
    signals: ['Merge groups and ask if two items connect', 'Minimum spanning tree with Kruskal', 'Detect the edge that closes a cycle'],
    python: `class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True`,
    typescript: `class DSU {
  parent: number[]; size: number[]
  constructor(n: number) { this.parent = Array.from({ length: n }, (_, i) => i); this.size = new Array(n).fill(1) }
  find(x: number): number {
    while (this.parent[x] !== x) { this.parent[x] = this.parent[this.parent[x]]; x = this.parent[x] }
    return x
  }
  union(a: number, b: number): boolean {
    a = this.find(a); b = this.find(b)
    if (a === b) return false
    if (this.size[a] < this.size[b]) [a, b] = [b, a]
    this.parent[b] = a; this.size[a] += this.size[b]
    return true
  }
}`,
    time: 'Near O(1) amortized per operation',
    space: 'O(n)',
    pitfalls: ['union returning false is the cycle signal', 'For weighted shortest paths reach for Dijkstra instead'],
  },
  {
    id: 'dijkstra',
    name: 'Dijkstra with a priority queue',
    topic: 'Shortest paths',
    signals: ['Cheapest route with non-negative weights', 'Minimum time or effort to reach a node', 'Unweighted BFS no longer fits'],
    python: `import heapq

def dijkstra(graph, source):
    dist = {source: 0}
    heap = [(0, source)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue
        for v, w in graph[u]:
            if d + w < dist.get(v, float('inf')):
                dist[v] = d + w
                heapq.heappush(heap, (d + w, v))
    return dist`,
    typescript: `// Array scan instead of a heap: O(V² + E), and short enough to write in an interview.
function dijkstra(graph: [number, number][][], source: number): number[] {
  const dist = new Array<number>(graph.length).fill(Infinity)
  const done = new Array<boolean>(graph.length).fill(false)
  dist[source] = 0
  for (;;) {
    let u = -1
    for (let i = 0; i < graph.length; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i
    if (u < 0) return dist
    done[u] = true
    for (const [v, w] of graph[u]) dist[v] = Math.min(dist[v], dist[u] + w)
  }
}`,
    time: 'O((V + E) log V) with a heap',
    space: 'O(V + E)',
    pitfalls: ['Negative edges break it; use Bellman-Ford', 'Skip stale heap entries instead of decreasing keys'],
  },
]
