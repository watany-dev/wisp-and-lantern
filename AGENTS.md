# AGENTS.md

Wisp & Lantern is a portrait mobile web game (Phaser 4 + TypeScript 7 + Vite+) that teaches
6-year-olds how to work with an AI agent. It is a Kiroween 2026 hackathon entry.

## Commands
- `npm ci` — install exact versions from the lockfile
- `npm run dev` — dev server
- `npm run check` — format, lint and typecheck (`vp check`), knip, unit and property tests, repository
  checks, ShellCheck (`scripts/lint-shell.sh`; local binary or Docker, otherwise skipped with a notice),
  mutation tests, production build and size budget. Must pass before every PR. `npm run fmt` fixes
  formatting. It does **not** cover these CI jobs: `npm audit signatures` and
  `npm audit --omit=dev --audit-level=high` (network), Semgrep and gitleaks (Docker or CI only), zizmor
  and zghalint (workflows), `perf` (needs the base branch) and `smoke` (`npm run smoke`, needs browsers).
- `npm run mutation` — Stryker over the unit-tested code; any surviving mutant fails CI. Kill it with a
  test, or for an equivalent mutant add `// Stryker disable next-line <mutator>: <why no test can tell>`.
  CI runs it in three shards, on a pull request over the changed files only (`scripts/mutation-targets.mjs`,
  ADR 0005). Build shared test states inside a test or `beforeEach`, never when the file loads: code run at
  load time counts as covered by no test, and Stryker then runs every test for each of its mutants.
- `npm run build` / `npm run smoke` — production build / Playwright smoke (mobile + desktop)
- `scripts/__tests__/` runs every `check-*` gate against fixtures (part of `npm test`); CI also runs
  ShellCheck over `scripts/*.sh`. Change a gate together with its test.
- CI runs Semgrep (`p/default`) and fails on any finding. Fix the code; suppress only a false positive
  with `// nosemgrep: <rule-id>` and the reason on the same line.
- `npm run font` — regenerate the Japanese subset font after changing any string
- `npm run metrics` — regenerate `docs/evidence/metrics.md`

## Layout
See `.kiro/steering/structure.md` (directories, test helpers, where invariants live) and
`.kiro/steering/tech.md` (stack and how each rule is enforced).

## Hard rules
Numbered rules 1 to 7 are in `.kiro/steering/product.md`. Other files cite them as "hard rule n".
Named domain invariants (`INV-n`) are in `.kiro/steering/domain-invariants.md`; each needs a
property test in the same PR.

## Workflow
- One task from `.kiro/specs/<spec>/tasks.md` per branch and per PR. Branch name `<spec>/<task>`,
  e.g. `02-trial-tell/3.2`.
- PR title: English conventional commit, e.g. `feat(trial-tell): add color cards`.
  Fill in every section of `.github/pull_request_template.md`, including Spec and Decisions.
  For Reviewer, run the `reviewer` agent (`.kiro/agents/`), and `kid-reader` when strings change.
- Protected paths (`.github/`, `.kiro/permissions.yaml`, `.kiro/settings/`, `scripts/check-*`,
  test and lint configs (`vite.config.ts`, `.zghalint.yml`), `package.json`, `package-lock.json`,
  `docs/evidence/playtest-*`): never change them to make a check pass. Any other change to them is
  allowed; give the reason in the PR.
- No step waits for a human. When something is unclear, choose the answer you would have
  recommended, record the question and your choice under Decisions in the PR, and continue.
- Never push to `main`, never force-push, never edit playtest records.
- e2e tests navigate with relative URLs (`page.goto("./?judge=1")`) so they work under any base path,
  and read state through `window.__game`, which exists only with `?judge=1` (spec `10-parent-judge`). A test of
  normal mode reads the screen instead.

## Cloud sessions
- The sandbox is a fresh clone every time. The `SessionStart` hook `.kiro/hooks/setup.json` runs
  `scripts/setup-session.sh`: it checks that `node -v` matches `.nvmrc` and then runs `npm ci`.
  `.npmrc` sets `engine-strict=true`, so `npm ci` also fails on the wrong Node. If the sandbox Node does
  not match, the script installs a pinned Node into `.cache/node` (`scripts/bootstrap-node.sh`; Kiro Web
  cannot run `nvm install`) and prints the `export PATH=… LD_LIBRARY_PATH=…` line to run in each new
  shell. Never report a check result from another runtime. If the hook did not run, run
  `bash scripts/setup-session.sh` yourself.
- A second `SessionStart` hook runs `scripts/bootstrap-ptuf.sh`, which installs the pinned
  [ptuf](https://github.com/watany-dev/ptuf) binary into `.cache/bin/`. The `PreToolUse` hook then
  sends every tool call to ptuf (policy in `.ptuf.yaml`). Some calls are denied (for example
  `rm -rf ~`, `curl … | sh`, `git push --force`, reading `.env`) and some need the user's approval
  (for example `bash -c`, `git reset --hard`), which counts as a denial when nobody can approve. On
  `main`, destructive git commands are denied. If ptuf is missing, every tool call is blocked until
  the bootstrap succeeds.
- When ptuf blocks a call, use the safer alternative it prints. Do not work around it. Only the
  maintainer changes `.kiro/hooks/`, `.ptuf.yaml` and `scripts/bootstrap-ptuf.sh`; ptuf itself
  denies edits to the first two.
- One task per PR: run `npm run check`, commit, open the PR, and merge it yourself once every
  required check is green (see `.kiro/skills/kick/SKILL.md`, step 7). Then you may start the next
  task on a new branch.
- The `Stop` hook appends to `docs/evidence/kiro-log/<session>.jsonl`. Commit that file with
  your change and never edit existing lines.
- You cannot test on a real phone. Verify device-facing changes with the Playwright smoke (mobile
  and desktop) on the PR preview; real-device checks happen in the weekly pass in
  `docs/device-checklist.md`, not per PR.
