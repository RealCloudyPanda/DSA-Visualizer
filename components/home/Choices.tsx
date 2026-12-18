'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { progressStore } from '@/lib/store/progress'
import { roadProgress, pct, hours } from '@/lib/progress'
import type { QLookup, RoadmapLite } from '@/lib/catalog/lite'

const FEATURED: { id: string; role: string; blurb: string }[] = [
  { id: 'new-grad-essentials', role: 'SWE', blurb: 'Explain, trace, time-box. The shortest honest path to interview-ready.' },
  { id: 'pattern-100', role: 'DSA', blurb: 'Twenty patterns, five problems each, ordered from first contact to stretch.' },
  { id: 'ml-engineering', role: 'ML', blurb: 'Math, experiments, autodiff and hardware questions you solve on paper.' },
  { id: 'ai-engineering', role: 'AI', blurb: 'Grounding, adaptation and production trade-offs for LLM systems.' },
  { id: 'quant-reasoning', role: 'Quant', blurb: 'Conditioning, processes and market reasoning under time pressure.' },
  { id: 'systems-engineering', role: 'Systems', blurb: 'Memory, coordination, transport and persistence from first principles.' },
]

export function Choices({ roadmaps, lookup }: { roadmaps: RoadmapLite[]; lookup: QLookup }) {
  const progress = progressStore.use()
  const reduce = useReducedMotion()
  return (
    <section className="wrap" aria-label="Start a roadmap">
      <div className="choices">
        {FEATURED.map((f, i) => {
          const r = roadmaps.find(x => x.id === f.id)
          if (!r) return null
          const p = roadProgress(r.stages, progress, lookup)
          return (
            <motion.div key={f.id} initial={reduce ? false : { opacity: 0, y: 16 }} whileInView={reduce ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6, delay: i * 0.05 }}>
              <Link href={`/roadmaps/${r.id}`} className="card choice">
                <span className="row between"><span className="tag cyan">{f.role}</span><span className="meta mono">{r.count} q · {hours(r.minutes)}</span></span>
                <h3>{r.title}</h3>
                <p style={{ fontSize: 14 }}>{f.blurb}</p>
                <span className="bar" aria-hidden="true"><i style={{ width: `${pct(p.coreDone, p.coreTotal)}%` }} /></span>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
