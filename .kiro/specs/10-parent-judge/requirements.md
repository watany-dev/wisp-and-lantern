# Requirements: The parent screen and the judges' way in

Spec `10-parent-judge`. Requirement ids are `REQ-10.n`. `REQ-9.n` belongs to `09-trial-hollow-crown`, `REQ-8.n` to
`08-trial-tell-whats-wrong`, `REQ-7.n` to `07-trial-keep-secrets`, `REQ-6.n` to `06-trial-verify-stars`, `REQ-5.n` to
`05-trial-grant-tools`, `REQ-4.n` to `04-score-attack`, `REQ-3.n` to `03-trial-tell-vague-request`, `REQ-2.n` to
`02-trial-tell` and `REQ-1.n` to the missing `01-core-loop`; none is reused.

This spec adds no trial and changes no rule of trials 1 to 6. It adds two things around them: a screen for parents,
reached from the title, and the judge features that `README.md` already promises (`?judge=1`, `?trial=n`, a state
overlay). It also writes the README's "For judges" and "For parents" sections so that they say what the game does.

## Why

Parents are the game's second audience (`.kiro/steering/product.md`), and their screen and text
(`src/content/parents.*.json`) have been an empty list since the scaffold. A parent who watches a child play sees a
ghost, cards and lamps; the screen says which real habit each trial stands for, what the game simplifies, and what the
parent can do.

Judges have a few minutes. The README says `?judge=1&trial=n` starts a trial directly and shows an overlay, but the code
only reads the parameters: nothing starts, there is no overlay, and `window.__game` is open in every visit, not only to
judges.

## Scope

