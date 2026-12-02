# Property-based testing: trial 5 (The Flickering Lantern)

Source: `src/domain/__tests__/lantern.pbt.test.ts`, run through `checkProperty`. Spec: `.kiro/specs/08-trial-tell-whats-wrong/`. Snapshot: `4f2331250af05f037bcc915f73796ddbc1d01ae3` (2026-11-30 audit; draft assembled by pi).

The generator mixes arrays of up to 40 events with a seeded entrance and up to 40 whole point/card attempts. Attempts include a flickering or steady part, right/wrong/non-card looks, next, noise and sometimes time up/restart/leave. `inLantern` enters trial 5; `anywhere` also allows sequences that never enter it. Noise includes trials 1–4, language, movement and ticks, not trial 6 events.

| id | property | generator | result |
|---|---|---|---|
| INV-1, INV-2 | `phase` is `title`, `trial` or `over`; `trial` is a non-negative integer | `anywhere` | holds (CI) |
| INV-3, INV-4 | no mutation of deep-frozen input; deterministic replay | `anywhere` | holds (CI) |
| INV-54 | seeded wish/fault/brought lamp; rounds advance only after lit; wish and fault change | `inLantern`; separate seed/start/span property | holds (CI) |
| INV-55 | until lit, exactly the fault part differs and flickers | `inLantern` | holds (CI) |
| INV-56 | a tap only points: fault opens cards, steady part notes fine, no look/run changes | `inLantern` | holds (CI) |
| INV-57 | a valid fix changes exactly the pointed part to the sent look; right lights, wrong still flickers | `inLantern` | holds (CI) |
| INV-58 | a fix scores once; a wrong card only ends the streak | `inLantern`, steps touching trial 5 | holds (CI) |
| INV-59 | lit result stays until next; early next does nothing, otherwise advances one round | `inLantern` | holds (CI) |
| INV-60 | trial 5 events are isolated; the other trials' state stays initial in trial 5 | `anywhere` | holds (CI) |
| INV-61, INV-62 | leave resets trial/run and keeps best; start begins a fresh seeded run only where allowed | `inLantern` | holds (CI) |
| INV-15, INV-16, INV-17 | bounded clock, score increases only on a right card, time up and end-screen guards | `inLantern` (clock/score restricted to steps touching trial 5) | holds (CI) |

- “holds (CI)” means passed in the observed run, not a proof over all sequences. [HEAD CI 46271327511](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46271327511), `test`: this file **19 tests passed**; the full suite **1,389 tests / 64 files passed**. `FC_RUNS=100`; ordinary fast-check seed: **unverified** (not printed or fixed). Counts include generator-reach tests, not just invariant assertions.
- [Nightly 46173770862](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46173770862), 2026-11-28 UTC, SHA `0974844fb783dea654f3f5dd8db0b3c4aa7702c5`: this file **19 passed**, all PBT files **115 tests / 6 files passed**, `FC_RUNS=2000`, `FC_SEED=963899482` (`pbt-deep` log). This is not a nightly run on the audited HEAD.
- `vitest.setup.ts` configures runs/seed; `support/pbt.ts` replays matching regressions before the ordinary assertion. `numRuns` applies per assertion, not per file. Generator-reach checks separately sample **600 sequences, seed 5**; this is not the CI seed above.
- [Tasks 2.1, 3.1, 8.1](../../../.kiro/specs/08-trial-tell-whats-wrong/tasks.md) record **19 tests** in this PBT file, **1,204 total tests / 53 files**, and the complementary **4,996-state** model (`lantern.model.test.ts`) with **8 deliberate breaks**. The first generator did not reach round 6; more right cards and next events fixed its reach. These are authoring records, not reruns for this draft.
- The recorded regression `lantern-score-only-goes-up-on-a-right-card` has seed **661011412**, path **`24:0:3:3:2:4:4:5:6:5:6:5:4:6:5:5`** (`support/pbt-regressions.json`). It left trial 5 and scored in trial 4. [PR #81](https://github.com/watany-dev/wisp-and-lantern/pull/81) restricts INV-15, INV-16 and INV-58 to steps starting or ending in trial 5, with analogous corrections for trials 2–4. This fixes what the properties judge, not a demonstrated gameplay defect. The successful suite includes the helper's regression replay; no isolated replay was performed for this draft, and no entry was added.
- A later smoke failure was separate from PBT: [PR #90](https://github.com/watany-dev/wisp-and-lantern/pull/90) makes the roof comparison wait for the intended points/sparks flourish to finish. It does not change a game rule or an invariant. The current HEAD CI `smoke` reports **83 passed** across the whole game.
- Real-phone/child playtests: not established by these automated results; not performed for this draft. See [the ledger](../../kiro-evidence.md) for provenance and limits.

Spec sources: [requirements, invariant table](../../../.kiro/specs/08-trial-tell-whats-wrong/requirements.md), [design, invariant scope and test plan](../../../.kiro/specs/08-trial-tell-whats-wrong/design.md), and `.kiro/steering/domain-invariants.md`, read at the snapshot above.
