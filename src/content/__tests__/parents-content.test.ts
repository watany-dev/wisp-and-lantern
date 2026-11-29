// The parent screen's text (spec 10-parent-judge, REQ-10.2 to REQ-10.4). Japanese is written as `\u` escapes here: only
// the allowlisted files may contain Japanese (hard rule 1).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import en from "../parents.en.json";
import ja from "../parents.ja.json";
import stringsEn from "../strings.en.json";
import stringsJa from "../strings.ja.json";

const files = { ja, en };

/** Every [path, value] of a JSON value, with `a.b[0]` paths. */
function leaves(value: unknown, path = ""): [string, unknown][] {
  if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  }
  return [[path, value]];
}

/** Hard rule 2 for a label a child may see: hiragana and katakana only (one UTF-16 unit each), 12 a line, 2 lines. */
const kidText = /^[\p{Script=Hiragana}\p{Script=Katakana}\u30fc ]+$/u;
const kidLines = (text: string) =>
  text.split("\n").length <= 2 && text.split("\n").every((l) => l.replace(/ /g, "").length <= 12);

describe("parents.ja.json and parents.en.json", () => {
  it("have the same keys in the same order and the same shape (REQ-10.2.1)", () => {
    expect(leaves(ja).map(([path]) => path)).toEqual(leaves(en).map(([path]) => path));
  });

  it("fill every field with text and leave no placeholder (REQ-10.2.8)", () => {
    for (const [lang, file] of Object.entries(files)) {
      for (const [path, value] of leaves(file)) {
        expect(typeof value, `${lang} ${path}`).toBe("string");
        const text = String(value);
        expect(text.trim(), `${lang} ${path}`).not.toBe("");
        expect(text, `${lang} ${path}`).not.toMatch(/to be written|TODO|TBD|placeholder|\{\d\}|_/i);
      }
    }
  });

  it("have the five lessons L1 to L5 in order, named in the learning design's child's words (REQ-10.2.3)", () => {
    const design = readFileSync("docs/learning-design.md", "utf8");
    const rows = [...design.matchAll(/^\| (L\d) \| ([^|]+) \|/gm)].map((m) => [m[1], m[2]!.trim()]);
    expect(rows).toHaveLength(5);
    expect(en.lessons.map((l) => [l.id, l.name])).toEqual(rows);
    expect(ja.lessons.map((l) => l.id)).toEqual(["L1", "L2", "L3", "L4", "L5"]);
  });

  it("say where each lesson is played, by the title's own button words", () => {
    const entrances = ["shed", "field", "shadows", "lantern"] as const;
    entrances.forEach((key, i) => {
      expect(en.lessons[i + 1]!.trials).toContain(stringsEn[key].enter);
      expect(ja.lessons[i + 1]!.trials).toContain(stringsJa[key].enter);
    });
    expect(en.lessons[0]!.trials).toContain(stringsEn.start);
    expect(ja.lessons[0]!.trials).toContain(stringsJa.start);
    for (const lesson of [...en.lessons, ...ja.lessons]) expect(lesson.trials).toMatch(/6/);
  });

  it("keep the game's rules apart from real AI, with no claim about it (REQ-10.2.4)", () => {
    const claims =
      /knows everything|always right|always does|friend|family|guarantee|\bsafe\b|protect|never wrong/i;
    for (const lesson of en.lessons) {
      for (const key of ["game", "real", "limit", "ask"] as const) {
        expect(lesson[key], `${lesson.id} ${key}`).not.toMatch(claims);
      }
      // The simplification names the game's rule and says that a real AI is not held to it.
      expect(lesson.limit, lesson.id).toMatch(/real/i);
    }
  });

  it("name no product and use no fear words", () => {
    const words = /chatgpt|gemini|copilot|alexa|siri|scary|danger|afraid|punish|bad things/i;
    for (const [path, value] of leaves(en)) expect(String(value), path).not.toMatch(words);
  });

  it("have the four sections: taking part, limits, network and saving, language (REQ-10.2.5 to REQ-10.2.7)", () => {
    for (const file of [ja, en]) {
      expect(file.sections.map((s) => s.id)).toEqual(["together", "limits", "data", "language"]);
      for (const s of file.sections) expect(s.items.length).toBeGreaterThan(0);
    }
    const data = en.sections.find((s) => s.id === "data")!.items.join(" ");
    for (const fact of [
      /no network requests/,
      /no cookies/,
      /local storage/,
      /offline/,
      /GitHub Pages/,
      /analytics/,
    ])
      expect(data).toMatch(fact);
  });

  it("name each file's language in its own words (REQ-10.3.1)", () => {
    expect(en.languageName).toBe("English");
    expect(ja.languageName).toBe("\u65e5\u672c\u8a9e");
  });

  it("give a way back a child can read: kana only, 12 characters a line (REQ-10.4.2)", () => {
    expect(ja.back).toMatch(kidText);
    expect(kidLines(ja.back)).toBe(true);
    expect(en.back).toBe("Back to the title");
  });
});

describe("the title's For parents label (REQ-10.1.1)", () => {
  it("is child-facing text: kana only in Japanese, within the kid rule, and short in English", () => {
    expect(stringsJa.grownups.enter).toMatch(kidText);
    expect(kidLines(stringsJa.grownups.enter)).toBe(true);
    expect(stringsEn.grownups.enter).toBe("For parents");
  });
});
