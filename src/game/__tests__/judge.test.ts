// Scaffold stub: replaced by .kiro/specs/01-core-loop

import { describe, expect, it } from "vite-plus/test";
import type { GameEvent } from "../../domain/events";
import { reduce } from "../../domain/reducer";
import { initialState } from "../../domain/state";
import {
  createGame,
  directStart,
  exposeGame,
  pickLang,
  readJudgeParams,
  startEventFor,
} from "../judge";

describe("readJudgeParams", () => {
  it("reads judge, trial and lang", () => {
    expect(readJudgeParams("?judge=1&trial=3&lang=ja")).toEqual({
      judge: true,
      trial: 3,
      lang: "ja",
    });
  });

  it("ignores missing and invalid values", () => {
    expect(readJudgeParams("")).toEqual({ judge: false, trial: null, lang: null });
    expect(readJudgeParams("?judge=yes&trial=7&lang=fr")).toEqual({
      judge: false,
      trial: null,
      lang: null,
    });
    expect(readJudgeParams("?trial=1.5").trial).toBeNull();
  });

  it("accepts trials 1 to 6 inclusive and both languages", () => {
    expect(readJudgeParams("?trial=1").trial).toBe(1);
    expect(readJudgeParams("?trial=6").trial).toBe(6);
    expect(readJudgeParams("?trial=0").trial).toBeNull();
    expect(readJudgeParams("?lang=en").lang).toBe("en");
  });
});

describe("pickLang", () => {
  const none = { judge: false, trial: null, lang: null };
  it("prefers the URL, then the browser, then English", () => {
    expect(pickLang({ ...none, lang: "en" }, "ja-JP")).toBe("en");
    expect(pickLang(none, "ja-JP")).toBe("ja");
    expect(pickLang(none, "de")).toBe("en");
    expect(pickLang(none, undefined)).toBe("en");
  });
});

describe("createGame", () => {
  it("applies events and notifies subscribers until they unsubscribe", () => {
    const game = createGame(initialState);
    const seen: string[] = [];
    const unsubscribe = game.subscribe((s) => seen.push(s.phase));
    game.dispatch({ type: "Start" });
    unsubscribe();
    game.dispatch({ type: "SetLang", lang: "ja" });
    expect(seen).toEqual(["trial"]);
    expect(game.state().lang).toBe("ja");
  });

  it("exposes state and dispatch on the target", () => {
    const game = createGame(initialState);
    const target: Parameters<typeof exposeGame>[0] = {};
    exposeGame(target, game);
    target.__game?.dispatch({ type: "Start" });
    expect(target.__game?.state().phase).toBe("trial");
  });
});

// Spec 10-parent-judge: the direct start of `?judge=1&trial=n` (REQ-10.6).

/** The events `TitleScene` sends from each entrance, written out from `createEntrances` and `start`. */
const entranceEvent = (trial: number, seed: number): GameEvent =>
  [
    { type: "Start" } as const,
    { type: "StartShed", seed } as const,
    { type: "StartField", seed } as const,
    { type: "StartShadows", seed } as const,
    { type: "StartLantern", seed } as const,
    { type: "StartCrown", seed } as const,
  ][trial - 1]!;

const judgeParams = (search: string) => readJudgeParams(search);

describe("startEventFor (REQ-10.6.1)", () => {
  it("is the event of each trial's entrance on the title", () => {
    for (const trial of [1, 2, 3, 4, 5, 6]) {
      expect(startEventFor(trial, 77)).toEqual(entranceEvent(trial, 77));
    }
  });

  it("is null for a number that is not a trial", () => {
    for (const trial of [0, 7, -1, 1.5, Number.NaN]) expect(startEventFor(trial, 1)).toBeNull();
  });
});

describe("directStart (REQ-10.6)", () => {
  it("starts trial n with ?judge=1&trial=n, in the state a tap on its entrance gives", () => {
    for (const trial of [1, 2, 3, 4, 5, 6]) {
      const event = directStart(judgeParams(`?judge=1&trial=${trial}`), 1234)!;
      const direct = reduce(initialState, event);
      expect(direct).toEqual(reduce(initialState, entranceEvent(trial, 1234)));
      expect(direct).toMatchObject({ phase: "trial", trial });
      expect(direct.run).toEqual(initialState.run);
    }
  });

  it("keeps the seed it is given, so the trial is the one the entrance would have opened", () => {
    expect(directStart(judgeParams("?judge=1&trial=6"), 5)).toEqual({
      type: "StartCrown",
      seed: 5,
    });
    expect(directStart(judgeParams("?judge=1&trial=3"), 9)).toEqual({
      type: "StartField",
      seed: 9,
    });
  });

  it("opens the title with ?judge=1 and no trial or an invalid one (REQ-10.6.3)", () => {
    for (const search of [
      "?judge=1",
      "?judge=1&trial=",
      "?judge=1&trial=0",
      "?judge=1&trial=7",
      "?judge=1&trial=1.5",
      "?judge=1&trial=x",
      "?judge=1&trial=-2",
    ]) {
      expect(directStart(judgeParams(search), 1)).toBeNull();
    }
  });

  it("ignores trial without judge=1 (REQ-10.6.4)", () => {
    for (const search of [
      "?trial=3",
      "?judge=0&trial=3",
      "?judge=true&trial=1",
      "?trial=6&lang=ja",
    ]) {
      expect(directStart(judgeParams(search), 1)).toBeNull();
    }
  });

  it("reads the language the same way with and without judge mode (REQ-10.6.5)", () => {
    expect(pickLang(judgeParams("?judge=1&trial=2&lang=ja"), "en-US")).toBe("ja");
    expect(pickLang(judgeParams("?lang=ja"), "en-US")).toBe("ja");
    expect(pickLang(judgeParams("?judge=1"), "ja-JP")).toBe("ja");
    expect(pickLang(judgeParams("?judge=1&lang=fr"), "de")).toBe("en");
  });
});
