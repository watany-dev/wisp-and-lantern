// Smoke helpers for the parent screen and judge mode (.kiro/specs/10-parent-judge). The parent screen is HTML, so it
// is read through locators (roles and text), which is what is on the screen. The title is a canvas and is read from
// the pixels. The parent button is pressed with a real tap or click on the canvas.

import { expect, type Locator, type Page } from "@playwright/test";
import { titleCrownButton } from "../src/game/crown-layout";
import { titleFieldButton } from "../src/game/field-layout";
import { titleLanternButton } from "../src/game/lantern-layout";
import { titleParentsButton } from "../src/game/parents-layout";
import { titleShadowsButton } from "../src/game/shadows-layout";
import { titleShedButton } from "../src/game/shed-layout";
import { canvasFrame, fingerprint, look, type Press } from "./helpers";
import { near, pixelAt, type Rgb } from "./pixels";

export const parentsPage = (page: Page): Locator => page.locator("section.parents");
export const overlay = (page: Page): Locator => page.getByTestId("judge-overlay");

/**
 * Points on the five entrances' gold panels, under the words (game pixels). The title is the only screen that is gold
 * at all ten: a probe of every trial's first screen and of both languages' titles found none other (task 6.1).
 */
const entranceButtons = [
  titleCrownButton,
  titleLanternButton,
  titleShadowsButton,
  titleFieldButton,
  titleShedButton,
];
const entrancePanels = entranceButtons.flatMap((b) => [70, 320].map((x) => ({ x, y: b.y + 24 })));

/** The centers of the title's five entrances, in game pixels. */
export const titleEntrances = entranceButtons.map(({ x, y }) => ({ x, y }));
/** The entrances' panel color (`drawButton` in `ui/art.ts`, which imports Phaser and cannot be imported here). */
const entranceGold: Rgb = [0xff, 0xd5, 0x4a];

/** The title is on the screen: all five entrances are drawn. */
export async function titleDrawn(page: Page): Promise<boolean> {
  const image = await look(page);
  const ratio = image.width / page.viewportSize()!.width;
  const { box, scale } = await canvasFrame(page);
  return entrancePanels.every((p) =>
    near(
      pixelAt(image, (box.x + p.x * scale) * ratio, (box.y + p.y * scale) * ratio),
      entranceGold,
      12,
    ),
  );
}

export const expectTitleDrawn = (page: Page) =>
  expect.poll(() => titleDrawn(page), { timeout: 10_000 }).toBe(true);

/**
 * What the "For parents" button shows. Its panel is opaque and nothing moves on it, so the same words give the same
 * fingerprint, and the other language's words another.
 */
export const parentsButtonPrint = (page: Page) => fingerprint(page, titleParentsButton);

/** Presses the title's "For parents" button until the parent screen is open (the title takes input once loaded). */
export async function openParentsPage(page: Page, press: Press): Promise<void> {
  await expect(async () => {
    await press({ x: titleParentsButton.x, y: titleParentsButton.y });
    await expect(parentsPage(page)).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
}

/** A press on an HTML button: a real touch tap on the phone, a mouse click on the desktop. */
export type HtmlPress = (target: Locator) => Promise<void>;
export const htmlTap: HtmlPress = (target) => target.tap({ timeout: 2_000 });
export const htmlClick: HtmlPress = (target) => target.click({ timeout: 2_000 });

/** The language buttons ignore presses for 450 ms after the page opens: press until this one is in use. */
export async function chooseLanguage(page: Page, press: HtmlPress, name: string): Promise<void> {
  const target = parentsPage(page).getByRole("button", { name });
  await expect(async () => {
    await press(target);
    await expect(parentsPage(page).getByRole("button", { name })).toHaveAttribute(
      "aria-pressed",
      "true",
      {
        timeout: 500,
      },
    );
  }).toPass({ timeout: 10_000 });
}

/** Presses the page's back button until the page is gone. */
export async function backToTitle(page: Page, press: HtmlPress, name: string): Promise<void> {
  await expect(async () => {
    await press(parentsPage(page).getByRole("button", { name }));
    await expect(parentsPage(page)).toBeHidden({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
}

/** The five lessons, L1 to L5 in order, each with its five labelled lines, and no placeholder anywhere. */
export async function expectLessons(page: Page, labels: string[]): Promise<void> {
  const lessons = parentsPage(page).locator("article.parents-lesson");
  await expect(lessons).toHaveCount(5);
  for (const [i, id] of ["L1", "L2", "L3", "L4", "L5"].entries()) {
    const lesson = lessons.nth(i);
    await expect(lesson).toHaveAttribute("data-lesson", id);
    await expect(lesson.locator("h3")).toContainText(id);
    await expect(lesson.locator("dt")).toHaveText(labels);
    for (const dd of await lesson.locator("dd").all()) await expect(dd).not.toBeEmpty();
  }
  await expect(parentsPage(page)).not.toContainText(/to be written|TODO|\{0\}/i);
}
