'use client'

import { Assistant } from '@/components/Assistant'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { addItems, blankPlan, duplicate, fromExport, fromRoadmap } from '@/lib/plans/ops'
import { LIMITS, parseImport } from '@/lib/plans/schema'
import { plansStore, savePlan } from '@/lib/store/plans'
import type { QLookup, RoadmapLite } from '@/lib/catalog/lite'

export function NewPlan({ roadmaps, lookup }: { roadmaps: RoadmapLite[]; lookup: QLookup }) {
  const router = useRouter()
  const params = useSearchParams()
  const add = params.get('add')
  const copy = params.get('copy')
  const [template, setTemplate] = useState('')
  const [title, setTitle] = useState('')
  const [err, setErr] = useState('')
  const done = useRef(false)

  useEffect(() => {
    if (done.current || !copy) return
    const src = plansStore.get()[copy]
    if (!src) return
    done.current = true
    const c = duplicate(src)
    savePlan(c)
    router.replace(`/roadmaps/mine/${c.id}/edit`)
  }, [copy, router])

  const create = () => {
    const r = roadmaps.find(x => x.id === template)
    let p = r ? fromRoadmap(r) : blankPlan(title.trim() || 'Untitled plan')
    if (r && title.trim()) p = { ...p, title: title.trim().slice(0, LIMITS.name) }
    if (add && lookup[add] && !p.sections.some(s => s.items.includes(add))) p = addItems(p, p.sections[0]!.id, [add])
    savePlan(p)
    router.push(`/roadmaps/mine/${p.id}/edit`)
  }

  const [goal, setGoal] = useState('Two weeks, 45 minutes per day, software engineering internship')
  const [reply, setReply] = useState('')
  const prompt = [
    'Design a Nightshift plan for this goal: ' + goal,
    'Respond only with valid JSON following this example. Use unique IDs from the catalog, grouped into sessions. Each title is at most 80 characters.',
    '{"version":1,"title":"My plan","sections":[{"title":"Day 1","items":["two-sum"]}]}',
    'ID | title | minutes',
    ...Object.values(lookup).map(q => [q.id, q.title, q.minutes].join(' | ')),
  ].join('\n')
  const importFile = async (f: File) => {
    if (f.size > LIMITS.bytes) { setErr('File is larger than 1 MiB.'); return }
    const res = parseImport(await f.text(), q => Object.hasOwn(lookup, q))
    if (!res.ok) { setErr(res.issues.slice(0, 3).map(i => `${i.path || 'file'}: ${i.message}`).join(' · ')); return }
    const p = fromExport(res.value)
    savePlan(p)
    router.push(`/roadmaps/mine/${p.id}/edit`)
  }

  const groups = (['Track', 'Company', 'Language'] as const).map(k => [k, roadmaps.filter(r => r.kind === k)] as const)

  return (
    <div className="wrap section narrow stack">
      <nav className="crumbs meta" aria-label="Breadcrumb"><Link href="/">Roadmaps</Link> / New</nav>
      <h1>New roadmap</h1>
      <p className="meta">Private roadmaps are saved in this browser. Turn on sync in settings to keep a server copy.</p>
      {add && lookup[add] && <p className="notice">“{lookup[add].title}” will be added to the first section.</p>}
      <form className="card stack" onSubmit={e => { e.preventDefault(); create() }}>
        <label className="stack"><span>Name</span><input className="input" value={title} maxLength={LIMITS.name} onChange={e => setTitle(e.target.value)} placeholder="Untitled plan" /></label>
        <label className="stack"><span>Start from</span>
          <select className="select" value={template} onChange={e => setTemplate(e.target.value)}>
            <option value="">Blank roadmap</option>
            {groups.map(([k, rs]) => <optgroup key={k} label={k === 'Track' ? 'Core tracks' : k === 'Company' ? 'Companies' : 'Languages'}>{rs.map(r => <option key={r.id} value={r.id}>{r.title} · {r.count} questions</option>)}</optgroup>)}
          </select>
        </label>
        <div className="row"><button className="btn primary" type="submit">Create roadmap</button><Link className="btn ghost" href="/">Cancel</Link></div>
      </form>
      <section className="assist stack" id="assistant">
        <h2>Plan with AI</h2>
        <label className="stack">Role, topics and available time<input className="input" value={goal} maxLength={400} onChange={e => setGoal(e.target.value)} /></label>
        <Assistant prompt={prompt} onReply={setReply} />
        <label className="stack">Paste the JSON reply<textarea className="textarea" value={reply} onChange={e => setReply(e.target.value)} /></label>
        <button className="btn" disabled={!reply.trim()} onClick={() => importFile(new File([reply.trim().replace(/^```(?:json)?\s*|\s*```$/gi, '')], 'plan.json'))}>Validate and open in editor</button>
      </section>
      {err && <p className="notice" role="alert">{err}</p>}
      <div className="card stack">
        <h2>Import a roadmap</h2>
        <p className="meta">JSON exported from this app, up to 1 MiB. Unknown question IDs are rejected.</p>
        <input className="input" type="file" accept="application/json,.json" aria-label="Roadmap JSON file" onChange={e => { const f = e.target.files?.[0]; if (f) void importFile(f) }} />

      </div>
    </div>
  )
}
