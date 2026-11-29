// Scaffold stub: replaced by .kiro/specs/01-core-loop

import type { GameEvent } from "../domain/events";
import { reduce } from "../domain/reducer";
import type { GameState, Lang } from "../domain/state";

export type JudgeParams = { judge: boolean; trial: number | null; lang: Lang | null };

/** Reads `?judge=1`, `?trial=n` and `?lang=ja|en` from a URL query string. */
export function readJudgeParams(search: string): JudgeParams {
  const q = new URLSearchParams(search);
  const trial = Number(q.get("trial"));
  const lang = q.get("lang");
  return {
    judge: q.get("judge") === "1",
    trial: Number.isInteger(trial) && trial >= 1 && trial <= 6 ? trial : null,
    lang: lang === "ja" || lang === "en" ? lang : null,
  };
}

/** The event each trial's entrance on the title sends (`TitleScene`), by trial number (REQ-10.6.1). */
const startEvents: Readonly<Record<number, (seed: number) => GameEvent>> = {
  1: () => ({ type: "Start" }),
  2: (seed) => ({ type: "StartShed", seed }),
  3: (seed) => ({ type: "StartField", seed }),
  4: (seed) => ({ type: "StartShadows", seed }),
  5: (seed) => ({ type: "StartLantern", seed }),
  6: (seed) => ({ type: "StartCrown", seed }),
};

/** The start event of trial 1 to 6, the same one its title entrance sends; `null` for any other number. */
export function startEventFor(trial: number, seed: number): GameEvent | null {
  return startEvents[trial]?.(seed) ?? null;
}

/**
 * The direct start of `?judge=1&trial=n` (REQ-10.6): the trial's own start event, or `null` when the visit is not in
 * judge mode or names no valid trial, so the game opens on the title.
 */
export function directStart(params: JudgeParams, seed: number): GameEvent | null {
  return params.judge ? startEventFor(params.trial ?? 0, seed) : null;
}

/** The URL language wins, then the browser language, then English. */
export function pickLang(params: JudgeParams, browserLang: string | undefined): Lang {
  return params.lang ?? (browserLang?.toLowerCase().startsWith("ja") ? "ja" : "en");
}

export type Game = {
  state: () => GameState;
  dispatch: (event: GameEvent) => void;
  subscribe: (listener: (state: GameState) => void) => () => void;
};

export function createGame(initial: GameState): Game {
  let current = initial;
  const listeners = new Set<(state: GameState) => void>();
  return {
    state: () => current,
    dispatch: (event) => {
      current = reduce(current, event);
      for (const listener of listeners) listener(current);
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Exposes `window.__game = { state, dispatch }` for e2e tests and judges. `main.ts` calls it in judge mode only. */
export function exposeGame(
  target: { __game?: Pick<Game, "state" | "dispatch"> | undefined },
  game: Game,
): void {
  target.__game = { state: game.state, dispatch: game.dispatch };
}
