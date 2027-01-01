'use client'

import { useRef, useState } from 'react'

export function useCopy() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setState('copied') } catch { setState('failed') }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 1800)
  }
  return { state, copy, label: state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy' }
}
