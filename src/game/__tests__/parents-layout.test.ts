import { describe, expect, it } from "vite-plus/test";
import { titleCrownButton } from "../crown-layout";
import { titleArt, titleFieldButton } from "../field-layout";
import { canvas, type Rect } from "../lane-layout";
import { titleLanternButton } from "../lantern-layout";
import { titleParentsButton } from "../parents-layout";
import { titleShadowsButton } from "../shadows-layout";
import { titleArtBottom, titleShedButton } from "../shed-layout";
import { titleCard } from "../title-layout";

const top = (r: Rect) => r.y - r.height / 2;
const bottom = (r: Rect) => r.y + r.height / 2;
const left = (r: Rect) => r.x - r.width / 2;
const right = (r: Rect) => r.x + r.width / 2;
const contains = (r: Rect, p: { x: number; y: number }) =>
  Math.abs(p.x - r.x) <= r.width / 2 && Math.abs(p.y - r.y) <= r.height / 2;

describe("the title's For parents button (REQ-10.1.2)", () => {
  const entrances = [
    titleCrownButton,
    titleLanternButton,
    titleShadowsButton,
    titleFieldButton,
    titleShedButton,
  ];

  it("is inside the canvas, under the lowest entrance", () => {
    expect(left(titleParentsButton)).toBeGreaterThanOrEqual(0);
    expect(right(titleParentsButton)).toBeLessThanOrEqual(canvas.width);
    expect(bottom(titleParentsButton)).toBeLessThanOrEqual(canvas.height);
    expect(bottom(titleShedButton)).toBe(776);
    expect(top(titleParentsButton)).toBeGreaterThan(bottom(titleShedButton));
    for (const entrance of entrances)
      expect(top(titleParentsButton)).toBeGreaterThan(bottom(entrance));
  });

  it("is clear of the card and the art", () => {
    expect(top(titleParentsButton)).toBeGreaterThan(bottom(titleCard));
    expect(top(titleParentsButton)).toBeGreaterThan(titleArtBottom);
    expect(top(titleParentsButton)).toBeGreaterThan(titleArt.hero.y + titleArt.hero.bottom);
  });

  it("is at least 200 x 56 game pixels, 44 CSS pixels high on a 664-pixel-high phone viewport", () => {
    expect(titleParentsButton.width).toBeGreaterThanOrEqual(200);
    expect(titleParentsButton.height).toBeGreaterThanOrEqual(56);
    expect(Math.floor((titleParentsButton.height * 664) / canvas.height)).toBeGreaterThanOrEqual(
      44,
    );
  });

  it("leaves the middle of the title, which starts trial 1, outside every button (REQ-10.1.3)", () => {
    const middle = { x: 195, y: 422 };
    expect(contains(titleParentsButton, middle)).toBe(false);
    for (const entrance of entrances) expect(contains(entrance, middle)).toBe(false);
  });
});
