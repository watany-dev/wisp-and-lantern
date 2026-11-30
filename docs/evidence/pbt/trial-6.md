# Property-based testing: trial 6 (The Hollow Crown)

Source: `src/domain/__tests__/crown.pbt.test.ts`, run through `checkProperty`. Spec: `.kiro/specs/09-trial-hollow-crown/`. Snapshot: `4f2331250af05f037bcc915f73796ddbc1d01ae3` (2026-11-30 audit; draft assembled by pi).

The generator mixes arrays of up to 40 events with a seeded entrance and up to 8 whole chain attempts plus a tail of up to 6 events. Chains include a missing tell card, a non-wish look, a secret, a wrong tool, premature “same”, wrong/non-card fixes and next/leave/restart. `inCrown` enters trial 6; `anywhere` also allows sequences that never enter it. Other trials' events, ticks, language and movement are included.

| id | property | generator | result |
|---|---|---|---|
| INV-1, INV-2 | `phase` is `title`, `trial` or `over`; `trial` is a non-negative integer | `anywhere` | holds (CI) |
| INV-3, INV-4 | no mutation of deep-frozen input; deterministic replay | `anywhere` | holds (CI) |
| INV-63 | seeded chains; only NextLamp after lit advances, below 3; wishes/jobs/slips change | `inCrown`; separate seed property | holds (CI) |
| INV-64 | each stage moves only by its own event; no return to tell inside a chain | `inCrown` | holds (CI) |
| INV-65 | SayLook sets exactly that part; Tell needs both parts and never fills a missing card | `inCrown` | holds (CI) |
| INV-66 | give holds exactly the tool; a secret only notes it; Go tries that tool | `inCrown` | holds (CI) |
| INV-67 | made lamp keeps the told looks except the slip part; it is never the wish | `inCrown` | holds (CI) |
| INV-68 | only “same” on the wish lights a lamp; “different” on a differing lamp opens fix | `inCrown` | holds (CI) |
| INV-69 | point selects a differing part; a valid card changes exactly that part to that look | `inCrown` | holds (CI) |
| INV-70 | clear only after NextLamp on the third lit lamp; it stays until restart/leave | `inCrown` | holds (CI) |
| INV-71 | no clock or score: a step starting or ending in trial 6 leaves `run` equal, including Tick | `inCrown`, steps touching trial 6 | holds (CI) |
| INV-72 | trial 6 events change only crown; other trials are isolated and crown is initial elsewhere | `anywhere` | holds (CI) |
| INV-73, INV-74 | leave drops crown and returns to title; start begins chain 0 only on title or clear | `inCrown` | holds (CI) |

- “holds (CI)” means passed in the observed run, not a proof over all sequences. [HEAD CI 46271327511](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46271327511), `test`: this file **18 tests passed**; the full suite **1,389 tests / 64 files passed**. `FC_RUNS=100`; ordinary fast-check seed: **unverified** (not printed or fixed). Counts include generator-reach tests, not just invariant assertions.
- [Nightly 46173770862](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46173770862), 2026-11-28 UTC, SHA `0974844fb783dea654f3f5dd8db0b3c4aa7702c5`: this file **18 passed**, all PBT files **115 tests / 6 files passed**, `FC_RUNS=2000`, `FC_SEED=963899482` (`pbt-deep` log). This is not a nightly run on the audited HEAD.
- `vitest.setup.ts` configures runs/seed; `support/pbt.ts` replays matching regressions before the ordinary assertion. `numRuns` applies per assertion, not per file. Generator-reach checks separately sample **400 sequences, seed 6**; this is not the CI seed above. Trial 6 has INV-71 rather than a new clock/score property under INV-15–17.
- [Tasks 2.1, 3.1, 8.1](../../../.kiro/specs/09-trial-hollow-crown/tasks.md) record **18 tests** in this PBT file, **1,357 total tests / 60 files**, and the complementary **10,284-state** model (`crown.model.test.ts`) with **10 deliberate breaks**. The modeled fix, lit lamp, clear and title are reachable from every state; clear remains reachable with leave removed. The shortest recorded traces are **7 events** to fix, **10** to lit and **31** to clear. These are authoring/model results, not counts of generated PBT cases or reruns for this draft.
- INV-71 judges only steps starting or ending in trial 6, following the scope rule in [PR #81](https://github.com/watany-dev/wisp-and-lantern/pull/81). INV-1–4 and INV-72 judge the whole generated sequence. The current regression JSON has two entries (field and lantern), none named for crown; no entry was added by this audit.
- The task record describes two redundant guards removed after Stryker kept mutants; it does not record a new fast-check counterexample for crown. No sabotage or mutation run was performed for this draft.
- Real-phone/child playtests: not established by these automated results; not performed for this draft. See [the ledger](../../kiro-evidence.md) for provenance and limits.

Spec sources: [requirements, invariant table](../../../.kiro/specs/09-trial-hollow-crown/requirements.md), [design, invariant scope and test plan](../../../.kiro/specs/09-trial-hollow-crown/design.md), and `.kiro/steering/domain-invariants.md`, read at the snapshot above.
