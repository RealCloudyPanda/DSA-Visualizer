import Link from 'next/link'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap row">
        <span>Nightshift. Interview prep by solving problems. Progress stays on this device unless you turn on sync.</span>
        <span className="row">
          <Link href="/visualizer">Visualizers</Link>
          <Link href="/settings">Settings</Link>
        </span>
      </div>
    </footer>
  )
}
