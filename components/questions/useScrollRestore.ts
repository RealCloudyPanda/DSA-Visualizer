'use client'

import { useEffect } from 'react'

const KEY = 'ns:scroll:'

export function useScrollRestore(id: string, ready: boolean) {
  useEffect(() => {
    if (!ready) return
    const k = KEY + id
    const saved = Number(sessionStorage.getItem(k))
    if (saved > 0) requestAnimationFrame(() => window.scrollTo({ top: saved, behavior: 'instant' as ScrollBehavior }))
    let t = 0
    const onScroll = () => { cancelAnimationFrame(t); t = requestAnimationFrame(() => sessionStorage.setItem(k, String(Math.round(window.scrollY)))) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(t); window.removeEventListener('scroll', onScroll) }
  }, [id, ready])
}
