import { and, asc, eq, inArray } from 'drizzle-orm'
import type { Db } from '../db/client'
import { entries, operations, plans, sections } from '../db/schema'
import type { Plan } from '@/lib/plans/schema'

export class RepoError extends Error {
  constructor(public code: 'NOT_FOUND' | 'CONFLICT' | 'BAD_REQUEST', message: string, public revision?: number) { super(message) }
}

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]

async function load(db: Db | Tx, owner: string, ids?: string[]): Promise<Plan[]> {
  const rows = await db.select().from(plans).where(ids ? and(eq(plans.owner, owner), inArray(plans.id, ids)) : eq(plans.owner, owner)).orderBy(asc(plans.createdAt))
  if (!rows.length) return []
  const pids = rows.map(r => r.id)
  const secs = await db.select().from(sections).where(inArray(sections.planId, pids)).orderBy(asc(sections.position))
  const ents = await db.select().from(entries).where(inArray(entries.planId, pids)).orderBy(asc(entries.position))
  return rows.map(r => ({
    id: r.id, title: r.title, description: r.description, revision: r.revision, createdAt: r.createdAt, updatedAt: r.updatedAt, archivedAt: r.archivedAt,
    ...(r.template ? { template: r.template } : {}),
    sections: secs.filter(s => s.planId === r.id).map(s => ({ id: s.id, title: s.title, ...(s.optional ? { optional: true } : {}), items: ents.filter(e => e.sectionId === s.id).map(e => e.questionId) })),
  }))
}

async function writeBody(tx: Tx, p: Plan) {
  await tx.delete(sections).where(eq(sections.planId, p.id))
  if (p.sections.length) await tx.insert(sections).values(p.sections.map((s, i) => ({ id: s.id, planId: p.id, title: s.title, position: i, optional: !!s.optional })))
  const rows = p.sections.flatMap(s => s.items.map((q, i) => ({ planId: p.id, sectionId: s.id, questionId: q, position: i })))
  if (rows.length) await tx.insert(entries).values(rows)
}

function assertBody(p: Plan, known: (id: string) => boolean) {
  const seen = new Set<string>()
  for (const s of p.sections) for (const q of s.items) {
    if (!known(q)) throw new RepoError('BAD_REQUEST', `Unknown question ${q}`)
    if (seen.has(q)) throw new RepoError('BAD_REQUEST', `Duplicate question ${q}`)
    seen.add(q)
  }
}

async function replay(tx: Tx, owner: string, mutationId: string) {
  const [op] = await tx.select().from(operations).where(and(eq(operations.owner, owner), eq(operations.mutationId, mutationId)))
  return op
}

export const planRepo = (db: Db, known: (id: string) => boolean) => ({
  list: (owner: string) => load(db, owner),

  async get(owner: string, id: string) {
    const [p] = await load(db, owner, [id])
    if (!p) throw new RepoError('NOT_FOUND', 'Plan not found')
    return p
  },

  async create(owner: string, p: Plan, mutationId: string) {
    assertBody(p, known)
    return db.transaction(async tx => {
      const op = await replay(tx, owner, mutationId)
      if (op) return { id: op.result, revision: op.revision, replayed: true }
      const [clash] = await tx.select({ id: plans.id }).from(plans).where(eq(plans.id, p.id))
      if (clash) throw new RepoError('CONFLICT', 'Plan ID already exists')
      const now = Date.now()
      await tx.insert(plans).values({ id: p.id, owner, title: p.title, description: p.description, template: p.template ?? null, revision: 1, archivedAt: p.archivedAt, createdAt: p.createdAt || now, updatedAt: now })
      await writeBody(tx, p)
      await tx.insert(operations).values({ owner, mutationId, revision: 1, result: p.id })
      return { id: p.id, revision: 1, replayed: false }
    })
  },

  async replace(owner: string, p: Plan, expectedRevision: number, mutationId: string) {
    assertBody(p, known)
    return db.transaction(async tx => {
      const op = await replay(tx, owner, mutationId)
      if (op) return { id: p.id, revision: op.revision, replayed: true }
      const [row] = await tx.select().from(plans).where(and(eq(plans.id, p.id), eq(plans.owner, owner))).for('update')
      if (!row) throw new RepoError('NOT_FOUND', 'Plan not found')
      if (row.revision !== expectedRevision) throw new RepoError('CONFLICT', 'Plan changed elsewhere', row.revision)
      const revision = row.revision + 1
      await tx.update(plans).set({ title: p.title, description: p.description, archivedAt: p.archivedAt, revision, updatedAt: Date.now() }).where(eq(plans.id, p.id))
      await writeBody(tx, p)
      await tx.insert(operations).values({ owner, mutationId, revision, result: p.id })
      return { id: p.id, revision, replayed: false }
    })
  },

  async setArchived(owner: string, id: string, archived: boolean) {
    const [row] = await db.update(plans).set({ archivedAt: archived ? Date.now() : null, updatedAt: Date.now() }).where(and(eq(plans.id, id), eq(plans.owner, owner))).returning({ revision: plans.revision })
    if (!row) throw new RepoError('NOT_FOUND', 'Plan not found')
    return row
  },

  async remove(owner: string, id: string) {
    const [row] = await db.select({ archivedAt: plans.archivedAt }).from(plans).where(and(eq(plans.id, id), eq(plans.owner, owner)))
    if (!row) throw new RepoError('NOT_FOUND', 'Plan not found')
    if (row.archivedAt === null) throw new RepoError('BAD_REQUEST', 'Archive a plan before deleting it')
    await db.delete(plans).where(and(eq(plans.id, id), eq(plans.owner, owner)))
    return { id }
  },
})
