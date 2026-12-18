export const DRILL_FIELDS = [
  { key: 'proposal', label: 'Pasted assistant proposal or peer response', hint: 'Paste it as text. Nothing is sent anywhere.' },
  { key: 'plan', label: 'Your plan before reading the proposal closely', hint: 'What will you verify first?' },
  { key: 'rejected', label: 'A suggestion you rejected and why', hint: 'Name the failure it would cause.' },
  { key: 'diff', label: 'Final diff', hint: 'Only the lines you would ship.' },
  { key: 'tests', label: 'Tests you wrote or ran', hint: 'Include the failing test you wrote first.' },
  { key: 'explanation', label: 'Independent explanation', hint: 'Explain the fix without looking at the proposal.' },
] as const

export type DrillKey = (typeof DRILL_FIELDS)[number]['key']
export type Drill = Record<DrillKey, string>
export const emptyDrill = (): Drill => ({ proposal: '', plan: '', rejected: '', diff: '', tests: '', explanation: '' })
export const drillComplete = (d: Drill) => DRILL_FIELDS.every(f => f.key === 'proposal' || d[f.key].trim().length > 0)
