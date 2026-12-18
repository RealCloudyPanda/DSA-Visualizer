import type { Format } from '@/lib/catalog/types'

export type Score = 0 | 1 | 2
export type RubricKind = 'code' | 'story'

export const RUBRICS: Record<RubricKind, { key: string; label: string; levels: [string, string, string] }[]> = {
  code: [
    { key: 'correctness', label: 'Correctness', levels: ['Wrong or incomplete on the main case', 'Works on the main case, misses a variant', 'Correct on every case you could construct'] },
    { key: 'reasoning', label: 'Reasoning', levels: ['No justification for the approach', 'Named the idea, invariant is fuzzy', 'Stated and defended the invariant and complexity'] },
    { key: 'boundaries', label: 'Boundary tests', levels: ['No edge cases tested', 'Some edges, at least one missed', 'Empty, single, duplicate and extreme inputs traced'] },
    { key: 'communication', label: 'Communication', levels: ['Silent or hard to follow', 'Clear in places, gaps when stuck', 'Clarified, narrated trade-offs and summarized'] },
  ],
  story: [
    { key: 'specificity', label: 'Specificity', levels: ['Generic or hypothetical', 'Real situation, light on detail', 'Concrete context, numbers and stakes'] },
    { key: 'ownership', label: 'Ownership', levels: ['Team-only "we", no personal action', 'Some personal action, partly vague', 'Clear personal decisions and actions'] },
    { key: 'outcome', label: 'Outcome', levels: ['No result stated', 'Result stated without evidence', 'Measured result and what it changed'] },
    { key: 'reflection', label: 'Reflection', levels: ['No lesson', 'Lesson stated generically', 'Specific change in behavior since then'] },
  ],
}

export const rubricFor = (format: Format): RubricKind => (format === 'Behavioral' ? 'story' : 'code')

export type Scores = Record<string, Score>
export type Strength = 'weak' | 'partial' | 'strong'
export type Verdict = { total: number; max: number; passed: boolean; strength: Strength; revisitDays: 1 | 3 | 7; gate: string }

export function judge(kind: RubricKind, scores: Scores): Verdict {
  const keys = RUBRICS[kind].map(r => r.key)
  const total = keys.reduce((t, k) => t + (scores[k] ?? 0), 0)
  const gateKey = kind === 'code' ? 'correctness' : 'ownership'
  const gateOk = (scores[gateKey] ?? 0) > 0
  const passed = total >= 6 && gateOk
  const strength: Strength = passed ? 'strong' : total >= 4 ? 'partial' : 'weak'
  return { total, max: keys.length * 2, passed, strength, revisitDays: strength === 'strong' ? 7 : strength === 'partial' ? 3 : 1, gate: gateOk ? '' : `${gateKey} must be above zero to pass` }
}

export const DAY = 86_400_000
export const revisitAt = (days: number, now = Date.now()) => now + days * DAY
