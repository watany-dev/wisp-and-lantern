# Design: The parent screen and the judges' way in

Implements `requirements.md` (REQ-10.n). Follows ADR 0001 (pure reducer), ADR 0003 (gates) and the layout rules in
`.kiro/steering/structure.md`: logic in plain modules under `src/game/` with unit tests, painting in `src/game/ui/` and
`scenes/`, text in `src/content/`. No new dependency, no new asset, no domain change, no new ADR.

## What the visitor does

```text
title         --press "For parents"--> parent screen (state: still the title)
parent screen --press the other language--> parent screen and game in that language (SetLang)
parent screen --press "Back to the title"--> title (taps ignored for 0.7 s)
load ?judge=1&trial=n (1..6)--> trial n, its first round or chain, overlay on top
load ?judge=1, no or bad trial--> title, overlay on top
load ?trial=n, no judge--> title, no overlay, no window.__game
```

## Address parameters (`src/game/judge.ts`)

`readJudgeParams` is unchanged: it reads `judge`, `trial` and `lang`, each to a value or `null`/`false`. Two pure
functions are added:

- `startEventFor(trial, seed)`: the start event of each trial, the same one its title entrance sends: `Start`,
  `StartShed { seed }`, `StartField { seed }`, `StartShadows { seed }`, `StartLantern { seed }`, `StartCrown { seed }`.
  A table keyed by trial number, so the six cases are data and a test can compare each with the entrance.
- `directStart(params, seed)`: `null` unless `params.judge` and `params.trial` is set, else `startEventFor`.

`pickLang`, `createGame` and `exposeGame` are unchanged. `main.ts` now calls `exposeGame` only when `params.judge`, and
when `directStart` gives an event it dispatches it before `boot`. The title scene is the first scene; its first render
sees `phase` `trial` and starts the trial's scene (`sceneFor`), exactly as after a tap on the entrance. The seed is drawn
with `newSeed()` in `main.ts`, as `TitleScene` draws it.

A test reduces `initialState` by `startEventFor(n, seed)` and by the event `TitleScene` sends for the same trial and seed
(written out in the test from `TitleScene.createEntrances`), and checks that the states are equal; and that each is in
`phase` `trial` with `trial` n, a full clock and no score.

## The overlay (`src/game/judge-view.ts`, `src/game/ui/judge-bar.ts`, `src/content/judge.json`)

`judgeLine(state)` returns one line, parts joined by " / ":

| screen | line |
|---|---|
| title | `JUDGE / title / best 0 / en` |
| trial 1 to 5 | `JUDGE / trial 3 The Wisp Field / sorting / round 2 / 42 s / score 300 / best 500 / en` |
| trial 6 | `JUDGE / trial 6 The Hollow Crown / checking / lamp 2 of 3 / en` (the clear: `clear / lamp 3 of 3`) |
| end screen | `JUDGE / trial 2 The Locked Shed / end / score 300 / best 500 / en` |

The stage is the trial's own `stage` (trial 1, which has none, shows `picking` or `asked`); the round is `round + 1`,
the lamp `chain + 1` (or the number lit, on the clear). Seconds are rounded up, so a fresh run shows 60. Words come from
`judge.json`, English only and printable ASCII, because the overlay is for judges; a test checks the ASCII rule, since
`check-font-coverage` reads only the five content files listed in `check-content-lib.mjs` (protected), and the subset
font always contains printable ASCII (`subset-font.mjs`).

`mountJudgeBar(game)` adds `<div class="judge-bar">` before `#app` and the class `judge` on `<body>`, then sets the
line on every state change, only when the text changes (`Tick` comes every frame). `index.html` styles it: 32 px high
(two lines of 11 px text fit a 390-pixel phone), fixed at the top, `pointer-events: none`, and `body.judge` has a 32 px
top padding, so `#app` is 32 px shorter.
It is mounted before `boot`, so Phaser's `FIT` scale fits the canvas into the space under the strip and nothing of the
game is covered.

## The parent button (`src/game/parents-layout.ts`, `TitleScene`)

