import type { ProgressMap } from './store/progress'
import type { QLookup, StageLite } from './catalog/lite'
import { isOptionalStage } from './catalog/lite'

export type RoadProgress = { done: number; total: number; coreDone: number; coreTotal: number; next: string | null; remainingMinutes: number }

export function roadProgress(stages: StageLite[], map: ProgressMap, lookup: QLookup): RoadProgress {
  let done = 0, total = 0, coreDone = 0, coreTotal = 0, remainingMinutes = 0
  let next: string | null = null
  let optionalNext: string | null = null
  const seen = new Set<string>()
  for (const s of stages) {
    const optional = isOptionalStage(s)
    for (const id of s.items) {
      if (seen.has(id)) continue
      seen.add(id)
      const solved = map[id]?.status === 'solved'
      total++
      if (!optional) coreTotal++
      if (solved) { done++; if (!optional) coreDone++; continue }
      remainingMinutes += lookup[id]?.minutes ?? 0
      if (!optional && !next) next = id
      if (optional && !optionalNext) optionalNext = id
    }
  }
  return { done, total, coreDone, coreTotal, next: next ?? optionalNext, remainingMinutes }
}

export const pct = (a: number, b: number) => (b === 0 ? 0 : Math.round((a / b) * 100))
export const hours = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`)
