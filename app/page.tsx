import { Hero } from '@/components/home/Hero'
import { Choices } from '@/components/home/Choices'
import { MyRoadmaps } from '@/components/home/MyRoadmaps'
import { Switcher } from '@/components/home/Switcher'
import { RoadmapTree } from '@/components/home/RoadmapTree'
import { loadLookup, loadRoadmaps } from '@/lib/catalog/load'

export default function Home() {
  const roadmaps = loadRoadmaps()
  const lookup = loadLookup()
  return (
    <>
      <Hero roadmaps={roadmaps} lookup={lookup} />
      <Choices roadmaps={roadmaps} lookup={lookup} />
      <MyRoadmaps roadmaps={roadmaps} lookup={lookup} />
      <Switcher roadmaps={roadmaps} lookup={lookup} />
      <RoadmapTree roadmaps={roadmaps} lookup={lookup} />
    </>
  )
}
