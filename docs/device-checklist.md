# Device checklist

No pull request waits for a device check (ADR 0004). Run this pass on production once a week and
open an issue for each problem.

## Weekly full pass

- [ ] Phone (iOS Safari or Android Chrome): flows changed this week work with one finger, targets are easy to hit
- [ ] Phone: switch to another app and back; no stuck input, no sound before the first tap
- [ ] Japanese and English: no clipped text, the rounded font is used (no system font)

- [ ] Two-finger touch does not break input
- [ ] Sound: soft effects only, nothing before the first tap, nothing louder than the UI click
- [ ] One full playthrough on a phone
- [ ] Desktop at 1280x800 and 1920x1080 with the mouse only
- [ ] Trial 1 is solvable from a grayscale screenshot

## Provisional pass criteria (ours, not contest rules)

- [ ] Onboarding: within 10 seconds of Start the child has dragged to move and tapped the helper to send it
- [ ] Understanding: in trial 1 the child says in their own words that a missing card brings the wrong thing (record verbatim)
- [ ] Controls: 4 of 5 children (5–8) finish trial 1 without verbal help
- [ ] Judges: an adult on desktop reaches trials 1, 3, 6 and the parent screen within 4 minutes using only the README
- [ ] Parent screen: on a real phone, "For parents" at the bottom of the title is found by a parent and not tapped by a child by accident (note it if it is); the page scrolls with a finger, the language buttons switch it, and "Back to the title" returns without starting trial 1; note what parents say about the lessons and the "what the game simplifies" lines (record verbatim)
- [ ] Color: trial 1 cards and targets are distinguishable in grayscale
- [ ] Trial 2: children (5–8) play The Locked Shed's 60 seconds without verbal help, and say in their own words why a tool worked or did not (record verbatim); note whether they try the same tool again after a puzzle stays stuck, whether they notice that the right tool changes with the puzzle, how they read the closing line, and whether the 60 seconds feels rushed or dull
- [ ] Color: trial 2's five tools are told apart by outline in grayscale, the five puzzles by their obstacle (padlock, leaves, planks, rope, cat on the roof), and the picked tool by its frame and tick
- [ ] Trial 2: the Title button at the end of the lower row of tools is found when wanted and not tapped by accident; the end screen's two buttons are told apart
- [ ] Trial 3: children (5–8) play The Wisp Field's 60 seconds without verbal help, and say in their own words how they knew a star was fake (record verbatim); note whether they say the wisp made a mistake or did it on purpose, whether they look at the glow and the edge before they press a button, whether they press both buttons without looking (and whether the streak makes them stop), how many rounds they get through, whether the 60 seconds feels rushed or dull, how they react to "a fake got mixed in" after a wrong decision, and how they read the closing line
- [ ] Trial 3: the title shows the 60 seconds in trial 1's card and in the captions of the shed's and the field's buttons; children say the field has a time limit
- [ ] Trial 3: the Title button at the bottom right is found when wanted and not tapped by accident while sorting; the end screen's two buttons are told apart
- [ ] Color: trial 3 fake stars are told from real ones in grayscale, with the sound off, by their brighter glow and their ring of dots, and a sorted star by its word and tick
- [ ] Trial 4: children (5–8) play The Listening Shadows' 60 seconds without verbal help, and say in their own words why a house key, an address and a password are "secret" and a candy is not (record verbatim); note whether they say the shadow is a bad one or just listening, whether they look at the picture before they press a button, whether they press the same button every time (and whether the streak makes them stop), whether a given secret upsets them or they shrug, how they read the closing line, and whether the 60 seconds feels rushed or dull
- [ ] Trial 4: the title shows three buttons with the 60 seconds in each caption, and a child finds the padlock button without help; the Title button at the bottom right is found when wanted and not tapped by accident; "Next" is not pressed by the second tap of a quick double tap
- [ ] Color: trial 4's six items are told apart by outline in grayscale, a kept item by its padlock, a right decision by its tick, and what the shadow heard by its bubble (the item, or three dots), with the sound off
- [ ] Trial 5: children (5–8) play The Flickering Lantern's 60 seconds without verbal help; note whether they look at the wish before they pick a card or try the cards in turn, whether they say the part and the look aloud ("the roof should be round"), whether a wrong card that still flickers confuses them, whether they ask for a new lantern, and what parents say about "tell the helper what to change" (record verbatim)
- [ ] Trial 5: the title shows four buttons with the 60 seconds in each caption, and a child finds the lantern button without help; the parts of the wisp's lantern are hit with one finger; "Next" is not pressed by the second tap of a quick double tap
- [ ] Color: trial 5's nine looks are told apart by outline in grayscale, the flickering part by its frame of dots, the pointed part by its solid frame, and a lit lantern by its tick and bright light, with the sound off
- [ ] Trial 6: children (5–8) play The Hollow Crown to the clear without verbal help; note whether they compare the two panels before the first check or press "different" without looking, whether they find the part that is not the same, whether they try to skip a step or ask for a new lamp, whether they tire before the third lamp, and what parents say about "tell, give, go, check, fix"
- [ ] Trial 6: the title shows five buttons and a child finds the crown button between the card and the art; the six tell cards, the three things and the two parts are hit with one finger; the second tap of a quick double tap on "Tell" does not give a thing
- [ ] Color: trial 6's row of steps is read by its solid frame and ticks, a picked card by its frame and tick, a lit lamp by its tick badge, and the town's lamps by their rays and ticks, in grayscale with the sound off
- [ ] Stability: one full playthrough on iPhone Safari, Android Chrome and desktop Chrome
- [ ] Performance: 60 fps target; if it stays under 30 fps, cut effects
