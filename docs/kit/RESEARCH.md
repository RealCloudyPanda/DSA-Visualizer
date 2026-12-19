# Interview preparation for 2027

Research cutoff 18 December 2026. This is a planning recommendation for US early-career roles. No public bank covers every future question.

## Keep NeetCode 150 as a pattern reference

[NeetCode 150](https://neetcode.io/practice/practice/neetcode150) expands Blind 75 and shows 28 easy, 101 medium and 21 hard problems. Its strongest use is repeated recognition and implementation. A correct sliding window is still useful in a streaming screen. A candidate also needs to reason about equal timestamps, late data, tests and memory. A count of solved problems does not measure those skills.

| Decision | Product effect |
| --- | --- |
| Keep | Hashing, pointers, windows, stacks, search, lists, trees, heaps, tries, graphs, backtracking, DP, intervals, greedy reasoning, bits and math all have a place. |
| Rebalance | First 40 takes two problems per group. Pattern 100 takes five. Bring prefix sums, interval boundaries and stateful APIs forward. Use the final slot for a harder transfer task. There is deliberate overlap with classic lists. |
| Test transfer | Follow a heap median with OA6, LRU with TTL overwrites, topological sort with worker waves, or a prefix map with signed amounts. Ask which invariant breaks when a constraint changes. |
| Add | Debugging, SQL, networking, Git, shell, object design, concurrency, system design, behavioral storytelling, and independent review of generated code. |
| Specialize | Quant probability, GPU kernels, autodiff, retrieval and model evaluation belong on relevant branches. Avoid making every frontend candidate study CUDA or every SWE candidate practice trading puzzles. |

Start with New grad essentials. If the candidate struggles to derive or explain solutions, work through First 40. Otherwise pick weak Pattern 100 stages and go directly to one company and one role path. Use a fresh timed pair before repeating a known question. Revisit a failed problem without notes after 24 hours. A useful exit check is two unfamiliar tasks under time, a tested edge case for each, one trade-off defended aloud and one detailed project discussion. These are coaching choices, not hiring thresholds.

## What was checked

- [liquidslr company lists](https://github.com/liquidslr/leetcode-company-wise-problems) identifies an October 20, 2025 snapshot. Reviewed Google’s Thirty Days CSV and sampled up to the first 64 data rows of each selected company’s 5. All.csv via GitHub. Matched exact LeetCode URL slugs against the four recommended company exercises. 57 of 60 placements matched. Multiple companies may reference the same problem. Unmatched picks are editorial and absence from the sample proves nothing. A frequency column is not the probability of being asked a question. Never position an old window as recent. See the per-company links in INDEX.md.
- [perixtar](https://github.com/perixtar/Tech-OA-Interview-Questions) is a changing index with dates, tags and outbound practice links, including multi-company design entries. Used it to identify exercise families like ledgers, quotas and scheduling. A posting date need not be an interview date. It is not employer confirmation. No gated questions or answers are bundled.
- [System Design Primer](https://github.com/donnemartin/system-design-primer) supports the staged requirements, architecture and bottleneck approach. [Chip Huyen’s ML interviews book](https://github.com/chiphuyen/ml-interviews-book) provides a second lens on quantitative and applied ML preparation. The seed uses original prompts, short answer checks and external LeetCode links. No upstream solution dumps.
- [Target repository](https://github.com/RealCloudyPanda/DSA-Visualizer) inspected through GitHub. The architecture notes are based on package.json, README, src/main.tsx, src/App.tsx, src/prefs.ts and vite.config.ts. No target branch was changed.
- [EverLuna](https://ai-camponion-em.vercel.app/) and [MausBot](https://mausbot.com/) were reviewed through their publicly accessible page content for hierarchy and product presentation. The illustration and palette follow the requested nighttime brief. This is an independent composition, with no claim of matching their live animation or exact layouts.

## Interview evidence and limits

| Evidence | How to use it |
| --- | --- |
| [Amazon university SDE OA](https://www.amazon.jobs/content/en/how-we-hire/university/sde-oa) | Coding and workstyles are distinct. The 70-minute mock length borrows the coding time budget. The two tasks and scoring are original. |
| [Meta AI pilot](https://www.linkedin.com/posts/meta_metacareers-interviewing-softwareengineering-activity-7386046074240737280-wnwA) | AI-enabled interviews have been piloted. Offer reducer review as an exercise. Confirm the actual invitation. |
| [Anthropic guidance](https://www.anthropic.com/candidate-ai-guidance) | Explicit permission matters. Keep AI tools disabled by default in ordinary mocks. |
| [Databricks backend guide](https://www.databricks.com/sites/default/files/2025-04/engineering-careers-site-interview-prep-april-2025-002.pdf) | Implementation, algorithms and systems are useful preparation. A general backend guide does not specify every graduate loop. |
| [Jane Street mock](https://www.janestreet.com/mock-interview/), [Two Sigma engineering](https://www.twosigma.com/careers/interviewing-for-software-engineering/), [Citadel campus](https://www.citadel.com/careers/career-perspectives/our-engineering-interview-process/) | Practice live implementation, clarification, data structures and trade-offs. Trading math is optional for SWE. |
| [OpenAI guide](https://openai.com/interview-guide/), [Google virtual guide](https://services.google.com/fh/files/misc/general_virtual_interviews_candidate_resource.pdf) | Use for process context. The model-serving and incremental scheduling cases are original role exercises. |

The remaining company choices use historical slug matches and editorial domain practice. No stage sequence, question, assessment duration or tool policy is represented as a confirmed future employer round.

## Compensation screen

Use the linked evidence in INDEX.md and data/compensation.json. $180,000 refers to estimated US entry-level total annual compensation including equity and bonuses, or a graduate base minimum already above the cutoff. First-year estimates may include nonrecurring pay. Levels are proxies and can include experienced hires. The [2025 Levels.fyi report](https://www.levels.fyi/2025/) is older aggregate evidence for four tracks. Treat those as provisional for a specific US location. Citadel’s graduate posting provides a base range. Values are rounded for selection, not comparable rankings.

The shortlist is selective. [Amazon SDE I](https://www.levels.fyi/companies/amazon/salaries/software-engineer/levels/sde-i?maxYoe=0&yoeChoice=custom) showed approximately $179k, so it was excluded under the stricter screen even though individual offers can exceed it. Omission is not a claim about a company’s pay. Recheck level, location, equity liquidity and recurring versus signing compensation before the 2027 cycle and quarterly thereafter. Retain the source, observation date and original basis when refreshing. Never auto-delete a saved plan based on a compensation change.
