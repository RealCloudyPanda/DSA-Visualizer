'use client'

import { useEffect, useState } from 'react'
import { useCopy } from './question/useCopy'
import type { QuestionMeta } from '@/lib/catalog/types'

type LocalModel = {
  availability: () => Promise<string>
  create: () => Promise<{ prompt: (text: string) => Promise<string>; destroy: () => void }>
}

function LocalAssistant({ prompt, onReply }: { prompt: string; onReply?: (value: string) => void }) {
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const model = (globalThis as typeof globalThis & { LanguageModel?: LocalModel }).LanguageModel
  useEffect(() => {
    model?.availability().then(status => setReady(status === 'available')).catch(() => {})
  }, [model])
  if (!ready || !model) return null

  async function generate() {
    if (!model) return
    setBusy(true)
    setFeedback('')
    try {
      const session = await model.create()
      try {
        const reply = await session.prompt(onReply ? prompt : prompt + '\nMy answer: ' + answer + '\nGive concise feedback on this answer and ask one follow-up.')
        if (onReply) onReply(reply)
        else setFeedback(reply)
      } finally { session.destroy() }
    } catch { setFeedback('Local generation failed. Try a shorter answer or copy the prompt to your assistant.') }
    finally { setBusy(false) }
  }

  return <div className="stack">
    {!onReply && <label>Answer for local review<textarea className="textarea" value={answer} onChange={e => setAnswer(e.target.value)} /></label>}
    <button className="btn" disabled={busy || (!onReply && !answer.trim())} onClick={generate}>
      {busy ? 'Working on device…' : onReply ? 'Generate plan on device' : 'Review answer on device'}
    </button>
    <p className="small">Uses your browser’s installed model. Check its suggestions before relying on them.</p>
    {feedback && <p role="status">{feedback}</p>}
  </div>
}

export function Assistant({ prompt, onReply }: { prompt: string; onReply?: (value: string) => void }) {
  const { copy, label, state } = useCopy()
  return (
    <div className="stack">
      <LocalAssistant prompt={prompt} onReply={onReply} />
      <p className="small">Copy the prompt and paste it into your own assistant. Sign in there. Nightshift sends nothing automatically.</p>
      <details open={state === 'failed'}><summary>Preview prompt</summary><pre>{prompt}</pre></details>
      <div className="row">
        <button className="btn" type="button" onClick={() => copy(prompt)}>{state === 'idle' ? 'Copy prompt' : label}</button>
        <a href="https://chatgpt.com/codex" target="_blank" rel="noopener noreferrer">Codex ↗</a>
        <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Claude ↗</a>
        <a href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">Gemini ↗</a>
      </div>
    </div>
  )
}

export function Interview({ q }: { q: QuestionMeta }) {
  const [step, setStep] = useState(0)
  const [message, setMessage] = useState('')
  const questions = q.format === 'Behavioral'
    ? [q.prompt, 'What was your personal responsibility?', 'What alternatives did you consider?', 'How did you measure the outcome?', 'What would you change now?']
    : [q.title + '. ' + q.prompt, 'What assumptions should we clarify before you start?', 'Walk me through your approach and one alternative.', 'Trace the smallest example that could break it.', 'What is the most expensive step? How would you improve it?']
  const current = questions[step]!
  const stop = () => window.speechSynthesis?.cancel()
  useEffect(() => stop, [])
  function speak() {
    if (!window.speechSynthesis) return setMessage('Speech is unavailable. Follow the written prompts below.')
    stop()
    const voice = new SpeechSynthesisUtterance(current)
    voice.lang = 'en-US'
    voice.onerror = e => { if (!['interrupted', 'canceled'].includes(e.error)) setMessage('Speech failed. Check your device voice settings.') }
    setMessage('')
    window.speechSynthesis.speak(voice)
  }
  return (
    <details className="assist" onToggle={e => { if (!e.currentTarget.open) stop() }}>
      <summary>Practice with an interviewer</summary>
      <div className="stack">
        <p className="small">Answer aloud or use your workspace. Your browser reads the prompt. No microphone is used.</p>
        <p aria-live="polite">{step + 1} / {questions.length} · {current}</p>
        <div className="row">
          <button className="btn" onClick={speak}>Read aloud</button>
          <button className="btn" onClick={stop}>Stop voice</button>
          <button className="btn" onClick={() => { stop(); setStep((step + 1) % questions.length) }}>{step === questions.length - 1 ? 'Restart round' : 'Next prompt'}</button>
        </div>
        {message && <p role="status">{message}</p>}
        <h3>Ask for follow-up questions</h3>
        <Assistant prompt={['Act as my interviewer for this practice exercise. Ask one question at a time and wait for my response. Probe my reasoning without revealing a solution. At the end, give feedback with one concrete improvement.', q.title, q.prompt, q.url].filter(Boolean).join('\n')} />
      </div>
    </details>
  )
}
