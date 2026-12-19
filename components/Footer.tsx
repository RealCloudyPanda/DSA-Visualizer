import Link from 'next/link'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap row">
        <span>Nightshift · Interview practice</span>
        <span className="row">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/account">Account</Link>
          <Link href="/visualizer">Visualizers</Link>
          <Link href="/settings">Settings</Link>
        </span>
      </div>
    </footer>
  )
}
