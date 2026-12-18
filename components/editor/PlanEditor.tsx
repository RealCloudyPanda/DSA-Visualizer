'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { plansStore, savePlan, deletePlan, syncStore } from '@/lib/store/plans'
import { useTRPCClient } from '@/lib/trpc/client'
import { addItems, addSection, allItems, archive, describe, duplicate, fromExport, rename, restore } from '@/lib/plans/ops'
import { LIMITS, parseImport, toExport, type Plan } from '@/lib/plans/schema'
import type { QLite, QLookup } from '@/lib/catalog/lite'
import { useMounted } from '@/components/hooks/useMounted'
import { useHistory } from './useHistory'
import { SectionEditor } from './SectionEditor'
import { QuestionPicker } from './QuestionPicker'
import { SyncBadge } from './SyncBadge'

export function PlanEditor({ id, lookup }: { id: string; lookup: QLookup }) {
  const mounted = useMounted()
  const plans = plansStore.use()
  const plan = plans[id]
  const router = useRouter()
  const client = useTRPCClient()
  const { apply, undo, redo, canUndo, canRedo } = useHistory(plan)
  const [live, setLive] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [importMsg, setImportMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const questions = useMemo<QLite[]>(() => Object.values(lookup), [lookup])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select')) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo() }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo])

  if (!mounted) return <div className="section"><p className="meta">Loading roadmap…</p></div>
  if (!plan) return (
    <div className="section empty">
      <h1>Roadmap not found on this device</h1>
      <p className="meta">Private roadmaps live in this browser. It may have been deleted or created in another browser.</p>
      <Link className="btn primary" href="/roadmaps/new">Create a roadmap</Link>
    </div>
  )

  const count = allItems(plan).length
  const unknown = allItems(plan).filter(q => !lookup[q])

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(toExport(plan), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${plan.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'roadmap'}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importJson = async (f: File) => {
    if (f.size > LIMITS.bytes) { setImportMsg('File is larger than 1 MiB.'); return }
    const res = parseImport(await f.text(), q => !!lookup[q])
    if (!res.ok) { setImportMsg(res.issues.slice(0, 3).map(i => `${i.path || 'file'}: ${i.message}`).join(' · ')); return }
    const p = fromExport(res.value)
    savePlan(p)
    setImportMsg('')
    router.push(`/roadmaps/mine/${p.id}/edit`)
  }

  return (
    <div className="editor section">
      <nav className="crumbs meta" aria-label="Breadcrumb"><Link href="/">Roadmaps</Link> / <Link href={`/roadmaps/mine/${plan.id}`}>{plan.title || 'Untitled'}</Link> / Edit</nav>
      <header className="ed-head">
        <div className="stack" style={{ flex: 1, minWidth: 0 }}>
          <label className="sr-only" htmlFor="ed-name">Roadmap name</label>
          <input id="ed-name" className="input ed-name" value={plan.title} maxLength={LIMITS.name} onChange={e => apply(rename(plan, e.target.value))} placeholder="Roadmap name" />
          <label className="sr-only" htmlFor="ed-desc">Description</label>
          <textarea id="ed-desc" className="textarea" rows={2} value={plan.description ?? ''} maxLength={LIMITS.description} onChange={e => apply(describe(plan, e.target.value))} placeholder="What is this roadmap for?" />
        </div>
        <div className="stack ed-meta">
          <SyncBadge plan={plan} />
          <span className="meta">{plan.sections.length} sections · {count} questions</span>
        </div>
      </header>

      <div className="row ed-toolbar" role="toolbar" aria-label="Roadmap actions">
        <button type="button" className="btn sm ghost" disabled={!canUndo} onClick={undo}>Undo</button>
        <button type="button" className="btn sm ghost" disabled={!canRedo} onClick={redo}>Redo</button>
        <button type="button" className="btn sm" disabled={plan.sections.length >= LIMITS.sections} onClick={() => apply(addSection(plan))}>Add section</button>
        <Link className="btn sm primary" href={`/roadmaps/mine/${plan.id}`}>Done</Link>
        <span className="spacer" />
        <button type="button" className="btn sm ghost" onClick={() => { const c = duplicate(plan); savePlan(c); router.push(`/roadmaps/mine/${c.id}/edit`) }}>Duplicate</button>
        <button type="button" className="btn sm ghost" onClick={exportJson}>Export JSON</button>
        <button type="button" className="btn sm ghost" onClick={() => fileRef.current?.click()}>Import JSON</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) void importJson(f); e.target.value = '' }} />
        {plan.archivedAt === null
          ? <button type="button" className="btn sm ghost" onClick={() => { savePlan(archive(plan)); router.push('/roadmaps/archive') }}>Archive</button>
          : <button type="button" className="btn sm ghost" onClick={() => savePlan(restore(plan))}>Restore</button>}
        <button type="button" className="btn sm danger" onClick={() => setConfirmDelete(true)}>Delete</button>
      </div>

      {importMsg && <p className="notice" role="alert">{importMsg}</p>}
      {unknown.length > 0 && <p className="notice">{unknown.length} saved {unknown.length === 1 ? 'entry is' : 'entries are'} no longer in the catalog. They stay in the roadmap until you remove them.</p>}
      {confirmDelete && (
        <div className="notice danger" role="alertdialog" aria-labelledby="del-title">
          <p id="del-title"><strong>Delete “{plan.title}”?</strong> This removes it from this device and the server copy if sync is on. Progress on questions is kept.</p>
          <div className="row">
            <button type="button" className="btn sm danger" autoFocus onClick={async () => { const s = syncStore.get()[plan.id]; if (s?.serverRevision != null) { try { await client.plan.delete.mutate({ id: plan.id, confirm: true }) } catch { setImportMsg('The server copy could not be deleted. Try again when online.'); return } } deletePlan(plan.id); router.push('/') }}>Delete roadmap</button>
            <button type="button" className="btn sm ghost" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="ed-grid">
        <ol className="ed-sections" aria-label="Sections">
          {plan.sections.map((s, i) => <SectionEditor key={s.id} plan={plan} section={s} index={i} lookup={lookup} apply={apply} announce={setLive} />)}
        </ol>
        <aside className="ed-picker card">
          <h2>Add questions</h2>
          <QuestionPicker questions={questions} plan={plan} onAdd={(sid, ids) => { if (count + ids.length > LIMITS.entries) { setLive(`A roadmap holds at most ${LIMITS.entries} questions.`); return } apply(addItems(plan, sid, ids)); setLive(`Added ${ids.length} question${ids.length === 1 ? '' : 's'}`) }} />
        </aside>
      </div>
      <p className="sr-only" aria-live="polite">{live}</p>
    </div>
  )
}
