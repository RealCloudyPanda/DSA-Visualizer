const URL_RE = /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/
const text = s => typeof s === 'string' && s.trim().length > 0 && s.length <= 200

export function validVideo(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false
  const keys = Object.keys(v).sort().join(',')
  return keys === 'channel,title,url' && typeof v.url === 'string' && URL_RE.test(v.url) && text(v.title) && text(v.channel)
}
