'use client'

import Lenis from 'lenis'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export function SmoothScroll() {
  const pathname = usePathname()
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) return
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, syncTouch: false })
    let frame = 0
    const loop = (time: number) => { lenis.raf(time); frame = requestAnimationFrame(loop) }
    frame = requestAnimationFrame(loop)
    const onVisibility = () => { if (document.hidden) lenis.stop(); else lenis.start() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', onVisibility); lenis.destroy() }
  }, [])
  useEffect(() => { document.getElementById('main')?.focus({ preventScroll: true }) }, [pathname])
  return null
}
