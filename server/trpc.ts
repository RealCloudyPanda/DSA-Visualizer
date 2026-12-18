import { initTRPC, TRPCError } from '@trpc/server'
import superjson from 'superjson'
import { catalog } from '@/lib/catalog'
import type { Db } from './db/client'
import { planRepo, RepoError } from './repo/plans'
import { progressRepo } from './repo/progress'
import { cookieHeader, issue, readCookie, verify } from './session'

export type Context = {
  getDb: () => Promise<Db>
  owner?: string
  cookie?: string | null
  origin: string | null
  host: string | null
  secure: boolean
  setCookie: (value: string) => void
}

export function contextFrom(req: Request, resHeaders: Headers, getDb: () => Promise<Db>): Context {
  const url = new URL(req.url)
  return {
    getDb,
    cookie: req.headers.get('cookie'),
    origin: req.headers.get('origin'),
    host: req.headers.get('x-forwarded-host') ?? req.headers.get('host'),
    secure: url.protocol === 'https:',
    setCookie: v => resHeaders.append('Set-Cookie', v),
  }
}

const t = initTRPC.context<Context>().create({ transformer: superjson })

export const router = t.router
export const createCallerFactory = t.createCallerFactory
export const publicProcedure = t.procedure

const mapErrors = t.middleware(async ({ next }) => {
  const r = await next()
  if (!r.ok && r.error.cause instanceof RepoError) {
    const e = r.error.cause
    throw new TRPCError({ code: e.code, message: e.message, cause: e.revision !== undefined ? { revision: e.revision } : undefined })
  }
  return r
})

const sameOrigin = t.middleware(({ ctx, type, next }) => {
  if (type === 'mutation' && ctx.origin) {
    let ok = false
    try { ok = new URL(ctx.origin).host === ctx.host } catch { ok = false }
    if (!ok) throw new TRPCError({ code: 'FORBIDDEN', message: 'Cross-origin mutation rejected' })
  }
  return next()
})

export const ownerProcedure = t.procedure.use(sameOrigin).use(mapErrors).use(async ({ ctx, next }) => {
  let owner = ctx.owner ?? verify(readCookie(ctx.cookie ?? null))
  if (!owner) {
    const s = issue()
    owner = s.id
    ctx.setCookie(cookieHeader(s.token, ctx.secure))
  }
  const db = await ctx.getDb()
  const known = (id: string) => catalog.has(id)
  return next({ ctx: { ...ctx, owner, plans: planRepo(db, known), progress: progressRepo(db, known) } })
})
