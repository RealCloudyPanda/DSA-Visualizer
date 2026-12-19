import { ARRAY_PATTERNS } from './arrays'
import { DP_PATTERNS } from './dp'
import { GRAPH_PATTERNS } from './graphs'
import { LINKED_PATTERNS } from './linked'
import { SEARCH_PATTERNS } from './search'
import { TREE_PATTERNS } from './trees'
import type { Pattern } from './types'

export const PATTERNS: Pattern[] = [...ARRAY_PATTERNS, ...SEARCH_PATTERNS, ...LINKED_PATTERNS, ...TREE_PATTERNS, ...GRAPH_PATTERNS, ...DP_PATTERNS]
export const patternForTopic = (topic: string) => PATTERNS.find(p => p.topic === topic)
export const patternById = (id: string) => PATTERNS.find(p => p.id === id)
export type { Pattern }
