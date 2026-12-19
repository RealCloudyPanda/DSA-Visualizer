import Link from 'next/link'

export const metadata = { title: 'Privacy' }

export default function Privacy() {
  return <article className="wrap section narrow stack policy">
    <h1>Privacy</h1>
    <p>Updated December 19, 2026. You can practice without an account. Nightshift has no advertising or tracking pixels.</p>
    <h2>On this device</h2>
    <p>Your browser stores preferences, practice history, notes, drafts, assessments, custom roadmaps and the last repository you used. Anyone using the same browser profile may see them. Export or erase local data in <Link href="/settings">Settings</Link>. Signing out leaves this data in place.</p>
    <h2>Optional cloud storage</h2>
    <p>Guest sync sends custom roadmap names, descriptions, sections, question IDs, revisions and timestamps to the server. A signed cookie identifies the browser for up to a year. Turning sync off stops future uploads. Erase local data in Settings also deletes copies and history synced from this browser. Clearing browser data some other way disconnects you from those copies without deleting them.</p>
    <p>When enabled, Google or GitHub sign-in shares your provider identity and profile information such as email and display name with Neon Auth. Session cookies keep you signed in. The <Link href="/account">Account</Link> page lets you back up, restore and delete individual roadmap snapshots, or delete all of them at once. Guest sync and account backups are separate. Copies persist until deleted or the service is retired. Infrastructure backups may retain deleted records temporarily.</p>
    <h2>Publishing and interview practice</h2>
    <p>When you confirm a commit, your browser sends the answer, destination and fine-grained access token directly to GitHub. Nightshift does not store the token. Check repository visibility before publishing. Deleting your local draft does not remove commits or copies from GitHub.</p>
    <p>Optional on-device generation uses an already installed browser model. External assistant prompts are copied to your clipboard. Only paste information you want the provider to process. Read aloud uses your device’s speech service, which may process prompts remotely. Nightshift does not record your voice. External exercises and videos open on other sites with their own privacy policies.</p>
    <h2>Hosting and requests</h2>
    <p>Vercel processes requests including IP address, browser details and page URLs to serve and secure the site. Neon hosts the configured database in the United States. Service providers may retain operational logs. Avoid personal details in searches, code and roadmap descriptions.</p>
    <p>For access, correction or deletion requests, <a href="https://github.com/RealCloudyPanda" rel="noopener noreferrer">contact the project maintainer</a> privately. Never post credentials, cookies, private answers or identifying details in a public issue.</p>
    <p>Nightshift is independent of the companies and learning platforms mentioned. Practice sets are unofficial. Publish only material you have permission to share. Use of the site is covered by the <Link href="/terms">terms of use</Link>.</p>
  </article>
}
