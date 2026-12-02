# Kiro usage

## The central case: the loop we teach is the loop we used

Trial 1 teaches "say exactly what you want, check what comes back, tell it again". Building it went
the same way: a request with acceptance criteria, a spec that restated them, an implementation
that did exactly what the spec said, and a review that found where the spec and the work differed
(`docs/evidence/didnt-work.md`, 2026-11-09 rows 6 and 7). The review caught two things our own
checks had passed: a right-result message that did not name the item, and an offline test that went
offline later than the spec said.

## Spec-driven development

The chain for trial 1, from instruction to decision (Kiro Web, 2026-11-09):

| step | where it is |
|---|---|
| instruction | One request: trial 1 only, from start to retry; two picture cards; the helper searches only when asked; ja and en; portrait, one finger, mouse, offline after the first load; pure reducer; property test for "not asked", model check for retry, mobile smoke with real taps; no gate weakened. |
| spec | `.kiro/specs/02-trial-tell/` (`requirements.md` REQ-2.1 to 2.15, `design.md`, `tasks.md`); Japanese translation in `jp/` |
| pull requests | #37 spec, #38 rules, #39 property tests, #40 model check, #41 content, #42 game modules, #43 scene, #44 smoke, #45 translation |
| verification | `npm run check` in each task; mutation score 100%; real WebKit smoke in CI on #44; each test also run against a deliberately broken implementation (see `docs/evidence/pbt/trial-1.md` and the Result lines in `tasks.md`) |
| decisions | The Decisions section of each pull request: a missing card does not search (against a line in `docs/device-checklist.md`), no in-game language switch, stacked pull requests not merged, WebKit not runnable in the sandbox |
| requirement to test to result | the traceability table at the end of `tasks.md` |

The review after the work found three gaps; they are task 9 in `tasks.md`.

## Steering

Four files in `.kiro/steering/`. Each one declares `inclusion: always` in its front matter (line 2 of
`product.md`, `tech.md`, `structure.md` and `domain-invariants.md`). Kiro Agent added all four in one
commit, `fbedf6a` (2026-11-03, "add steering, evidence hook, and reviewer and kid-reader agents").

| file | what it holds | where something else depends on it |
|---|---|---|
| `product.md` | what the game teaches, and hard rules 1 to 7. The file says to append new rules and never renumber. | Other files cite "hard rule n" (`AGENTS.md`, "Hard rules"). `agents/kid-reader.md` lists it under `resources` and checks rules 2 and 7. `agents/reviewer.md` checks rules 1 to 7. |
| `tech.md` | the pinned stack, and the check that enforces each hard rule | `AGENTS.md`, "Layout", points to it. |
| `structure.md` | directory layout, test helpers, and where specs and their `jp/` translations live | Each spec's `design.md` cites it for layout: `02-trial-tell/design.md` line 23, `10-parent-judge/design.md` line 4. |
| `domain-invariants.md` | the named invariants `INV-n` | `scripts/check-trace.mjs` fails CI when an id has no property test (stated at the top of the file). Specs add rows here: `07-trial-keep-secrets/tasks.md` line 53, `09-trial-hollow-crown/tasks.md` line 57. |

The rules in steering are backed by gates, so they do not depend on the agent remembering them.
`tech.md` ("How the hard rules are enforced") maps rule 2 to `npm run kid`, rule 3 to the Oxlint
settings in `vite.config.ts`, and rule 6 to `scripts/check-licenses.mjs`.

Steering changed as the work went on. After trial 1, Kiro Agent added the rule that Japanese spec
translations live in `jp/` with English as the source (`structure.md` line 35, commit `a5bd66f`).
Some later edits to these files were committed under the repository owner's account, for example
`product.md` in `65088f7` (trial 5). They are not claimed here as Kiro's.

## Hooks

- `.kiro/hooks/evidence-log.json` (`Stop`): appends one metadata record each time the agent stops to
  `docs/evidence/kiro-log/`, the source for the hook numbers in `metrics.md`.
