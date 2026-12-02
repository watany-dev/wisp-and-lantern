# Environment

Every cell below comes from a file in the repository. A cell that says "not recorded" or "not established"
means no such file gives the value; it is not a guess. "checked on" is the date of the record the value comes
from, not the date it was last true.

| item | value | checked on |
|---|---|---|
| CLI version | Not recorded. No record shows the Kiro CLI being used: the only surface in `docs/evidence/kiro-log/` is `web`, and `docs/evidence/surfaces.md` marks the CLI "not used" for trial 1. | 2026-11-09 (`surfaces.md`) |
| IDE version | Not recorded. Same evidence as the CLI row: only `web` appears in `docs/evidence/kiro-log/`, and `surfaces.md` marks the IDE "not used" for trial 1. | 2026-11-09 (`surfaces.md`) |
| Web checked on | Kiro Web, version not recorded. Two `agent-stop` records with `surface: web` (`docs/evidence/kiro-log/20261103T063334Z-0316eb.jsonl`, `20261109T033719Z-bf15f8.jsonl`). The second was written by hand (`.kiro/specs/02-trial-tell/tasks.md` lines 157 to 158). | 2026-11-03 and 2026-11-09 |
| Node | 26.13.0, pinned in `scripts/bootstrap-node.sh` (`version="v26.13.0"`) and required by `.nvmrc` (`26`). The Kiro Web sandbox's own Node was 22, so `.kiro/hooks/setup.json` runs `scripts/setup-session.sh`, which installs the pinned copy into `.cache/node` (`.kiro/specs/10-parent-judge/tasks.md` lines 15 to 16). | 2026-11-29 (`10-parent-judge/tasks.md`) |
| OS | Not recorded. Indirect evidence only: `scripts/bootstrap-node.sh` picks a Node build from `uname` and unpacks an Amazon Linux 2023 x86_64 `libatomic` RPM without root, and `docs/evidence/didnt-work.md` says the Web sandbox has no apt. The OS release was not written down. | 2026-11-09 (`didnt-work.md`) |
| devices | No real device. The mobile smoke ran on Chromium with the iPhone 13 touch profile in the Web sandbox and on WebKit in CI (`.kiro/specs/10-parent-judge/tasks.md` lines 15 to 17; `docs/evidence/surfaces.md`). `AGENTS.md` says a real phone cannot be tested from the session; real-device checks are the weekly pass in `docs/device-checklist.md`. | 2026-11-29 (`10-parent-judge/tasks.md`) |
| credits remaining | Not recorded. No file under `.kiro/` or `docs/evidence/` holds a credit figure. | not checked |
| 1. A `pull_request_target` job (`guard`) can be a required check | Not established. `.github/workflows/guard.yml` defines the `guard` job, but no record says whether the repository set it as a required check, or that it worked as one. | not checked |
| 2. Two concurrent PR previews and a main deploy do not conflict on gh-pages | Not established. No record in `.kiro/` or `docs/evidence/` reports two previews and a deploy running together. | not checked |
| 3. Whether the Kiro GitHub App can apply labels; who authors its PRs | Not established for labels: no record shows it applying one (a `human-approved` label requirement was dropped from `.kiro/agents/reviewer.md` by `229188e`, ADR 0004). For authorship, `git log` shows the commits as `Kiro Agent`; which account opened each pull request is not in any `.kiro/` file. | 2026-11-03 (`229188e`) |
| 4. Whether Kiro uses the PR template | Not established. The instructions require it (`AGENTS.md` "Workflow", `.kiro/skills/kick/SKILL.md` step 5, `.kiro/agents/reviewer.md` `resources`), and task notes say tables are "in the pull request" (for example `.kiro/specs/03-trial-tell-vague-request/tasks.md` line 71). No file in the repository shows a filled-in template. | not checked |
| 5. Whether the hook payload or environment identifies the surface | Not established. `.kiro/hooks/evidence-log.json` does not read the surface from the payload: it sets `EVIDENCE_SURFACE` to `web` unless the variable is already set, and `scripts/evidence-log.sh` falls back to `p.surface`, then `unknown`. Both existing records have `"hook": null`, so no payload field was seen. | 2026-11-09 (`kiro-log`) |
| 6. The Pages soft limit (10 builds per hour) is not hit | Not established. No record in `.kiro/` or `docs/evidence/` counts Pages builds. | not checked |
