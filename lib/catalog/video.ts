import type { Question } from './types'

const search = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`

export type VideoLink = { href: string; label: string }

export function videoFor(q: Pick<Question, 'title' | 'format' | 'topic' | 'video'>): VideoLink {
  if (q.video) return { href: q.video.url, label: `Watch walkthrough: ${q.video.title} · ${q.video.channel}` }
  return searchFor(q)
}

function searchFor(q: Pick<Question, 'title' | 'format' | 'topic'>) {
  if (q.format === 'LeetCode') return { href: search(`neetcode ${q.title}`), label: 'NeetCode walkthrough search' }
  const clean = q.title.replace(/·/g, ' ')
  if (q.format === 'System design') return { href: search(`${clean} system design interview`), label: 'System design walkthrough search' }
  if (q.format === 'Behavioral') return { href: search(`behavioral interview ${clean} STAR`), label: 'Behavioral answer search' }
  if (q.format === 'Quant') return { href: search(`quant interview ${clean} probability`), label: 'Quant walkthrough search' }
  return { href: search(`${clean} ${q.topic} interview explained`), label: 'YouTube explainer search' }
}
