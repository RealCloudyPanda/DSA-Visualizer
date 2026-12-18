import Link from 'next/link'
import { accountAuth } from '@/server/auth'
import { listCopies } from './actions'
import { Account } from './Account'

export const dynamic = 'force-dynamic'

export default async function AccountPage() {
  const auth = accountAuth()
  const session = await auth?.getSession()
  const user = session?.data?.user
  const providers = (process.env.NIGHTSHIFT_OAUTH_PROVIDERS ?? '').split(',')
    .filter((p): p is 'google' | 'github' => p === 'google' || p === 'github')
  return <div className="wrap narrow section stack">
    <h1>Account</h1>
    <p>Practice as a guest or sign in to keep copies of selected roadmaps across devices.</p>
    {auth && (user || providers.length)
      ? <Account email={user?.email} providers={providers} copies={user ? await listCopies() : []} />
      : <p className="notice">Sign-in is unavailable on this installation. You can still export a roadmap from its editor.</p>}
    <div className="row"><Link href="/settings">Device settings</Link><Link href="/privacy">Privacy</Link></div>
  </div>
}
