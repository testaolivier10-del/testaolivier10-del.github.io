# Tools v2: Introductory Psychology Twin Lab (brief and build notes)

Status file for `intropsychology/tools/twin-lab.html` (Chapter 3, topic genes-behavior, also intelligence-differences; Premium). Standard: `docs/tools-v2-standard.md`.
Adapted from Developmental Psychology's (`docs/tools-v2-twin-lab-brief.md`), as the lead settled on 2026-12-30. Built 2026-12-30; independent review 2026-12-30: PASS (below).

## The one main idea
**Heritability is the genetic share of the differences in one group as it lives now.** Change the homes and it moves, though no gene changes. It is never about one person and never explains a gap between groups.

## What is shared and what is this course's own
| | Developmental Psychology | Here |
|---|---|---|
| Kept | V = A + C + E, the two correlations, "no heritability knob", pairs dealt so that the drawn likeness is the model's | same idea, code written again |
| Trait and scene | height; people beside measuring posts in a street | how outgoing people are; twins in balloons over hills |
| What is seen | total height | the three parts themselves: hill (home), rope (genes), gust (all else) |
| Main control | a slider for homes | the hill itself is dragged |
| Between groups | the same pairs in two towns | a tab of its own: two sunflower fields, soil and seeds (the notes' example), with the test that settles it |
| Problems | shares, change the homes, concordance, what may you say, a gap, a broken assumption | compare two traits, what is wrong with the claim, what changed (backward from the numbers), read an adoption study, gene-environment interaction, two fields |

## Why students struggle (check 1): fair, biology students
Batzli 2014 (PMC4152203), as quoted in the other course's brief; not opened again here.

## Research (rule 10)
| a. Existing | b. Smart | c. Confusing or missing |
|---|---|---|
| Bugsville, Herron (faculty.washington.edu/herronjc/bv; opened, tutorial chapter read; its picture stayed blank in the cloud browser, so not run) | You find a hidden heritability by breeding | Heritability is a setting (low, medium, high) of the bugs, as if it belonged to the trait |
| Twin Study Heritability Calculator (dmccreary.github.io/genetics; opened) | One bar for the three shares | "Under development": nothing runs |
| Interactive Heritability Explorer (NC State) | | Did not load |

No tool could be run, so none was really used. d. Ours has no heritability knob: you drag a hill, and the number moves by itself.

## The design
- **Picture, tab 1:** six identical pairs (the same rendered person and the same balloon twice) and six fraternal pairs (two people, balloons that share half of their stripes). A violet line joins each pair: flat means alike.
- **Main control:** the hill of the second pair. Up: homes differ more; down: all homes alike. The ropes keep their length, so it can be seen that no gene changes.
- **Quiet:** Homes alike, Homes very different, Every home livelier (all rise by 8, no share moves), Raised apart (each twin gets a hill of their own).
- **Bar:** all the differences in the group, split into genes, homes and all else, with the sum 2 × (r − r) beside it.
- **Tab 2:** two fields, "genes 80%" inside both, and a gap. Drag the soil of field 2, or take seeds from another bag. Only sowing both in the same soil tells what the gap is made of.

## Model
`IpsMath.twinLab`. A = 48, E = 32 fixed, C = 0 to 80. Likeness of identical twins (A + C) / V, fraternal (A / 2 + C) / V. The parts of the six pairs are made orthogonal, so the likeness of the people drawn is exactly the
model's at every setting (test: 84 settings). Shares are worked out from the two rounded correlations on the picture, so the sum on the bar is the one a student gets. Raised apart: likeness of identical twins = the share.
Fields: variance 160 cm², 80% of it genes; the gap is soil plus seeds. All invented, and "?" says so, with what is left out (genes and surroundings acting on each other, identical twins being treated more alike).
Real numbers, only on "?": Vukasović and Bratko 2015, https://www.bib.irb.hr/761863 (abstract): 40% over more than 100,000 people, 47% in twin studies, 22% in family and adoption studies. The seeds: Lewontin 1970, as
described in https://philarchive.org/archive/SESPOS (page summary).

## Care
No real group is named and no trait that was used against one: the validator rejects such words. A gap is only ever shown between fields of plants. In every "claim" problem "nothing is wrong" is a choice, and sometimes right.

## Checks run (2026-12-30)
- `scripts/test/intropsychology-tool-twin-lab.test.mjs` (10 tests) and the validator (200 problems of each kind solved again from the words; the pairs drawn against the numbers in the text).
- `scripts/tools-v2/ips-twin-lab-sweep.mjs`: 320, 390, 768, 1024 and 1440, 390, 768 and 1440 dark with motion off, a phone on its side (844 and 667): the hill and the soil to both ends, every button,
  keys, quick taps, two problems of each kind. After the last change (room under the labels) run again at 390, 768, 1024 and 1440: 772 checks, no problems.
- Looked at: 390, 768 and 1440, light and dark.

## Independent review, 2026-12-30: PASS after fixes
- Driven at 390, 768 and 1440, light and dark, with and without motion, 844 by 390, and real 60 step drags of every knob at 1024 by 768, 1280 by 720 and 1440: every drag reached both ends and none died.
- **Fixed, same in the three tools of this round:** under 1280 px the picture changed its height when the sentence grew a line (now two lines are kept); at 900 by 700 Check sat in the dock's scroll box; with reduced motion the
  first cue was cut off at the edge of the picture, because the kit measures it while the site's 0.01 ms transition still runs (`.tk2-cue` in `tool-kit2.css` could get `transition:none` for every tool).
- **The three faults of Developmental Psychology's:** none is here. In What changed? only one choice ever fits; Raised apart never starts from homes that are nearly alike; no measure is given to a trait it does not suit.
- **Fixed here:** "Both the same" was the right answer in 71% of Which trait is more heritable? (the kind was drawn again with the numbers; now 26%), and "homes differ less" in only 9% of What changed? (now 25%). In 7% of Two fields, one gap the very mistake
  the problem is about, heritability times the gap, gave the right number; such numbers are thrown away now, and the same in Genes meet surroundings. A reason called fraternal twins "nearly as alike" at gaps above 0.2. A worm behind "good soil" read as a hyphen.
- **One person, gaps between groups:** the tool never gives a share for one person and never explains a gap by the number. Such sentences stand only as claims to be corrected, about invented towns, schools and villages.
- Model redone with the reviewer's own code at all 84 settings: likeness as drawn equals the formula to 15 decimals; the shares, worked out from rounded numbers, are within 0.015. 3,000 problems of each kind solved again: 0 disagreements after the fixes.
- Opened (page summaries): Vukasović and Bratko (40, 47 and 22%) and the text that describes Lewontin's seeds. Both match. That text argues a side in a dispute about group differences: fine as a source for the example, never to be linked for students.

## Open
- No student, real phone or screen reader. On a phone the balloons are about 16 px wide and the two skies stand one above the other (about 610 px).
- "What changed?" has about 130 different texts; the others have hundreds.

## Files
`intropsychology/assets/tools/twin-lab.js`, `.css`, `math/twin-lab.js`, `intropsychology/data/tools/twin-lab.json`, `scripts/lib/intropsychology-tool-checks/twin-lab.mjs`,
`scripts/test/intropsychology-tool-twin-lab.test.mjs`, `scripts/tools-v2/ips-twin-lab-sweep.mjs`, `assets/covers/tools/intropsychology/twin-lab.svg`.
