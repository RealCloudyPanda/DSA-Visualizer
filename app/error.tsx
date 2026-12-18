'use client'

import Link from 'next/link'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="section narrow empty stack" role="alert">
      <h1>Something broke on this page</h1>
      <p className="meta">Your progress is stored in this browser and was not affected.</p>
      <div className="row"><button type="button" className="btn primary" onClick={reset}>Try again</button><Link className="btn ghost" href="/">Back to roadmaps</Link></div>
    </div>
  )
}
