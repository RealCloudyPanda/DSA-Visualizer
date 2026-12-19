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

export const DRILL_FIXTURE = "// Deliberately flawed practice input. A finish is valid only for the pending id.\nexport function reduce(state,event){\n if(event.type==='start')return {pending:event.id}\n if(event.type==='finish')return {value:event.value}\n return state\n}\n"
export const DRILL_TASK = 'The reducer accepts a finish event for any id. Fix it so a finish only applies when its id matches the pending id, write the failing test first, and review a proposed patch before trusting it.'
