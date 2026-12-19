'use server'

import { accountAuth } from '@/server/auth'
import { getDb } from '@/server/db/client'
import { planRepo } from '@/server/repo/plans'
import { eraseOwner } from '@/server/repo/erase'
import { catalog } from '@/lib/catalog'
import { fromExport, uid } from '@/lib/plans/ops'
import { parseImport } from '@/lib/plans/schema'

async function storage() {
  const session = await accountAuth()?.getSession()
  if (!session?.data?.user.id) throw new Error('Sign in again')
  const db = await getDb()
  return { db, owner: 'account:' + session.data.user.id, repo: planRepo(db, id => catalog.has(id)) }
}

export async function listCopies() {
  const { owner, repo } = await storage()
  return repo.list(owner)
}

export async function backUp(raw: string) {
  const { owner, repo } = await storage()
  if (typeof raw !== 'string') throw new Error('Invalid plan')
  const parsed = parseImport(raw, id => catalog.has(id))
  if (!parsed.ok) throw new Error('Invalid plan')
  if ((await repo.list(owner)).length >= 50) throw new Error('Backup limit reached')
  await repo.create(owner, fromExport(parsed.value), uid())
}

export async function deleteCopy(id: string) {
  const { owner, repo } = await storage()
  if (typeof id !== 'string') throw new Error('Invalid plan')
  await repo.setArchived(owner, id, true)
  await repo.remove(owner, id)
}

export async function deleteAllCopies() {
  const { db, owner } = await storage()
  await eraseOwner(db, owner)
}
