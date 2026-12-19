import type { Plan, PlanExport, Section } from './schema'
import type { Roadmap } from '@/lib/catalog/types'

export const uid = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`).replace(/-/g, '').slice(0, 24)

const touch = (p: Plan, now = Date.now()): Plan => ({ ...p, revision: p.revision + 1, updatedAt: now })
const mapSection = (p: Plan, sectionId: string, f: (s: Section) => Section): Plan => ({ ...p, sections: p.sections.map(s => (s.id === sectionId ? f(s) : s)) })

export const allItems = (p: Pick<Plan, 'sections'>) => p.sections.flatMap(s => s.items)
export const contains = (p: Plan, id: string) => p.sections.some(s => s.items.includes(id))

export function blankPlan(title = 'Untitled plan', now = Date.now()): Plan {
  return { id: uid(), title, description: '', sections: [{ id: uid(), title: 'Section 1', items: [] }], revision: 0, createdAt: now, updatedAt: now, archivedAt: null }
}

export function fromRoadmap(r: Roadmap, now = Date.now()): Plan {
  return {
    id: uid(), title: `${r.title} copy`.slice(0, 80), description: r.note ?? '', template: r.id,
    sections: r.stages.map(s => ({ id: uid(), title: s.title.slice(0, 80), optional: /optional|stretch/i.test(s.title) || undefined, items: [...s.items] })),
    revision: 0, createdAt: now, updatedAt: now, archivedAt: null,
  }
}

export function fromExport(e: PlanExport, now = Date.now()): Plan {
  return { id: uid(), title: e.title, description: e.description ?? '', sections: e.sections.map(s => ({ id: uid(), title: s.title, optional: s.optional, items: [...s.items] })), revision: 0, createdAt: now, updatedAt: now, archivedAt: null }
}

export const duplicate = (p: Plan, now = Date.now()): Plan => ({ ...structuredClone(p), id: uid(), title: `${p.title} copy`.slice(0, 80), sections: p.sections.map(s => ({ ...s, id: uid(), items: [...s.items] })), revision: 0, createdAt: now, updatedAt: now, archivedAt: null })

export const rename = (p: Plan, title: string) => touch({ ...p, title: title.slice(0, 80) })
export const describe = (p: Plan, description: string) => touch({ ...p, description: description.slice(0, 500) })
export const archive = (p: Plan, now = Date.now()) => touch({ ...p, archivedAt: now }, now)
export const restore = (p: Plan) => touch({ ...p, archivedAt: null })

export const addSection = (p: Plan, title = `Section ${p.sections.length + 1}`) => touch({ ...p, sections: [...p.sections, { id: uid(), title, items: [] }] })
export const renameSection = (p: Plan, sectionId: string, title: string) => touch(mapSection(p, sectionId, s => ({ ...s, title: title.slice(0, 80) })))
export const toggleOptional = (p: Plan, sectionId: string) => touch(mapSection(p, sectionId, s => ({ ...s, optional: !s.optional || undefined })))
export function removeSection(p: Plan, sectionId: string) {
  if (p.sections.length <= 1) return p
  return touch({ ...p, sections: p.sections.filter(s => s.id !== sectionId) })
}
export function moveSection(p: Plan, sectionId: string, delta: number) {
  const i = p.sections.findIndex(s => s.id === sectionId), j = i + delta
  if (i < 0 || j < 0 || j >= p.sections.length) return p
  const sections = [...p.sections];
  [sections[i], sections[j]] = [sections[j]!, sections[i]!]
  return touch({ ...p, sections })
}

export function addItems(p: Plan, sectionId: string, ids: string[]) {
  const fresh = [...new Set(ids)].filter(id => !contains(p, id))
  if (!fresh.length) return p
  return touch(mapSection(p, sectionId, s => ({ ...s, items: [...s.items, ...fresh] })))
}

export function removeItem(p: Plan, id: string) {
  if (!contains(p, id)) return p
  return touch({ ...p, sections: p.sections.map(s => ({ ...s, items: s.items.filter(x => x !== id) })) })
}

export function locate(p: Plan, id: string) {
  for (let si = 0; si < p.sections.length; si++) { const ii = p.sections[si]!.items.indexOf(id); if (ii >= 0) return { si, ii } }
  return undefined
}

export function moveItem(p: Plan, id: string, toSection: string, toIndex: number) {
  const at = locate(p, id), ti = p.sections.findIndex(s => s.id === toSection)
  if (!at || ti < 0) return p
  const sections = p.sections.map(s => ({ ...s, items: [...s.items] }))
  sections[at.si]!.items.splice(at.ii, 1)
  const dest = sections[ti]!.items
  dest.splice(Math.max(0, Math.min(toIndex, dest.length)), 0, id)
  return touch({ ...p, sections })
}

export function nudge(p: Plan, id: string, delta: -1 | 1) {
  const at = locate(p, id)
  if (!at) return p
  const sec = p.sections[at.si]!
  const target = at.ii + delta
  if (target >= 0 && target < sec.items.length) return moveItem(p, id, sec.id, target)
  const next = p.sections[at.si + delta]
  if (!next) return p
  return moveItem(p, id, next.id, delta < 0 ? next.items.length : 0)
}
