import { PlanEditor } from '@/components/editor/PlanEditor'
import { loadLookup } from '@/lib/catalog/load'

export const metadata = { title: 'Edit roadmap' }

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PlanEditor id={decodeURIComponent(id)} lookup={loadLookup()} />
}
