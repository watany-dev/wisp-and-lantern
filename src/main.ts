// Scaffold stub: replaced by .kiro/specs/01-core-loop
// Judge mode (`?judge=1`, .kiro/specs/10-parent-judge): the overlay, `window.__game` and the direct start of
// `?trial=n`. None of them exists in normal mode.

import { boot } from "./game/boot";
import { createGame, directStart, exposeGame, pickLang, readJudgeParams } from "./game/judge";
import { newSeed } from "./game/seed";
import { mountJudgeBar } from "./game/ui/judge-bar";
import { initialState } from "./domain/state";

declare global {
  interface Window {
    __game?: Parameters<typeof exposeGame>[0]["__game"];
  }
}

const params = readJudgeParams(window.location.search);
const game = createGame({ ...initialState, lang: pickLang(params, navigator.language) });
if (params.judge) {
  exposeGame(window, game);
  mountJudgeBar(game);
  // The trial's own start event, before the first frame: the title's first render starts the trial's scene.
  const start = directStart(params, newSeed());
  if (start) game.dispatch(start);
}

// Load the bundled font before the first frame so text never renders in a system font.
document.fonts
  .load('16px "ZenMaru"', String.fromCodePoint(0x3042))
  .catch(() => undefined)
  .finally(() => boot(document.getElementById("app")!, game));