- `.kiro/hooks/ptuf.json` (`SessionStart` + `PreToolUse`): cloud sessions start from a fresh clone,
  so `SessionStart` installs the pinned [ptuf](https://github.com/watany-dev/ptuf) binary, and
  `PreToolUse` sends every tool call to it. ptuf allows, asks or denies by rule (`.ptuf.yaml`),
  not by asking a model. If the binary is missing, the hook blocks the call instead of letting it
  through.

## Property-based testing

Trial 1: INV-5 to INV-7 (the helper never searches unprompted; a missing card is not a search; what
was asked cannot change). Results, the generator and the deliberately broken versions that each
property was shown to catch are in `docs/evidence/pbt/trial-1.md`.

## Custom agents

Two are defined in `.kiro/agents/`. Kiro Agent added both in `fbedf6a` (2026-11-03). The only later
change, in `229188e`, updated the wording after the human gates were removed (ADR 0004).

| agent | what it does | tools and permissions (front matter) | output |
|---|---|---|---|
| `reviewer` | Reviews the branch diff against `origin/main`: correctness, hard rules 1 to 7, tests, protected paths, and whether `kid-reader` should run. Runs `npm run check` and records the exit code. | `tools: ["read", "shell"]`. Shell is allowed for `git diff/log/status/show/merge-base`, `npm run check/kid/verify` and `npx vp test run`. It is denied for `git push/commit/reset/checkout/rebase` and `rm`. | A findings table to paste under `## Reviewer` in `.github/pull_request_template.md` |
| `kid-reader` | Reads changed child-facing strings as a 6-year-old would: words, phrase breaks, one idea, same meaning in Japanese and English, tone, color. Runs `npm run kid` first. | `tools: ["read", "shell"]`. Shell is allowed for `git diff/log/status/show/merge-base` and `npm run kid`. It is denied for `git push/commit/reset/checkout` and `rm`. | The kid-reader table for the same section |

`AGENTS.md` ("Workflow") requires the `reviewer` agent for the Reviewer section and `kid-reader` when
strings change.

**Whether they ran as agents: no.** In the task notes that Kiro Agent wrote, the agents are recorded as not
run, with their rubrics applied by hand: `03-trial-tell-vague-request/tasks.md` lines 80 to 81;
`05-trial-grant-tools/tasks.md` lines 302, 336 and 373; `06-trial-verify-stars/tasks.md` lines 159 to 160
and 290 to 291; `07-trial-keep-secrets/tasks.md` line 21; `09-trial-hollow-crown/tasks.md` line 21;
`10-parent-judge/tasks.md` lines 18 to 19. Spec 06 gives the reason: the agent "cannot be run from this
session" (line 160). Spec 02 says only that the kid-reader table is in the pull request
(`02-trial-tell/tasks.md` line 77), so nothing is claimed for it. Spec 08's note (line 21) was committed
under the repository owner's account, so it is not used here.

What the hand-applied rubrics found, from the specs and the ledger:

- Spec 05, task 9.4: the rubric shortened a Japanese rope guide
  (`05-trial-grant-tools/tasks.md` lines 336 to 337).
- Spec 06, task 4.1: the Japanese start message did not say what the English said
  (`docs/evidence/didnt-work.md`, the 2026-11-10 row "Write the Japanese start message as a copy of the
  English"; it cites task 4.1, whose Result in `06-trial-verify-stars/tasks.md` lines 159 to 160 calls
  the pass the manual rubric).

A third reviewer was a built-in `semantic_reviewer` sub-agent, which is not defined in `.kiro/agents/`.
The specs record it as run on the diff for spec 06, where it found three defects that were fixed
(`06-trial-verify-stars/tasks.md` lines 283 to 290), and for spec 10 (`10-parent-judge/tasks.md`
lines 18 to 19). Spec 06 states that it is "not the project's `reviewer`".

## MCP

Not used. The repository records no MCP server:

- `.kiro/` holds only `agents/`, `hooks/`, `skills/`, `specs/` and `steering/`. It has no `settings/`
  directory, which is where a workspace MCP config would be. `AGENTS.md` lists `.kiro/settings/` as a
  protected path, but nothing exists there.
- Both agents declare `tools: ["read", "shell"]` (`.kiro/agents/reviewer.md`,
  `.kiro/agents/kid-reader.md`), with no MCP tool.
- A case-insensitive search of `.kiro/`, `AGENTS.md`, `README.md` and `docs/` for "MCP" finds only this
  file.

The jobs an MCP server might do are done by a hook and the command line. The guard on tool calls is
the ptuf `PreToolUse` hook (`.kiro/hooks/ptuf.json`, see Hooks). GitHub reads go through `gh api`
(`.kiro/skills/kick/SKILL.md`, step 1).

## Powers

Not used, as far as the repository records. No spec, steering file, hook or agent mentions a Power, and
the repository contains no Power definition. A Power installed in someone's Kiro would not leave a file
here, so this is a statement about the records, not proof that none was installed.

The reusable workflows live in `.kiro/skills/`, which are skills and not Powers. Kiro Agent added six in
`e5189d1` (2026-11-03): `kick`, `wrapup`, `update-docs`, `cleanup-comments`, `formal-spec-extraction` and
`ponytail-review`. Most are not original work. `.kiro/skills/README.md` says they were adapted from
[watany-dev/chokkin](https://github.com/watany-dev/chokkin), that `formal-spec-extraction` translates
a playbook by mizchi, and that `ponytail-review` is copied unchanged from DietrichGebert/ponytail
under the MIT license kept in its folder. This document does not report any of them as having been run.

## Surfaces: IDE, CLI, Web, Crew

Trial 1 was built on Kiro Web only (`docs/evidence/surfaces.md`). The Web sandbox could not start
WebKit, so the mobile smoke ran on Chromium with the iPhone 13 touch profile there and on WebKit in
CI.

## Numbers (from `docs/evidence/metrics.md`)

Generated with `npm run metrics` (`scripts/metrics.mjs`) on 2026-12-01. It reads
`docs/evidence/kiro-log/*.jsonl`, `docs/evidence/timelog.md` and the merged pull request count from `gh`.

| number | value | where it comes from |
|---|---|---|
| Hook records | 2, in 2 sessions | `kiro-log/20261103T063334Z-0316eb.jsonl` and `kiro-log/20261109T033719Z-bf15f8.jsonl`, one line each |
| Kind and surface of those records | both `agent-stop`, both `web` | the `kind` and `surface` fields of those two lines |
| Time on Kiro Web | 41 minutes (0.7 hours) | the three rows of `docs/evidence/timelog.md`: 31, 5 and 5 minutes |
| Merged pull requests | not available | `metrics.md` shows `n/a (gh unavailable)`: the script's `gh pr list` call failed here, so no count is claimed |

What these numbers do not cover:

- **The time is for trial 1 only.** All three `timelog.md` rows are `02-trial-tell` (1.1 to 8.1, the
  Japanese translation, and task 9). The log has no rows for specs 03 to 10. The first row's note says its times
  include waiting for CI.
- **The hook records are not a session count.** The specs after 02 were written on 2026-11-09 and later
  (see `git log` on `.kiro/specs/`), but no further `kiro-log` file exists.
- **One of the two records was written by hand.** `02-trial-tell/tasks.md` lines 157 to 158 say the Stop
  hook did not run in that Web session, so its record was written by running `scripts/evidence-log.sh`.
  The record dated 2026-11-03 has no such note either way.
- **Not everything under `.kiro/specs/` is Kiro's.** Commits authored as `Kiro Agent` first added the
  specs `02-trial-tell`, `03-trial-tell-vague-request`, `04-score-attack`, `06-trial-verify-stars`,
  `07-trial-keep-secrets`, `09-trial-hollow-crown` and `10-parent-judge`. The first commits of
  `05-trial-grant-tools` (`30f686e`) and `08-trial-tell-whats-wrong` (`65088f7`) were authored by the
  repository owner's account (`git log --diff-filter=A --format='%an %h' -- .kiro/specs/<spec>/requirements.md`).
  This document does not describe those two as Kiro's work. The later revisions of spec 05 that Kiro Agent
  committed (`ca3f72f`, `c5e41da`) are the only parts of it claimed here.

## What didn't work

Entries with the date, the cause and what we did instead are in `docs/evidence/didnt-work.md`. The
ones from trial 1: WebKit does not start in the Web sandbox; the first smoke missed two scene bugs;
`npm run check` before `git add` hides files that `check-submission.sh` reads later; looking at the
built screens found two defects that types and tests did not; two review findings in tasks.md 9.1.
