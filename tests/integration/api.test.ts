import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { openDb, type Db } from '@/server/db/client'
import { appRouter } from '@/server/routers'
import { createCallerFactory, type Context } from '@/server/trpc'
import { addItems, blankPlan, removeItem, rename } from '@/lib/plans/ops'
import { catalog } from '@/lib/catalog'

let db: Db
let close: () => Promise<void>
const factory = createCallerFactory(appRouter)
const ctx = (owner?: string, origin: string | null = null): Context => ({ getDb: async () => db, owner, origin, host: 'localhost:3000', secure: false, setCookie: () => {} })
const alice = factory(ctx('alice'))
const bob = factory(ctx('bob'))

beforeAll(async () => { ({ db, close } = await openDb({ memory: true })) })
afterAll(async () => { await close() })

describe('catalog api', () => {
  it('pages with a bounded cursor and hides checks unless revealed', async () => {
    const pub = factory(ctx())
    const page = await pub.catalog.list({ cursor: 0, limit: 40 })
    expect(page.items).toHaveLength(40)
    expect(page.nextCursor).toBe(40)
    expect(page.items.some(q => 'check' in q)).toBe(false)
    const ids = page.items.map(q => q.id)
    let cursor = page.nextCursor
    while (cursor !== null) {
      expect(cursor).toBe(ids.length)
      const batch = await pub.catalog.list({ cursor, limit: 40 })
      expect(batch.items.length).toBeGreaterThan(0)
      ids.push(...batch.items.map(q => q.id))
      cursor = batch.nextCursor
    }
    expect(ids).toHaveLength(268)
    expect(new Set(ids).size).toBe(ids.length)
    expect('check' in (await pub.catalog.byId({ id: 'two-sum' }))).toBe(false)
    expect((await pub.catalog.byId({ id: 'two-sum', reveal: true }) as { check: string }).check).toBeTruthy()
    await expect(pub.catalog.list({ cursor: 0, limit: 500 })).rejects.toThrow()
  })
})

describe('plans api', () => {
  it('creates, replaces with revisions and rejects stale writes', async () => {
    let p = blankPlan('Backend screen')
    p = addItems(p, p.sections[0]!.id, ['git1', 'two-sum', 'own', 'sql'])
    const created = await alice.plan.create({ plan: p, mutationId: 'create-0001' })
    expect(created.revision).toBe(1)
    const tabA = rename(p, 'Tab A')
    const tabB = rename(p, 'Tab B')
    const a = await alice.plan.replace({ plan: tabA, expectedRevision: 1, mutationId: 'replace-a-01' })
    expect(a.revision).toBe(2)
    await expect(alice.plan.replace({ plan: tabB, expectedRevision: 1, mutationId: 'replace-b-01' })).rejects.toMatchObject({ code: 'CONFLICT' })
    expect((await alice.plan.get({ id: p.id })).title).toBe('Tab A')
  })

  it('replays a duplicate mutation without a second write', async () => {
    const p = blankPlan('Retry')
    await alice.plan.create({ plan: p, mutationId: 'create-0002' })
    const once = await alice.plan.replace({ plan: rename(p, 'R1'), expectedRevision: 1, mutationId: 'retry-0001' })
    const twice = await alice.plan.replace({ plan: rename(p, 'R1'), expectedRevision: 1, mutationId: 'retry-0001' })
    expect(twice).toMatchObject({ revision: once.revision, replayed: true })
    expect((await alice.plan.get({ id: p.id })).revision).toBe(2)
  })

  it('never lets another owner read or write a guessed plan ID', async () => {
    const p = blankPlan('Private')
    await alice.plan.create({ plan: p, mutationId: 'create-0003' })
    await expect(bob.plan.get({ id: p.id })).rejects.toMatchObject({ code: 'NOT_FOUND' })
    await expect(bob.plan.replace({ plan: rename(p, 'pwned'), expectedRevision: 1, mutationId: 'bob-00001' })).rejects.toMatchObject({ code: 'NOT_FOUND' })
    await expect(bob.plan.archive({ id: p.id })).rejects.toMatchObject({ code: 'NOT_FOUND' })
    expect((await bob.plan.list()).find(x => x.id === p.id)).toBeUndefined()
  })

  it('rejects unknown and duplicate questions', async () => {
    const p = blankPlan('Bad')
    const bad = { ...p, sections: [{ ...p.sections[0]!, items: ['two-sum', 'two-sum'] }] }
    await expect(alice.plan.create({ plan: bad, mutationId: 'bad-00001' })).rejects.toMatchObject({ code: 'BAD_REQUEST' })
    const unknown = { ...p, sections: [{ ...p.sections[0]!, items: ['no-such-question'] }] }
    await expect(alice.plan.create({ plan: unknown, mutationId: 'bad-00002' })).rejects.toMatchObject({ code: 'BAD_REQUEST' })
  })

  it('requires archive before deletion and keeps attempt history', async () => {
    let p = blankPlan('Doomed')
    p = addItems(p, p.sections[0]!.id, ['two-sum'])
    await alice.plan.create({ plan: p, mutationId: 'create-0004' })
    await alice.attempt.record({ id: 'attempt-0001', questionId: 'two-sum', planId: p.id, startedAt: 1, submittedAt: 2, score: 6, mode: 'practice', clientMutationId: 'att-mut-0001' })
    await expect(alice.plan.delete({ id: p.id, confirm: true })).rejects.toMatchObject({ code: 'BAD_REQUEST' })
    await alice.plan.archive({ id: p.id })
    await alice.plan.restore({ id: p.id })
    await alice.plan.archive({ id: p.id })
    await alice.plan.delete({ id: p.id, confirm: true })
    await expect(alice.plan.get({ id: p.id })).rejects.toMatchObject({ code: 'NOT_FOUND' })
    const { progressRepo } = await import('@/server/repo/progress')
    const hist = await progressRepo(db, id => catalog.has(id)).attempts('alice', 'two-sum')
    expect(hist).toHaveLength(1)
  })

  it('erases every server row for one owner and nobody else', async () => {
    const carol = factory(ctx('carol')), dave = factory(ctx('dave'))
    let p = blankPlan('Carol'); p = addItems(p, p.sections[0]!.id, ['two-sum'])
    await carol.plan.create({ plan: p, mutationId: 'carol-0001' })
    await carol.attempt.record({ id: 'attempt-carol', questionId: 'two-sum', planId: p.id, startedAt: 1, submittedAt: 2, score: 4, mode: 'practice', clientMutationId: 'att-carol-01' })
    await dave.plan.create({ plan: blankPlan('Dave'), mutationId: 'dave-00001' })
    await expect(factory(ctx('carol', 'https://evil.example')).plan.eraseAll({ confirm: true })).rejects.toMatchObject({ code: 'FORBIDDEN' })
    await carol.plan.eraseAll({ confirm: true })
    expect(await carol.plan.list()).toEqual([])
    const { progressRepo } = await import('@/server/repo/progress')
    expect(await progressRepo(db, id => catalog.has(id)).attempts('carol', 'two-sum')).toEqual([])
    expect(await dave.plan.list()).toHaveLength(1)
  })

  it('keeps entry removal consistent', async () => {
    let p = blankPlan('Edit')
    p = addItems(p, p.sections[0]!.id, ['two-sum', 'git1'])
    await alice.plan.create({ plan: p, mutationId: 'create-0005' })
    await alice.plan.replace({ plan: removeItem(p, 'git1'), expectedRevision: 1, mutationId: 'rm-000001' })
    expect((await alice.plan.get({ id: p.id })).sections[0]!.items).toEqual(['two-sum'])
  })
})

