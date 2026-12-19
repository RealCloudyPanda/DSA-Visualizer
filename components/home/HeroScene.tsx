'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { useReduced } from '@/components/hooks/useReduced'

const STEAM = [
  'M0 60 C -6 48, 6 40, 0 28 S -6 10, 0 0',
  'M0 60 C 7 50, -5 38, 2 26 S 8 8, 2 0',
  'M0 60 C -4 46, 8 36, -2 22 S -8 6, -1 0',
]

export function HeroScene({ variant }: { variant: 'wide' | 'narrow' }) {
  const root = useRef<HTMLDivElement>(null)
  const motionOk = !useReduced()

  useEffect(() => {
    const el = root.current
    if (!el || !motionOk) return
    let seen = false
    const sync = () => { if (seen && !document.hidden) el.dataset.play = ''; else delete el.dataset.play }
    const io = new IntersectionObserver(([e]) => { seen = Boolean(e?.isIntersecting); sync() })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); delete el.dataset.play }
  }, [motionOk])

  return (
    <div ref={root} className={`scene scene-${variant}`} aria-hidden="true">
      <div className="scene-art">
        <Image src="/studio-night.webp" alt="" fill priority sizes={variant === 'wide' ? '(max-width: 760px) 1px, (max-width: 1220px) 100vw, 1180px' : '(max-width: 760px) 150vw, 1px'} />
        {motionOk && (
          <>
            <span className="halo" />
            <svg className="steam" viewBox="-12 0 24 60" preserveAspectRatio="none">
              {STEAM.map(d => <path key={d} d={d} />)}
            </svg>
          </>
        )}
      </div>
    </div>
  )
}
