'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type { GraphStage } from './layout'

const StageGraph = dynamic(() => import('./StageGraph'), { ssr: false, loading: () => <div className="flow-loading meta">Loading diagram</div> })

export function LazyStageGraph(props: { stages: GraphStage[]; active: number | null; onSelect: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let idle = 0
    const later = (fn: () => void) => (typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(fn, { timeout: 2000 }) : Number(globalThis.setTimeout(fn, 300)))
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { io.disconnect(); idle = later(() => setShow(true)) } }, { rootMargin: '200px' })
    io.observe(el)
    return () => { io.disconnect(); if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle); else globalThis.clearTimeout(idle) }
  }, [])
  return <div ref={ref} className="tree-wrap">{show && <StageGraph {...props} />}</div>
}
