'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { AudioIsland } from './AudioIsland'

const NAV = [
  { href: '/', label: 'Roadmaps', match: (p: string) => p === '/' || p.startsWith('/roadmaps') },
  { href: '/questions', label: 'Questions', match: (p: string) => p.startsWith('/questions') },
  { href: '/patterns', label: 'Patterns', match: (p: string) => p.startsWith('/patterns') },
]

export function Header() {
  const pathname = usePathname() ?? '/'
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label="Nightshift home">
          <Image src="/nightshift.png" alt="" width={28} height={28} priority />
          <span>Nightshift</span>
        </Link>
        <nav aria-label="Primary" className="nav">
          {NAV.map(n => (
            <Link key={n.href} href={n.href} className="nav-link" aria-current={n.match(pathname) ? 'page' : undefined}>{n.label}</Link>
          ))}
        </nav>
        <AudioIsland />
        <Link className="account-link" href="/account" aria-label="Account"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 6 0 0 1 16 0v1"/></svg></Link>
      </div>
    </header>
  )
}
