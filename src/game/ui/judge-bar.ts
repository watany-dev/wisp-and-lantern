// The judge overlay (REQ-10.7): a one-line strip above the game, in judge mode only. `body.judge` makes `#app` shorter
// by the strip's height (`index.html`), so the canvas is fitted under it and nothing of the game is covered. The strip
// takes no press. Painting only; the line comes from `judge-view.ts` (ADR 0003).

import type { Game } from "../judge";
import { judgeLine } from "../judge-view";

/** Call before `boot`, so Phaser's FIT scale sees the shorter `#app`. */
export function mountJudgeBar(game: Game): void {
  const bar = document.createElement("div");
  bar.className = "judge-bar";
  bar.dataset["testid"] = "judge-overlay";
  document.body.classList.add("judge");
  document.body.prepend(bar);
  // `Tick` comes every frame: write the text only when it changes.
  const show = () => {
    const line = judgeLine(game.state());
    if (bar.textContent !== line) bar.textContent = line;
  };
  game.subscribe(show);
  show();
}
