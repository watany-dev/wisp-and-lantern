# Property-based testing: trial 2 (The Locked Shed)

Source: `src/domain/__tests__/shed.pbt.test.ts`, run through `checkProperty`. Spec: `.kiro/specs/05-trial-grant-tools/`, revision 2. Snapshot: `4f2331250af05f037bcc915f73796ddbc1d01ae3` (2026-11-30 audit; draft assembled by pi).

The generator mixes random arrays of up to 40 events with a seeded entrance and up to 25 whole tool attempts. `inShed` enters the shed; `anywhere` also allows sequences that never enter it. It includes lane events, language, movement, starts, leaves and short/long ticks; it does not generate every later trial's events.

| id | property | generator | result |
|---|---|---|---|
| INV-1, INV-2 | `phase` is `title`, `trial` or `over`; `trial` is a non-negative integer | `anywhere` | holds (CI) |
| INV-3 | `reduce` never mutates its deep-frozen input | `anywhere` | holds (CI) |
| INV-4 | replaying the same events gives an equal state | `anywhere` | holds (CI) |
| INV-18 | picking only picks one tool; only a hand-over with a pick tries it | `inShed` | holds (CI) |
| INV-19 | the tool tried is exactly the tool picked | `inShed` | holds (CI) |
| INV-20 | exactly the answer to this round's puzzle frees the cat; each puzzle has one answer | `inShed`, plus the tool/answer table | holds (CI) |
| INV-21 | a tried result stays until retry or leave | `inShed` | holds (CI) |
| INV-22 | retry clears the pick; after stuck it keeps the round, after freed it advances | `inShed` | holds (CI) |
| INV-23 | shed events act only in trial 2; outside it `shed` is initial | `anywhere` | holds (CI) |
| INV-24 | lane events do nothing in trial 2; `lane` stays initial | `inShed` | holds (CI) |
| INV-15, INV-16, INV-17 | bounded clock, score increases only on a freeing hand-over, time up and end-screen guards | `inShed` (clock/score restricted to steps touching trial 2) | holds (CI) |
| INV-40 | a hand-over scores once; a wrong tool only ends the streak | `inShed`, steps touching trial 2 | holds (CI) |
| INV-41 | seed is fixed, rounds follow `puzzleAt`, no consecutive repeat | `inShed` | holds (CI) |
| INV-42, INV-43 | leave resets shed/run and keeps best; start begins a fresh seeded run only where allowed | `inShed` | holds (CI) |

- “holds (CI)” means passed in the observed run, not a proof over all sequences. [HEAD CI 46271327511](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46271327511), `test`: this file **22 tests passed**; the full suite **1,389 tests / 64 files passed**. `FC_RUNS=100`; ordinary fast-check seed: **unverified** (not printed or fixed). Counts include generator-reach tests, not just invariant assertions.
- [Nightly 46173770862](https://github.com/watany-dev/wisp-and-lantern/actions/runs/46173770862), 2026-11-28 UTC, SHA `0974844fb783dea654f3f5dd8db0b3c4aa7702c5`: this file **22 passed**, all PBT files **115 tests / 6 files passed**, `FC_RUNS=2000`, `FC_SEED=963899482` (`pbt-deep` log). This is not a nightly run on the audited HEAD.
- `vitest.setup.ts` configures runs/seed; `support/pbt.ts` first replays matching entries from `support/pbt-regressions.json`, then calls `fc.assert(property)`. `numRuns` applies per assertion, not per file. Generator-reach checks separately sample **600 sequences, seed 5** in this file; this is not the CI seed above.
- [Tasks 9.2–9.3](../../../.kiro/specs/05-trial-grant-tools/tasks.md) record **832 tests / 41 files**, then a **9,400-state** model with **8 deliberate breaks**. These are revision-2 authoring results, not current PBT counts. `shed.model.test.ts` pins 9,400 states; the model complements the properties (including reachability with clock/leave removed).
- The original build's 11 deliberate breaks and 84-state model belong to the old three-tool, no-clock rules (tasks 2.1–3.1), not the current five-puzzle rules. They were not rerun for this draft.
- [PR #81](https://github.com/watany-dev/wisp-and-lantern/pull/81) narrowed INV-15, INV-16 and INV-40 to steps starting or ending in trial 2: another trial's scoring was being judged as the shed's. This is a property-scope correction, not evidence of a game-rule repair. The current regression JSON has two entries (field and lantern), none named for the shed; no entry was added by this audit.
- Real-phone/child playtests: not established by these automated results; not performed for this draft. Implementation provenance and unverified items are in [the ledger](../../kiro-evidence.md).

Spec sources: [requirements, invariant table](../../../.kiro/specs/05-trial-grant-tools/requirements.md), [design, invariant scope and test plan](../../../.kiro/specs/05-trial-grant-tools/design.md), and `.kiro/steering/domain-invariants.md`, read at the snapshot above.