`titleParentsButton` is 200 x 56 at (195, 812): from y 784 to 840, 8 pixels under trial 2's entrance (which ends at
776) and 4 above the canvas's bottom. On a 390 x 664 CSS-pixel phone viewport the canvas is scaled by 664 / 844, so the
button is 157 x 44 CSS pixels. It is drawn as a dark panel with a light outline and a light word, unlike the gold
entrances, on an opaque panel (so nothing moves behind its word, and the smoke can fingerprint it). `TitleScene` adds
it as a sixth interactive object; its `pointerdown` opens the parent screen when the phase is `title` and the title
takes presses. Because it is an object, a press on it is not the start of trial 1 (the scene's existing rule).
`titleView` gains `parents` (the label), from `strings.*.json` `grownups.enter` (`おうちのかたへ`, "For parents"). The
key does not contain "parent", so `check-kid-strings.mjs` applies hard rule 2 to it.

## The parent screen

### Content (`src/content/parents.*.json`)

```text
lang, heading, back, languageLabel, languages { ja, en }, intro, age,
lessonsTitle, lessonLabels { trials, game, real, limit, ask },
lessons [ { id, name, trials, game, real, limit, ask } x 5 ],
sections [ { id, title, items [] } ]   ids: together, limits, data, language
```

`sections` holds the four lists: how to take part, what the game does not teach or replace, the network and data, and
the language. The lessons follow `docs/learning-design.md` row by row; their "limit" lines are the learning design's
"Job of the spookiness" staging notes in parents' words. The network and data lines say only what the code and the
smoke show (no request after the first load, nothing stored, no service worker).

English (the source), in short:

| lesson | in the game | with a real AI | what the game simplifies |
|---|---|---|---|
| L1 Tell it clearly | trials 1 and 6: the wisp brings what the cards say, and picks the rest itself | a vague request gets a guess; say what you want and what matters | the wisp keeps every card; a real AI can misread a clear request |
| L2 Hand over the tools | trials 2 and 6: one tool fits each job, and the wisp tries exactly the tool it gets | an AI can do only what its tools and permissions let it; give what the job needs, not more | a real AI's tools are not one-to-one with jobs, and it may use them differently |
| L3 Check it | trials 3 and 6: look closely before accepting; the fake star has a clue you can see | AI makes mistakes that look right; check before you use or share | the game's clue is always visible and checking is quick; real mistakes can be hard to spot |
| L4 Keep secrets | trials 4 and 6: house key, address and password stay with the child | do not type passwords, addresses or other private details into an AI | the game sorts six things into two fixed kinds; real cases need a grown-up, and the game does not show what a service does with data |
| L5 Tell it what's wrong | trials 5 and 6: point at the part and say how to fix it | say which part to change and how, instead of starting over | the wisp changes exactly the part it is told; a real AI may change more or less |

### View (`src/game/parents-view.ts`)

`parentsView(lang)` returns the screen's data for a language: the `lang` attribute, the heading, the back label, the
two language buttons (`{ lang, label, current }`), the intro and age paragraphs, the lessons with their labelled lines,
and the sections. Plain data in, plain data out, unit-tested.

### Page (`src/game/ui/parents-page.ts`)

`openParents(game, { onClose })` builds the page from `parentsView(game.state().lang)` with `document.createElement` and
`textContent` only (no HTML strings), and puts it into `#app` over the canvas (`position: absolute; inset: 0`). The page
is a scrolling `<section role="dialog" aria-modal="true">` with a sticky header (back, the two language buttons) and the
text below. Styles are in `index.html` (`.parents`), with the bundled font, `touch-action: pan-y` and `overflow-y: auto`,
so it scrolls while the rest of the page keeps `touch-action: none`.

- A press on a language button dispatches `SetLang` and re-renders the page's text from the new view. The current
  language has `aria-pressed="true"`, a tick before its word and an underline.
- A press on back removes the page and calls `onClose`, which sets the title's 0.7 s lock (`returnLockMs`, as after a
  trial).
- Presses within 450 ms of opening are ignored (`pressable` from `button-lock.ts`), so a quick second tap does not
  press a button that has appeared under the finger.
- Focus moves to the way back when the page opens, and back to the pressed language button after it redraws, so it is
  never lost on `body`. Escape closes the page like the way back.
- Buttons handle `click`, which a finger tap and a mouse click both send. The page covers the canvas, but Phaser also
  listens for touches and clicks on the window, so `TitleScene` keeps a flag, `parentsOpen`, set when it opens the page
  and cleared by `onClose`; while it is set the title starts nothing and opens nothing (found by the smoke, see
  `docs/evidence/didnt-work.md`).

## Smoke

`e2e/parents-helpers.ts` taps the parent button on the canvas (a real tap at `titleParentsButton`) until the page is
visible, and reads the page through Playwright locators (role and text), which is the screen for HTML. "The title is
drawn" is read from ten points on the five entrances' gold panels: a probe of both titles and of every trial's first
screen found the title the only screen gold at all ten. The title's language is read from a fingerprint of the opaque
"For parents" button, compared with a fresh title in each language.

| test | mode | what |
|---|---|---|
| `smoke.mobile.parents.spec.ts` | normal (`./?lang=ja`, `./?lang=en`) | `window.__game` undefined, no overlay; tap "For parents", five lessons L1 to L5 read, no placeholder; switch the language and read the other language's heading and `lang`; back; the title drawn again, its button's fingerprint now the other language's; it opens again in that language; offline after the first load |
| the same file | judge | opening changes no state; the language after back is the state's language and nothing else changed; a double tap on "Back" and the middle of the title does not start trial 1; a tap on the page does not reach the title; the page scrolls (a real touch drag on Chromium; on WebKit, which has no wheel or touch drag in Playwright, the scroll container and its `touch-action` are checked and it is scrolled from script) and "Back" stays in view |
| `smoke.mobile.judge.spec.ts` | judge and normal | `?judge=1&trial=n` for 1 to 6: the state is the entrance's first state, the overlay says trial n and is above the canvas, the title is not drawn; `trial=0`, `7`, `x`, empty, none: the title; `?trial=n` without judge: the title, no `__game`, no overlay; in normal mode each of the six entrances still opens a trial with a tap, read from the screen; `lang` in judge mode; a direct start offline; the README's 4-minute path played step by step |
| `smoke.desktop.parents.spec.ts` | normal | the same parent screen with the mouse: open, no sideways scroll, scroll with the wheel, switch, back, open again in the new language |

