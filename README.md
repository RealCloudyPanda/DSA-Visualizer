# Nightshift

After-hours interview prep for software, ML, AI and quant roles. You practice through exercises: pick a roadmap, solve one question at a time, explain your answer, test the edge cases and score yourself honestly. It also includes the 52 step-through algorithm visualizers from the original DSA Visualizer.

**Live (legacy visualizer):** https://realcloudypanda.github.io/DSA-Visualizer/

| Desktop | Phone |
|---|---|
| ![Home](docs/screenshots/desktop-home.png) | ![Home](docs/screenshots/mobile-home.png) |
| ![Roadmap](docs/screenshots/desktop-roadmap.png) | ![Reader](docs/screenshots/mobile-reader.png) |
| ![Reader](docs/screenshots/desktop-reader.png) | ![Questions](docs/screenshots/mobile-questions.png) |
| ![Visualizer](docs/screenshots/desktop-visualizer.png) | ![Mock](docs/screenshots/mobile-mock.png) |

All screenshots are in [docs/screenshots](docs/screenshots), captured at 1440 px and 390 px wide.

## What is inside

- **Roadmaps (home).** 37 roadmaps: essentials, topic tracks, ML, AI, quant, system design, behavioral, mock assessments and 15 company practice selections. Each has a stage diagram (React Flow) and a list view. "Tonight's practice" starts first-time visitors on essentials and returns everyone else to their next unsolved question.
- **Questions.** 208 questions, with filters for format, topic, status, roadmap and search. Filters live in the URL, and results page in groups of 40.
- **Reader.**
  - Hints appear only on request, and the self-check stays collapsed until you open it.
  - Notes, bookmark, status, add to roadmap, and next question.
  - LeetCode problems open on LeetCode in a new tab. Each question links to a NeetCode or YouTube walkthrough search.
  - Code questions get a plain-text scratchpad. Design, behavioral, trivia and AI-assisted questions get structured worksheets.
- **Patterns.** Original templates for each pattern: when to reach for it, the invariant, a skeleton and pitfalls.
- **Your roadmaps.** A full editor: create from a template, copy, or import. You can rename items, reorder them by drag and drop or the keyboard, move them between sections, mark sections optional, undo and redo, export and import JSON, and archive or delete. Roadmaps sync to the server when it is enabled, with conflict handling. Offline edits stay on the device and sync when the connection returns.
- **Mock assessments.** Two problems and a 70-minute timer, with a warning at 5 minutes. When time runs out the attempt freezes as a read-only snapshot, and only then do the checks and rubric unlock. An untimed practice mode is also available.
- **Rubric.** Each criterion scores 0 to 2. A pass needs at least 6 of 8 with no zero on a gating criterion. You pick a revisit in 1, 3 or 7 days.
- **AI drill.** AI-assisted questions come with an inert code fixture to review. Nothing calls a model.
- **Visualizer.** 52 algorithms with play, step, scrub and speed controls, swipe to step on touch screens, highlighted code, live variables, custom input, and shareable links that open at a given step. The old `#id` links still work.
- **Settings.**
  - Toggle server sync, set ambient volume, step sounds and motion.
  - Check storage health, export all data, import data from the legacy app, or erase local data.

## Stack

Next.js 16 (App Router), React 19, TypeScript, tRPC 11 with zod, TanStack Query, Drizzle on Postgres or PGlite, React Flow, GSAP, Motion, Lenis, Vitest and Playwright.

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
| `NIGHTSHIFT_PGLITE_DIR` | Where PGlite stores its data. If it is unset, the data lives in memory. |

## Measured performance

Lighthouse 12, mobile preset (simulated 150 ms RTT, 1.6 Mbps down, 4× CPU slowdown), against `next start` on a local production build. Each row is the median of three runs.

| Page | Score | LCP | TBT | CLS |
|---|---|---|---|---|
| `/` | 92 | 3.3 s | 24 ms | 0 |
| `/questions` | 90 | 3.5 s | 119 ms | 0 |
| `/questions/two-sum` | 95 | 2.8 s | 59 ms | 0 |
| `/roadmaps/google` | 89 | 2.8 s | 323 ms | 0 |
| `/visualizer` | 95 | 3.0 s | 27 ms | 0 |

Against the kit budgets:

- **CLS ≤ 0.1 and TBT ≤ 200 ms** are met everywhere except TBT on the React Flow roadmap pages.
- **LCP ≤ 2.5 s is missed** on every page. Most of the time goes to render delay under the 4× CPU slowdown; unthrottled desktop LCP is under 200 ms.
- **Initial JS ≤ 170 KB is missed.** Home ships about 215 KB compressed. React DOM, the Next runtime and zod account for most of it. GSAP and Lenis load after first paint, and the simulators are not part of the home bundle (an e2e test checks this).
- `/questions` renders its list on the client because the URL filters read `useSearchParams`, so its LCP waits for hydration.

## Hosting

GitHub Pages serves the legacy Vite visualizer. `deploy.yml` builds it with `npm run legacy:build`, so Pages keeps working whatever happens to the Next.js app. Nightshift needs a Node host because of tRPC and the database (Vercel, Fly or any `next start` host). The `CI` workflow runs these steps on the `nightshift` branch and on pull requests:

- kit validation
- lint and typecheck
- unit tests
- build
- Playwright

## Limitations

- **Art.** No image-generation key was available, so the illustrations are the original assets from the kit. No new art was generated.
- **Video links** are YouTube or NeetCode search links, not hand-picked videos.
- **No code runs.** Scratchpads are plain text and nothing grades your solution. The app never claims a test passed.
- **Scores are your own.** Rubric scores come from you, and self-checks are a standard to compare against, not an answer key.
- **Progress is stored per device** in localStorage (`ns:v1:` keys). Only your roadmaps sync to the server, and only when sync is enabled. Use Settings › Export to back up your data.
- **Company roadmaps** are practice selections based on dated public research notes, not known live interview questions. Each page shows why the company is listed, with the source and date of its pay data.
- **The visualize button** only appears on questions with a verified visualizer mapping.

## Credits

The code was written with Claude Opus 5.5. The design was a collaboration with Astra 6.3. Problems link to LeetCode. Walkthrough links search NeetCode and YouTube. Nightshift is not affiliated with LeetCode, NeetCode or AlgoMonster.
