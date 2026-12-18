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
    let ctx: { revert: () => void } | undefined
    let gone = false
    import('gsap').then(({ default: gsap }) => {
      if (gone) return
      ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1 })
      tl.fromTo('.halo', { opacity: 0.35, scale: 0.94 }, { opacity: 0.75, scale: 1.06, duration: 4.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0)
      gsap.utils.toArray<SVGPathElement>('.steam path').forEach((p, i) => {
        tl.fromTo(p, { opacity: 0, y: 6, scaleY: 0.85 }, { opacity: 0.55, y: -4, scaleY: 1, duration: 2.6, ease: 'sine.out' }, i * 1.4)
          .to(p, { opacity: 0, y: -16, duration: 2.4, ease: 'sine.in' }, i * 1.4 + 2.6)
      })
      const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting && !document.hidden) tl.play(); else tl.pause() })
      io.observe(el)
      const onVis = () => { if (document.hidden) tl.pause(); else tl.play() }
      document.addEventListener('visibilitychange', onVis)
      return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVis) }
      }, el)
    })
    return () => { gone = true; ctx?.revert() }
  }, [motionOk])

  return (
    <div ref={root} className={`scene scene-${variant}`} aria-hidden="true">
      <div className="scene-art">
        <Image src="/studio.webp" alt="" fill priority sizes={variant === 'wide' ? '(max-width: 760px) 1px, (max-width: 1220px) 100vw, 1180px' : '(max-width: 760px) 150vw, 1px'} />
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
