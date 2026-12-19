import { Suspense } from 'react'
import { NewPlan } from '@/components/plans/NewPlan'
import { loadLookup, loadRoadmaps } from '@/lib/catalog/load'

export const metadata = { title: 'New roadmap' }

export default function NewPlanPage() {
  return <Suspense><NewPlan roadmaps={loadRoadmaps()} lookup={loadLookup()} /></Suspense>
}
