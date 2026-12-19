import { DRILL_FIXTURE, DRILL_TASK } from '@/lib/practice/drill'
import { CodeBlock } from './PatternPanel'

export function DrillFixture() {
  return (
    <div className="stack drill">
      <p className="notice info">AI-assisted drill. The fixture below is inert text: it is never imported, executed or sent to a model. Paste any assistant or peer proposal into the first field yourself.</p>
      <p>{DRILL_TASK}</p>
      <CodeBlock code={DRILL_FIXTURE} label="review.mjs fixture" />
    </div>
  )
}
