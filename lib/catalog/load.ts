import 'server-only'
import { catalog } from './index'
import type { QLookup, RoadmapLite } from './lite'

export function loadLookup(): QLookup {
  const out: QLookup = {}
  for (const q of catalog.questions()) out[q.id] = { id: q.id, title: q.title, minutes: q.minutes, format: q.format, topic: q.topic }
  return out
}

export function loadRoadmaps(): RoadmapLite[] {
  return catalog.roadmaps().map(r => ({ id: r.id, title: r.title, kind: r.kind, stages: r.stages, minutes: r.minutes, count: r.count, note: r.note, snapshotMatches: r.snapshotMatches }))
}
