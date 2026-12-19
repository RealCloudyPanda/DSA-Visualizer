# Implementation and verification

## Repository-specific migration

The inspected package uses Vite 5, React 18, TypeScript and npm. src/main.tsx mounts App and imports style.css. src/App.tsx eagerly loads ./algos/*.ts via import.meta.glob, derives IDs from filenames, and accesses location.hash when selecting an algorithm. src/prefs.ts reads and writes localStorage. vite.config.ts uses /DSA-Visualizer/. README describes 52 visualizers and GitHub Pages. Recheck the current checkout and inventory filenames before touching it.

1. Capture a baseline build and representative frame sequences. Preserve src/core, algos, Views, complexity and playback logic where compatible. Generate a typed manifest from the filenames with literal dynamic import functions, validate unique IDs, and separate lightweight metadata from implementations. Add a build-time freshness check. Avoid importing the full registry into the home bundle. Map questions using existing related links plus manually reviewed aliases. Never infer a working visualizer merely from title similarity.
2. Mount the simulator behind a client boundary only on demand. Move browser APIs to effects or user events. Scope legacy CSS and keyboard handlers so typing in notes does not advance the simulator. Test pause, seek, speed, keyboard, mobile swipe, input history and accessible focus. Preserve #id?in=...&step=... on the client, parse and validate once, bound step to frames and reject oversized inputs. Invalid hashes recover to the roadmap. Retain an alias for /DSA-Visualizer/ if the host supports it.
3. Original keys are prefs, inputs, learned and favs. Import once on the same origin after mount, validate, preserve originals, and write a namespaced migration marker only after success. Never translate a learned algorithm into solved questions. Different domains cannot read each other’s storage. Provide an export in the old app and import in the new app before retiring the old host. A static Pages build cannot provide a live tRPC runtime. Keep the Pages deployment intact until an approved Node-capable cutover. Document rollback.
4. Suggested modules are app/layout.tsx for the persistent audio island, app/page.tsx for Roadmaps, app/questions and app/roadmaps for routes, app/api/trpc/[trpc]/route.ts, server/routers, server/db, lib/catalog, components/practice and components/legacy. Keep data and views separate. Use a server caller for initial data and tRPC for interactive queries and mutations. Avoid redundant browser fetches on hydration.

## Saving and privacy

A concrete default is PostgreSQL with migrations and a local development container, plus local-first guest storage in IndexedDB. Allow preview and solo practice with no credentials. For server persistence issue a random, opaque, signed guest session via secure HttpOnly SameSite cookie and scope every private operation server-side. Document that clearing cookies loses guest access and that export is the portability path. Keep notes, code and AI transcripts local unless the user explicitly enables sync. Validate mutation origins, limit request sizes, reject unknown IDs and render imports as text. Do not execute user code in a web worker or server process.

| Entity | Fields or constraint |
| --- | --- |
| plan | id, owner, title, description, revision, archivedAt, updatedAt |
| section | id, planId, title, position, optional |
| entry | planId, sectionId, questionId, position. Unique plan/question and same-plan foreign keys |
| progress | owner, questionId, status, starred, nextReview, updatedAt. Unique owner/question |
| attempt | id, owner, questionId, planId?, startedAt, submittedAt, score?, mode, clientMutationId |
| mock | id, owner, questionIds, deadline, state, frozenAt. Store local drafts separately |
| operation | owner and mutation ID unique, resulting revision for retries |

Validate inputs with Zod. Procedures include catalog.list with bounded cursor, catalog.byId, plan.list/get/create/replace/duplicate/archive/restore/delete, progress.upsert, attempt.record and mock.start/finish. Derive owner from context only. Replace a plan in one transaction with expectedRevision. On conflict offer reload or save as copy. Retry the same operation ID without duplicating writes. Optimistically apply changes, queue offline mutations, debounce writes 350 ms, persist pending state locally, and surface failed saves. Import v1 as a new private copy after preview. Limit to 1 MiB, 100 sections, 1000 entries, 80-character names and known IDs. Report invalid fields with a path. See fixtures/my-plan.json.

## Speed targets to measure

Server-render the public shell and cache versioned catalog metadata. Keep progress and notes private and outside shared caches. Build the search index lazily on Questions. For this catalog simple normalized substring search is sufficient. Render in pages of 40. Load the editor, simulator, charts and audio only after explicit need. Use local system fonts, reserve image dimensions, prioritize only the hero and serve immutable hashed assets. No third-party font, analytics or background video blocking startup.

Target mobile p75 LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Aim for ≤170 KiB compressed initial route JS, ≤250 KiB hero, zero audio bytes before play, and under 100 ms for a warm filter update. These are proposed budgets. Run a production build, record compressed transfer sizes and median of three cold mobile Lighthouse runs including throttling settings. Use lab interaction traces as a proxy until field data exists. Identify costliest modules on a miss.

## Acceptance tests

- Validate all seed references, deterministic reseeding and no duplicate question IDs per plan. Check external slugs at release and flag redirect, login, premium and unavailable states. Never silently drop saved references.
- Guest starts Essentials, completes one item, reloads and resumes the next. Verify shared progress across two plans. A bookmarked item survives restart. Empty, unavailable and corrupt storage are handled.
- Create from scratch, copy a company plan, mix SQL, Git, behavioral and DSA. Move items using only keys. Undo removal, reload, export and reimport. Reject duplicate IDs, unsafe HTML and oversized input. Verify archive, restore and deletion leave history intact.
- Simulate two tabs saving stale revisions, a duplicate mutation, offline retry and a second owner guessing a plan ID. Assert no cross-owner access or lost update.
- Fake timers through a mock refresh, expired background tab and duplicate submission. Confirm checks stay hidden until review. Test AI fixture with pending ID 0, mismatched finish and matching finish.
- Verify an old hash with encoded input and step, malformed payload, migration run twice and a cross-origin export. Compare deterministic old and new outputs. Test no simulator JS on home.
- Exercise 375×812 and 1440×900, keyboard-only, reduced motion, 200% zoom, accessible names, focus return and contrast. Test audio play rejection, volume, route continuity and no initial media fetch.
- Run typecheck, lint, unit tests, integration tests, Playwright and production build. Record commands, results and remaining gaps in the repo README or a handoff file.
