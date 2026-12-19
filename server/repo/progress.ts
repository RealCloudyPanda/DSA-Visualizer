import { and, eq, sql } from 'drizzle-orm'
import type { Db } from '../db/client'
import { attempts, mocks, progress } from '../db/schema'
import { RepoError } from './plans'

export type ProgressRow = { questionId: string; status: 'todo' | 'attempted' | 'solved' | 'revisit'; starred: boolean; nextReview: number | null; updatedAt: number }

export const progressRepo = (db: Db, known: (id: string) => boolean) => ({
  async list(owner: string): Promise<ProgressRow[]> {
    const rows = await db.select().from(progress).where(eq(progress.owner, owner))
    return rows.map(r => ({ questionId: r.questionId, status: r.status as ProgressRow['status'], starred: r.starred, nextReview: r.nextReview, updatedAt: r.updatedAt }))
  },

  async upsert(owner: string, row: ProgressRow) {
    if (!known(row.questionId)) throw new RepoError('BAD_REQUEST', 'Unknown question')
    await db.insert(progress).values({ owner, ...row }).onConflictDoUpdate({
      target: [progress.owner, progress.questionId],
      set: { status: row.status, starred: row.starred, nextReview: row.nextReview, updatedAt: row.updatedAt },
      setWhere: sql`${progress.updatedAt} <= ${row.updatedAt}`,
    })
    return row
  },

  async record(owner: string, a: { id: string; questionId: string; planId?: string | null; startedAt: number; submittedAt: number; score?: number | null; mode: string; clientMutationId: string }) {
    if (!known(a.questionId)) throw new RepoError('BAD_REQUEST', 'Unknown question')
    const inserted = await db.insert(attempts).values({ ...a, owner, planId: a.planId ?? null, score: a.score ?? null }).onConflictDoNothing().returning({ id: attempts.id })
    if (inserted.length) return { id: a.id, replayed: false }
    const [prior] = await db.select({ id: attempts.id }).from(attempts).where(and(eq(attempts.owner, owner), eq(attempts.clientMutationId, a.clientMutationId)))
    if (!prior) throw new RepoError('CONFLICT', 'Attempt ID already used')
    return { id: prior.id, replayed: true }
  },

  attempts: (owner: string, questionId: string) => db.select().from(attempts).where(and(eq(attempts.owner, owner), eq(attempts.questionId, questionId))),

  async startMock(owner: string, m: { id: string; questionIds: string[]; deadline: number }) {
    for (const q of m.questionIds) if (!known(q)) throw new RepoError('BAD_REQUEST', 'Unknown question')
    await db.insert(mocks).values({ ...m, owner, state: 'running', frozenAt: null }).onConflictDoNothing()
    const [row] = await db.select().from(mocks).where(and(eq(mocks.id, m.id), eq(mocks.owner, owner)))
    if (!row) throw new RepoError('NOT_FOUND', 'Mock not found')
    return row
  },

  async finishMock(owner: string, id: string, at: number) {
    const [row] = await db.select().from(mocks).where(and(eq(mocks.id, id), eq(mocks.owner, owner)))
    if (!row) throw new RepoError('NOT_FOUND', 'Mock not found')
    if (row.state !== 'running') return row
    const [done] = await db.update(mocks).set({ state: 'finished', frozenAt: Math.min(at, row.deadline) }).where(and(eq(mocks.id, id), eq(mocks.owner, owner))).returning()
    return done!
  },
})
