'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReduced } from '@/components/hooks/useReduced'
import { prefsStore } from '@/lib/store/session'
import type { Algo, Frame } from '@/legacy/src/core'
import { LOADERS, VISUALIZERS } from '@/lib/visualizers/manifest'
import { MAX_INPUT, clampStep, legacyHash, parseLegacyHash } from '@/lib/visualizers/hash'
import { FrameView } from './FrameViews'

const known = (id: string) => id in LOADERS
const MAX_FRAMES = 20_000
const SPEEDS = [1600, 900, 500, 250, 120]

export function Player() {
  const [id, setId] = useState<string>(VISUALIZERS[0]!.id)
  const [loaded, setLoaded] = useState<{ id: string; algo: Algo } | null>(null)
  const algo = loaded?.id === id ? loaded.algo : null
  const [input, setInput] = useState('')
  const [frames, setFrames] = useState<Frame[]>([])
  const [step, setStep] = useState(0)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [err, setErr] = useState('')
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2)
  const [filter, setFilter] = useState('')
  const pending = useRef<{ id: string; input: string | null; step: number } | null>(null)
  const reduced = useReduced()
  const { sfx } = prefsStore.use()
  const audio = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (!sfx || !frames.length) return
    try {
      const ctx = audio.current ??= new AudioContext()
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.frequency.value = 320 + 480 * (step / Math.max(1, frames.length - 1))
      g.gain.setValueAtTime(0.04, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08)
      o.connect(g).connect(ctx.destination)
      o.start()
      o.stop(ctx.currentTime + 0.09)
    } catch { audio.current = null }
  }, [step, sfx, frames.length])

  const run = useCallback((a: Algo, text: string, at = 0) => {
    setPlaying(false)
    if (text.length > MAX_INPUT) { setErr(`Input is longer than ${MAX_INPUT} characters.`); return }
    try {
      const f = a.run(text)
      if (!f.length) throw new Error('No steps produced for this input.')
      const trimmed = f.slice(0, MAX_FRAMES)
      setFrames(trimmed)
      setStep(clampStep(at, trimmed.length))
      setErr(f.length > MAX_FRAMES ? `Showing the first ${MAX_FRAMES} steps.` : '')
    } catch (e) {
      setFrames([])
      setErr(e instanceof Error ? e.message : 'This input could not be visualized.')
    }
  }, [])

  useEffect(() => {
    const read = () => {
      const l = parseLegacyHash(window.location.hash, known)
      if (l) { pending.current = l; setId(l.id) }
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  useEffect(() => {
    let live = true
    LOADERS[id]?.().then(m => {
      if (!live) return
      const a = m.default
      const p = pending.current?.id === id ? pending.current : null
      if (p) pending.current = null
      const text = p?.input ?? a.input
      setLoaded({ id, algo: a })
      setInput(text)
      run(a, text, p?.step ?? 0)
    }).catch(() => live && setErr('This visualizer failed to load.'))
    return () => { live = false }
  }, [id, run])

  useEffect(() => {
    if (!algo) return
    const h = legacyHash({ id, input: input === algo.input ? null : input, step })
    if (window.location.hash !== h) history.replaceState(null, '', h)
  }, [id, algo, input, step])

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => { if (step >= frames.length - 1) setPlaying(false); else setStep(s => s + 1) }, reduced ? Math.max(SPEEDS[speed]!, 500) : SPEEDS[speed])
    return () => clearTimeout(t)
  }, [playing, step, frames.length, speed, reduced])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, button')) return
      if (e.key === 'ArrowRight') { e.preventDefault(); setStep(s => clampStep(s + 1, frames.length)) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setStep(s => clampStep(s - 1, frames.length)) }
      else if (e.key === ' ') { e.preventDefault(); setPlaying(p => !p) }
      else if (e.key === 'Home') setStep(0)
      else if (e.key === 'End') setStep(Math.max(0, frames.length - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [frames.length])

  const groups = useMemo(() => {
    const f = filter.trim().toLowerCase()
    const m = new Map<string, typeof VISUALIZERS[number][]>()
    for (const v of VISUALIZERS) if (!f || v.name.toLowerCase().includes(f) || v.cat.toLowerCase().includes(f)) (m.get(v.cat) ?? m.set(v.cat, []).get(v.cat)!).push(v)
    return [...m]
  }, [filter])

  const frame = frames[step]

  return (
    <div className="vz wrap section">
      <nav className="crumbs meta" aria-label="Breadcrumb"><Link href="/">Roadmaps</Link> / Visualizer</nav>
      <div className="vz-layout">
        <aside className="vz-side card" aria-label="Visualizers">
          <input className="input" type="search" placeholder="Filter visualizers" aria-label="Filter visualizers" value={filter} onChange={e => setFilter(e.target.value)} />
          <div className="vz-list">
            {groups.map(([cat, vs]) => (
              <div key={cat}>
                <p className="meta">{cat}</p>
                <ul role="list">{vs.map(v => <li key={v.id}><button type="button" className={`vz-pick${v.id === id ? ' on' : ''}`} aria-current={v.id === id ? 'true' : undefined} onClick={() => { history.replaceState(null, '', `#${v.id}`); setId(v.id) }}>{v.name}</button></li>)}</ul>
              </div>
            ))}
            {!groups.length && <p className="meta">No match.</p>}
          </div>
        </aside>

        <div className="vz-main stack">
          <header className="row" style={{ justifyContent: 'space-between' }}>
            <h1 className="h2">{algo?.name ?? 'Loading…'}</h1>
            {algo && <span className="tag">{algo.cat}</span>}
          </header>
          {algo && (
            <form className="row vz-input" onSubmit={e => { e.preventDefault(); run(algo, input) }}>
              <label className="sr-only" htmlFor="vz-in">Input</label>
              <input id="vz-in" className="input mono" value={input} maxLength={MAX_INPUT} onChange={e => setInput(e.target.value)} />
              <button className="btn primary sm" type="submit">Run</button>
              <button className="btn ghost sm" type="button" onClick={() => { const t = algo.rand(); setInput(t); run(algo, t) }}>Random</button>
              <button className="btn ghost sm" type="button" onClick={() => { setInput(algo.input); run(algo, algo.input) }}>Reset</button>
            </form>
          )}
          {algo?.hint && <p className="small">{algo.hint}</p>}
          {err && <p className="notice" role="alert">{err}</p>}

          {frame && (
            <>
              <div className="vz-controls row" role="group" aria-label="Playback">
                <button type="button" className="btn icon sm ghost" aria-label="First step" onClick={() => setStep(0)} disabled={step === 0}>⏮</button>
                <button type="button" className="btn icon sm ghost" aria-label="Previous step" onClick={() => setStep(s => clampStep(s - 1, frames.length))} disabled={step === 0}>◀</button>
                <button type="button" className="btn sm violet" onClick={() => { if (step >= frames.length - 1) setStep(0); setPlaying(p => !p) }}>{playing ? 'Pause' : 'Play'}</button>
                <button type="button" className="btn icon sm ghost" aria-label="Next step" onClick={() => setStep(s => clampStep(s + 1, frames.length))} disabled={step >= frames.length - 1}>▶</button>
                <button type="button" className="btn icon sm ghost" aria-label="Last step" onClick={() => setStep(frames.length - 1)} disabled={step >= frames.length - 1}>⏭</button>
                <input className="vz-scrub" type="range" min={0} max={frames.length - 1} value={step} onChange={e => setStep(Number(e.target.value))} aria-label="Step" aria-valuetext={`Step ${step + 1} of ${frames.length}`} />
                <span className="meta">{step + 1} / {frames.length}</span>
                <label className="row meta" style={{ gap: 6 }}>Speed<input type="range" min={0} max={SPEEDS.length - 1} value={speed} onChange={e => setSpeed(Number(e.target.value))} aria-label="Playback speed" /></label>
              </div>
              <p className="vz-msg" aria-live="polite">{frame.msg}</p>
              <div className="vz-body">
                <div className="vz-views" onTouchStart={e => { const t = e.touches[0]; touch.current = t ? { x: t.clientX, y: t.clientY } : null }} onTouchEnd={e => { const s = touch.current; const t = e.changedTouches[0]; touch.current = null; if (!s || !t) return; const dx = t.clientX - s.x; if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(t.clientY - s.y) * 1.5) return; setPlaying(false); setStep(v => clampStep(v + (dx < 0 ? 1 : -1), frames.length)) }}>{frame.views.map((v, i) => <FrameView key={i} v={v} />)}</div>
                <div className="vz-aside stack">
                  <pre className="vz-code" aria-label="Pseudocode">{algo!.code.map((l, i) => <div key={i} className={i === frame.line ? 'hl' : undefined}>{l || ' '}</div>)}</pre>
                  {frame.vars && Object.keys(frame.vars).length > 0 && (
                    <table className="vz-vars"><caption className="meta">Variables</caption><tbody>{Object.entries(frame.vars).map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{typeof v === 'string' ? v : JSON.stringify(v)}</td></tr>)}</tbody></table>
                  )}
                  {algo!.problems.length > 0 && <div className="card"><p className="meta">Practice with</p><ul className="small">{algo!.problems.map(p => <li key={p}>{p}</li>)}</ul></div>}
                </div>
              </div>
              <p className="meta">Keys: ← → step · Space play · Home / End</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
