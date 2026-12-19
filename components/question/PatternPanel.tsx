'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { Pattern } from '@/lib/patterns/types'
import { useCopy } from './useCopy'

export function CodeBlock({ code, label }: { code: string; label: string }) {
  const { copy, label: copyLabel } = useCopy()
  return (
    <div className="codeblock">
      <div className="row between codeblock-head"><span className="meta">{label}</span><button type="button" className="btn ghost sm" onClick={() => copy(code)}>{copyLabel}</button></div>
      <pre tabIndex={0} aria-label={`${label} template`}><code>{code}</code></pre>
    </div>
  )
}

export function PatternPanel({ pattern }: { pattern: Pattern }) {
  const [lang, setLang] = useState<'python' | 'typescript'>('python')
  return (
    <details className="fold card">
      <summary>Pattern template · {pattern.name}</summary>
      <div className="stack">
        <div className="row" role="group" aria-label="Template language">
          <button type="button" className="chip" aria-pressed={lang === 'python'} onClick={() => setLang('python')}>Python</button>
          <button type="button" className="chip" aria-pressed={lang === 'typescript'} onClick={() => setLang('typescript')}>TypeScript</button>
          <span className="meta mono">{pattern.time} · {pattern.space}</span>
        </div>
        <CodeBlock code={pattern[lang]} label={lang === 'python' ? 'Python' : 'TypeScript'} />
        <Link href={`/patterns#${pattern.id}`} className="small">All templates and signals</Link>
      </div>
    </details>
  )
}

export function HintPanel({ pattern, topic }: { pattern?: Pattern; topic: string }) {
  const [open, setOpen] = useState(false)
  if (!open) return <button type="button" className="btn ghost sm" onClick={() => setOpen(true)}>Show a hint</button>
  return (
    <div className="notice info" role="note">
      <strong>Hint.</strong> {pattern ? <>This is a {pattern.name.toLowerCase()} problem. Look for: {pattern.signals.slice(0, 2).join('; ')}.</> : <>Topic: {topic}. Write the smallest example by hand before generalizing.</>}
    </div>
  )
}
