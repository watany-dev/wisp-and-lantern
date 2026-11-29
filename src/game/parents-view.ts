// The parent screen's words for a language (REQ-10.2, REQ-10.3): the heading, the way back, the two language buttons,
// the lessons L1 to L5 with their labelled lines, and the sections. Plain data in, plain data out (ADR 0003); the page
// itself is painted by `ui/parents-page.ts`. Spec: .kiro/specs/10-parent-judge/design.md, "The parent screen".

import en from "../content/parents.en.json";
import ja from "../content/parents.ja.json";
import type { Lang } from "../domain/state";

const parents = { ja, en };

export const langs = ["ja", "en"] as const satisfies readonly Lang[];

type LanguageButton = { lang: Lang; label: string; current: boolean };
type LessonLine = { label: string; text: string };
export type LessonView = { id: string; name: string; lines: LessonLine[] };
export type SectionView = { id: string; title: string; items: string[] };

export type ParentsView = {
  /** The page's `lang` attribute. */
  lang: Lang;
  heading: string;
  back: string;
  languageLabel: string;
  languages: LanguageButton[];
  intro: string;
  age: string;
  lessonsTitle: string;
  lessons: LessonView[];
  sections: SectionView[];
};

/** The lines of a lesson, in the order the page shows them. */
const lineKeys = ["trials", "game", "real", "limit", "ask"] as const;

export function parentsView(lang: Lang): ParentsView {
  const p = parents[lang];
  return {
    lang,
    heading: p.heading,
    back: p.back,
    languageLabel: p.languageLabel,
    // Each language is named in its own words (from its own file), so a parent finds theirs whatever is on screen now.
    languages: langs.map((l) => ({ lang: l, label: parents[l].languageName, current: l === lang })),
    intro: p.intro,
    age: p.age,
    lessonsTitle: p.lessonsTitle,
    lessons: p.lessons.map((lesson) => ({
      id: lesson.id,
      name: lesson.name,
      lines: lineKeys.map((key) => ({ label: p.lessonLabels[key], text: lesson[key] })),
    })),
    sections: p.sections.map(({ id, title, items }) => ({ id, title, items })),
  };
}
