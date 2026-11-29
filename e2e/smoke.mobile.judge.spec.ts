import { expect, test, type Page } from "@playwright/test";
import en from "../src/content/parents.en.json" with { type: "json" };
import ja from "../src/content/parents.ja.json" with { type: "json" };
import { wishAt } from "../src/domain/lane";
import { titleCrownButton } from "../src/game/crown-layout";
import { titleFieldButton } from "../src/game/field-layout";
import { canvas } from "../src/game/lane-layout";
import { titleLanternButton } from "../src/game/lantern-layout";
import { titleShadowsButton } from "../src/game/shadows-layout";
import { titleShedButton } from "../src/game/shed-layout";
import { expectSteps, leaveToTitle, playChain } from "./crown-helpers";
import { keepStars, sortAll, sortRight } from "./field-helpers";
import {
  askWisp,
  collectErrors,
  expectBrought,
  expectBundledFont,
  gameState,
  pickCards,
  pickOne,
  pressButton,
  tapper,
  type GameState,
} from "./helpers";
import {
  backToTitle,
  chooseLanguage,
  expectLessons,
  expectTitleDrawn,
  htmlTap,
  openParentsPage,
  overlay,
  parentsPage,
  titleDrawn,
} from "./parents-helpers";

// Judge mode and the direct start (.kiro/specs/10-parent-judge, REQ-10.5 to REQ-10.7, REQ-10.10.2, REQ-10.11.3 and
// REQ-10.11.5). Every press is a real touch tap. In normal mode nothing is read from the state.

const names = [
  "The Dark Lane",
  "The Locked Shed",
  "The Wisp Field",
  "The Listening Shadows",
  "The Flickering Lantern",
  "The Hollow Crown",
];

async function open(page: Page, query: string) {
  await page.goto(`./${query}`);
  await expect(page.locator("canvas")).toBeVisible();
  await expectBundledFont(page);
}

const hasGame = (page: Page) => page.evaluate(() => typeof (window as { __game?: unknown }).__game);

/** The first state of trial n, as a tap on its entrance gives it: nothing done, no score, a full clock. */
function expectFirstState(s: GameState, trial: number) {
  expect(s).toMatchObject({ phase: "trial", trial });
  expect(s.run).toMatchObject({ score: 0, streak: 0, best: 0, record: false });
  if (trial === 6) expect(s.run.remainingMs).toBe(60_000);
  else expect(s.run.remainingMs).toBeGreaterThan(50_000);
  const first: Record<number, Record<string, unknown>> = {
    1: { lane: { wish: 0, pick: { color: null, thing: null }, asked: false } },
    2: { shed: { stage: "choosing", round: 0, pick: null } },
    3: { field: { stage: "sorting", round: 0, looking: null, note: null } },
    4: { shadows: { stage: "deciding", round: 0 } },
    5: { lantern: { stage: "looking", round: 0, note: null } },
    6: { crown: { stage: "telling", chain: 0, told: { roof: null, light: null }, note: null } },
  };
  expect(s).toMatchObject(first[trial]!);
}

