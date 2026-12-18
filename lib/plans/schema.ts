import { z } from 'zod'

export const LIMITS = { bytes: 1024 * 1024, sections: 100, entries: 1000, name: 80, description: 500 } as const

const noHtml = (s: string) => !/<\s*\/?\s*[a-z!][^>]*>/i.test(s) && !/javascript:/i.test(s)
const text = (max: number) => z.string().trim().max(max).refine(noHtml, 'Markup is not allowed')

export const questionId = z.string().min(1).max(120).regex(/^[a-z0-9+][a-z0-9+-]*$/i, 'Unknown question ID format')

export const sectionSchema = z.object({
  id: z.string().min(1).max(64),
  title: text(LIMITS.name).min(1),
  optional: z.boolean().optional(),
  items: z.array(questionId).max(LIMITS.entries),
})

export const planSchema = z.object({
  id: z.string().min(1).max(64),
  title: text(LIMITS.name).min(1),
  description: text(LIMITS.description),
  sections: z.array(sectionSchema).max(LIMITS.sections),
  revision: z.number().int().nonnegative(),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
  archivedAt: z.number().int().nullable(),
  template: z.string().max(80).optional(),
})

export type Section = z.infer<typeof sectionSchema>
export type Plan = z.infer<typeof planSchema>

export const exportSchema = z.object({
  version: z.literal(1),
  title: text(LIMITS.name).min(1),
  description: text(LIMITS.description).optional().default(''),
  sections: z
    .array(z.object({ title: text(LIMITS.name).min(1), optional: z.boolean().optional(), items: z.array(questionId).max(LIMITS.entries) }))
    .min(1)
    .max(LIMITS.sections),
})
export type PlanExport = z.infer<typeof exportSchema>

export type ImportIssue = { path: string; message: string }
export type ImportResult = { ok: true; value: PlanExport } | { ok: false; issues: ImportIssue[] }

const pathOf = (p: PropertyKey[]) => p.map(k => (typeof k === 'number' ? `[${k}]` : `.${String(k)}`)).join('').replace(/^\./, '') || '(root)'

export function parseImport(raw: string, known: (id: string) => boolean): ImportResult {
  if (new TextEncoder().encode(raw).length > LIMITS.bytes) return { ok: false, issues: [{ path: '(root)', message: 'File is larger than 1 MiB' }] }
  let json: unknown
  try { json = JSON.parse(raw) } catch { return { ok: false, issues: [{ path: '(root)', message: 'Not valid JSON' }] } }
  const r = exportSchema.safeParse(json)
  if (!r.success) return { ok: false, issues: r.error.issues.map(i => ({ path: pathOf(i.path), message: i.message })) }
  const issues: ImportIssue[] = []
  const seen = new Set<string>()
  let total = 0
  r.data.sections.forEach((s, si) => s.items.forEach((id, ii) => {
    total++
    const path = `sections[${si}].items[${ii}]`
    if (!known(id)) issues.push({ path, message: `Unknown question "${id}"` })
    else if (seen.has(id)) issues.push({ path, message: `"${id}" appears more than once` })
    seen.add(id)
  }))
  if (total > LIMITS.entries) issues.push({ path: 'sections', message: `More than ${LIMITS.entries} entries` })
  return issues.length ? { ok: false, issues } : { ok: true, value: r.data }
}

export const toExport = (p: Plan): PlanExport => ({ version: 1, title: p.title, description: p.description, sections: p.sections.map(s => ({ title: s.title, optional: s.optional, items: [...s.items] })) })
