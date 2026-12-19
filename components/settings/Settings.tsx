'use client'

import Link from 'next/link'
import { useState } from 'react'
import { prefsStore } from '@/lib/store/session'
import { NS, storageHealth } from '@/lib/store/storage'
import { importLegacyFile } from '@/lib/store/legacy'
import { progressStore } from '@/lib/store/progress'
import { plansStore } from '@/lib/store/plans'
import { LOADERS } from '@/lib/visualizers/manifest'
import { useMounted } from '@/components/hooks/useMounted'
import { useTRPCClient } from '@/lib/trpc/client'

const known = (id: string) => id in LOADERS

function usage() {
  let bytes = 0, keys = 0
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k?.startsWith(NS)) continue
      keys++
      bytes += (k.length + (localStorage.getItem(k)?.length ?? 0)) * 2
    }
  } catch { return null }
  return { bytes, keys }
}

function exportAll() {
  const data: Record<string, unknown> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (!k?.startsWith(NS)) continue
    try { data[k.slice(NS.length)] = JSON.parse(localStorage.getItem(k) ?? 'null') } catch { data[k.slice(NS.length)] = null }
  }
  const blob = new Blob([JSON.stringify({ kind: 'nightshift-export', version: 1, exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `nightshift-progress-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

export function Settings() {
  const mounted = useMounted()
  const prefs = prefsStore.use()
  const progress = progressStore.use()
  const plans = plansStore.use()
  const [legacyMsg, setLegacyMsg] = useState('')
  const [wipe, setWipe] = useState(false)
  const [erasing, setErasing] = useState(false)
  const trpcClient = useTRPCClient()
  async function eraseEverything() {
    setErasing(true)
    // Server copies synced from this browser go first; local data is erased even when the server is unreachable.
    try { await trpcClient.plan.eraseAll.mutate({ confirm: true }) } catch { /* offline or sync never used */ }
    for (const k of Object.keys(localStorage)) if (k.startsWith(NS)) localStorage.removeItem(k)
    location.reload()
  }
  const set = (patch: Partial<typeof prefs>) => prefsStore.set(p => ({ ...p, ...patch }))

  if (!mounted) return <div className="wrap section narrow"><p className="meta">Loading settings…</p></div>
  const u = usage()
  const health = storageHealth()

  return (
    <div className="wrap section narrow stack settings">
      <nav className="crumbs meta" aria-label="Breadcrumb"><Link href="/">Roadmaps</Link> / Settings</nav>
      <h1>Settings</h1>

      <section className="card stack" aria-labelledby="s-sync">
        <h2 id="s-sync">Sync</h2><Link href="/account">Account backups and sign-in</Link>
        <label className="switch"><input type="checkbox" checked={prefs.sync} onChange={e => set({ sync: e.target.checked })} /><span>Keep a server copy of private roadmaps</span></label>
        <p className="meta">Off by default. Guest sync uses a browser cookie and is separate from account backups. Turning it off leaves existing server copies in place.</p>
      </section>

      <section className="card stack" aria-labelledby="s-sound">
        <h2 id="s-sound">Sound and motion</h2>
        <label className="stack"><span>Music volume · {Math.round(prefs.volume * 100)}%</span><input type="range" min={0} max={1} step={0.05} value={prefs.volume} onChange={e => set({ volume: Number(e.target.value) })} /></label>
        <label className="switch"><input type="checkbox" checked={prefs.sfx} onChange={e => set({ sfx: e.target.checked })} /><span>Step sounds in the visualizer</span></label>
        <label className="stack"><span>Motion</span>
          <select className="select" value={prefs.motion} onChange={e => set({ motion: e.target.value === 'reduce' ? 'reduce' : 'system' })}>
            <option value="system">Follow system setting</option>
            <option value="reduce">Always reduce motion</option>
          </select>
        </label>
      </section>

      <section className="card stack" aria-labelledby="s-data">
        <h2 id="s-data">Your data</h2>
        <dl className="kv">
          <dt>Storage</dt><dd>{health === 'ok' ? 'Available' : health === 'full' ? 'Full: new changes may not save' : 'Unavailable: changes last only for this tab'}</dd>
          <dt>Used</dt><dd>{u ? `${(u.bytes / 1024).toFixed(1)} KiB in ${u.keys} keys` : 'Unknown'}</dd>
          <dt>Tracked questions</dt><dd>{Object.keys(progress).length}</dd>
          <dt>Private roadmaps</dt><dd>{Object.keys(plans).length}</dd>
        </dl>
        <div className="row"><button type="button" className="btn" onClick={exportAll}>Export progress</button></div>
        <label className="stack"><span>Import from the original DSA Visualizer</span>
          <input className="input" type="file" accept="application/json,.json" onChange={async e => { const f = e.target.files?.[0]; if (!f) return; const r = importLegacyFile(await f.text(), known); setLegacyMsg(r.ok ? `Imported ${r.data.learned.length} learned and ${r.data.favs.length} favorite visualizers.` : r.message); e.target.value = '' }} />
        </label>
        {legacyMsg && <p className="notice info" role="status">{legacyMsg}</p>}
        {wipe ? (
          <div className="notice bad stack" role="alertdialog" aria-labelledby="wipe-t">
            <p id="wipe-t">Erase all progress, notes, drafts and private roadmaps in this browser, and any roadmap copies synced from it? Account backups are managed on the Account page. Export first if you want a copy.</p>
            <div className="row">
              <button type="button" className="btn danger sm" autoFocus disabled={erasing} onClick={() => void eraseEverything()}>{erasing ? 'Erasing…' : 'Erase everything'}</button>
              <button type="button" className="btn ghost sm" onClick={() => setWipe(false)}>Cancel</button>
            </div>
          </div>
        ) : <div className="row"><button type="button" className="btn danger sm" onClick={() => setWipe(true)}>Erase local data</button></div>}
      </section>
    </div>
  )
}
