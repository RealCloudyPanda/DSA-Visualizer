import type { Format } from '@/lib/catalog/types'
import { DRILL_FIELDS } from './drill'

export type Field = { key: string; label: string; hint: string; rows?: number }
export type Workspace = { kind: 'code' | 'worksheet' | 'recall'; fields: Field[]; external: boolean; drill?: boolean }

const DESIGN: Field[] = [
  { key: 'requirements', label: 'Requirements', hint: 'Functional scope, scale numbers, latency and consistency targets.' },
  { key: 'api', label: 'API', hint: 'Endpoints or interfaces with inputs, outputs and errors.' },
  { key: 'data', label: 'Data model', hint: 'Entities, keys, indexes, partitioning and retention.' },
  { key: 'failure', label: 'Failure modes', hint: 'What breaks, how you detect it and how you recover.' },
  { key: 'tradeoffs', label: 'Trade-offs', hint: 'What you chose, what you rejected and why.' },
]

const STORY: Field[] = [
  { key: 'situation', label: 'Situation', hint: 'Context in two sentences. Stakes and constraints.' },
  { key: 'action', label: 'Your action', hint: 'What you personally did. Use “I”, not “we”.' },
  { key: 'outcome', label: 'Outcome', hint: 'Measured result, or honest result if it went badly.' },
  { key: 'reflection', label: 'Reflection', hint: 'What you would repeat or change next time.' },
]

const REASONING: Field[] = [
  { key: 'model', label: 'Model the problem', hint: 'Variables, assumptions and what is being asked.' },
  { key: 'derivation', label: 'Work', hint: 'Derivation, estimate or algorithm, step by step.' },
  { key: 'answer', label: 'Answer', hint: 'Final result with units or complexity.', rows: 3 },
  { key: 'checks', label: 'Sanity checks', hint: 'Limits, edge cases or a quick simulation you would run.' },
]

const DRILL: Field[] = DRILL_FIELDS.map(f => ({ key: f.key, label: f.label, hint: f.hint, rows: f.key === 'diff' || f.key === 'proposal' ? 8 : 4 }))

const RECALL: Field[] = [{ key: 'recall', label: 'Answer from memory', hint: 'Write what you know before revealing the check.', rows: 6 }]

export function workspaceFor(format: Format): Workspace {
  switch (format) {
    case 'LeetCode': return { kind: 'code', fields: [], external: true }
    case 'AI-assisted': return { kind: 'worksheet', fields: DRILL, external: false, drill: true }
    case 'Practical coding': case 'Mock OA': case 'Low-level design': return { kind: 'code', fields: [], external: false }
    case 'System design': case 'Systems': case 'AI systems': return { kind: 'worksheet', fields: DESIGN, external: false }
    case 'Behavioral': return { kind: 'worksheet', fields: STORY, external: false }
    case 'Trivia': return { kind: 'recall', fields: RECALL, external: false }
    case 'ML': case 'Quant': case 'Applied scenario': return { kind: 'worksheet', fields: REASONING, external: false }
  }
}

export const LANGS = ['Python', 'TypeScript', 'Java', 'C++', 'Go', 'Rust', 'C', 'JavaScript', 'Bash'] as const
