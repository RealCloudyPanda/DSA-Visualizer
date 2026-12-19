'use client'

import { useEffect, useState } from 'react'
import { patchWorkspace, workspaceStore, wsOf } from '@/lib/store/workspace'

export function Notes({ id }: { id: string }) {
  const ws = wsOf(workspaceStore.use(), id)
  const [text, setText] = useState(ws.notes)
  const [seen, setSeen] = useState(ws.notes)
  if (seen !== ws.notes) { setSeen(ws.notes); setText(ws.notes) }
  useEffect(() => {
    if (text === ws.notes) return
    const t = setTimeout(() => patchWorkspace(id, { notes: text }), 350)
    return () => clearTimeout(t)
  }, [text, ws.notes, id])
  return (
    <label className="field">
      <span>Notes</span>
      <textarea className="textarea" rows={4} value={text} onChange={e => setText(e.target.value)} placeholder="What tripped you up? What would you say first next time?" />
    </label>
  )
}
