'use client'

import { useEffect, useRef, useState } from 'react'
import { prefsStore } from '@/lib/store/session'

type State = 'idle' | 'loading' | 'playing' | 'paused' | 'blocked' | 'error'

export function AudioIsland() {
  const ref = useRef<HTMLAudioElement>(null)
  const prefs = prefsStore.use()
  const [state, setState] = useState<State>('idle')

  useEffect(() => { if (ref.current) ref.current.volume = prefs.volume }, [prefs.volume])

  const toggle = async () => {
    const el = ref.current
    if (!el) return
    if (!el.paused) { el.pause(); return }
    setState('loading')
    try { await el.play() } catch (e) { setState(e instanceof DOMException && e.name === 'NotAllowedError' ? 'blocked' : 'error') }
  }

  const playing = state === 'playing'
  const label = state === 'blocked' ? 'Playback blocked. Tap again.' : state === 'error' ? 'Audio unavailable' : state === 'loading' ? 'Loading' : playing ? 'After Hours' : 'Ambient'

  return (
    <div className="audio" data-state={state}>
      <audio ref={ref} src="/after-hours.mp3" preload="none" loop onPlay={() => setState('playing')} onPause={() => setState('paused')} onError={() => setState('error')} />
      <button type="button" className="btn icon sm ghost" onClick={toggle} aria-pressed={playing} aria-label={playing ? 'Pause ambient audio' : 'Play ambient audio'}>
        <span className={`eq ${playing ? 'on' : ''}`} aria-hidden="true"><i /><i /><i /></span>
      </button>
      <span className="audio-label" aria-live="polite">{label}</span>
      <input
        className="vol"
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={prefs.volume}
        aria-label="Ambient volume"
        onChange={e => { const volume = Number(e.target.value); prefsStore.set(p => ({ ...p, volume })) }}
      />
    </div>
  )
}
