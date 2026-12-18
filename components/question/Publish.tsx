'use client'

import { useRef, useState } from 'react'

const extensions: Record<string, string> = { Python:'py', TypeScript:'ts', Java:'java', 'C++':'cpp', Go:'go', Rust:'rs', C:'c', JavaScript:'js', Bash:'sh' }
const key = 'ns:v1:repository'

export function Publish({ id, code, lang }: { id: string; code: string; lang: string }) {
  const [repo, setRepo] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const token = useRef<HTMLInputElement>(null)
  const path = 'nightshift/' + id + '.' + (extensions[lang] ?? 'txt')
  const valid = /^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(repo) && !/\/(\.|\.\.)$/.test(repo)
  async function publish() {
    const credential = token.current?.value.trim()
    if (!credential?.startsWith('github_pat_')) return setMessage('Use a fine-grained GitHub token restricted to this repository.')
    if (!valid || !code.trim() || busy) return
    if (!window.confirm('Commit the current draft to ' + repo + '/' + path + ' on the default branch? This replaces any previous version. Public repositories are visible to everyone.')) return
    token.current!.value = ''
    setBusy(true)
    setMessage('Checking destination…')
    const headers = { Authorization: 'Bearer ' + credential, Accept: 'application/vnd.github+json' }
    const url = 'https://api.github.com/repos/' + repo + '/contents/' + encodeURI(path)
    try {
      const current = await fetch(url, { headers, cache: 'no-store', redirect: 'error' })
      if (!current.ok && current.status !== 404) throw Error()
      const sha = current.ok ? (await current.json()).sha : undefined
      const content = btoa(Array.from(new TextEncoder().encode(code), b => String.fromCharCode(b)).join(''))
      const result = await fetch(url, {
        method: 'PUT', redirect: 'error', headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Practice ' + id, content, sha }),
      })
      if (result.status === 409) return setMessage('The file changed. Review it on GitHub before trying again.')
      if (!result.ok) throw Error()
      setMessage('Committed to ' + repo + '/' + path)
      try { localStorage.setItem(key, repo) } catch { /* optional preference */ }
    } catch { setMessage('Could not confirm the commit. Check GitHub, the repository name and Contents write access.') }
    finally { setBusy(false) }
  }
  return <details className="assist" onToggle={e => {
    if (e.currentTarget.open && !repo) { try { setRepo(localStorage.getItem(key) ?? '') } catch { /* storage unavailable */ } }
    if (!e.currentTarget.open && token.current) token.current.value = ''
  }}>
    <summary>Publish answer to GitHub</summary>
    <div className="stack">
      <p className="small">Publish only your own solution. Check for secrets first. Your browser sends this draft directly to GitHub and remembers the repository on success.</p>
      <label>Repository<input className="input" placeholder="owner/repository" value={repo} disabled={busy} onChange={e => setRepo(e.target.value.trim())} /></label>
      <code>{path}</code>
      <p className="small">Use a short-lived <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">fine-grained token</a> with Contents read and write for this repository only. Nightshift does not save the token.</p>
      <label>GitHub token<input className="input" type="password" ref={token} autoComplete="off" disabled={busy} /></label>
      <button className="btn" disabled={!valid || !code.trim() || busy} onClick={publish}>Review commit</button>
      <p role="status">{message}</p>
    </div>
  </details>
}
