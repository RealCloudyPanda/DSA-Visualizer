import { describe, expect, it } from 'vitest'
import { validVideo } from '../../kit/video.mjs'
import { catalog } from '@/lib/catalog'
import { videoFor } from '@/lib/catalog/video'

const good = { url: 'https://www.youtube.com/watch?v=KLlXCFG5TnA', title: 'Two Sum - Leetcode 1 - HashMap - Python', channel: 'NeetCode' }

describe('curated videos', () => {
  it('accepts a well-formed video', () => {
    expect(validVideo(good)).toBe(true)
  })

  it('rejects malformed videos', () => {
    expect(validVideo(null)).toBe(false)
    expect(validVideo({ ...good, url: 'https://www.youtube.com/results?search_query=two+sum' })).toBe(false)
    expect(validVideo({ ...good, url: 'http://www.youtube.com/watch?v=KLlXCFG5TnA' })).toBe(false)
    expect(validVideo({ ...good, url: 'https://evil.example/watch?v=KLlXCFG5TnA' })).toBe(false)
    expect(validVideo({ ...good, title: ' ' })).toBe(false)
    expect(validVideo({ url: good.url, title: good.title })).toBe(false)
    expect(validVideo({ ...good, extra: 1 })).toBe(false)
  })

  it('every curated video in the catalog validates', () => {
    for (const q of catalog.questions()) if (q.video) expect(validVideo(q.video), q.id).toBe(true)
  })

  it('links the curated video and falls back to search', () => {
    expect(videoFor({ title: 'Two Sum', format: 'LeetCode', topic: 'Hashing', video: good })).toEqual({ href: good.url, label: 'Watch walkthrough: Two Sum - Leetcode 1 - HashMap - Python · NeetCode' })
    expect(videoFor({ title: 'Two Sum', format: 'LeetCode', topic: 'Hashing' }).href).toContain('/results?search_query=')
  })
})
