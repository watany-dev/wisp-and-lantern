// Where the title's "For parents" button sits, in game pixels (REQ-10.1.2). It is in the strip under the lowest
// entrance (trial 2's, which ends at y 776), so no entrance, the card or the art moves. It is for adults and smaller
// than the child's 80 x 80 targets: 56 game pixels are 44 CSS pixels on a 390 x 664 phone viewport.
// Spec: .kiro/specs/10-parent-judge/design.md, "The parent button".

import type { Rect } from "./lane-layout";

export const titleParentsButton: Rect = { x: 195, y: 812, width: 200, height: 56 };

/** The label's size inside the button. */
export const parentsLabelSize = 20;
