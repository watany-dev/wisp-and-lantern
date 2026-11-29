// The parent screen (REQ-10.2 to REQ-10.4): an HTML page over the canvas, opened from the title's "For parents" button.
// It is built with `textContent` only, from `parentsView` (unit-tested), and styled in `index.html` (`.parents`). The
// language buttons send `SetLang`, so the title and the trials follow; nothing else in the state changes. Its buttons
// ignore presses for 450 ms after it opens, so a quick second tap cannot press one. Focus moves into it, and Escape
// closes it like its back button. Painting only (ADR 0003).
// Spec: .kiro/specs/10-parent-judge/design.md, "The parent screen".

import type { Lang } from "../../domain/state";
import { pressable } from "../button-lock";
import type { Game } from "../judge";
import { parentsView, type LessonView, type ParentsView, type SectionView } from "../parents-view";

type Actions = { close: () => void; switchTo: (lang: Lang) => () => void };

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function button(className: string, text: string, onPress: () => void): HTMLButtonElement {
  const node = el("button", className, text);
  node.type = "button";
  node.addEventListener("click", onPress);
  return node;
}

/** The sticky top: the way back, then the two language buttons. */
function header(view: ParentsView, actions: Actions): HTMLElement {
  const bar = el("header", "parents-bar");
  const group = el("div", "parents-langs");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", view.languageLabel);
  for (const b of view.languages) {
    const node = button("parents-lang", b.label, actions.switchTo(b.lang));
    node.lang = b.lang;
    node.setAttribute("aria-pressed", String(b.current));
    group.append(node);
  }
  bar.append(button("parents-back", view.back, actions.close), group);
  return bar;
}

function lesson(view: LessonView): HTMLElement {
  const article = el("article", "parents-lesson");
  article.dataset["lesson"] = view.id;
  const list = el("dl", "");
  for (const line of view.lines) list.append(el("dt", "", line.label), el("dd", "", line.text));
  article.append(el("h3", "", `${view.id} ${view.name}`), list);
  return article;
}

function section(view: SectionView): HTMLElement {
  const node = el("section", "parents-section");
  node.dataset["section"] = view.id;
  const list = el("ul", "");
  for (const item of view.items) list.append(el("li", "", item));
  node.append(el("h2", "", view.title), list);
  return node;
}

function fill(page: HTMLElement, view: ParentsView, actions: Actions): void {
  const body = el("div", "parents-body");
  body.append(el("h1", "", view.heading), el("p", "", view.intro), el("p", "", view.age));
  body.append(el("h2", "", view.lessonsTitle), ...view.lessons.map(lesson));
  body.append(...view.sections.map(section));
  page.lang = view.lang;
  page.setAttribute("aria-label", view.heading);
  page.replaceChildren(header(view, actions), body);
}

/** Opens the parent screen over the game. `onClose` runs once it is closed by its back button. */
export function openParents(game: Game, onClose: () => void): void {
  const page = el("section", "parents");
  page.setAttribute("role", "dialog");
  page.setAttribute("aria-modal", "true");
  const openedAt = performance.now();
  const guard = (act: () => void) => () => {
    if (pressable(performance.now(), openedAt)) act();
  };
  // After a redraw, focus goes back to the button that was pressed (or the way back), so it is not lost on `body`.
  const render = (focus = ".parents-back"): void => {
    fill(page, parentsView(game.state().lang), actions);
    page.querySelector<HTMLElement>(focus)?.focus();
  };
  const actions: Actions = {
    close: guard(() => {
      page.remove();
      onClose();
    }),
    switchTo: (lang) =>
      guard(() => {
        game.dispatch({ type: "SetLang", lang });
        render(`.parents-lang[lang="${lang}"]`);
      }),
  };
  page.addEventListener("keydown", (e) => {
    if (e.key === "Escape") actions.close();
  });
  document.getElementById("app")!.append(page);
  render();
}
