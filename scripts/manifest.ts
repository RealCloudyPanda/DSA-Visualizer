import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const dir = 'legacy/src/algos'
const out = 'lib/visualizers/manifest.ts'
const files = readdirSync(dir).filter(f => f.endsWith('.ts')).sort()
const rows = files.map(f => {
  const src = readFileSync(`${dir}/${f}`, 'utf8')
  const name = src.match(/name: (['"])(.+?)\1/)?.[2]
  const cat = src.match(/cat: '([^']+)'/)?.[1]
  if (!name || !cat) throw new Error(`Missing name or cat in ${f}`)
  return { id: f.slice(0, -3), name, cat }
})
const ids = rows.map(r => r.id)
if (new Set(ids).size !== ids.length) throw new Error('Duplicate visualizer IDs')

const meta = rows.map(r => `  { id: ${JSON.stringify(r.id)}, name: ${JSON.stringify(r.name)}, cat: ${JSON.stringify(r.cat)} },`).join('\n')
const loaders = rows.map(r => `  ${JSON.stringify(r.id)}: () => import('@/legacy/src/algos/${r.id}'),`).join('\n')
const text = `import type { Algo } from '@/legacy/src/core'

export type VisualizerMeta = { id: string; name: string; cat: string }

export const VISUALIZERS: readonly VisualizerMeta[] = [
${meta}
]

export const LOADERS: Readonly<Record<string, () => Promise<{ default: Algo }>>> = {
${loaders}
}
`

if (process.argv.includes('--check')) {
  const current = readFileSync(out, 'utf8')
  if (current !== text) { console.error(`${out} is stale. Run npm run manifest.`); process.exit(1) }
  console.log(`${out} is fresh (${rows.length} visualizers)`)
} else {
  writeFileSync(out, text)
  console.log(`Wrote ${rows.length} visualizers to ${out}`)
}
