import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {validVideo} from './video.mjs'
const json=p=>JSON.parse(read(new URL(p+'.json',import.meta.url),'utf8'))
const q=json('data/questions'),m=json('data/roadmaps'),c=json('data/compensation'),ids=new Set(q.map(x=>x.id)),used=new Set()
assert.equal(ids.size,q.length)
assert.equal(new Set(m.map(x=>x.id)).size,m.length)
for(const x of q){
 assert(x.title&&x.prompt&&x.check&&x.topic&&x.format&&x.minutes>0)
 if(x.format==='LeetCode')assert.equal(x.url,'https://leetcode.com/problems/'+x.id+'/')
 if('video' in x)assert(validVideo(x.video),x.id)
}
for(const r of [...m,{stages:json('fixtures/my-plan').sections}]){
 const a=r.stages.flatMap(s=>s.items)
 assert(a.length&&a.length===new Set(a).size)
 for(const k of a){assert(ids.has(k),k);used.add(k)}
 for(const k of r.snapshotMatches||[])assert(a.includes(k))
 if(r.kind==='Company')assert(c.some(x=>x.company===r.sourceFolder&&x.usd>=180000&&x.source.startsWith('https://')))
 if(r.title==='Mock assessments')for(const s of r.stages)assert.equal(s.items.reduce((t,k)=>t+q.find(x=>x.id===k).minutes,0),70)
}
assert.equal(used.size,ids.size)
console.log(q.length,'questions,',q.filter(x=>x.video).length,'curated videos,',m.length,'roadmaps,',c.length,'companies. All references resolve.')
