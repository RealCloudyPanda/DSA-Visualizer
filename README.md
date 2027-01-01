# Nightshift

After-hours interview prep for software, ML, AI and quant roles. You practice through exercises: pick a roadmap, solve one question at a time, explain your answer, test the edge cases and score yourself honestly. It also includes the 52 step-through algorithm visualizers from the original DSA Visualizer.

**Live app:** https://nightshift-smoky.vercel.app

**Legacy visualizer:** https://realcloudypanda.github.io/DSA-Visualizer/

| Desktop | Phone |
|---|---|
| ![Home](docs/screenshots/desktop-home.png) | ![Home](docs/screenshots/mobile-home.png) |
| ![Roadmap](docs/screenshots/desktop-roadmap.png) | ![Reader](docs/screenshots/mobile-reader.png) |
| ![Reader](docs/screenshots/desktop-reader.png) | ![Questions](docs/screenshots/mobile-questions.png) |
| ![Visualizer](docs/screenshots/desktop-visualizer.png) | ![Mock](docs/screenshots/mobile-mock.png) |

All screenshots are in [docs/screenshots](docs/screenshots), captured at 1440 px and 390 px wide.

## What is inside

- **Roadmaps (home).** 38 roadmaps: essentials, topic tracks, ML, AI, quant, system design, behavioral, mock assessments and 15 company practice selections. Each has a stage diagram (React Flow) and a list view. "Tonight's practice" starts first-time visitors on essentials and returns everyone else to their next unsolved question.
- **Questions.** 268 questions, with filters for format, topic, status, roadmap and search. Filters live in the URL, and results page in groups of 40.
- **Reader.**
  - Hints appear only on request, and the self-check stays collapsed until you open it.
  - Notes, bookmark, status, add to roadmap, and next question.
  - LeetCode problems open on LeetCode in a new tab. Eleven questions link to verified NeetCode videos. Others offer YouTube search.
  - Code questions get a plain-text scratchpad. Design, behavioral, trivia and AI-assisted questions get structured worksheets.
- **Patterns.** Original templates for each pattern: when to reach for it, the invariant, a skeleton and pitfalls.
- **Your roadmaps.** A full editor: create from a template, copy, or import. You can rename items, reorder them by drag and drop or the keyboard, move them between sections, mark sections optional, undo and redo, export and import JSON, and archive or delete. Roadmaps sync to the server when it is enabled, with conflict handling. Offline edits stay on the device and sync when the connection returns.
- **Mock assessments.** Two problems and a 70-minute timer, with a warning at 5 minutes. When time runs out the attempt freezes as a read-only snapshot, and only then do the checks and rubric unlock. An untimed practice mode is also available.
- **Rubric.** Each criterion scores 0 to 2. A pass needs at least 6 of 8 with no zero on a gating criterion. You pick a revisit in 1, 3 or 7 days.
- **Interview practice.** The 2027 track has 160 coding exercises. Each company has an independent 70-minute simulation. The reader offers spoken questions using browser speech and optional on-device feedback. AI-assisted exercises also retain the original code-review fixtures.
- **Assistant workflows.** Use a ready browser model or move a prompt into Codex, Claude or Gemini yourself. Validate returned roadmap JSON before opening it in the editor. Nightshift never signs into an AI subscription.
- **Accounts and publishing.** Neon Auth supports Google and GitHub. Account backups are explicit snapshots. A separate GitHub action commits the current code draft to your repository after confirmation. See [launch notes](docs/HANDOFF.md).
- **Visualizer.** 52 algorithms with play, step, scrub and speed controls, swipe to step on touch screens, highlighted code, live variables, custom input, and shareable links that open at a given step. The old `#id` links still work.
- **Settings.**
  - Toggle server sync, set ambient volume, step sounds and motion.
  - Check storage health, export all data, import data from the legacy app, or erase local data.

## Stack

Next.js 16 (App Router), React 19, TypeScript, tRPC 11 with zod, TanStack Query, Drizzle on Postgres or PGlite, React Flow, CSS animations, Vitest and Playwright.

The design is a dark "silk" UI with the palette `#0C0E19 #191D2B #342255 #82E1FF #F1F5FF #BFC9DF`. It is fully responsive, and every animation respects reduced motion, either from the system setting or from the setting in the app.

## Commands

```bash
npm install
npm run dev               # http://localhost:3000
npm run build && npm start
npm run lint
npm run typecheck
npm test                  # vitest: unit and API integration
npm run e2e               # playwright, desktop 1440x900 and Pixel 7 390x844
SCREENSHOTS=1 npm run e2e -- screens   # regenerate docs/screenshots
npm run seed              # load kit data into the database
npm run db:migrate
npm run validate:kit      # check every question, roadmap and company reference
npm run manifest:check    # visualizer manifest is up to date
npm run legacy:dev        # original Vite visualizer
npm run legacy:build      # builds dist/ for GitHub Pages
```

## Environment

| Variable | Purpose |
|---|---|
| `NIGHTSHIFT_SESSION_SECRET` | Required in production for server sync. Must be at least 32 characters. It signs the anonymous guest cookie. Public catalog reads work without it. CI and Playwright use a throwaway value. |
| `DATABASE_URL` | Postgres for synced roadmaps. If it is unset, embedded PGlite is used. |
| `NIGHTSHIFT_PGLITE_DIR` | Where PGlite stores its data. Defaults to .data/pglite. An empty value uses memory. Use Postgres on ephemeral hosts. |
| `NEON_AUTH_BASE_URL` | Managed Neon Auth endpoint for the database branch. |
| `NEON_AUTH_COOKIE_SECRET` | Separate server-only random secret of at least 32 characters. |
| `NIGHTSHIFT_OAUTH_PROVIDERS` | Comma-separated enabled logins, e.g. github,google. Leave unset until configured. |

## Measured performance

See [verification and release notes](docs/HANDOFF.md). Questions are rendered on the server from URL filters. The roadmap diagram loads on demand.

## Hosting

GitHub Pages serves the legacy Vite visualizer. `deploy.yml` builds it with `npm run legacy:build`, so Pages keeps working whatever happens to the Next.js app. Nightshift needs a Node host because of tRPC and the database (Vercel, Fly or any `next start` host). The `CI` workflow runs these steps on the `nightshift` branch and on pull requests:

- kit validation
- lint and typecheck
- unit tests
- build
- Playwright

## Limitations

- **No code runs.** Scratchpads are plain text and nothing grades your solution. The app never claims a test passed.
- **Scores are your own.** Rubric scores come from you, and self-checks are a standard to compare against, not an answer key.
- **Progress is stored per device** in localStorage (`ns:v1:` keys). Only your roadmaps sync to the server, and only when sync is enabled. Use Settings › Export to back up your data.
- **Company roadmaps** are practice selections based on dated public research notes, not known live interview questions. Each page shows why the company is listed, with the source and date of its pay data.
- **The visualize button** only appears on questions with a verified visualizer mapping.

## Credits

The studio illustration was adapted from the supplied kit and portrait reference using ImageGen. See [artwork notes](docs/ARTWORK.md). Problem statements stay on LeetCode. Video links credit their creators. Nightshift is independent of LeetCode, NeetCode, AlgoMonster and the employers mentioned.
