# Wisp & Lantern

A mobile game for 6-year-olds that teaches how to work with an AI agent: a ghost helper that does
nothing until you ask, does exactly what you ask, and sometimes gets it wrong.

## Play

- Live: https://watany-dev.github.io/wisp-and-lantern/ (deployed from `main` on every merge).
- Portrait phone with one finger, or desktop with the mouse only. No install, no sign-in, no network after the first load.
- Every trial is open from the title from the first visit: tap the middle of the title for trial 1, or one of the five buttons for trials 2 to 6. "For parents" at the bottom of the title opens the parent screen.

## For judges

Judge mode is the normal game with three additions. Add `judge=1` to the address:

| address | what you get |
|---|---|
| https://watany-dev.github.io/wisp-and-lantern/?judge=1&lang=en | the title, with a state line at the top |
| https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=1&lang=en | trial 1, The Dark Lane (tell it clearly) |
| https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=2&lang=en | trial 2, The Locked Shed (hand over the tools) |
| https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=3&lang=en | trial 3, The Wisp Field (check it) |
| https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=4&lang=en | trial 4, The Listening Shadows (keep secrets) |
| https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=5&lang=en | trial 5, The Flickering Lantern (tell it what's wrong) |
| https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=6&lang=en | trial 6, The Hollow Crown (all five in one chain) |

What judge mode changes, and what it does not:

- `trial=n` (1 to 6) opens that trial at once, at its normal start: the first round, a full 60-second clock for trials 1 to 5, no score. It uses the same start as the title's button; nothing is skipped, cleared or scored for you. Any other `trial` value, or none, opens the title. Without `judge=1`, `trial` is ignored.
- A strip at the top (one line on a desktop, two on a phone) shows the screen, the trial's stage, the round (or the lamp in trial 6), the time left, the score, the session's best and the language. The game is fitted under it, so the strip covers nothing and takes no taps.
- `window.__game` (`state()` and `dispatch()`) exists in judge mode only; the automated tests use it.
- Nothing is unlocked (every trial is already open), and no rule, clock or score changes. `lang=ja` or `lang=en` works in both modes; without it the browser's language is used, else English.

A 4-minute path. Each trial is a short sample; playing one to the end is not needed.

1. **0:00–1:00, trial 1** ([`?judge=1&trial=1&lang=en`](https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=1&lang=en)). The first wish is a yellow lantern. Tap only the yellow card, then the wisp: it brings a yellow pumpkin, because it chose the object itself. Tap "Next", then tap the yellow card and the lantern card, then the wisp: it finds the wish and scores. The 60-second clock runs.
2. **1:00–2:00, trial 3** ([`?judge=1&trial=3&lang=en`](https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=3&lang=en)). The wisp brought five stars; one or two are fakes, which shine brighter and have a dotted rim. Tap a star to look at it closely, then tap "real" or "fake". A wrong answer sorts nothing and you look again. With all five sorted, tap "Keep the real stars".
3. **2:00–3:00, trial 6** ([`?judge=1&trial=6&lang=en`](https://watany-dev.github.io/wisp-and-lantern/?judge=1&trial=6&lang=en)). One lamp is one chain, shown in the row at the top: Tell (pick a roof and a light like the lamp on the left, then "Tell"), Give (the tool that clears the shed's door; the house key, address or password is a secret and moves nothing), Go ("Go!"), Check (the wisp always slips in one part: compare the two lamps row by row and say "Different"), Fix (tap the part that is not the same, then the right card), and Check again ("Same"). No clock.
4. **3:00–4:00, the parent screen**. Tap "Title" at the bottom right of trial 6, then "For parents" at the bottom of the title. It explains L1 to L5 for parents, what the game simplifies, and the network and saving behaviour. Switch to Japanese with the language buttons at the top (each language is named in its own script), then press the gold button at the top left to go back: the title is now in Japanese.

## For parents

Wisp & Lantern is for children aged 5 to 8, with a grown-up nearby. The helper in the game, the wisp, does nothing until it is asked, does what it is told, and sometimes gets it wrong. The same text, in more detail and in Japanese and English, is on the parent screen ("For parents" at the bottom of the title).

| lesson | trials | with a real AI | what the game simplifies |
|---|---|---|---|
| L1 Tell it clearly | 1, 6 | A vague request gets a guess; say what you want and what matters. | The wisp keeps every card it is given; a real AI can misread a clear request. |
| L2 Hand over the tools | 2, 6 | An AI can only act through the tools and permissions it is given; give what the job needs, not more. | One tool fits one job; real tools and permissions are not matched like this. |
| L3 Check it | 3, 6 | AI makes mistakes that can look right; check before you use or pass on an answer. | The fake always has a visible clue; real mistakes can be hard to see. |
| L4 Keep secrets | 4, 6 | Do not type passwords, addresses or other private details into an AI. | Six things in two fixed kinds; real cases need a grown-up, and the game does not show what a service does with data. |
| L5 Tell it what's wrong | 5, 6 | When a result is almost right, say which part to change and how. | The wisp changes exactly the part it is told; a real AI may change more or less. |

- **Playing together.** Play the first round of each trial with your child and let them tap. Afterwards ask the question the parent screen gives for that lesson (for example "How did you know that star was a fake?"). When your child meets an AI tool, ask: what did you tell it, what did you give it, did you check it?
- **What it does not teach or replace.** The rules are fixed so that one habit is learned at a time; they do not describe how any real AI behaves. The game does not say that AI knows everything, is always right when asked well, or is a friend; it names no product and does not use fear. It does not replace your family's rules for AI apps, accounts and age limits.
- **Language.** The parent screen's buttons switch the page and the game between Japanese and English; the choice stays when you go back to the title and does not change the game. The game starts in the address's language (`?lang=ja` or `?lang=en`), else the browser's, else English.
- **Offline.** Once the page has loaded, the game makes no network requests, so it keeps working in airplane mode while the page stays open. There is no offline install (no service worker): reloading while offline is not supported.
- **Network and saving.** The files are served by GitHub Pages; loading them is an ordinary web request. The game has no sign-in, ads or analytics and sends nothing about your child. It saves nothing on the device (no cookies, no local storage), so closing or reloading the page clears the best scores and the language goes back to the starting one. The automated smoke tests check, for every trial and the parent screen, that no request is made after the first load; they cannot check what GitHub Pages logs about the first load.

## How to run

- Node.js version in `.nvmrc`, then `npm ci` and `npm run dev`.
- Deploying (GitHub Pages, PR previews, rulesets, labels, secrets): see [`docs/maintainer-setup.md`](docs/maintainer-setup.md).

## How to test

- `npm run check` — format, lint and typecheck (`vp check`: Oxfmt, Oxlint, TypeScript 7), unused code (knip), unit and property tests with coverage (95% minimum on `src/`, Phaser rendering code excluded), repository checks, ShellCheck (when available), mutation tests, production build and size budget.
- `npm run build && npm run smoke` — Playwright smoke on a phone (WebKit) and desktop (Chromium).
- `npm run bench` — benchmarks in `src/**/__perf__/`. On pull requests CI fails if any is more than 5% slower than the base branch (`scripts/check-perf.mjs`).
- `FC_RUNS=2000 FC_SEED=<n> npx vp test run pbt` — reproduce a nightly property-test failure.

## Repository map

- `src/domain/` pure game rules, `src/game/` Phaser scenes, `src/content/` text and cards (JSON).
- `e2e/` Playwright smoke, `perf/` benchmark harness, `scripts/` repository checks and tools.
- `.github/` CI, PR gate, preview and production deploys, nightly checks.
- `.kiro/` specs, steering, hooks and agents. `docs/` design notes, checklists and `docs/evidence/`.

## Prior work

None.

## Tooling

The build scaffold (Vite+, Phaser, test and CI configuration) started from a standard template. Vite+ bundles Vite, Vitest, Oxlint and Oxfmt; their settings live in `vite.config.ts`. CI lints the workflows with zizmor and zghalint. All specs, steering, hooks, agents and game logic are built with Kiro; see `docs/kiro-usage.md`.

## Third-party tools

_To be written: libraries and services used, with versions from `package.json`._

## Kiro usage

See [`docs/kiro-usage.md`](docs/kiro-usage.md).

## Assets & font credits

See [`public/assets/CREDITS.md`](public/assets/CREDITS.md). Zen Maru Gothic is used under the SIL Open Font License 1.1.

## License

MIT — see [`LICENSE`](LICENSE).
