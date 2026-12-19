import { eq } from 'drizzle-orm'
import type { Db } from '../db/client'
import { attempts, mocks, operations, plans, progress } from '../db/schema'

/** Deletes every server row that belongs to one owner. Sections and entries cascade from plans. */
export async function eraseOwner(db: Db, owner: string) {
  await db.transaction(async tx => {
    await tx.delete(plans).where(eq(plans.owner, owner))
    await tx.delete(progress).where(eq(progress.owner, owner))
    await tx.delete(attempts).where(eq(attempts.owner, owner))
    await tx.delete(mocks).where(eq(mocks.owner, owner))
    await tx.delete(operations).where(eq(operations.owner, owner))
  })
}
