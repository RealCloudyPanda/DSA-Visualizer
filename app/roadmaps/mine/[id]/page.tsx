import { PlanView } from '@/components/plans/PlanView'
import { loadLookup } from '@/lib/catalog/load'

export const metadata = { title: 'My roadmap' }

export default async function MinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PlanView id={decodeURIComponent(id)} lookup={loadLookup()} />
}