Every existing smoke file that reads `window.__game` changes `page.goto("./?lang=…")` and `page.goto("./")` to the same
address with `judge=1` first. No assertion changes. The overlay shrinks the canvas by 32 CSS pixels; the helpers find
the canvas by its bounding box and scale every point by it, so they keep working.

## Reuse and alternatives

| need | reused | alternative and why not |
|---|---|---|
| state, language | `createGame`, `SetLang`, `pickLang` | a second language store: two sources for one value |
| start a trial | the start events and `newSeed` the title uses | a judge-only event or a hand-made state: it could show a state the game cannot reach |
| locks | `pressable`, `returnLockMs` | none needed |
| words | `strings.*.json` for the child-readable label, `parents.*.json` for the page | literals in `src/game/` (forbidden) |
| the page | HTML over the canvas | a Phaser scene with text: long Japanese paragraphs would need a hand-made scroll and line breaking on a canvas, and no selection or screen reader |

## Decisions and alternatives

- **The parent screen is HTML, not a Phaser scene, and not a domain phase.** It is text to read: HTML gives scrolling,
  line breaking for Japanese, the screen reader, text size settings and selection for free, and the smoke reads it
  through locators. It is not a `phase`: INV-1 keeps its three phases, `src/domain` is not touched, and the state while
  the page is open is the title's. The cost is a second kind of screen; it is one file of painting (`ui/`) over one
  unit-tested view.
- **The parent button is 200 x 56, below the 80 x 80 minimum of the child's targets.** The strip under the lowest
  entrance is 68 pixels high, and the entrances may not move (REQ-10.1.4). The button is for adults and still meets the
  44 x 44 CSS-pixel touch target of common guidelines on a phone. A smaller, quieter button is also less tempting for a
  child than a gold one. Alternatives: a corner icon (needs a symbol a parent must guess), a long press (hidden, and not
  one finger and a mouse alike), an address (`?parents=1`; parents should not need one).
- **The label is in the child's script.** The button sits on a child's screen, so its Japanese is kana (`おうちのかたへ`,
  the usual heading of notes for parents in Japanese children's books) and goes through `npm run kid`. The page's back
  button is kana too (`タイトルに もどる`). The rest of the page is ordinary Japanese.
- **The language buttons show both names in their own language.** A parent who cannot read the current language can
  still find theirs. The language goes through `SetLang`, so the title and the trials follow and nothing else changes.
- **Nothing is saved.** A chosen language is kept for the visit, not across reloads. Saving would need storage the game
  does not use today, and the page says so. `?lang=` in the address keeps a language across reloads.
- **The overlay pushes the game down instead of floating over it.** A floating strip over the canvas would hide part of
  a screen (the row of steps in trial 6 is at the top) and would break the smoke's pixel readings. Fitting the canvas
  under the strip makes the game 32 CSS pixels shorter in judge mode only. Alternatives: an overlay in the side margins
  (there are none on some phones), a toggle (one more control for a judge).
- **The overlay is English only and in its own file.** It is for judges, who read the README in English. A `judge` group
  in `strings.*.json` would fall under the kid rule in Japanese for words no child sees.
- **`window.__game` only in judge mode.** It lets any page script read and change the state. Normal players do not need
  it; the e2e contract already uses `?judge=1` (`AGENTS.md`). The smoke files that navigated without it are moved to it,
  and a normal-mode smoke checks the screen instead of the state.
- **A direct start happens before the first frame.** Dispatching before `boot` means the title is never shown, and the
  trial's scene starts the way it does after a tap. Dispatching after the title appears would add a flash and a timing
  question.
- **`trial` without `judge` is ignored, not an error.** A shared link with `?trial=3` opens the normal title.
- **Bad `trial` values open the title.** `0`, `7`, `1.5`, `x` and an empty value are all "no trial". There is no
  message: the overlay shows the title.
- **No new domain invariant.** The rules here are about the address, the page and the screen; they are covered by unit
  tests and the smoke. `domain-invariants.md` asks for no confirmation-only invariants.

## Risks

- A child may open the parent screen by chance. The back button is at the top, in kana, and the title is locked for
  0.7 s after it, so the child loses nothing.
- WebKit does not start in the authoring sandbox (`docs/evidence/didnt-work.md`). The mobile smoke runs there on
  Chromium with the iPhone 13 touch profile; CI's WebKit run is what counts.
- The production address shows this spec only after the pull request is merged and deployed. The README describes the
  merged state.
- More kanji in `parents.ja.json` makes the subset font larger; `check-size.mjs` holds it under 200 KB.
