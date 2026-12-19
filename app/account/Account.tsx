'use client'

import { createAuthClient } from '@neon/auth/next'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { plansStore, savePlan } from '@/lib/store/plans'
import { toExport, type Plan } from '@/lib/plans/schema'
import { fromExport } from '@/lib/plans/ops'
import { backUp, deleteAllCopies, deleteCopy } from './actions'

type Provider = 'github' | 'google'

export function Account({ email, providers, copies }: { email?: string; providers: Provider[]; copies: Plan[] }) {
  const router = useRouter()
  const plans = Object.values(plansStore.use())
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function run(action: () => Promise<void>, success = '') {
    setBusy(true)
    setMessage('')
    try { await action(); setMessage(success); router.refresh() }
    catch { setMessage('Request failed. Check your connection and sign in again.') }
    finally { setBusy(false) }
  }
  return <div className="stack">
    {!email ? providers.map(provider =>
      <button key={provider} className="btn" disabled={busy} onClick={() => run(async () => {
        const result = await createAuthClient().signIn.social({ provider, callbackURL: window.location.origin + '/account' })
        if (result.error) throw Error()
      })}>Continue with {provider === 'github' ? 'GitHub' : 'Google'}</button>
    ) : <>
      <div className="row between"><span>{email}</span><button disabled={busy} className="btn" onClick={() => run(async () => {
        const result = await createAuthClient().signOut()
        if (result.error) throw Error()
        window.location.replace('/account')
      })}>Sign out</button></div>
      <p>Signing out leaves local drafts and plans on this device. Use Settings to erase them on shared computers.</p>
      <h2>On this device</h2>
      <p>Back up a snapshot of a roadmap, including its description and sections. Later edits stay separate.</p>
      {!plans.length && <p>No custom roadmaps yet.</p>}
      {plans.map(p => <div key={p.id} className="row between">{p.title}
        <button className="btn" disabled={busy || copies.length >= 50} onClick={() => run(() => backUp(JSON.stringify(toExport(p))), 'Backup saved.')}>Back up</button>
      </div>)}
      <h2>Account backups ({copies.length}/50)</h2>
      {copies.map(p => <div key={p.id} className="row between">
        <span>{p.title} · {new Date(p.createdAt).toISOString().slice(0, 10)}</span>
        <button className="btn" disabled={busy} onClick={() => { savePlan(fromExport(toExport(p))); setMessage('Restored a new copy to My roadmaps.') }}>Restore copy</button>
        <button className="btn" disabled={busy} onClick={() => { if (confirm('Delete this account backup?')) void run(() => deleteCopy(p.id), 'Backup deleted.') }}>Delete</button>
      </div>)}
      <h2>Delete account data</h2>
      <p>Removes every backup stored for this account. Local plans on this device stay until you erase them in Settings. To remove the sign-in record itself, use the contact on the <Link href="/privacy">privacy page</Link>.</p>
      <div className="row"><button className="btn danger" disabled={busy || !copies.length} onClick={() => { if (confirm('Delete all account backups? This cannot be undone.')) void run(deleteAllCopies, 'All account backups deleted.') }}>Delete all backups</button></div>
    </>}
    <p role="status">{message}</p>
  </div>
}
