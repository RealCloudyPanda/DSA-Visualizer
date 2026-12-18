import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { openDb } from '../server/db/client'
import { planRepo } from '../server/repo/plans'
import { QUESTIONS } from '../lib/catalog/data'
import { parseImport } from '../lib/plans/schema'

execFileSync(process.execPath, ['kit/validate.mjs'], { stdio: 'inherit' })

const known = new Set(QUESTIONS.map(q => q.id))
const owner = 'example-guest'
const parsed = parseImport(readFileSync('kit/fixtures/my-plan.json', 'utf8'), id => known.has(id))
if (!parsed.ok) throw new Error(JSON.stringify(parsed.issues))

const { db, close } = await openDb()
const repo = planRepo(db, id => known.has(id))
const v = parsed.value
const plan = {
  id: 'example-backend-screen', title: v.title, description: v.description ?? '', revision: 0, createdAt: 0, updatedAt: 0, archivedAt: null,
  sections: v.sections.map((s, i) => ({ id: `example-section-${i}`, title: s.title, items: s.items })),
}
const r = await repo.create(owner, plan, 'seed-example-plan-v1')
console.log(r.replayed ? 'Example plan already seeded' : 'Seeded example plan', `(${plan.id}, owner ${owner}, no real account data)`)
await close()