In: a "For parents" button on the title; the parent screen with its text in Japanese and English and a language switch;
the way back to the title; `?judge=1` turning on the overlay and `window.__game`; `?judge=1&trial=n` starting trial n
through its existing start event; the README's "Play", "For judges" and "For parents" sections; the unit tests, the
smoke and the changed smoke URLs; the notes that keep other documents true (the changelog, the checklists, the
learning design's note on parents, the evidence). Touches `src/game`, `src/content`, `src/main.ts`, `index.html`, their
tests, `e2e/`, this spec, `README.md` and `docs/`.

Out: any change to `src/domain` (rules, events, state, clocks, scores, clear conditions of trials 1 to 6); a new domain
invariant; a seventh trial; a trial-select screen; unlocking anything (every trial is already open from the title);
saving (no cookie, no storage); a service worker; network use or measurement; sound; new dependencies; new image files;
a judge-only entrance on the title; Devpost, the video and anything else outside the repository. No change to
`vite.config.ts`, `stryker.config.json`, `package.json`, `scripts/check-*`, `.github/` or `playwright.config.ts`.

## Relation to earlier specs

| old | what it said | now |
|---|---|---|
| REQ-9 scope, "Out" | the parent screen and judge features are out; `parents.*.json` keeps its empty list | this spec does both. Spec 09's sentence was true of its scope; it is not edited |
| REQ-2.9, REQ-9.14.4 | the language is `?lang=ja\|en`, else the browser language, else English; a language change never changes progress | unchanged, and now also true of the parent screen (REQ-10.3) and with `?judge=1` (REQ-10.6.5) |
| REQ-9.10.5 (and REQ-6.9.5 onwards) | the title ignores taps for 0.7 s after a trial sends the child back; a new set of buttons ignores presses for 450 ms | the same for the way back from the parent screen and for the parent screen's buttons (REQ-10.4) |
| REQ-9.1.1 | five entrances on the title; the middle of the title (195, 422) starts trial 1 | unchanged. The parent button goes in the free strip under the lowest entrance (REQ-10.1.2) |
| `structure.md`, `AGENTS.md` | e2e tests navigate with `./?judge=1` and read state through `window.__game` | now `window.__game` exists only with `?judge=1`, so every smoke that reads it navigates with `?judge=1` (REQ-10.11.4) |
| `main.ts` | `window.__game` is set on every visit; `?trial=n` is read and ignored | `window.__game` is set only with `?judge=1`; `?trial=n` starts a trial only with `?judge=1` (REQ-10.5, REQ-10.6) |

## Glossary

- **Parent screen**: the page for parents, opened from the title's "For parents" button. It is drawn as HTML over the
  game, not on the canvas.
- **Judge mode**: a visit whose address has `judge=1` in its query.
- **Direct start**: `?judge=1&trial=n` with n from 1 to 6, which opens trial n as soon as the game loads.
- **Overlay**: the strip at the top of the page in judge mode that shows the state as one line of text (it wraps to two
  on a phone).
- **Normal mode**: every visit without `judge=1`.

## Requirements

### REQ-10.1 Find the parent screen from the title

As a parent, I want to find the page meant for me on the screen my child plays on, without a special address.

1. The title shows a "For parents" button in every visit, in normal mode and in judge mode. Its label is in the game's
   language and is child-facing text, so the Japanese follows hard rule 2 (`おうちのかたへ`).
2. The button sits in the strip under the lowest entrance (trial 2's, which ends at y 776), inside the canvas, clear of
   every entrance, the art and the card. It is at least 200 x 56 game pixels, which is at least 44 x 44 CSS pixels on a
   390-pixel-wide phone. It is drawn so that it does not look like a trial entrance (an outline, not a gold panel), and
   its meaning is in its word, not its color.
3. A press on the button opens the parent screen and nothing else: the state stays on the title, no trial starts, and
   the run, the lane and the other trials are untouched. A press on an entrance never opens it, and a press anywhere
   else on the title starts trial 1 as before, its middle (195, 422) included.
4. The five entrances, the card, the name and the art do not move.

### REQ-10.2 What the parent screen says

As a parent, I want to know what each part of the game stands for, what it leaves out, and what I can do.

1. All its text is in `src/content/parents.ja.json` and `parents.en.json`, with the same keys and the same shape. No
   literal of the parent screen is in `src/game/`.
2. It says who the game is for (children aged 5 to 8, with a grown-up nearby) and what it is (a game about working with
   a helper that does nothing until asked, does what it is told, and sometimes gets it wrong).
3. `lessons` has exactly five entries, L1 to L5 in this order, matching `docs/learning-design.md`. Each has the
   lesson's id, its name in the child's words, the trials where it is played, what the child does in the game, what it
   means with a real AI, what the game simplifies, and a question a parent can ask the child afterwards.
4. Each "what the game simplifies" line separates the game's fixed rule from real AI: the rule is a staging device, and
   a real AI is not promised to behave that way. No line says or implies that a real AI follows the game's rules, that
   it is always right when asked well, that it knows everything, that it keeps secrets safe, or that it is a friend or
   family (`docs/learning-design.md`, "What we do not teach"). No product is named or recommended, and nothing uses
   fear.
5. It says how a parent can take part (play the first round together, ask the lesson's question, connect it to the AI
   tools the child sees) and what the game cannot do (replace the family's rules for AI apps, accounts and age limits,
   or teach how to use a particular AI).
6. It says what the game does with the network and with data, as checked (REQ-10.11): after the first load it makes no
   requests; it has no sign-in, ads or analytics; it saves nothing (no cookie, no storage), so a reload clears the
   session's best scores; there is no offline install, so a reload while offline is not supported; the page itself is
   served by GitHub Pages.
7. It says how to switch the language, and how to come back to this page.
8. The Japanese is ordinary Japanese for adults (kanji allowed), as the allowlist and the kid check already allow for
   `parents.ja.json`. Japanese and English say the same things. No placeholder (`_To be written_`, `TODO`, `{0}`) is
   left.
9. Every character of both files is in the bundled subset font (`npm run font`, `check-font-coverage`).

### REQ-10.3 Language on the parent screen

1. The parent screen has two language buttons, `日本語` and `English`, each written in its own language. The one in use
   is marked by a tick and a solid underline, not by color alone, and is announced as pressed (`aria-pressed`).
2. A press on the other one switches the parent screen and the game to that language, through the existing `SetLang`
   event. Nothing else in the state changes.
3. The language stays when the parent goes back to the title: the title is drawn in it, and the trials open in it.
4. Opening the parent screen does not change the language. The language at load is the existing one (`?lang=` in the
   address, else the browser's language, else English).

### REQ-10.4 Reading the parent screen and going back

1. The parent screen covers the game while it is open. It scrolls with one finger, the mouse wheel or a scroll bar; the
   game under it takes no press.
2. A "Back to the title" button is at the top of the screen, always in view (it does not scroll away). Its Japanese
   label follows hard rule 2 (`タイトルに もどる`), so a child who opened the screen by chance can read it.
3. A press on it closes the parent screen and shows the title. The state is the one the title had, except for a language
   changed on the parent screen.
4. The title ignores presses for 0.7 s after the parent screen closes, so a double tap on "Back" cannot start trial 1.
5. The parent screen's buttons ignore presses for 450 ms after it opens, so a quick second tap cannot press a button
   that appears under the finger.
7. When it opens, focus moves into it (to the way back); after a language switch, focus stays on the language button.
   Escape closes it like the way back.
6. The parent screen uses the bundled font and makes no network request.

### REQ-10.5 Judge mode

1. Judge mode is on when the address's query has `judge=1`, and off otherwise (any other value, or none).
2. In judge mode `window.__game` gives `state` and `dispatch` (the e2e contract) and the overlay is shown.
3. In normal mode `window.__game` is not defined and no overlay is shown. Nothing else in normal play depends on the
   mode: the same title, entrances, trials and parent screen.
4. Judge mode unlocks nothing and changes no rule: every trial is already open from the title.

### REQ-10.6 Direct start

As a judge, I want to open one trial straight away, so that I can see it in the minute I have for it.

1. With `?judge=1&trial=n`, n from 1 to 6, the game opens trial n as soon as it loads, by dispatching the event the
   title's entrance for that trial dispatches: `Start` (1), `StartShed` (2), `StartField` (3), `StartShadows` (4),
   `StartLantern` (5) or `StartCrown` (6), with a seed drawn by the game as the entrance draws it (`newSeed`).
2. The state is the one a tap on that entrance gives with the same seed: the first round or chain, a full clock for
   trials 1 to 5, no score, nothing done. No clear, end screen, score or later round is made up.
3. With `?judge=1` and no `trial`, or a `trial` that is not an integer from 1 to 6, the game opens on the title.
4. Without `judge=1`, `trial` is ignored: the game opens on the title, in normal mode.
5. `?lang=ja|en` works in normal and judge mode, with and without `trial`, with the same order as before (the address,
   then the browser, then English).
6. From a direct start, the trial's own "Title" button and end screen work as in normal play, and from the title every
   trial and the parent screen open as usual.

### REQ-10.7 The overlay

1. In judge mode a strip at the top of the page shows, in one line of text: that this is judge mode, the screen (the title, a trial
   by number and name, or its end screen), the trial's stage, the round or chain, the time left and the score where the
   trial has them, the best score of the session, and the language. It follows the state as it changes.
2. It never covers the game: the canvas is fitted into the space under the strip, so every part of every screen is still
   visible, and the strip takes no press (`pointer-events: none`).
3. Its words are English, in `src/content/judge.json`, in printable ASCII only (so the subset font covers them). It is
   for judges and is never shown to a child in normal mode.

### REQ-10.8 Trials 1 to 6 stay as they are

1. No file in `src/domain` changes. No domain invariant is added, changed or retired; INV-1 to INV-74 keep their text
   and tests.
2. The scenes of trials 1 to 6, their layouts, words, clocks, scores, clear conditions and end screens do not change.
   Every trial still opens from its entrance on the title in normal mode.
3. The title changes only by the parent button (REQ-10.1).

> **Revision note (2026-12-01):** "INV-1 to INV-74" in item 1 means the invariants that are live in
> `.kiro/steering/domain-invariants.md`. The numbers 6, 7, 25 and 37 lie inside that range, were retired earlier (specs
> `03` and `06`) and stay retired; this spec retires nothing. The text above is left as it was written.

### REQ-10.9 Portrait, one finger, mouse, no color, no network

1. The parent button and every control of the parent screen work with one finger and with a mouse (hard rule 7).
2. The parent screen fits a 390-pixel-wide portrait screen without sideways scrolling, and reads on a desktop window.
3. The game and the parent screen make no network request after the first load, in normal and judge mode (hard rule 4).
4. The current language and the parent button are not told by color alone.

### REQ-10.10 The README

1. "Play" gives the real address (https://watany-dev.github.io/wisp-and-lantern/) and no placeholder.
2. "For judges" gives the direct-start addresses for trials 1 to 6, what judge mode adds and how it differs from normal
   play (the overlay, `window.__game`, the direct start; no unlock, no rule change), and a 4-minute path: 0 to 1 min
   trial 1, 1 to 2 min trial 3, 2 to 3 min trial 6, 3 to 4 min the parent screen. Each step says what to do on the
   screen. It does not assume that a trial is played to the end, and it says how to reach the parent screen (the title's
   "For parents" button, after the trial's "Title" button).
3. "For parents" gives the age, L1 to L5 in one line each with what the game simplifies, how to take part, how to switch
   the language, the offline condition, and the network and saving behaviour checked in REQ-10.11, with its limits.
4. Nothing in either section contradicts the code, and no placeholder is left in them.

### REQ-10.11 Tests

1. Unit tests: the direct start for every trial and every invalid value, with and without `judge=1`; that the direct
   start's event gives the same state as the entrance's; the overlay's line for every screen and stage kind; the parent
   screen's view in both languages; the parent content (same keys, five lessons L1 to L5 in order, every field filled,
   no placeholder, the kid rule on the child-readable labels, no claim words); the parent button's place; the title's
   words with the new label.
2. Mobile smoke (real taps) and desktop smoke (mouse): from the title, open the parent screen, read its lessons, switch
   the language, go back, see the title in the new language, and check that a quick second tap does not start trial 1;
   in normal mode, without reading any state.
3. Smoke: the direct start of trials 1 to 6 with the overlay shown and the trial's screen drawn; invalid values and a
   missing `judge` open the title; in normal mode `window.__game` is undefined and there is no overlay; in judge mode
   both exist; no request after the first load.
4. Every existing smoke that reads `window.__game` navigates with `?judge=1`. No assertion is removed or loosened.
5. The README's 4-minute path is played in a smoke with real taps, step by step as the README says.

### REQ-10.12 No gate gets weaker, and what is verified is said

1. No threshold, config, check script, workflow or existing assertion is loosened, deleted or relaxed.
2. `npm run check`, `npm run build` and `npm run smoke` pass. Where WebKit cannot start in the authoring sandbox, the
   result says that the mobile smoke ran on Chromium with the iPhone 13 touch profile, and CI's WebKit run is what
   counts.
3. A `tasks.md` Result line states only what was run and seen. What was not run is listed as not run.

## Invariants

None. This spec does not change `src/domain`, and its rules are about the page, the address and the screen, which are
checked by unit tests and the smoke (`domain-invariants.md`: "Do not add confirmation-only invariants"). The live ids at
the start of this spec are 1 to 5, 8 to 24, 26 to 36 and 38 to 74; retired: 6, 7, 25 and 37. None is used here.

## Verification summary

| layer | what | requirement |
|---|---|---|
| unit (`judge.test.ts`) | judge mode, the direct start per trial, invalid values, the same state as the entrance | REQ-10.5, 10.6 |
| unit (`judge-view.test.ts`) | the overlay's line per screen, stage, round, clock, score, language; ASCII | REQ-10.7 |
| unit (`parents-view.test.ts`, `parents-content.test.ts`) | the parent screen's words per language, the lessons, the language buttons, the content rules | REQ-10.2, 10.3, 10.4.2 |
| unit (`parents-layout.test.ts`, `title-view.test.ts`) | the parent button's place and size, the title's words | REQ-10.1 |
| mobile and desktop smoke | the parent screen, the language, the way back, the lock, the direct start, the overlay, normal mode, offline, the README path | REQ-10.1 to 10.11 |
