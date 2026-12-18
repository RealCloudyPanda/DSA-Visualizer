import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { getDb } from '@/server/db/client'
import { appRouter } from '@/server/routers'
import { contextFrom } from '@/server/trpc'

export const runtime = 'nodejs'

const MAX_BYTES = 1024 * 1024 + 4096

async function handler(req: Request) {
  const len = Number(req.headers.get('content-length') ?? 0)
  if (len > MAX_BYTES) return new Response('Payload too large', { status: 413 })
  return fetchRequestHandler({ endpoint: '/api/trpc', req, router: appRouter, createContext: ({ resHeaders }) => contextFrom(req, resHeaders, getDb) })
}

export { handler as GET, handler as POST }
