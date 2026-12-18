'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useReduced } from '@/components/hooks/useReduced'

export function SmoothScroll() {
  const pathname = usePathname()
  const reduced = useReduced()
  useEffect(() => {
    if (reduced) return
    let frame = 0
    let gone = false
    let stop = () => {}
    const start = () => import('lenis').then(({ default: Lenis }) => {
      if (gone) return
      const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, syncTouch: false })
      const loop = (time: number) => { lenis.raf(time); frame = requestAnimationFrame(loop) }
      frame = requestAnimationFrame(loop)
      const onVisibility = () => { if (document.hidden) lenis.stop(); else lenis.start() }
      document.addEventListener('visibilitychange', onVisibility)
      stop = () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', onVisibility); lenis.destroy() }
    })
    const idle = window.setTimeout(start, 1200)
    return () => { gone = true; clearTimeout(idle); stop() }
  }, [reduced])
  useEffect(() => { document.getElementById('main')?.focus({ preventScroll: true }) }, [pathname])
  return null
}
