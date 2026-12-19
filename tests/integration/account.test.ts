import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { openDb, type Db } from '@/server/db/client'
import { backUp, deleteAllCopies, deleteCopy, listCopies } from '@/app/account/actions'

let db: Db
let close: () => Promise<void>
let identity: string | undefined
vi.mock('@/server/auth', () => ({
  accountAuth: () => ({ getSession: async () => ({ data: identity ? { user: { id: identity } } : null }) }),
}))
vi.mock('@/server/db/client', async importOriginal => ({
  ...await importOriginal<typeof import('@/server/db/client')>(),
  getDb: async () => db,
}))

beforeAll(async () => { ({ db, close } = await openDb({ memory: true })) })
afterAll(async () => { await close() })

it('account operations require a session and isolate copies by owner', async () => {
  await expect(listCopies()).rejects.toThrow('Sign in again')
  identity = 'alice'
  const plan = JSON.stringify({ version: 1, title: 'First week', sections: [{ title: 'Friday', items: ['two-sum'] }] })
  await expect(backUp(plan.replace('two-sum', 'unknown'))).rejects.toThrow('Invalid plan')
  await backUp(plan)
  const [saved] = await listCopies()
  expect(saved?.sections[0]?.items).toEqual(['two-sum'])
  identity = 'bob'
  expect(await listCopies()).toEqual([])
  await expect(deleteCopy(saved!.id)).rejects.toThrow()
  identity = 'alice'
  expect(await listCopies()).toHaveLength(1)
  await deleteCopy(saved!.id)
  expect(await listCopies()).toEqual([])
  await backUp(plan)
  await backUp(plan)
  identity = 'bob'
  await backUp(plan)
  await deleteAllCopies()
  expect(await listCopies()).toEqual([])
  identity = 'alice'
  expect(await listCopies()).toHaveLength(2)
  await deleteAllCopies()
  expect(await listCopies()).toEqual([])
})
