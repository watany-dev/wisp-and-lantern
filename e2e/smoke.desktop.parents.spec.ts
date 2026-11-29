import { expect, test } from "@playwright/test";
import en from "../src/content/parents.en.json" with { type: "json" };
import ja from "../src/content/parents.ja.json" with { type: "json" };
import { canvasFrame, clicker, collectErrors, expectBundledFont } from "./helpers";
import {
  backToTitle,
  chooseLanguage,
  expectLessons,
  expectTitleDrawn,
  htmlClick,
  openParentsPage,
  overlay,
  parentsPage,
  titleEntrances,
} from "./parents-helpers";

// The parent screen with the mouse only, in normal mode (.kiro/specs/10-parent-judge, REQ-10.9.1, REQ-10.11.2).

test("REQ-10.1, REQ-10.3, REQ-10.4, REQ-10.9: opens the parent screen with the mouse, scrolls with the wheel, switches the language and goes back", async ({
  page,
}) => {
  const errors = collectErrors(page);
  const click = clicker(page);
  await page.goto("./?lang=en");
  await expect(page.locator("canvas")).toBeVisible();
  await expectBundledFont(page);
  expect(await page.evaluate(() => typeof (window as { __game?: unknown }).__game)).toBe(
    "undefined",
  );
  await expect(overlay(page)).toHaveCount(0);
  await expectTitleDrawn(page);

  await openParentsPage(page, click);
  await expect(parentsPage(page).locator("h1")).toHaveText(en.heading);
  await expectLessons(page, Object.values(en.lessonLabels));
  // The text fits the window: no sideways scrolling.
  expect(await parentsPage(page).evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

  await page.mouse.move(640, 500);
  await page.mouse.wheel(0, 800);
  await expect.poll(() => parentsPage(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(200);
  await expect(parentsPage(page).getByRole("button", { name: en.back })).toBeInViewport();
  await page.screenshot({ path: "e2e/screenshots/desktop-parents-en.png" });

  // Clicks on the page right over each entrance reach none of them: the page stays, and no trial opens under it.
  await page.mouse.wheel(0, -2000);
  const { box, scale } = await canvasFrame(page);
  for (const at of titleEntrances)
    await page.mouse.click(box.x + at.x * scale, box.y + at.y * scale);
  await page.waitForTimeout(300);
  await expect(parentsPage(page)).toBeVisible();

  await chooseLanguage(page, htmlClick, ja.languageName);
  await expect(parentsPage(page).locator("h1")).toHaveText(ja.heading);
  await expectLessons(page, Object.values(ja.lessonLabels));
  await backToTitle(page, htmlClick, ja.back);
  await expectTitleDrawn(page);
  await openParentsPage(page, click);
  await expect(parentsPage(page)).toHaveAttribute("lang", "ja");
  expect(errors).toEqual([]);
});
