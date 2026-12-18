import { accountAuth } from '@/server/auth'

type Context = { params: Promise<{ path: string[] }> }

async function handle(req: Request, ctx: Context) {
  const auth = accountAuth()
  if (!auth) return Response.json({ error: 'Accounts are unavailable' }, { status: 503 })
  const routes = auth.handler()
  return req.method === 'POST' ? routes.POST(req, ctx) : routes.GET(req, ctx)
}

export { handle as GET, handle as POST }
