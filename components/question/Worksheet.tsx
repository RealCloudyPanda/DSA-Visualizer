'use client'

import { useEffect, useState } from 'react'
import type { Field } from '@/lib/practice/worksheets'
import { patchField, workspaceStore, wsOf } from '@/lib/store/workspace'

function FieldBox({ id, field, value }: { id: string; field: Field; value: string }) {
  const [text, setText] = useState(value)
  const [seen, setSeen] = useState(value)
  if (seen !== value) { setSeen(value); setText(value) }
  useEffect(() => {
    if (text === value) return
    const t = setTimeout(() => patchField(id, field.key, text), 350)
    return () => clearTimeout(t)
  }, [text, value, id, field.key])
  return (
    <label className="field">
      <span><strong>{field.label}</strong> · {field.hint}</span>
      <textarea className="textarea" rows={field.rows ?? 5} value={text} onChange={e => setText(e.target.value)} />
    </label>
  )
}

export function Worksheet({ id, fields }: { id: string; fields: Field[] }) {
  const ws = wsOf(workspaceStore.use(), id)
  return (
    <div className="stack">
      {fields.map(f => <FieldBox key={f.key} id={id} field={f} value={ws.fields?.[f.key] ?? ''} />)}
      <p className="meta" style={{ textTransform: 'none', letterSpacing: 0 }}>Saved on this device as you type.</p>
    </div>
  )
}
