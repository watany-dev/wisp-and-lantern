import { describe, expect, it } from "vite-plus/test";
import words from "../../content/judge.json";
import type { GameEvent } from "../../domain/events";
import { reduce } from "../../domain/reducer";
import { initialState, type GameState } from "../../domain/state";
import { judgeLine } from "../judge-view";

const play = (...events: GameEvent[]): GameState => events.reduce(reduce, initialState);

describe("judgeLine (REQ-10.7.1)", () => {
  it("names the title, the best score and the language", () => {
    expect(judgeLine(initialState)).toBe("JUDGE / title / best 0 / en");
    expect(judgeLine(play({ type: "SetLang", lang: "ja" }))).toBe("JUDGE / title / best 0 / ja");
  });

  it("shows trial 1's stage, the clock rounded up, the score and the best", () => {
    expect(judgeLine(play({ type: "Start" }))).toBe(
      "JUDGE / trial 1 The Dark Lane / picking / 60 s / score 0 / best 0 / en",
    );
    const asked = play({ type: "Start" }, { type: "PickCard", card: "red" }, { type: "Ask" });
    expect(judgeLine(reduce(asked, { type: "Tick", ms: 1_001 }))).toBe(
      "JUDGE / trial 1 The Dark Lane / asked / 59 s / score 0 / best 0 / en",
    );
  });

  it("shows the stage and the round, counted from 1, of trials 2 to 5", () => {
    expect(judgeLine(play({ type: "StartShed", seed: 0 }))).toBe(
      "JUDGE / trial 2 The Locked Shed / choosing / round 1 / 60 s / score 0 / best 0 / en",
    );
    expect(judgeLine(play({ type: "StartField", seed: 0 }))).toBe(
      "JUDGE / trial 3 The Wisp Field / sorting / round 1 / 60 s / score 0 / best 0 / en",
    );
    expect(judgeLine(play({ type: "StartShadows", seed: 0 }))).toBe(
      "JUDGE / trial 4 The Listening Shadows / deciding / round 1 / 60 s / score 0 / best 0 / en",
    );
    expect(judgeLine(play({ type: "StartLantern", seed: 0 }))).toBe(
      "JUDGE / trial 5 The Flickering Lantern / looking / round 1 / 60 s / score 0 / best 0 / en",
    );
  });

  it("follows a later round and the score", () => {
    const shed = play({ type: "StartShed", seed: 0 });
    const s: GameState = {
      ...shed,
      shed: { ...shed.shed, round: 2 },
      run: { ...shed.run, score: 250, best: 400 },
    };
    expect(judgeLine(s)).toBe(
      "JUDGE / trial 2 The Locked Shed / choosing / round 3 / 60 s / score 250 / best 400 / en",
    );
  });

  it("shows trial 6's stage and lamp, with no clock and no score", () => {
    const crown = play({ type: "StartCrown", seed: 0 });
    expect(judgeLine(crown)).toBe("JUDGE / trial 6 The Hollow Crown / telling / lamp 1 of 3 / en");
    const second: GameState = { ...crown, crown: { stage: "lit", seed: 0, chain: 1 } };
    expect(judgeLine(second)).toBe("JUDGE / trial 6 The Hollow Crown / lit / lamp 2 of 3 / en");
    const clear: GameState = { ...crown, crown: { stage: "clear", seed: 0 } };
    expect(judgeLine(clear)).toBe("JUDGE / trial 6 The Hollow Crown / clear / lamp 3 of 3 / en");
  });

  it("shows the end screen with the trial, the score and the best", () => {
    const over = play({ type: "StartField", seed: 0 }, { type: "Tick", ms: 60_000 });
    expect(judgeLine(over)).toBe("JUDGE / trial 3 The Wisp Field / end / score 0 / best 0 / en");
  });
});

describe("the overlay's words (REQ-10.7.3)", () => {
  const all = (value: unknown): string[] => {
    if (typeof value === "string") return [value];
    return value !== null && typeof value === "object" ? Object.values(value).flatMap(all) : [];
  };

  it("are printable ASCII only, so the subset font covers them", () => {
    for (const text of all(words)) expect(text).toMatch(/^[\x20-\x7e]+$/);
  });

  it("name the six trials", () => {
    expect(words.names).toHaveLength(6);
  });
});
