# Tasks: The parent screen and the judges' way in

One task per branch and per pull request (`AGENTS.md`). Like specs 08 and 09, this spec is built in one session on one
branch (`10-parent-judge/parents-and-judges`) and goes into one pull request, because the user asked for the spec and
the whole feature together, and because the smoke files can only move to `?judge=1` in the same change that hides
`window.__game` without it. The pull request says so.

Status: `[ ]` open, `[x]` done. A task fills its **Result** line with what it ran and what it saw. Nothing is recorded
as run unless it was run.

How the order keeps each step shippable (REQ-10.12): 2.1 adds pure functions nothing calls yet; 3.1 adds the words; 4.1
adds the views; 5.1 wires them into `main.ts`, the title and the page, the only task a visitor can see; 6.1 checks them
with real taps; 7.1 writes the README and the records.

Every result below was produced on the pinned Node 26.13.0 that `scripts/setup-session.sh` installs into `.cache/node`
(the sandbox's default Node is 22). WebKit cannot start here, so the mobile smoke ran on Chromium with the iPhone 13
touch profile through a local config in `.cache/` that is not committed; CI's WebKit run is what counts. The
`semantic_reviewer` agent was run on the diff; the `reviewer` and `kid-reader` agents were not run, and their rubrics were
applied by hand.

## Tests of the old behavior that this spec changes (REQ-10.12.1)

No test was deleted, no assertion was loosened, and no threshold, config or check script changed.

| old test | new test | why it is not weaker |
|---|---|---|
| every `e2e/smoke.*.spec.ts` that called `page.goto("./")`, `"./?lang=…"` or `` `./?lang=${lang}` `` (11 files, 24 calls) | the same calls with `judge=1` first | `window.__game` now exists only in judge mode, and these tests read it. The address is the only change; judge mode changes no rule, and the overlay only fits the canvas 32 CSS pixels lower, which the helpers measure from the canvas box. Normal mode is now tested from the screen in `smoke.mobile.judge.spec.ts` and `smoke.mobile.parents.spec.ts` |
| `title-view.test.ts`, "gives the title's words in each language" | the same test with `parents` added | It only gained expectations |
| `judge.test.ts` | the same file with the direct start appended | The earlier cases are unchanged |

## 1. Spec

- [x] 1.1 Write `requirements.md`, `design.md` and `tasks.md`, with their Japanese translations in `jp/`, and add the
      scope note at the top of the 09 requirements (and its `jp/` copy).
  - Requirements: REQ-10.1 to REQ-10.12
  - Tests: none (documents). `npm run check` includes `check-trace` and the Japanese-text gate.
  - Result: `check-trace` reports 70 invariants, none without a property test; no id was added. The English files were
    written first and changed during the build where the build or the review found something (the page's input guard,
    the strip's height of 32 px, focus and Escape, the "one line" wording); the translations follow the final English
    text, the design's in a shorter form, as specs 08 and 09 do.

## 2. Judge logic

- [x] 2.1 Add `startEventFor` and `directStart` to `src/game/judge.ts`.
  - Requirements: REQ-10.5, REQ-10.6
  - Tests: `judge.test.ts`
  - Result: 13 tests pass, among them each trial's direct start reduced from `initialState` equals the state of the
    entrance's event written out from `TitleScene`, seven invalid `trial` values with `judge=1`, and four addresses
    without it. `judge.ts` is at 100% coverage; Stryker killed its 71 mutants.

## 3. Content

- [x] 3.1 Fill `parents.ja.json` and `parents.en.json` (L1 to L5 and four sections), add `grownups.enter` to
      `strings.*.json` and `judge.json`; run `npm run kid` and `npm run font`.
  - Requirements: REQ-10.1.1, REQ-10.2, REQ-10.3.1, REQ-10.4.2, REQ-10.7.3
  - Tests: `parents-content.test.ts`, `judge-view.test.ts` (ASCII)
  - Result: `parents-content.test.ts` 10 tests pass (same keys and order, no empty field or placeholder, L1 to L5 named
    as in `docs/learning-design.md`, each lesson's trials named by the title's own button words, no claim, product or
    fear words, the four sections and the checked data facts, the kana labels). `npm run kid` passes. `npm run font`
    grew the subset font from 352 to 520 code points (35.2 KB to 66.1 KB, under the 200 KB limit), and
    `check-font-coverage` passes. The first version put `日本語` in `parents.en.json`, which is outside the CJK allowlist;
    `check-submission` caught it, and each file now names only its own language (`languageName`).

## 4. Views and layout

- [x] 4.1 Add `judge-view.ts`, `parents-view.ts` and `parents-layout.ts`; add `parents` to `titleView`.
  - Requirements: REQ-10.1.2, REQ-10.2, REQ-10.3, REQ-10.7.1
  - Tests: `judge-view.test.ts`, `parents-view.test.ts`, `parents-layout.test.ts`, `title-view.test.ts`
  - Result: 8, 3, 4 and 4 tests pass. The four files are at 100% coverage; Stryker killed every mutant (55 in
    `judge-view.ts`, 14 in `parents-view.ts`, 1 in `parents-layout.ts`).

## 5. Page, overlay and entrance

- [x] 5.1 Add `ui/parents-page.ts` and `ui/judge-bar.ts`, their styles in `index.html`, the title's button, and judge
      mode and the direct start in `main.ts`.
  - Requirements: REQ-10.1, REQ-10.3, REQ-10.4, REQ-10.5, REQ-10.6, REQ-10.7, REQ-10.9
  - Tests: none of their own (`ui/`, scenes and `main.ts` are outside coverage and mutation, ADR 0003); the smoke in 6.1
  - Result: `npm run build` passes. Screenshots were judged by eye: the button reads as an outline under the gold
    entrances; the page reads in both languages on a phone; the strip sits above trial 6's row of steps and covers
    nothing. The smoke found that presses on the page reached the title's buttons through Phaser's window listeners;
    `TitleScene` now ignores every press while the page is open (`docs/evidence/didnt-work.md`). After the review,
    focus moves into the page and stays on a pressed language button, and Escape closes the page. Lint holds `ui/`,
    the scene and `main.ts` to 30 lines a function and complexity 5.

## 6. Smoke

- [x] 6.1 Play the parent screen, judge mode, the direct start and the README's path with real taps and clicks; move
      the existing smoke to `?judge=1`.
  - Requirements: REQ-10.1 to REQ-10.11
  - Tests: `smoke.mobile.parents.spec.ts`, `smoke.mobile.judge.spec.ts`, `smoke.desktop.parents.spec.ts`, the 11
    existing smoke files
  - Result: with one worker, on the final build, all 83 smoke tests pass (64 existing and 19 new: 18 mobile, 1
    desktop) in 17.3 minutes, on Chromium with the iPhone 13 touch profile and on desktop Chromium. A run with two
    workers on the same build passed 81: two existing tests (`smoke.mobile.crown.spec.ts` "the fifth button has its
    label…", `smoke.mobile.field.spec.ts` "the clue works without color…") hit the 30 s limit, and each passed alone
    in 19 s; spec 09's result was also measured with one worker. During the build the smoke caught the input leak
    above, a title reading that the night sky fooled, and a language reading too close to noise; the readings changed,
    not the assertions (`docs/evidence/didnt-work.md`). CI's first WebKit run (PR #89) passed 82 of 83: on mobile WebKit
    Playwright has no mouse wheel, so the scroll test's WebKit branch now checks the scroll container and its
    `touch-action` and scrolls it from script; that branch runs only in CI. Not run here: WebKit, a real phone, the
    weekly device pass.

## 7. README and records

- [x] 7.1 Write the README's "Play", "For judges" and "For parents"; record the change in the changelog, the learning
      design, `AGENTS.md`, `structure.md`, the device checklist and the evidence; run the whole check.
  - Requirements: REQ-10.10, REQ-10.12
  - Tests: `npm run check`; the README's path in `smoke.mobile.judge.spec.ts`
  - Result: the parts of `npm run check` were run one by one, in its order, on the final tree, because a background
    run does not survive a tool call in this sandbox: `vp check` passes (format, lint, types); knip passes; `vp test
    run --coverage` passes, 64 files and 1,389 tests, coverage 100% of 985 statements, 630 branches, 322 functions and
    844 lines; `npm run verify` passes (licenses 481 packages, kid strings, font coverage, evidence, trace with 70
    invariants and none without a test); `lint-shell.sh` skipped ShellCheck (neither the binary nor Docker here; CI
    runs it); Stryker, run as CI's three shards over every mutated file (`mutation-targets.mjs --shard i/3`): 2,350
    killed, 5 timed out, 0 survived, 0 errors, 100.00 in each shard; the production build passes and the gzip JS is
    384.0 KB of 1,024 KB. The README's 4-minute path is played by the smoke step by step as written (one card and the
    wisp, Next, both cards; five stars sorted and kept; one lamp; Title, For parents, Japanese, back). After these runs
    only this file and its translation changed. Not run here: `npm audit`, Semgrep, gitleaks, zizmor, zghalint, the
    `perf` job and the CI smoke on WebKit. The work is not called done before CI is green.
