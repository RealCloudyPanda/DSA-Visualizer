# Nightshift handoff

State of the `nightshift` branch on 2026-12-18. The brief is in `docs/kit/MASTER_PROMPT.md` and `docs/kit/ENGINEERING.md`.

## Finished slices

- [x] Kit data: 208 questions, 37 roadmaps, 15 company selections, validated by `npm run validate:kit`
- [x] Shell: header, mobile menu, skip link, footer, not-found page, reduced-motion setting
- [x] Home: Tonight's practice hero, roadmap switcher, roadmap tree, your roadmaps, ambient audio that waits for a click
- [x] Roadmap pages: React Flow stage diagram, list view, progress, company evidence panel with dated source
- [x] Questions browser: URL filters, search, paging
- [x] Question reader: hints on request, self-check, notes, status, bookmarks, video search link, worksheets, visualizer link where verified
- [x] Patterns page
- [x] Roadmap editor: templates, copy, import and export, drag and keyboard reorder, sections, undo and redo, archive and restore
- [x] Server sync over tRPC with a signed guest cookie, conflict handling, and an offline state that resyncs on reconnect
- [x] Mock assessments: 70-minute timer, warning, frozen snapshot, rubric, revisit scheduling, untimed mode
- [x] Visualizer: 52 algorithms, legacy hash links, step links, keyboard and swipe stepping
- [x] Settings: sync, sound, motion, storage health, export, legacy import, erase
- [x] Legacy Vite build still deploys to GitHub Pages
- [x] CI workflow: kit checks, lint, typecheck, unit, build, Playwright

## Verification (last run)

| Command | Result |
|---|---|
| `npm run validate:kit` | pass |
| `npm run manifest:check` | pass |
| `npm run lint` | pass |
| `npx tsc --noEmit` | pass |
| `npx vitest run` | 64 passed |
| `npm run build` | pass |
| `npx playwright test` | 38 passed, 16 screenshot tests skipped unless `SCREENSHOTS=1` |
| `SCREENSHOTS=1 npx playwright test --grep screens` | 16 passed |

Lighthouse results are in the README.

## Remaining gaps

- LCP is above 2.5 s and home initial JS is above 170 KB under the mobile Lighthouse preset. See the README for causes.
- React Flow roadmap pages have 323 ms TBT on throttled mobile.
- Video links are searches, not curated videos.
- No new illustrations. The kit art is used as is.
- Nightshift needs a Node host with `NIGHTSHIFT_SESSION_SECRET` set. Only the legacy visualizer is on Pages.
- Progress other than custom roadmaps stays on one device.
