export const FORMATS = ['LeetCode', 'Practical coding', 'Trivia', 'Systems', 'Low-level design', 'System design', 'ML', 'AI systems', 'Quant', 'Behavioral', 'AI-assisted', 'Mock OA', 'Applied scenario'] as const
export type Format = (typeof FORMATS)[number]

export const ROADMAP_KINDS = ['Track', 'Company', 'Language'] as const
export type RoadmapKind = (typeof ROADMAP_KINDS)[number]

export type Video = { url: string; title: string; channel: string }

export type Question = {
  id: string
  title: string
  format: Format
  topic: string
  minutes: number
  prompt: string
  check: string
  url?: string
  video?: Video
}

export type QuestionMeta = Omit<Question, 'check' | 'prompt'> & { prompt: string; roadmaps: string[]; samples: string[]; languages: string[]; visualizer?: string }

export type Stage = { title: string; items: string[] }

export type Roadmap = {
  id: string
  title: string
  kind: RoadmapKind
  stages: Stage[]
  note?: string
  sourceFolder?: string
  snapshotMatches?: string[]
}

export type RoadmapMeta = Omit<Roadmap, 'stages'> & { stages: Stage[]; minutes: number; count: number }

export type Compensation = { company: string; level: string; usd: number; basis: string; source: string }
