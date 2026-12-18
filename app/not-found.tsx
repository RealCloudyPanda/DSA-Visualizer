import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="section narrow empty stack">
      <p className="meta">404</p>
      <h1>Nothing on this page tonight</h1>
      <p className="meta">The link may be old or mistyped. Old visualizer links now live under the visualizer.</p>
      <div className="row"><Link className="btn primary" href="/">Roadmaps</Link><Link className="btn ghost" href="/questions">Questions</Link><Link className="btn ghost" href="/visualizer">Visualizer</Link></div>
    </div>
  )
}
