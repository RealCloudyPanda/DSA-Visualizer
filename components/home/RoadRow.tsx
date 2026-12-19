'use client'

import Link from 'next/link'
import { roadProgress, pct, hours } from '@/lib/progress'
import type { ProgressMap } from '@/lib/store/progress'
import type { QLookup, StageLite } from '@/lib/catalog/lite'

export function RoadRow({ href, title, stages, progress, lookup, tag }: { href: string; title: string; stages: StageLite[]; progress: ProgressMap; lookup: QLookup; tag?: string }) {
  const p = roadProgress(stages, progress, lookup)
  const value = pct(p.coreDone, p.coreTotal)
  return (
    <Link href={href} className="road-row">
      <span className="row"><strong>{title}</strong>{tag && <span className="tag">{tag}</span>}</span>
      <span className="meta mono">{p.coreDone}/{p.coreTotal} · {hours(p.remainingMinutes)} left</span>
      <span className="bar" role="progressbar" aria-label={`${title} core progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><i style={{ width: `${value}%` }} /></span>
    </Link>
  )
}
