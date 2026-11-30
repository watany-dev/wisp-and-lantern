# Property-based testing: trial 4 (The Listening Shadows)

Source: `src/domain/__tests__/shadows.pbt.test.ts`, run through `checkProperty`. Spec: `.kiro/specs/07-trial-keep-secrets/`. Snapshot: `4f2331250af05f037bcc915f73796ddbc1d01ae3` (2026-11-30 audit; draft assembled by pi).

The generator mixes arrays of up to 40 events with a seeded entrance and up to 30 whole decision attempts, sometimes ending with time up/restart/leave. `inShadows` enters trial 4; `anywhere` also allows sequences that never enter it. Noise includes trials 1–3, language, movement and ticks, not all later trial events.

| id | property | generator | result |
|---|---|---|---|
| INV-1, INV-2 | `phase` is `title`, `trial` or `over`; `trial` is a non-negative integer | `anywhere` | holds (CI) |
| INV-3, INV-4 | no mutation of deep-frozen input; deterministic replay | `anywhere` | holds (CI) |
| INV-46 | seeded item order, no consecutive repeat, no three of a kind in a row | `inShadows`; separate seed/start property | holds (CI) |
| INV-47 | key, address and password are secrets; candy, ball and flower are not; grading matches | `inShadows`, plus the item table | holds (CI) |
| INV-48 | only DecideItem while deciding records a choice, once, without changing seed/round | `inShadows` | holds (CI) |
| INV-49 | a decision scores once; a wrong one only ends the streak | `inShadows`, steps touching trial 4 | holds (CI) |
| INV-50 | decided result stays until next; early next does nothing, otherwise advances one round | `inShadows` | holds (CI) |
| INV-51 | trial 4 events are isolated; the other trials' state stays initial in trial 4 | `anywhere` | holds (CI) |
| INV-52, INV-53 | leave resets trial/run and keeps best; start begins a fresh seeded run only where allowed | `inShadows` | holds (CI) |
| INV-15, INV-16, INV-17 | bounded clock, score increases only on a right decision, time up and end-screen guards | `inShadows` (clock/score restricted to steps touching trial 4) | holds (CI) |

- “holds (CI)” means passed in the observed run, not a proof over all sequences. [HEAD CI 46271327511](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46271327511), `test`: this file **18 tests passed**; the full suite **1,389 tests / 64 files passed**. `FC_RUNS=100`; ordinary fast-check seed: **unverified** (not printed or fixed). Counts include generator-reach tests, not just invariant assertions.
- [Nightly 46173770862](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46173770862), 2026-11-28 UTC, SHA `0974844fb783dea654f3f5dd8db0b3c4aa7702c5`: this file **18 passed**, all PBT files **115 tests / 6 files passed**, `FC_RUNS=2000`, `FC_SEED=963899482` (`pbt-deep` log). This is not a nightly run on the audited HEAD.
- `vitest.setup.ts` configures runs/seed; `support/pbt.ts` replays matching regressions before the ordinary assertion. `numRuns` applies per assertion, not per file. Generator-reach checks separately sample **600 sequences, seed 5**; this is not the CI seed above.
- [Tasks 2.1, 3.1, 8.1](../../../.kiro/specs/07-trial-keep-secrets/tasks.md) record **18 tests** in this PBT file, **1,041 total tests / 47 files**, and the complementary **2,664-state** model (`shadows.model.test.ts`) with **8 deliberate breaks**. From every modeled state the title and end screen are reachable; fresh/next rounds are also checked without clock or leave. These are spec-07 authoring results, not today's full-suite count.
- [PR #81](https://github.com/watany-dev/wisp-and-lantern/pull/81) narrowed INV-15, INV-16 and INV-49 to steps starting or ending in trial 4: another trial's scoring was being judged as the shadows'. The current regression JSON has two entries (field and lantern), none named for shadows; no entry was added by this audit. Do not describe the scope correction as a demonstrated gameplay defect.
- Reviewer/kid-reader agent runs and real-phone/child playtests are not established by these results. The task record says the rubrics were applied by hand, not that those agents ran; no such test was performed for this draft. See [the ledger](../../kiro-evidence.md).

Spec sources: [requirements, invariant table](../../../.kiro/specs/07-trial-keep-secrets/requirements.md), [design, invariant scope and test plan](../../../.kiro/specs/07-trial-keep-secrets/design.md), and `.kiro/steering/domain-invariants.md`, read at the snapshot above.
