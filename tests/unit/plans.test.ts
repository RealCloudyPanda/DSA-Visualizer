import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { catalog } from '@/lib/catalog'
import { addItems, addSection, allItems, archive, blankPlan, duplicate, fromExport, fromRoadmap, moveItem, nudge, removeItem, removeSection, restore } from '@/lib/plans/ops'
import { parseImport, toExport } from '@/lib/plans/schema'

const known = (id: string) => catalog.has(id)

describe('plan operations', () => {
  it('builds a mixed plan and keeps one occurrence per question', () => {
    let p = blankPlan('Mixed')
    const s0 = p.sections[0]!.id
    p = addItems(p, s0, ['git1', 'sql', 'own', 'two-sum', 'two-sum'])
    p = addSection(p)
    p = addItems(p, p.sections[1]!.id, ['two-sum', 'feed'])
    expect(allItems(p)).toEqual(['git1', 'sql', 'own', 'two-sum', 'feed'])
  })

  it('moves items with keyboard nudges across sections', () => {
    let p = blankPlan()
    p = addItems(p, p.sections[0]!.id, ['two-sum', 'git1'])
    p = addSection(p)
    p = addItems(p, p.sections[1]!.id, ['own'])
    p = nudge(p, 'git1', 1)
    expect(p.sections[1]!.items).toEqual(['git1', 'own'])
    p = nudge(p, 'git1', -1)
    expect(p.sections[0]!.items).toEqual(['two-sum', 'git1'])
    p = moveItem(p, 'own', p.sections[0]!.id, 0)
    expect(p.sections[0]!.items).toEqual(['own', 'two-sum', 'git1'])
  })

  it('copies a company template without mutating it', () => {
    const r = catalog.roadmap('google')!
    const before = JSON.stringify(r)
    let p = fromRoadmap(r)
    p = removeItem(p, '3sum')
    expect(JSON.stringify(catalog.roadmap('google'))).toBe(before)
    expect(p.template).toBe('google')
    expect(p.sections.find(s => /role extension/i.test(s.title))?.optional).toBe(true)
  })

  it('archives, restores and duplicates independently', () => {
    const p = blankPlan('A')
    const a = archive(p)
    expect(a.archivedAt).not.toBeNull()
    expect(restore(a).archivedAt).toBeNull()
    const d = duplicate(p)
    expect(d.id).not.toBe(p.id)
    expect(d.sections[0]!.id).not.toBe(p.sections[0]!.id)
  })

  it('never removes the last section', () => {
    const p = blankPlan()
    expect(removeSection(p, p.sections[0]!.id)).toBe(p)
  })
})

describe('plan import', () => {
  it('accepts the fixture and round-trips an export', () => {
    const raw = readFileSync('kit/fixtures/my-plan.json', 'utf8')
    const r = parseImport(raw, known)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    const p = fromExport(r.value)
    const again = parseImport(JSON.stringify(toExport(p)), known)
    expect(again.ok && again.value.sections.map(s => s.items)).toEqual([['git1', 'two-sum'], ['db', 'own']])
  })

  it('reports duplicates, unknown IDs, markup and size with paths', () => {
    const dup = parseImport(JSON.stringify({ version: 1, title: 'x', sections: [{ title: 'a', items: ['two-sum', 'two-sum', 'nope-nope'] }] }), known)
    expect(dup.ok).toBe(false)
    if (!dup.ok) expect(dup.issues.map(i => i.path)).toEqual(['sections[0].items[1]', 'sections[0].items[2]'])
    const html = parseImport(JSON.stringify({ version: 1, title: '<img src=x onerror=alert(1)>', sections: [{ title: 'a', items: [] }] }), known)
    expect(html.ok).toBe(false)
    if (!html.ok) expect(html.issues[0]!.path).toBe('title')
    expect(parseImport('x'.repeat(1024 * 1024 + 1), known).ok).toBe(false)
    expect(parseImport('{bad', known).ok).toBe(false)
    expect(parseImport(JSON.stringify({ version: 2, title: 'x', sections: [] }), known).ok).toBe(false)
  })
})
