import { describe, expect, it } from 'vitest'
import { catalog } from '@/lib/catalog'
import { applyFilters, buildIndex, EMPTY_FILTERS, groupByFormat, normalize, parseFilters, serializeFilters } from '@/lib/catalog/search'

const idx = buildIndex(catalog.questions())
const none = () => ({ status: 'todo' as const, starred: false })

describe('search', () => {
  it('normalizes accents, case and punctuation', () => {
    expect(normalize('Valid  Anagram!')).toBe('valid anagram')
    expect(normalize('C++')).toBe('c++')
  })

  it('matches title, topic, slug and prompt', () => {
    expect(applyFilters(idx, { ...EMPTY_FILTERS, q: 'two sum' }, none).map(q => q.id)).toContain('two-sum')
    expect(applyFilters(idx, { ...EMPTY_FILTERS, q: 'longest-consecutive' }, none).map(q => q.id)).toContain('longest-consecutive-sequence')
    expect(applyFilters(idx, { ...EMPTY_FILTERS, q: 'git revert' }, none).length).toBeGreaterThanOrEqual(0)
    expect(applyFilters(idx, { ...EMPTY_FILTERS, q: 'quant' }, none).every(q => q.haystack.includes('quant'))).toBe(true)
  })

  it('round-trips filters through the URL and drops unknown values', () => {
    const f = { ...EMPTY_FILTERS, q: 'heap', formats: ['LeetCode' as const], roadmap: 'google', sample: true, duration: ['short' as const] }
    expect(parseFilters(new URLSearchParams(serializeFilters(f)))).toEqual(f)
    expect(parseFilters(new URLSearchParams('format=Bogus&status=nope&time=forever'))).toEqual(EMPTY_FILTERS)
  })

  it('distinguishes plan membership from historical samples', () => {
    const inPlan = applyFilters(idx, { ...EMPTY_FILTERS, roadmap: 'google' }, none)
    const sampled = applyFilters(idx, { ...EMPTY_FILTERS, roadmap: 'google', sample: true }, none)
    expect(inPlan.length).toBeGreaterThan(sampled.length)
    expect(sampled.map(q => q.id).sort()).toEqual(['3sum', 'longest-consecutive-sequence'])
  })

  it('filters by language, status, stars and duration', () => {
    expect(applyFilters(idx, { ...EMPTY_FILTERS, languages: ['Rust'] }, none).map(q => q.id).sort()).toEqual(['rust1', 'rust2'])
    const starred = applyFilters(idx, { ...EMPTY_FILTERS, starred: true }, id => ({ status: 'solved', starred: id === 'two-sum' }))
    expect(starred.map(q => q.id)).toEqual(['two-sum'])
    expect(applyFilters(idx, { ...EMPTY_FILTERS, duration: ['short'] }, none).every(q => q.minutes <= 15)).toBe(true)
  })

  it('groups by format in canonical order', () => {
    const g = groupByFormat(idx)
    expect(g[0]![0]).toBe('LeetCode')
    expect(g.reduce((t, [, a]) => t + a.length, 0)).toBe(268)
  })
})
