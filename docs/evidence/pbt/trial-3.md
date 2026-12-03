# Property-based testing: trial 3 (The Wisp Field)

Source: `src/domain/__tests__/field.pbt.test.ts`, run through `checkProperty`. Spec: `.kiro/specs/06-trial-verify-stars/`, revision 3. Snapshot: `4f2331250af05f037bcc915f73796ddbc1d01ae3` (2026-11-30 audit; draft assembled by pi).

`anywhere` mixes arrays of up to 40 events, a seeded entrance, and 1–9 whole rounds. Rounds look at all five stars, try both verdicts, keep, and then retry, leave/re-enter or time out/restart. Noise includes lane/shed events, language, movement and ticks. Star indexes include out-of-range values, fractions, NaN and Infinity. It does not generate every later trial's events.

| id | property | generator | result |
|---|---|---|---|
| INV-1, INV-2 | `phase` is `title`, `trial` or `over`; `trial` is a non-negative integer | `anywhere` | holds (CI) |
| INV-3, INV-4 | no mutation of deep-frozen input; deterministic replay | `anywhere` | holds (CI) |
| INV-26 | 1 or 2 distinct fake stars, from seed/round; round changes only at retry | `anywhere` | holds (CI) |
| INV-36 | the clue is visible in every stage and is bright exactly for fake stars | `anywhere` | holds (CI) |
| INV-39 | inspect only looks and clears the note; bad/sorted indexes do nothing | `anywhere` | holds (CI) |
| INV-33 | sorting needs a verdict on a star in the lens | `anywhere` | holds (CI) |
| INV-34 | a right verdict sorts exactly that star, closes the lens and records the verdict | `anywhere` | holds (CI) |
| INV-35 | a wrong verdict sorts nothing; the child can look and decide again | `anywhere` | holds (CI) |
| INV-27, INV-28 | only KeepStars with all five sorted finishes a round; it keeps exactly the real stars | `anywhere` | holds (CI) |
| INV-29, INV-30 | kept result stays; retry starts the next round with nothing sorted | `anywhere` | holds (CI) |
| INV-38 | leave returns to title with field/run reset and best kept | `anywhere` | holds (CI) |
| INV-31, INV-32 | field events are isolated; lane/shed events do nothing in trial 3 | `anywhere` | holds (CI) |
| INV-15, INV-16, INV-17 | bounded clock, score increases only on a right verdict, time up and end-screen guards | `anywhere` (clock/score restricted to steps touching trial 3) | holds (CI) |
| INV-44 | a verdict scores once; a wrong verdict only ends the streak | `anywhere`, steps touching trial 3 | holds (CI) |
| INV-45 | start begins a fresh seeded run only on title or this trial's end screen | `anywhere` | holds (CI) |

- “holds (CI)” means passed in the observed run, not a proof over all sequences. [HEAD CI 46271327511](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46271327511), `test`: this file **22 tests passed**; the full suite **1,389 tests / 64 files passed**. `FC_RUNS=100`; ordinary fast-check seed: **unverified** (not printed or fixed). Counts include the generator-reach test.
- [Nightly 46173770862](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46173770862), 2026-11-28 UTC, SHA `0974844fb783dea654f3f5dd8db0b3c4aa7702c5`: this file **22 passed**, all PBT files **115 tests / 6 files passed**, `FC_RUNS=2000`, `FC_SEED=963899482` (`pbt-deep` log). This is not a nightly run on the audited HEAD.
- `vitest.setup.ts` configures runs/seed; `support/pbt.ts` replays matching regressions before the ordinary assertion. `numRuns` applies per assertion, not per file. The generator-reach test separately samples **400 sequences**, without a local fixed seed.
- [Tasks 9.1](../../../.kiro/specs/06-trial-verify-stars/tasks.md) records revision 3: **867 tests / 41 files**, a **9,904-state** model and **12 deliberate breaks**. `field.model.test.ts` pins 9,904 states. Revision 2's **18 PBT tests**, **668 total tests** and **19,356 states** belong to the old two-round clear, not the current timed run. INV-25 and INV-37 are retired; they are not current properties.
- The recorded regression `field-score-only-goes-up-on-a-right-verdict` has seed **-2132514310**, path **`50:3:1:5:7:8:8`** (`support/pbt-regressions.json`). [PR #81](https://github.com/watany-dev/wisp-and-lantern/pull/81) and spec 08 tasks 2.1/8.1 explain that another trial's score was being judged as trial 3's. INV-15, INV-16 and INV-44 now judge only steps starting or ending in trial 3. These are fixes to the property scope, not a demonstrated gameplay defect. The successful suite includes the helper's regression replay; no isolated replay was performed for this draft.
- [Issue #79](https://github.com/watany-dev/wisp-and-lantern/issues/79) links [run 44143833535](https://github.com/watany-dev/wisp-and-lantern/actions/runs/44143833535), on old SHA `e814c1e23c68b0c055032a68ed03f9234a1676da`: INV-16 and INV-44 fail at seed **1684465137**, path **`1839:2:0:2:3:4`**, with `StartShed → PickTool(key) → GiveTool`; **2 failed / 58 passed**, `FC_RUNS=2000`. At the audited snapshot, neither **1684465137** nor the task-supplied old seed **1018481229** was in the regression JSON, and neither was replayed on it (B5). **Update 2026-12-03 (Kiro Web):** [PR #101](https://github.com/watany-dev/wisp-and-lantern/pull/101) added seed 1684465137, path `1839:2:0:2:3:4` for INV-16 and INV-44. On main [`54bcdbc`](https://github.com/watany-dev/wisp-and-lantern/commit/54bcdbca7768159c2d2cb557cbe34dc8c3086f2d), `FC_SEED=1684465137 FC_RUNS=2000 vp test run pbt` and the same with `FC_SEED=1018481229` each passed all 6 PBT files, this file 22/22, in the session (not CI; log not stored). The original run/path for 1018481229 is still **unverified**. #79 is still open.
- Real-phone/child playtests: not established by these automated results; not performed for this draft. See [the ledger](../../kiro-evidence.md) for provenance.

Spec sources: [requirements, invariant table](../../../.kiro/specs/06-trial-verify-stars/requirements.md), [design, revision-3 note and test plan](../../../.kiro/specs/06-trial-verify-stars/design.md), and `.kiro/steering/domain-invariants.md`, read at the snapshot above. The design retains older revision-2 wording (including INV-37); the current requirements, tasks revision note and actual test file determine the live scope here.
