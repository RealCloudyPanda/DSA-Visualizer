import 'server-only'
import { CATALOG_VERSION, COMPENSATION, QUESTIONS, ROADMAPS } from './data'
import type { Question, QuestionMeta, Roadmap, RoadmapMeta } from './types'
import { VISUALIZER_FOR } from './visualizers'

const byId = new Map(QUESTIONS.map(q => [q.id, q]))
const roadmapById = new Map(ROADMAPS.map(r => [r.id, r]))

export const languageOf = (r: Roadmap) => (r.kind === 'Language' ? r.title.replace(/ practice$/, '') : undefined)

const membership = new Map<string, { roadmaps: string[]; samples: string[]; languages: string[] }>()
for (const q of QUESTIONS) membership.set(q.id, { roadmaps: [], samples: [], languages: [] })
for (const r of ROADMAPS) {
  const lang = languageOf(r)
  for (const s of r.stages) for (const id of s.items) {
    const m = membership.get(id)
    if (!m) continue
    m.roadmaps.push(r.id)
    if (lang) m.languages.push(lang)
  }
  for (const id of r.snapshotMatches ?? []) membership.get(id)?.samples.push(r.id)
}

export const toMeta = (q: Question): QuestionMeta => {
  const m = membership.get(q.id) ?? { roadmaps: [], samples: [], languages: [] }
  const { check: _check, ...rest } = q
  void _check
  return { ...rest, ...m, visualizer: VISUALIZER_FOR[q.id] }
}

const minutesOf = (r: Roadmap) => r.stages.reduce((t, s) => t + s.items.reduce((u, id) => u + (byId.get(id)?.minutes ?? 0), 0), 0)
export const toRoadmapMeta = (r: Roadmap): RoadmapMeta => ({ ...r, minutes: minutesOf(r), count: r.stages.reduce((t, s) => t + s.items.length, 0) })

export const catalog = {
  version: CATALOG_VERSION,
  questions: () => QUESTIONS.map(toMeta),
  question: (id: string) => byId.get(id),
  questionMeta: (id: string) => { const q = byId.get(id); return q ? toMeta(q) : undefined },
  roadmaps: () => ROADMAPS.map(toRoadmapMeta),
  roadmap: (id: string) => { const r = roadmapById.get(id); return r ? toRoadmapMeta(r) : undefined },
  has: (id: string) => byId.has(id),
  compensation: () => COMPENSATION,
}
export type { Question, QuestionMeta, Roadmap, RoadmapMeta }