for (const trial of [1, 2, 3, 4, 5, 6]) {
  test(`REQ-10.6.1, REQ-10.6.2, REQ-10.7: ?judge=1&trial=${trial} opens trial ${trial} at its start, with the overlay`, async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await open(page, `?judge=1&trial=${trial}&lang=en`);
    expect(await hasGame(page)).toBe("object");
    expectFirstState(await gameState(page), trial);
    await expect(overlay(page)).toContainText(`JUDGE / trial ${trial} ${names[trial - 1]} / `);
    // The trial's screen is drawn, not the title's, and the overlay covers none of it.
    await page.waitForTimeout(1_000);
    expect(await titleDrawn(page)).toBe(false);
    const bar = (await overlay(page).boundingBox())!;
    const game = (await page.locator("canvas").boundingBox())!;
    expect(game.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
    expect(await overlay(page).evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
    if (trial === 6) await expectSteps(page, ["now", "later", "later", "later", "later"]);
    await page.screenshot({ path: `e2e/screenshots/mobile-judge-trial-${trial}.png` });
    expect(errors).toEqual([]);
  });
}

test("REQ-10.6.3: ?judge=1 with no trial or an invalid one opens the title, with the overlay", async ({
  page,
}) => {
  for (const query of [
    "?judge=1",
    "?judge=1&trial=",
    "?judge=1&trial=0",
    "?judge=1&trial=7",
    "?judge=1&trial=x",
  ]) {
    await open(page, `${query}&lang=en`);
    await expectTitleDrawn(page);
    expect((await gameState(page)).phase).toBe("title");
    await expect(overlay(page)).toHaveText("JUDGE / title / best 0 / en");
  }
});

test("REQ-10.5.3, REQ-10.6.4: without judge=1, trial is ignored, and there is no overlay and no window.__game", async ({
  page,
}) => {
  for (const query of [
    "?trial=3&lang=en",
    "?trial=1&lang=ja",
    "?judge=0&trial=6",
    "?judge=true&trial=2",
  ]) {
    await open(page, query);
    await expectTitleDrawn(page);
    await page.waitForTimeout(1_000);
    expect(await titleDrawn(page)).toBe(true);
    expect(await hasGame(page)).toBe("undefined");
    await expect(overlay(page)).toHaveCount(0);
  }
});

test("REQ-10.5.3, REQ-10.8.2: in normal mode every entrance still opens its trial with a tap, read from the screen", async ({
  page,
}) => {
  // Six loads of the game, one per entrance.
  test.setTimeout(120_000);
  const tap = tapper(page);
  const entrances = [
    { x: canvas.width / 2, y: canvas.height / 2 },
    titleShedButton,
    titleFieldButton,
    titleShadowsButton,
    titleLanternButton,
    titleCrownButton,
  ];
  for (const at of entrances) {
    await open(page, "?lang=en");
    await expectTitleDrawn(page);
    await expect(async () => {
      await tap({ x: at.x, y: at.y });
      // A full-page screenshot at 3x takes a while on a busy runner: give the reading a few of them.
      await expect.poll(() => titleDrawn(page), { timeout: 5_000 }).toBe(false);
    }).toPass({ timeout: 20_000 });
    expect(await hasGame(page)).toBe("undefined");
  }
});

test("REQ-10.6.5: the address's language works in judge mode and with a direct start", async ({
  page,
}) => {
  await open(page, "?judge=1&trial=4&lang=ja");
  expect(await gameState(page)).toMatchObject({ lang: "ja", trial: 4 });
  await expect(overlay(page)).toContainText(" / ja");
  await open(page, "?lang=en&judge=1");
  expect(await gameState(page)).toMatchObject({ lang: "en", phase: "title" });
});

test("REQ-10.9.3: a direct start plays offline after the first load", async ({ page, context }) => {
  const errors = collectErrors(page);
  const tap = tapper(page);
  await open(page, "?judge=1&trial=3&lang=ja");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await sortRight(page, tap, 0);
  expect((await gameState(page)).run.score).toBe(100);
  expect(requests).toEqual([]);
  expect(errors).toEqual([]);
});

// README, "For judges": the 4-minute path, step by step as written there, with real taps.
test("REQ-10.10.2, REQ-10.11.5: the README's 4-minute path: trial 1, trial 3, trial 6, the parent screen", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors = collectErrors(page);
  const tap = tapper(page);

  // 0 to 1 min: trial 1. Only the yellow card and the wisp bring a yellow pumpkin; "Next"; then the yellow card, the
  // lantern card and the wisp find the wish, a yellow lantern.
  await open(page, "?judge=1&trial=1&lang=en");
  const wish = wishAt(0);
  expect(wish).toEqual({ color: "yellow", thing: "lantern" });
  await pickOne(page, tap, "yellow");
  await askWisp(page, tap);
  await expectBrought(page, "yellow pumpkin");
  await pressButton(page, tap);
  await pickCards(page, tap, wish.color, wish.thing);
  await askWisp(page, tap);
  await expectBrought(page, "yellow lantern");
  expect((await gameState(page)).run.score).toBe(100);

  // 1 to 2 min: trial 3. Tap each star to look at it closely, say real or fake, then keep the real stars.
  await open(page, "?judge=1&trial=3&lang=en");
  await sortAll(page, tap);
  await keepStars(page, tap);
  expect((await gameState(page)).field.stage).toBe("kept");

  // 2 to 3 min: trial 6. One lamp: tell, give, go, check, fix, check.
  await open(page, "?judge=1&trial=6&lang=en");
  await playChain(page, tap);
  expect((await gameState(page)).crown).toMatchObject({ stage: "lit", chain: 0 });

  // 3 to 4 min: "Title" at the bottom right, then "For parents" at the bottom of the title.
  await leaveToTitle(page, tap);
  await expectTitleDrawn(page);
  await page.waitForTimeout(800);
  await openParentsPage(page, tap);
  await expectLessons(page, Object.values(en.lessonLabels));
  await chooseLanguage(page, htmlTap, ja.languageName);
  await expect(parentsPage(page).locator("h1")).toHaveText(ja.heading);
  await backToTitle(page, htmlTap, ja.back);
  await expectTitleDrawn(page);
  expect(await gameState(page)).toMatchObject({ phase: "title", lang: "ja" });
  expect(errors).toEqual([]);
});
