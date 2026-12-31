# Tools v2: Introductory Psychology Visual Field Lab (brief and build notes)

Status file for `intropsychology/tools/visual-field-lab.html` (Chapter 3, topic split-brain, also seeing-light; Premium). Standard:
`docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/intropsychology.md`, pick 3. Built 2026-12-30; reviewed 2026-12-30: **PASS** (see Review).

## The one main idea
**The brain sorts by side of the view, not by eye.**

## Why students struggle (check 1)
Good but small: one teacher's exam numbers and one pretest, both read by the planner (links in the plan). The builder did not open them again.

## Research (rule 10)
| a. Used in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| Alwaily, Visual Pathway Lesions (view.genially.com/69106c2acc850187bd3595d3; builder: pages 1 and 2 of 9) | Two colors from the retina to the back of the brain; “find the lesion” from what is missing | Eleven cut marks on one static drawing, each opens a clinical text; nothing moves; no split brain |
| Lottering, Optic Pathway and Visual Fields (planner: first page) | The same two colors, one per side of the view | Plus signs with clinical text, too much detail for this course |

The Nobel Prize game needs Flash and Macmillan's activity did not load (planner). d. Ours lets a candle be carried across the view, with its light followed through both eyes to what is said and drawn.

## The design
- **Picture:** a person from above at a curved desk, the head open: two eyes, the crossing, two hemispheres with real folds, the bridge. Beside it what both eyes, the left eye and the right eye see, the left hand's paper and the person speaking.
- **Main control:** drag the candle along the desk. Its light runs into the eyes, along the fibers, into a hemisphere, over the bridge; then the person speaks and the hand draws.
- **Second, quiet:** tap an eye to cover it; four pairs of scissors; “Add a boot”; “Eyes may move”. Six cases. Blue is the left of the view and the right hemisphere, gold the other side, as in the notes.
- One sentence (`K.cause().say`), only once the light has arrived.

## Test yourself (seeded, no limit)
Which hemisphere gets it, Which eye catches it, Say it draw it, Find the cut (the head is closed, only the three views show), Let the eyes move, Set it up (12 goals; any picture that does it counts).
Before the answer the picture shows the setting only, with curtains on the views. `?seed=4242&type=cut` opens one.

## Model and sources
`IpsMath.visualFieldLab`: logic, no numbers but the field of one eye, 90 degrees outward and 60 past the nose. Source read: *Clinical Methods*, the visual field, https://www.ncbi.nlm.nih.gov/books/NBK220/
(it gives about 90 in one place and about 100 in another; the outer 30 degrees from 60 on belong to one eye). Losses after each cut checked against the University of Michigan page on visual pathway lesions
(https://public.websites.umich.edu/~aeyeskec/theeyeshaveit/anatomy/visual_pathway_lesions.html). Split brain: abstract of Pinto and others 2017 (https://pubmed.ncbi.nlm.nih.gov/28122878/) and the review by de Haan and others 2020
(https://link.springer.com/article/10.1007/s11065-020-09439-3), read through a page summary, not word by word. Simplified, and said on “?”: no blind spot, sharp edges, no sparing of the middle, speech on the left, no help from
the hand's own side, crossing and bridge on one level, gray for what is really nothing.

## Checks run (2026-12-30)
- `scripts/test/intropsychology-tool-visual-field-lab.test.mjs` (7 tests): all 512 combinations at 13 angles against a separate table of the fibers; every sentence against what is said and drawn. The validator: 200 problems of each kind solved again.
- `scripts/tools-v2/visual-field-lab-sweep.mjs`: 320, 390, 768, 1024 and 1440, a phone on its side (844 and 667), 390 and 1440 dark with motion off: every drag, case, eye, cut and switch, keys, three problems of each kind. An early run with motion off found a crash on a very low picture; fixed and run again.
  No page errors, no sideways scroll; while the light is on its way the line gives no verdict; before Check the picture's label holds nothing of the answer.
- Looked at: 390, 768 and 1440 in light and dark, also 320 and 1024.

## Review (independent, 2026-12-30): PASS
- Model written again from the retina up: 90,624 states (every cover, cut and degree, eyes still and free) and 18,000 problems solved again, 0 disagreements.
- Fixed: the line under the picture was wrong when a thing stood on the dot and a cut or cover took one half of it (it said "is on the left" or "on the right", "the nose blocks the other one"),
  and with two things, one of them on the dot ("both things stand on the same side"). 9,216 two-thing states read again: none left.
- Slow drags across the whole desk in all six cases at 390, 768 and 1440: the candle stays under the finger, and the light runs on when the line grows. Shots at three widths, light and dark, seen: a real scene, at the flagship's level.
- Sources opened (as page summaries): NBK220 (90 and 100 degrees outward, 60 past the nose, the outer 30 one eye only), the Michigan page, Pinto 2017. They say what the tool says.
- Not blocking: on a phone the first cue covers the left eye until the candle is touched.

## Open
- No real phone, screen reader or student. On a phone the picture is about 640 px tall.
- The evidence that students struggle is one teacher's numbers.
- Objects are drawn upright on a desk seen from above, so they can be recognized.

## Files
`intropsychology/assets/tools/visual-field-lab.js`, `.css`, `math/visual-field-lab.js`, `intropsychology/data/tools/visual-field-lab.json`, `scripts/lib/intropsychology-tool-checks/visual-field-lab.mjs`,
`scripts/test/intropsychology-tool-visual-field-lab.test.mjs`, `scripts/tools-v2/visual-field-lab-sweep.mjs`, `assets/covers/tools/intropsychology/visual-field-lab.svg`.
