# Tools v2: Introductory Psychology Change Blindness Lab (brief and build notes)

Status file for `intropsychology/tools/change-blindness-lab.html` (Chapter 4, topic attention-perception; Premium). Standard:
`docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/intropsychology.md`, pick 4. Built 2026-12-30; reviewed 2026-12-30: **PASS** (see Review).

## The one main idea
**We miss big changes when something hides the moment of change.**

## Safety (blocking)
- One soft cover in 2.46 s (0.16 s up, 0.2 s held, 0.16 s down), at least 1.9 s of clear view between. The limit is three flashes in a second (WCAG 2.3.1). The cover has the picture's own average color: never white, never red.
- Nothing moves before a card is answered. It says what the picture will do and offers “Start the calm version instead”.
- Calm version (a switch, and always when motion is off): nothing changes until “Next look” is pressed, at most once a second.
- Checked twice: on the timing (validator and test) and on the painted pixels. The sweep reads the picture about 25 times a second on 96 fields and counts pairs of opposite luminance changes of 0.1 or more, also while a hurried reader switches covers.
  Limits there: one in a second for each cover, two where the wagon with its wheels goes by, three for the hurried reader. This is our own measure, not a certified flash test (PEAT was not run).

## Why students struggle (check 1)
Beck, Levin and Angelone 2007 (opened by the builder too, through a page summary): of introductory students 83% thought they would notice a change nobody told them about, 38% did.

## Research (rule 10)
| a. Used in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| A demo page (jss367.github.io/consciousness/change-blindness.html) | You can lengthen the cover and the view | Flickers at once with no warning; a flat skyline; nothing to point at, only “Reveal” |
| Psychophysics Lab (paraschopra.github.io/vibe-psychophysics, change blindness; start page) | You click on the thing that changes | Two blanks a second with no warning; colored shapes; one cover only |
| Oxford, Wolfe 4e, web activity 7.5 (planner: demo 1; builder: start page) | Flicker, no flicker and a slow fade side by side | Eight small photos in separate movies, no guess first |

Not usable: Indiana's applet (Java), Utrecht (bot check, planner). d. Ours is one drawn street where the student sets what hides the change, and feels the same change jump out once nothing does.

## The design
- **Picture:** a market street with 33 things that can change (a phone shows part of the street, and another part each round). It is painted twice, once with one thing different.
- **Main control:** what hides the change: nothing, a blink, a wagon, a film cut, a slow fade. Then tap the thing. Changing the cover keeps the same thing, so it pops out under “Nothing”.
- **Quiet:** “Light where to look”, “Calm version”, “Show me where” (always there).
- Found: a ring, and a line that wipes slowly between both looks. One sentence says why it was missed. The note below shows this time beside the averages of the 1997 study.

## Test yourself (seeded, no limit)
Which blindness is it (stories from parts), What is found faster (pairs with one difference), Read the results (a chalkboard with real numbers), What would help (10 cases), Which claim goes too far. The street stands still; after the answer rings show the idea on it.

## Model and sources
No model of the reader. `now(cover, t)` is the timing. Published values, read by the builder through page summaries, not word by word:
- Rensink, O'Regan and Clark 1997, https://cs.ubc.ca/~rensink/publications/download/PsychSci97-RR.pdf: 0.9 s without a blank, 4.7 s and 10.9 s with one (central and marginal interest), 10 viewers per experiment, 48 photos, 60 s limit.
- Simons, Franconeri and Reimer 2000, https://visualcognition.psych.northwestern.edu/publications/Simons_etal_gradual.pdf: slow (12 s) against a 250 ms gray blank: 64.3 and 57.4% for added or removed things, 31 and 41% for colors.
- Simons and Levin 1998, https://gwern.net/doc/psychology/cognitive-bias/illusion-of-depth/1998-simons.pdf: 7 of 15 noticed, then 4 of 12.
- Levin and others 2000 (83% against 11%) only as cited in Beck 2007: https://faculty.lsu.edu/becklab/files/becklevinangelone20071.pdf. The 11% comes from earlier studies.
- WCAG 2.3.1: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html

Ours, not measured: which things count as main and which as background; the wagon and the film cut have no published time here, and the note shows none.

## Checks run (2026-12-30)
- `scripts/test/intropsychology-tool-change-blindness-lab.test.mjs` (8 tests) and the validator (200 problems of each kind, every number worked out again from values written down apart from the model).
- `scripts/tools-v2/change-blindness-lab-sweep.mjs`: 320, 390, 768, 1024 and 1440, 768 dark, a phone on its side (844 and 667), 390 and 1440 dark with motion off: 1,386 checks, no problems.
  Every cover, taps beside and on the thing, keys, the calm version, three problems of each kind. No page errors, no sideways scroll.
- Looked at: 390, 768 and 1440 in light and dark, also 320 and 1024.

## Review (independent, 2026-12-30): PASS
- **Flashes measured again** with the reviewer's own code: the page's clock stepped by hand, each frame at 30 a second read on 2,160 fields, luminance change of 0.1 or more with the darker side under 0.8, and saturated red apart; every
  changing thing under nothing, blink and cut (every fifth one under wagon and fade), 390 and 1440. Most in any second: nothing 1, blink 2, wagon 2, cut 1.5, fade 1, the card 1 in a single field. The limit is 3.
- Fixed: a reader who tapped six times a second on all the buttons could make 4 flashes, and a held Enter key could do more. The buttons now take four taps a second at most; measured again at 2.5 to 15 taps a second: 3 at most.
- Fixed: Beck 2007's 71 and 78% are shares of trials, not of people (of people, 20 of 22 were right on most tries: 91%). The board says so, the number is no longer turned into people, and "What is found faster?" compares 91% with 38%.
- 15,000 problems solved again: 0 disagreements. Rensink 1997, Simons 2000, Beck 2007 and WCAG 2.3.1 opened (as page summaries): all other numbers stand. The round, its clock and its thing survive a line that grows.
- Thin, not blocking: "What would help?" has 10 cases, "Read the results" about 47 different problems.

## Open
- No person has tried it. How long real readers take in our street is unknown. The sweep cannot judge how hard a change is.
- It needs sight. A screen reader gets the comparison in words under “?” and all of Test yourself.
- “What would help?” has only 10 cases.

## Files
`intropsychology/assets/tools/change-blindness-lab.js`, `.css`, `math/change-blindness-lab.js`, `intropsychology/data/tools/change-blindness-lab.json`, `scripts/lib/intropsychology-tool-checks/change-blindness-lab.mjs`,
`scripts/test/intropsychology-tool-change-blindness-lab.test.mjs`, `scripts/tools-v2/change-blindness-lab-sweep.mjs`, `assets/covers/tools/intropsychology/change-blindness-lab.svg`.
