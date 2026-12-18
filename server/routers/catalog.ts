import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { catalog } from '@/lib/catalog'
import { FORMATS } from '@/lib/catalog/types'
import { publicProcedure, router } from '../trpc'

export const catalogRouter = router({
  version: publicProcedure.query(() => catalog.version),
  list: publicProcedure
    .input(z.object({ cursor: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(100).default(40), format: z.enum(FORMATS).optional() }))
    .query(({ input }) => {
      const all = catalog.questions().filter(q => !input.format || q.format === input.format)
      const items = all.slice(input.cursor, input.cursor + input.limit)
      const next = input.cursor + items.length
      return { items, nextCursor: next < all.length ? next : null, total: all.length, version: catalog.version }
    }),
  byId: publicProcedure.input(z.object({ id: z.string().max(120), reveal: z.boolean().default(false) })).query(({ input }) => {
    const q = catalog.question(input.id)
    if (!q) throw new TRPCError({ code: 'NOT_FOUND', message: 'Unknown question' })
    const meta = catalog.questionMeta(input.id)!
    return input.reveal ? { ...meta, check: q.check } : meta
  }),
  roadmaps: publicProcedure.query(() => catalog.roadmaps()),
  roadmap: publicProcedure.input(z.object({ id: z.string().max(80) })).query(({ input }) => {
    const r = catalog.roadmap(input.id)
    if (!r) throw new TRPCError({ code: 'NOT_FOUND', message: 'Unknown roadmap' })
    return r
  }),
})
