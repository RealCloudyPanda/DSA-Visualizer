import type { Format } from './types'

export type QLite = { id: string; title: string; minutes: number; format: Format; topic: string }
export type QLookup = Record<string, QLite>
export type StageLite = { title: string; items: string[] }
export type RoadmapLite = { id: string; title: string; kind: 'Track' | 'Company' | 'Language'; stages: StageLite[]; minutes: number; count: number; note?: string; snapshotMatches?: string[] }

export const OPTIONAL_STAGE = /optional|stretch|extension|specializ/i
export const isOptionalStage = (s: StageLite) => OPTIONAL_STAGE.test(s.title)