describe('progress, attempts and mocks', () => {
  it('shares progress across plans and ignores older writes', async () => {
    await alice.progress.upsert({ questionId: 'two-sum', status: 'solved', starred: true, nextReview: null, updatedAt: 200 })
    await alice.progress.upsert({ questionId: 'two-sum', status: 'attempted', starred: false, nextReview: null, updatedAt: 100 })
    const rows = await alice.progress.list()
    expect(rows.find(r => r.questionId === 'two-sum')).toMatchObject({ status: 'solved', starred: true })
    expect((await bob.progress.list()).length).toBe(0)
  })

  it('records a duplicate attempt once', async () => {
    const a = { id: 'attempt-0002', questionId: 'git1', startedAt: 1, submittedAt: 2, mode: 'manual' as const, clientMutationId: 'att-mut-0002' }
    expect((await alice.attempt.record(a)).replayed).toBe(false)
    expect((await alice.attempt.record({ ...a, id: 'attempt-0003' })).replayed).toBe(true)
  })

  it('finishes a mock once and scopes it to the owner', async () => {
    const m = await alice.mock.start({ id: 'mock-00001', questionIds: ['oa1', 'oa2'] })
    expect(m.state).toBe('running')
    const f1 = await alice.mock.finish({ id: 'mock-00001' })
    const f2 = await alice.mock.finish({ id: 'mock-00001' })
    expect(f2.frozenAt).toBe(f1.frozenAt)
    await expect(bob.mock.finish({ id: 'mock-00001' })).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  it('rejects cross-origin mutations and issues a cookie to new guests', async () => {
    const evil = factory(ctx('alice', 'https://evil.example'))
    await expect(evil.progress.upsert({ questionId: 'two-sum', status: 'todo', starred: false, nextReview: null, updatedAt: 999 })).rejects.toMatchObject({ code: 'FORBIDDEN' })
    const cookies: string[] = []
    const guest = factory({ ...ctx(undefined, 'http://localhost:3000'), setCookie: v => cookies.push(v) })
    await guest.progress.list()
    expect(cookies[0]).toMatch(/^ns_guest=.+HttpOnly; SameSite=Lax/)
  })
})
