import { z } from 'zod'
import { planSchema } from '@/lib/plans/schema'
import { ownerProcedure, router } from '../trpc'
import { eraseOwner } from '../repo/erase'

const mutationId = z.string().min(8).max(64)
const id = z.string().min(1).max(64)

export const planRouter = router({
  list: ownerProcedure.query(({ ctx }) => ctx.plans.list(ctx.owner)),
  get: ownerProcedure.input(z.object({ id })).query(({ ctx, input }) => ctx.plans.get(ctx.owner, input.id)),
  create: ownerProcedure.input(z.object({ plan: planSchema, mutationId })).mutation(({ ctx, input }) => ctx.plans.create(ctx.owner, input.plan, input.mutationId)),
  replace: ownerProcedure
    .input(z.object({ plan: planSchema, expectedRevision: z.number().int().nonnegative(), mutationId }))
    .mutation(({ ctx, input }) => ctx.plans.replace(ctx.owner, input.plan, input.expectedRevision, input.mutationId)),
  archive: ownerProcedure.input(z.object({ id })).mutation(({ ctx, input }) => ctx.plans.setArchived(ctx.owner, input.id, true)),
  restore: ownerProcedure.input(z.object({ id })).mutation(({ ctx, input }) => ctx.plans.setArchived(ctx.owner, input.id, false)),
  eraseAll: ownerProcedure.input(z.object({ confirm: z.literal(true) })).mutation(async ({ ctx }) => { await eraseOwner(await ctx.getDb(), ctx.owner); return { ok: true } }),
  delete: ownerProcedure.input(z.object({ id, confirm: z.literal(true) })).mutation(({ ctx, input }) => ctx.plans.remove(ctx.owner, input.id)),
})
