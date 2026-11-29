// The judge overlay's one line (REQ-10.7): the screen, the trial's stage, its round or lamp, the clock and the score
// where the trial has them, the best score of the session and the language. Plain data in, plain data out (ADR 0003).
// English only: the overlay is for judges and is never shown in normal mode.
// Spec: .kiro/specs/10-parent-judge/design.md, "The overlay".

import words from "../content/judge.json";
import { lampCount } from "../domain/crown";
import type { GameState } from "../domain/state";

/** What the line says about the trial in progress: its stage and, where it has one, its round. */
type Progress = { stage: string; round: number | null };

const progressOf: Readonly<Record<number, (s: GameState) => Progress>> = {
  1: (s) => ({ stage: s.lane.asked ? words.asked : words.picking, round: null }),
  2: (s) => ({ stage: s.shed.stage, round: s.shed.round }),
  3: (s) => ({ stage: s.field.stage, round: s.field.round }),
  4: (s) => ({ stage: s.shadows.stage, round: s.shadows.round }),
  5: (s) => ({ stage: s.lantern.stage, round: s.lantern.round }),
};

const trialName = (trial: number) => `${words.trial} ${trial} ${words.names[trial - 1]}`;
const best = (s: GameState) => `${words.best} ${s.run.best}`;
const score = (s: GameState) => `${words.score} ${s.run.score}`;

/** Trial 6 has no clock and no score: its stage and which of the three lamps it is on. */
function crownParts(s: GameState): string[] {
  const c = s.crown;
  const lamp = c.stage === "clear" ? lampCount : c.chain + 1;
  return [c.stage, `${words.lamp} ${lamp} ${words.of} ${lampCount}`];
}

/** Trials 1 to 5 in a run: the stage, the round (1-based), the seconds left (rounded up), the score and the best. */
function runParts(s: GameState): string[] {
  const { stage, round } = progressOf[s.trial]!(s);
  const seconds = `${Math.ceil(s.run.remainingMs / 1000)} ${words.seconds}`;
  const at = round === null ? [] : [`${words.round} ${round + 1}`];
  return [stage, ...at, seconds, score(s), best(s)];
}

function screenParts(s: GameState): string[] {
  if (s.phase === "title") return [words.title, best(s)];
  if (s.phase === "over") return [trialName(s.trial), words.end, score(s), best(s)];
  return [trialName(s.trial), ...(s.trial === 6 ? crownParts(s) : runParts(s))];
}

export function judgeLine(state: GameState): string {
  return [words.mode, ...screenParts(state), state.lang].join(" / ");
}
