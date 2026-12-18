'use client'

import { useSyncExternalStore } from 'react'
import { prefsStore } from '@/lib/store/session'

const Q = '(prefers-reduced-motion: reduce)'
const subscribe = (fn: () => void) => { const m = window.matchMedia(Q); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn) }

export function useReduced() {
  const system = useSyncExternalStore(subscribe, () => window.matchMedia(Q).matches, () => true)
  const { motion } = prefsStore.use()
  return system || motion === 'reduce'
}
