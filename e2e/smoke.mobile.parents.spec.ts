import { expect, test, type Page } from "@playwright/test";
import en from "../src/content/parents.en.json" with { type: "json" };
import ja from "../src/content/parents.ja.json" with { type: "json" };
import { canvas } from "../src/game/lane-layout";
import {
  canvasFrame,
  collectErrors,
  expectBundledFont,
  gameState,
  startTrial,
  tapper,
} from "./helpers";
import {
  backToTitle,
  chooseLanguage,
  expectLessons,
  expectTitleDrawn,
  htmlTap,
  openParentsPage,
  overlay,
  parentsButtonPrint,
  parentsPage,
  titleEntrances,
} from "./parents-helpers";

// The parent screen (.kiro/specs/10-parent-judge, REQ-10.1 to REQ-10.4, REQ-10.11.2): every press is a real touch
// tap, on the canvas for the title's button and on the HTML buttons of the page. In normal mode nothing is read from
// the state, because `window.__game` does not exist there; the page is read through its text and the title through
// its pixels.

const labels = (file: typeof en) => Object.values(file.lessonLabels);
const files = { ja, en };
const other = { ja: "en", en: "ja" } as const;

async function openNormal(page: Page, lang: "ja" | "en") {
  await page.goto(`./?lang=${lang}`);
  await expect(page.locator("canvas")).toBeVisible();
  await expectBundledFont(page);
}

async function expectNormalMode(page: Page) {
  expect(await page.evaluate(() => typeof (window as { __game?: unknown }).__game)).toBe(
    "undefined",
  );
  await expect(overlay(page)).toHaveCount(0);
  expect(await page.evaluate(() => document.body.classList.contains("judge"))).toBe(false);
}

async function expectPageIn(page: Page, lang: "ja" | "en") {
  const file = files[lang];
  await expect(parentsPage(page)).toHaveAttribute("lang", lang);
  await expect(parentsPage(page).locator("h1")).toHaveText(file.heading);
  await expectLessons(page, labels(file));
  await expect(parentsPage(page).locator("section.parents-section h2")).toHaveText(
    file.sections.map((s) => s.title),
  );
  await expect(parentsPage(page).getByRole("button", { name: file.languageName })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(
    parentsPage(page).getByRole("button", { name: files[other[lang]].languageName }),
  ).toHaveAttribute("aria-pressed", "false");
}

/** What the "For parents" button shows on a fresh title in a language. */
async function buttonPrintIn(page: Page, lang: "ja" | "en") {
  const fresh = await page.context().newPage();
  await openNormal(fresh, lang);
  await expectTitleDrawn(fresh);
  await expect.poll(() => fresh.evaluate(() => document.fonts.status)).toBe("loaded");
  const print = await parentsButtonPrint(fresh);
  await fresh.close();
  return print;
}

for (const lang of ["ja", "en"] as const) {
  test(`REQ-10.1, REQ-10.2, REQ-10.3, REQ-10.4: in normal mode, opens the parent screen from the title, reads L1 to L5, switches the language and goes back, from ${lang}`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const errors = collectErrors(page);
    const tap = tapper(page);
    const to = other[lang];
    const before = { [lang]: await buttonPrintIn(page, lang), [to]: await buttonPrintIn(page, to) };
    expect(before[lang]).not.toBe(before[to]);

    await openNormal(page, lang);
    await expectNormalMode(page);
    await expectTitleDrawn(page);
    await expect.poll(() => parentsButtonPrint(page)).toBe(before[lang]);
    await openParentsPage(page, tap);
    await expectPageIn(page, lang);
    await page.screenshot({ path: `e2e/screenshots/mobile-parents-${lang}.png` });

    await chooseLanguage(page, htmlTap, files[to].languageName);
    await expectPageIn(page, to);
    await backToTitle(page, htmlTap, files[to].back);

    // The title is drawn again, in the language chosen on the parent screen.
    await expectTitleDrawn(page);
    await expect.poll(() => parentsButtonPrint(page)).toBe(before[to]);
    await page.screenshot({ path: `e2e/screenshots/mobile-parents-back-${to}.png` });

    // It opens again in the language kept.
    await openParentsPage(page, tap);
    await expectPageIn(page, to);
    await expectNormalMode(page);
    expect(errors).toEqual([]);
  });
}

