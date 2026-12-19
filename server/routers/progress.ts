import { z } from 'zod'
import { MOCK_MS } from '@/lib/practice/mock'
import { questionId } from '@/lib/plans/schema'
import { ownerProcedure, router } from '../trpc'

const status = z.enum(['todo', 'attempted', 'solved', 'revisit'])

export const progressRouter = router({
  list: ownerProcedure.query(({ ctx }) => ctx.progress.list(ctx.owner)),
  upsert: ownerProcedure
    .input(z.object({ questionId, status, starred: z.boolean(), nextReview: z.number().int().nullable(), updatedAt: z.number().int() }))
    .mutation(({ ctx, input }) => ctx.progress.upsert(ctx.owner, input)),
})

export const attemptRouter = router({
  record: ownerProcedure
    .input(z.object({
      id: z.string().min(8).max(64), questionId, planId: z.string().max(64).nullish(), startedAt: z.number().int(), submittedAt: z.number().int(),
      score: z.number().int().min(0).max(8).nullish(), mode: z.enum(['practice', 'mock', 'manual', 'drill']), clientMutationId: z.string().min(8).max(64),
    }))
    .mutation(({ ctx, input }) => ctx.progress.record(ctx.owner, input)),
})

export const mockRouter = router({
  start: ownerProcedure
    .input(z.object({ id: z.string().min(8).max(64), questionIds: z.array(questionId).min(1).max(4) }))
    .mutation(({ ctx, input }) => ctx.progress.startMock(ctx.owner, { id: input.id, questionIds: input.questionIds, deadline: Date.now() + MOCK_MS })),
  finish: ownerProcedure.input(z.object({ id: z.string().min(8).max(64) })).mutation(({ ctx, input }) => ctx.progress.finishMock(ctx.owner, input.id, Date.now())),
})
