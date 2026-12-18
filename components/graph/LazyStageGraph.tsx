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
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setShow(true); io.disconnect() } }, { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className="tree-wrap">{show && <StageGraph {...props} />}</div>
}
