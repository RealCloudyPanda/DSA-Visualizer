import { FORMATS, type Format, type QuestionMeta } from './types'

export const normalize = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').trim()

export type Completion = 'todo' | 'attempted' | 'solved' | 'revisit'
export const DURATIONS = { short: [0, 15], medium: [16, 30], long: [31, 999] } as const
export type Duration = keyof typeof DURATIONS

export type Filters = {
  q: string
  formats: Format[]
  roadmap: string
  sample: boolean
  languages: string[]
  status: Completion[]
  starred: boolean
  duration: Duration[]
}

export const EMPTY_FILTERS: Filters = { q: '', formats: [], roadmap: '', sample: false, languages: [], status: [], starred: false, duration: [] }

const list = (v: string | null) => (v ? [...new Set(v.split(',').filter(Boolean))] : [])
const STATUSES: Completion[] = ['todo', 'attempted', 'solved', 'revisit']

export function parseFilters(p: URLSearchParams): Filters {
  return {
    q: (p.get('q') ?? '').slice(0, 120),
    formats: list(p.get('format')).filter((f): f is Format => (FORMATS as readonly string[]).includes(f)),
    roadmap: (p.get('roadmap') ?? '').slice(0, 80),
    sample: p.get('sample') === '1',
    languages: list(p.get('lang')).slice(0, 20),
    status: list(p.get('status')).filter((s): s is Completion => (STATUSES as string[]).includes(s)),
    starred: p.get('starred') === '1',
    duration: list(p.get('time')).filter((d): d is Duration => Object.hasOwn(DURATIONS, d)),
  }
}

export function serializeFilters(f: Filters): string {
  const p = new URLSearchParams()
  if (f.q) p.set('q', f.q)
  if (f.formats.length) p.set('format', f.formats.join(','))
  if (f.roadmap) p.set('roadmap', f.roadmap)
  if (f.sample) p.set('sample', '1')
  if (f.languages.length) p.set('lang', f.languages.join(','))
  if (f.status.length) p.set('status', f.status.join(','))
  if (f.starred) p.set('starred', '1')
  if (f.duration.length) p.set('time', f.duration.join(','))
  return p.toString()
}

export const isEmpty = (f: Filters) => serializeFilters(f) === ''

export type Indexed = QuestionMeta & { haystack: string }
export const buildIndex = (qs: QuestionMeta[]): Indexed[] => qs.map(q => ({ ...q, haystack: normalize(`${q.title} ${q.topic} ${q.id} ${q.prompt} ${q.format}`) }))

export type ProgressLookup = (id: string) => { status: Completion; starred: boolean }

export function applyFilters(idx: Indexed[], f: Filters, progress: ProgressLookup): Indexed[] {
  const terms = normalize(f.q).split(' ').filter(Boolean)
  return idx.filter(q => {
    if (terms.length && !terms.every(t => q.haystack.includes(t))) return false
    if (f.formats.length && !f.formats.includes(q.format)) return false
    if (f.roadmap && !(f.sample ? q.samples : q.roadmaps).includes(f.roadmap)) return false
    if (!f.roadmap && f.sample && q.samples.length === 0) return false
    if (f.languages.length && !f.languages.some(l => q.languages.includes(l))) return false
    if (f.duration.length && !f.duration.some(d => q.minutes >= DURATIONS[d][0] && q.minutes <= DURATIONS[d][1])) return false
    if (f.status.length || f.starred) {
      const p = progress(q.id)
      if (f.status.length && !f.status.includes(p.status)) return false
      if (f.starred && !p.starred) return false
    }
    return true
  })
}

export function groupByFormat<T extends { format: Format }>(items: T[]): [Format, T[]][] {
  const m = new Map<Format, T[]>()
  for (const it of items) { const a = m.get(it.format); if (a) a.push(it); else m.set(it.format, [it]) }
  return FORMATS.filter(f => m.has(f)).map(f => [f, m.get(f)!])
}
