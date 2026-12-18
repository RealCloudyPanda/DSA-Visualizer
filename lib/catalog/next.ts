import type { Roadmap } from './types'

export function nextInRoadmap(r: Pick<Roadmap, 'stages'>, id: string): string | undefined {
  const order = [...new Set(r.stages.flatMap(s => s.items))]
  const i = order.indexOf(id)
  return i >= 0 ? order[i + 1] : undefined
}

export function nextInList(ids: string[], id: string): string | undefined {
  const i = ids.indexOf(id)
  return i >= 0 ? ids[i + 1] : undefined
}
