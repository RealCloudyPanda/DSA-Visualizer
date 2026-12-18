import type { Plan, Section } from './schema'

const LIMITS = { sections: 100, entries: 1000, name: 80, description: 500 }
const ID = /^[a-z0-9+][a-z0-9+-]*$/i
const noHtml = (s: string) => !/<\s*\/?\s*[a-z!][^>]*>/i.test(s) && !/javascript:/i.test(s)
const isText = (v: unknown, max: number, min = 0): v is string => typeof v === 'string' && v.trim().length <= max && v.trim().length >= min && noHtml(v)
const isInt = (v: unknown) => typeof v === 'number' && Number.isInteger(v)
const isId = (v: unknown) => typeof v === 'string' && v.length >= 1 && v.length <= 64
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const isSection = (s: unknown): s is Section =>
  isObj(s) && isId(s.id) && isText(s.title, LIMITS.name, 1) && (s.optional === undefined || typeof s.optional === 'boolean') &&
  Array.isArray(s.items) && s.items.length <= LIMITS.entries && s.items.every(i => typeof i === 'string' && i.length >= 1 && i.length <= 120 && ID.test(i))

export const isPlan = (p: unknown): p is Plan =>
  isObj(p) && isId(p.id) && isText(p.title, LIMITS.name, 1) && isText(p.description, LIMITS.description) &&
  Array.isArray(p.sections) && p.sections.length <= LIMITS.sections && p.sections.every(isSection) &&
  isInt(p.revision) && (p.revision as number) >= 0 && isInt(p.createdAt) && isInt(p.updatedAt) &&
  (p.archivedAt === null || isInt(p.archivedAt)) && (p.template === undefined || (typeof p.template === 'string' && p.template.length <= 80))