test("REQ-10.3.2, REQ-10.4.3, REQ-10.4.4: in judge mode, the parent screen changes only the language, and the title ignores a quick tap after back", async ({
  page,
}) => {
  const errors = collectErrors(page);
  const tap = tapper(page);
  await page.goto("./?judge=1&lang=en");
  await expect(page.locator("canvas")).toBeVisible();
  await expectTitleDrawn(page);
  const before = await gameState(page);

  await openParentsPage(page, tap);
  // Opening it starts nothing: the state is the title's.
  expect(await gameState(page)).toEqual(before);
  await expect(overlay(page)).toContainText("JUDGE / title");

  await chooseLanguage(page, htmlTap, ja.languageName);
  expect(await gameState(page)).toEqual({ ...before, lang: "ja" });
  // A double tap: "Back", then at once the middle of the title, which would start trial 1.
  const back = (await parentsPage(page).getByRole("button", { name: ja.back }).boundingBox())!;
  const { box, scale } = await canvasFrame(page);
  await page.touchscreen.tap(back.x + back.width / 2, back.y + back.height / 2);
  await page.touchscreen.tap(
    box.x + (canvas.width / 2) * scale,
    box.y + (canvas.height / 2) * scale,
  );
  await expect(parentsPage(page)).toBeHidden();
  await page.waitForTimeout(300);
  expect(await gameState(page)).toEqual({ ...before, lang: "ja" });

  // Later, the middle starts trial 1 in the language chosen.
  await page.waitForTimeout(800);
  await startTrial(page, tap);
  expect(await gameState(page)).toMatchObject({ phase: "trial", trial: 1, lang: "ja" });
  expect(errors).toEqual([]);
});

test("REQ-10.4.1: the page scrolls and the game under it takes no press", async ({
  page,
  browserName,
}) => {
  const tap = tapper(page);
  await page.goto("./?judge=1&lang=en");
  await expect(page.locator("canvas")).toBeVisible();
  await openParentsPage(page, tap);
  await page.waitForTimeout(500);
  // Taps on the page right over each entrance and over the middle of the title reach none of them. Phaser also
  // listens on the window, so without the title's guard these would open a trial.
  const { box, scale } = await canvasFrame(page);
  for (const at of [...titleEntrances, { x: canvas.width / 2, y: canvas.height / 2 }]) {
    await page.touchscreen.tap(box.x + at.x * scale, box.y + at.y * scale);
  }
  await page.waitForTimeout(300);
  expect((await gameState(page)).phase).toBe("title");
  await expect(parentsPage(page)).toBeVisible();

  const scrolled = () => parentsPage(page).evaluate((el) => el.scrollTop);
  expect(await scrolled()).toBe(0);
  if (browserName === "chromium") {
    // A real touch drag (Chromium only: Playwright has no touch drag for WebKit). It checks `touch-action: pan-y`.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.synthesizeScrollGesture", {
      x: 195,
      y: 500,
      yDistance: -400,
      speed: 800,
    });
  } else {
    // Mobile WebKit has neither a mouse wheel nor a touch drag in Playwright: check that the page is the scroll
    // container a finger drags (taller than the screen, `overflow-y: auto`, `touch-action: pan-y`), then scroll it.
    const container = await parentsPage(page).evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        taller: el.scrollHeight > el.clientHeight * 2,
        overflow: style.overflowY,
        touch: style.touchAction,
      };
    });
    expect(container).toEqual({ taller: true, overflow: "auto", touch: "pan-y" });
    await parentsPage(page).evaluate((el) => el.scrollBy(0, 400));
  }
  await expect.poll(scrolled).toBeGreaterThan(100);
  // The way back stays in view.
  await expect(parentsPage(page).getByRole("button", { name: en.back })).toBeInViewport();
});

for (const lang of ["ja", "en"] as const) {
  test(`REQ-10.4.6, REQ-10.9.3: the parent screen works offline after the first load, in ${lang}`, async ({
    page,
    context,
  }) => {
    const errors = collectErrors(page);
    const tap = tapper(page);
    await openNormal(page, lang);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    const requests: string[] = [];
    page.on("request", (r) => requests.push(r.url()));

    await openParentsPage(page, tap);
    await expectPageIn(page, lang);
    await chooseLanguage(page, htmlTap, files[other[lang]].languageName);
    await backToTitle(page, htmlTap, files[other[lang]].back);
    await expectTitleDrawn(page);
    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
  });
}
