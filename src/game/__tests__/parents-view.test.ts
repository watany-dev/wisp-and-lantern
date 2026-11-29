import { describe, expect, it } from "vite-plus/test";
import en from "../../content/parents.en.json";
import ja from "../../content/parents.ja.json";
import { langs, parentsView } from "../parents-view";

describe("parentsView (REQ-10.2, REQ-10.3)", () => {
  it("gives the page's words in each language", () => {
    for (const [lang, file] of [
      ["en", en],
      ["ja", ja],
    ] as const) {
      const view = parentsView(lang);
      expect(view).toMatchObject({
        lang,
        heading: file.heading,
        back: file.back,
        languageLabel: file.languageLabel,
        intro: file.intro,
        age: file.age,
        lessonsTitle: file.lessonsTitle,
      });
      expect(view.sections).toEqual(file.sections);
    }
  });

  it("marks the language in use, and names both in their own words", () => {
    expect(parentsView("en").languages).toEqual([
      { lang: "ja", label: ja.languageName, current: false },
      { lang: "en", label: "English", current: true },
    ]);
    expect(parentsView("ja").languages.map((b) => b.current)).toEqual([true, false]);
    expect(langs).toEqual(["ja", "en"]);
  });

  it("lists the five lessons with their five labelled lines, in order", () => {
    const view = parentsView("en");
    expect(view.lessons.map((l) => l.id)).toEqual(["L1", "L2", "L3", "L4", "L5"]);
    const l3 = view.lessons[2]!;
    expect(l3.name).toBe("Check it");
    expect(l3.lines).toEqual([
      { label: "Where", text: en.lessons[2]!.trials },
      { label: "In the game", text: en.lessons[2]!.game },
      { label: "With a real AI", text: en.lessons[2]!.real },
      { label: "What the game simplifies", text: en.lessons[2]!.limit },
      { label: "Ask your child", text: en.lessons[2]!.ask },
    ]);
    expect(parentsView("ja").lessons[4]!.lines[3]).toEqual({
      label: ja.lessonLabels.limit,
      text: ja.lessons[4]!.limit,
    });
  });
});
