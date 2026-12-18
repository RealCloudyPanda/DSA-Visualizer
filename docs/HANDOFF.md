# Nightshift release notes

Local branch nightshift, December 18, 2026. The hosted site and PR #1 still refer to the earlier build. The original home and video worktrees were preserved, including the uncommitted video browser test.

## Product and interface review

The deployed home page repeated its roadmap directory as six similar cards. Empty progress bars, uppercase role labels and a second empty state pushed company search below the first screen. The revised home keeps the illustrated Toronto desk and the next problem, gives direct links to common practice modes, and puts the searchable directory immediately after them on first visit. A shared problem no longer makes six unrelated plans appear under My roadmaps. Native scrolling and pointer behavior replace the custom effects. The roadmap list comes first and its diagram opens on request.

References include the supplied preview, [UX Planet](https://uxplanet.org/how-to-spot-ai-generated-design-697aaabe76c8) and [Paralect](https://www.paralect.com/blog/signs-of-ai-slop-in-design). See [artwork notes](ARTWORK.md) and [screenshots](screenshots).

- The 2027 track groups 160 problems by pattern, with early emphasis on short screens. It is an independent curriculum, with no prediction about upcoming hiring questions. The full catalog has 268 questions, 38 roadmaps and 15 company tracks.
- Company assessments pair the first two coding problems of each company track in the existing mock timer. Employers did not provide these assessments. The behavioral track has six exercises and spoken follow-ups.
- Eleven external video links were checked against YouTube metadata. Other exercises use search. No player is embedded.
- Where a browser model is already available, the new plan page can generate a draft and the question reader can request feedback. Elsewhere use the copy and paste workflow. Returned JSON must pass the same checks as a file import. No provider subscription tokens are exchanged. Read aloud uses browser speech. The app does not listen to candidates, run submissions or grade code.
- Publish answer sends only the selected scratchpad to GitHub on confirmation. The repository must exist. Use a short-lived fine-grained token limited to that repository with Contents write access. The browser remembers the repository, never the token. Existing files at the same path are updated on the default branch. There is no unattended sync.

## Accounts and deployment

The dedicated Nightshift Neon project is in AWS US East. Managed Auth was enabled and the app migrations applied. The Vercel production environment had a guest signing secret and PGlite setting but no DATABASE_URL or managed auth configuration at review time. No production credentials were changed.

For local development with an authenticated Neon CLI, run `./scripts/neon-dev.ps1 -ProjectId small-mud-60152657` in PowerShell. This targets the shared Nightshift database, injects values into the process environment and generates a temporary cookie secret. Use a separate development project ID for isolated experiments. The normal development command retains the local database fallback.

Before public sign-in:

1. Register production OAuth clients with Google and GitHub. Follow the [Neon provider setup](https://neon.com/docs/auth/guides/setup-oauth) for each callback URL. Shared Google credentials are for development. Check the exact trusted origin before changing domains.
2. Configure the server-only database and cookie settings listed in the README on the Node host. Enable only configured providers. The account page stays in guest mode without the required configuration. Keep the auth cookie secret separate from the guest signing secret.
3. Test callback, sign-out, backup, second-device restore and deletion with dedicated test accounts. Account snapshots and guest cookie sync have separate ownership. Erasing local storage does not erase cloud copies.
4. Provide a monitored private privacy contact and confirm retention, deletion, hosting region and consent disclosures for the actual audience. Review usage rights for supplied assets including the music, external links and company data before publication. No legal clearance is implied.
5. Run CI on the new branch head and smoke-test the intended deployment before considering a merge. GitHub Pages continues to serve the legacy app only.

## Local verification

Kit references, manifest, lint, typecheck, production build, Drizzle consistency check and production dependency audit passed. Vitest passed 70 tests. Playwright passed 66 cases across desktop and mobile, including 16 screenshot captures. Account ownership used mock identities with real PGlite storage. The local-model and GitHub write paths used test doubles. No live repository write or user sign-in was performed.

The local production server returned HTTP 200 for the account page and anonymous session endpoint with the dedicated Neon configuration. Google was available for development. Production provider callbacks remain unverified.

### Mobile lab results

Lighthouse 13.8.0 against a local production build. Each value is the median of three cold runs per route using simulated mobile throttling with 150 ms RTT, 1,638 Kbps throughput and 4× CPU slowdown. The stage diagram was closed. These are lab samples, not field data or measurements of the deployed site.

| Route | Score | LCP | TBT | CLS | Script transfer |
|---|---:|---:|---:|---:|---:|
| Home | 99 | 1.96 s | 21 ms | 0 | 266 KiB |
| Google roadmap | 100 | 0.77 s | 55 ms | 0 | 239 KiB |

Script transfer includes background prefetches observed by Lighthouse and exceeds the 170 KiB initial-route goal. The two largest React and Next.js chunks accounted for about 117 KiB on home. A later Zod chunk added about 31 KiB. Measure route prefetches separately before treating these totals as initial rendering cost. The WebP source is 167 KiB.
