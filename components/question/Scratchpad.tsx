'use client'

import { useEffect, useState } from 'react'
import { LANGS } from '@/lib/practice/worksheets'
import { patchField, patchWorkspace, workspaceStore, wsOf } from '@/lib/store/workspace'
import { Publish } from './Publish'
import { useCopy } from './useCopy'

export function Scratchpad({ id, defaultLang }: { id: string; defaultLang?: string }) {
  const ws = wsOf(workspaceStore.use(), id)
  const [code, setCode] = useState(ws.code)
  const [saved, setSaved] = useState<'restored' | 'saved' | 'pending' | 'empty'>(ws.code ? 'restored' : 'empty')
  const edit = (next: string) => { setCode(next); setSaved('pending') }
  const [hydrated, setHydrated] = useState(ws.updatedAt > 0)
  const { copy, label } = useCopy()
  const lang = ws.fields?.lang ?? defaultLang ?? 'Python'

  if (!hydrated && ws.updatedAt) { setHydrated(true); setCode(ws.code); setSaved(ws.code ? 'restored' : 'empty') }
  useEffect(() => {
    if (code === ws.code) return
    const t = setTimeout(() => { patchWorkspace(id, { code }); setSaved('saved') }, 400)
    return () => clearTimeout(t)
  }, [code, id, ws.code])

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.currentTarget.dataset.escape === '1') return
    e.preventDefault()
    const el = e.currentTarget
    const { selectionStart: s, selectionEnd: end } = el
    const next = `${code.slice(0, s)}    ${code.slice(end)}`
    edit(next)
    requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4 })
  }

  return (
    <div className="pad stack">
      <div className="row between">
        <label className="row" style={{ gap: 8 }}>
          <span className="meta">Language</span>
          <select className="select sm-select" value={lang} onChange={e => patchField(id, 'lang', e.target.value)}>
            {LANGS.map(l => <option key={l}>{l}</option>)}
          </select>
        </label>
        <span className="row" style={{ gap: 8 }}>
          <span className="meta" aria-live="polite">{saved === 'pending' ? 'Saving draft' : saved === 'saved' ? 'Draft saved on this device' : saved === 'restored' ? 'Draft restored' : 'Plain text. Nothing is executed.'}</span>
          <button type="button" className="btn sm" onClick={() => copy(code)} disabled={!code}>{label}</button>
        </span>
      </div>
      <label className="sr-only" htmlFor={`code-${id}`}>Code scratchpad</label>
      <textarea id={`code-${id}`} className="textarea code" spellCheck={false} autoCapitalize="off" autoCorrect="off" value={code} onChange={e => edit(e.target.value)} onKeyDown={onKey}
        onKeyUp={e => { if (e.key === 'Escape') e.currentTarget.dataset.escape = '1' }} onBlur={e => { e.currentTarget.dataset.escape = '0' }}
        placeholder={'Write your solution here.\nTab indents. Press Escape, then Tab, to leave the editor.'} />
      <Publish id={id} code={code} lang={lang} />
    </div>
  )
}
