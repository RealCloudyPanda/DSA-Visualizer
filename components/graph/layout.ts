export type GraphStage = { title: string; total: number; done: number; optional: boolean }
export type Placed = { index: number; x: number; y: number; level: number }

export const NODE_W = 200
export const NODE_H = 64

export function levelsFor(count: number): number[][] {
  const levels: number[][] = []
  let i = 0
  let wide = false
  while (i < count) {
    const size = wide ? Math.min(count >= 12 ? 3 : 2, count - i) : 1
    levels.push(Array.from({ length: size }, (_, k) => i + k))
    i += size
    wide = !wide
  }
  return levels
}

export function place(count: number, gapX = 40, gapY = 70): { nodes: Placed[]; edges: [number, number][] } {
  const levels = levelsFor(count)
  const nodes: Placed[] = []
  const edges: [number, number][] = []
  levels.forEach((lv, l) => {
    const width = lv.length * NODE_W + (lv.length - 1) * gapX
    lv.forEach((index, k) => nodes.push({ index, level: l, x: -width / 2 + k * (NODE_W + gapX), y: l * (NODE_H + gapY) }))
    const prev = levels[l - 1]
    if (prev) for (const a of prev) for (const b of lv) edges.push([a, b])
  })
  return { nodes, edges }
}
