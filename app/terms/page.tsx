import Link from 'next/link'

export const metadata = { title: 'Terms' }

export default function Terms() {
  return <article className="wrap section narrow stack policy">
    <h1>Terms of use</h1>
    <p>Updated December 19, 2026. By using Nightshift you agree to these terms. If you do not agree, do not use the site.</p>
    <h2>What Nightshift is</h2>
    <p>Nightshift is a free, independent study tool for technical interviews. Problem lists, company tracks, assessments and interview rounds are original practice material. They are not provided, endorsed or reviewed by any employer or learning platform, and they do not predict the questions you will be asked. Company names identify the employers a track was written for and remain the property of their owners.</p>
    <h2>Your content</h2>
    <p>Notes, drafts, answers and roadmaps you create stay yours. Nightshift stores them in your browser, and on its servers only when you turn on sync or back up a roadmap while signed in. You are responsible for what you publish to GitHub or paste into an outside assistant. Do not publish material you are not allowed to share, such as questions from a live assessment covered by a confidentiality agreement.</p>
    <h2>Acceptable use</h2>
    <p>Do not attack, overload or scrape the service, try to access another person&apos;s data, or use it to store unlawful content. Accounts that do may be removed.</p>
    <h2>Outside services</h2>
    <p>Sign-in is handled by Google or GitHub through Neon Auth. Videos, practice links and assistants open on other sites under their own terms. Nightshift never asks for your passwords or AI subscription credentials.</p>
    <h2>No warranty</h2>
    <p>The service is provided as is, without warranties of any kind. Practice content may contain mistakes. Nightshift may change or end features, and may delete server copies when the service is retired, so keep exports of anything important. To the extent the law allows, the maintainers are not liable for losses arising from use of the site.</p>
    <h2>Changes</h2>
    <p>These terms may be updated. The date above shows the latest version. See the <Link href="/privacy">privacy notice</Link> for how data is handled.</p>
  </article>
}
