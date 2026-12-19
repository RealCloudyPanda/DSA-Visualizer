import Link from 'next/link'

const tracks = [
  ['coding-2027', '2027 coding track'],
  ['mock-assessments', 'Timed assessments'],
  ['behavioral-stories', 'Behavioral'],
  ['ai-with-review', 'AI-assisted rounds'],
] as const

export function Choices() {
  return (
    <nav className="wrap practice-links" aria-label="Practice shortcuts">
      {tracks.map(([id, title]) => <Link key={id} href={'/roadmaps/' + id}>{title}</Link>)}
      <Link href="/roadmaps/new#assistant">Plan with AI</Link>
    </nav>
  )
}
