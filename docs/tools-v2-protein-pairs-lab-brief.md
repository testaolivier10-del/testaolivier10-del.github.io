# Tools v2: Nutrition Protein Pairs Lab (brief and build notes)

Status file for `nutrition/tools/protein-pairs-lab.html` (Chapter 6, topic `protein-quality`, also `vegetarian-diets`, Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/nutrition.md`, pick 6. Built 2026-12-30; waiting for the independent review.

## The one main idea
**The indispensable amino acid in shortest supply sets the score, and a second food can fill that gap, if it is short of something else.**

It never asks what the reader eats and never says that plant foods must be paired at a meal: "?" and the `read` problems say plainly that for healthy adults variety over the day is enough.

## Why students struggle (check 1) and why a tool (check 2)
Hughes 2014 (PMC4221835, read by the planner): of 136 dietetic association members 93% agreed with combining plant proteins, yet 40% did not name human amino acid needs as part
of protein quality, 25% called peanut protein complete and only 18% knew PDCAAS. Check 2: the limiting amino acid changes hands as the mix changes, which is a thing to do, not to read.

## Research (rule 10; done by the builder, 2026-12-30)
| a. Opened and used | b. Smart | c. Confusing or missing |
|---|---|---|
| USDA **FoodData Central** (the web app in the cloud browser and its API): every food profile of this tool comes from it | One published analysis per food, with its own page to link to | A table of grams per 100 g: nothing scores, nothing mixes, and nothing says which amino acid runs out |
| **FAO/WHO scoring patterns** as tabulated by Millward (Br J Nutr 2012, the PDF read) | Puts the 1985 preschool pattern (what PDCAAS uses) beside the 2007 patterns by age, so a score can be seen for what it is: a comparison | A table in a review: no food, no mixing |
| MyFoodData **protein calculator** (the planner's third tool): refused the cloud browser then, and again on 2026-12-30 | — | Not usable; nothing claimed about it |

d. Ours: the student mixes two real foods and watches which stave is shortest, which is the one thing the tables cannot show.

## The design
- **Picture:** a kitchen table with a heap of each food at the sides and a wooden barrel between them, cut open. One stave per indispensable amino acid, its height the mix's
  milligrams in a gram of protein as a percent of the pattern; the water inside is held to the shortest stave and spills over it; a dashed line marks the pattern.
- **Main control:** the share of the protein that comes from the second food, 0 to 100% (the big bar). The heaps, the staves, the water and the sentence all follow it.
- **Quiet control:** the pattern to compare with (preschool child, which PDCAAS uses, or the 2007 adult pattern). The same food scores differently against each.
- **Five pairs:** rice and lentils (lysine gives way to tryptophan at 53%), corn and beans (reaches 100% at 80% beans), wheat and peanuts (both short of lysine: nothing is
  filled in), rice and soy (climbs past 100%), wheat and gelatin (gelatin has no tryptophan, so adding it makes the score worse).
- One plain sentence under the picture: the share, the shortest stave, the score, and whether the second food filled the gap or made it worse.

## Test yourself (seeded)
Which one runs out (a table of four, sometimes a mix), Score one food, Score a mix (the classic slip, averaging the two scores, is named), How much to add (drag the share),
PDCAAS (the digestibility is given in the problem), What it does and does not say (one plate or the day, "incomplete", health, how much quality matters, why the pattern matters).
`?seed=4242&type=mix` opens one. **Score one food has 14 problems** (7 foods × 2 patterns) and no more; every other kind is endless.

## Model
- **Foods:** USDA FoodData Central, SR Legacy, read 2026-12-30, each with its FDC id in the model and a link in "?": rice 169756, lentils 172420, wheat flour 168894,
  peanuts 172430, soybeans 174270, corn 170288, black beans 173735, gelatin 169599. Grams per 100 g are turned into mg per g of protein in the model.
- **Patterns:** Millward, *Amino acid scoring patterns for protein quality assessment*, Br J Nutr (2012) 108 (Suppl 2) S31-S43, table 1: the 1985 preschool pattern (kept by
  the 1991 consultation for everyone over two, and the one PDCAAS uses) and the FAO/WHO/UNU 2007 adult pattern.
- **Mixing** is the protein weighted mean of the two profiles, then the mix is scored: score = the lowest ratio to the pattern. PDCAAS = score (cut at 1.00) × digestibility,
  and digestibility is given in the problems, never guessed in the picture.
- Checked: every profile rebuilt from the raw USDA figures by the validator; the first limiting amino acid of rice, wheat, corn, peanuts, lentils and beans agrees with the
  review table of PMC7551844; the sweep for "how much to add" agrees with an independent search; wheat and peanuts never complement each other at any share.

## Open and decided
- **The lesson's own numbers differ.** How nutrition is studied... in the Protein quality topic the worked example uses invented "realistic" values (lysine 51, Met+Cys 25) and
  says half and half rice and lentils reaches 100%. With the real USDA profiles and the published preschool pattern it reaches 91% and peaks at 93%, because tryptophan then
  limits. The tool uses the published numbers and says so in "?"; the lesson should be looked at (`docs/nutrition-needs-author.md`).
- **Soybeans.** Reviews name the sulphur amino acids as soy's first limiting; this USDA profile is high in methionine and cysteine, so lysine (preschool) or valine (adult)
  comes out lowest. Said in "?" as a difference between profiles, not hidden.
- Only one profile per food, so varieties and cooking are outside the tool. No digestibility in the picture.
- No real phone, no screen reader, no student.

## Checks run (2026-12-30)
- `node --test scripts/test/nutrition-tool-protein-pairs-lab.test.mjs` (7 tests): the patterns against the published table, every profile rebuilt from the USDA figures and
  checked for shape, the first limiting amino acid against the literature, mixing and scoring re-derived, the "how much to add" search against a sweep, the sentence against
  the picture, and 400 problems of each of the six kinds re-solved.
- `node scripts/check-nutrition-content.mjs`: 0 failing.
- Chrome at 390, 768 and 1440, light and dark, Explore and Test yourself, all five pairs at both patterns, reduced motion: no console errors.

## Files
`nutrition/assets/tools/protein-pairs-lab.js`, `.css`, `math/protein-pairs-lab.js`, `nutrition/data/tools/protein-pairs-lab.json`,
`scripts/lib/nutrition-tool-checks/protein-pairs-lab.mjs`, `scripts/test/nutrition-tool-protein-pairs-lab.test.mjs`, `assets/covers/tools/nutrition/protein-pairs-lab.svg`.

## Independent review, 2026-12-30: PASS
Reviewed by someone who built none of these three Nutrition tools. Driven in Chrome at 390, 768 and 1440, light and dark, all five pairs, both
patterns, every problem kind, reduced motion and keyboard; no console errors at any width.

**The science, redone.** Scoring, mixing and PDCAAS were reimplemented from scratch by the reviewer and swept over **12,928 mixes** (every pair of
the eight foods, both patterns, every whole percent): the limiting amino acid and the score agree everywhere to 1e-9. The USDA pages for rice
(169756) and lentils (172420) were opened at FoodData Central and every figure in the model matches the published one. The two patterns are the
published preschool (1985, the one PDCAAS uses) and adult (2007) patterns. All six problem kinds were re-solved with separate code over **18,000
problems**: 0 disagreements. Nothing in them asks what the reader eats or says that plant foods must be paired at a meal.

**Fixed by the reviewer (three).**
1. **Near ties in "Which one runs out."** About one problem in thirty had its two lowest shown amino acids within a point of each other (73.47%
   against 73.51%), so both round to the same whole percent and the feedback for the wrong one read "is at 73% of the pattern. Something else is
   lower." The generator now keeps the two lowest at least two points apart (swapping the runner up, or building another problem), checked over
   4,000 problems: none closer than two points, and the answer never changes when the table's rounded milligrams are used.
2. **The drag died at 1280** (the same cause-line fault as the other two tools): the line now reserves three lines at every width and the share
   control is not rebuilt while a pointer holds it.
3. **Check in a scroll box** under 1000 px: the amino acid table pushed it below the frame's 62% fold at 768×1024 as well as on shorter screens.
   The tool's own CSS now lifts the cap in Test yourself. On a desktop the dock still scrolls for this one problem kind, but the frame keeps the
   Check row sticky and on screen.

**The lesson's numbers, settled.** The `protein-quality` notes' worked example named rice and lentils but used invented values and a pattern of
51 mg of lysine, and reached 100%. It now uses the tool's own USDA profiles and the published pattern: rice 62%, lentils 82%, half and half 91%,
limited by lysine, with a note that the peak is near 93% where tryptophan takes over, and a pointer to this tool. The question bank's "Flour and
beans" table stays invented (generic foods, a good set of items keyed to it), but its text now says plainly that the pattern in it is invented too
and gives the published figure. `node scripts/check-nutrition-content.mjs`: 0 failing.

## The picture lifted, 2026-12-30 (lead: it was below the other 33 tools at 1440)
Model, problems and the "?" sheet are untouched; only the layout and the drawing changed. Looked at at 390, 768 and 1440 in light and dark,
at 0%, 50% and 100% of the second food, and on the first visit with the cue showing.
- **The barrel takes the stage.** It is no longer tied to its height by a fixed 1.5 ratio: it now spans the table between the two foods, capped
  at 1.9 times its height. At 1440 it went from 504 px wide to 790 (of a 1344 px stage), at 768 to 434, at 390 to 244.
- **The pattern buttons moved to the top row, at the right** ("Compare with" hides under 860 px), which gave the staves 56 px more height and
  freed the foot of the stage.
- **Names and percents are sized from the stave** (names 12 to 17 px, percents 11.5 to 15, never under 11): readable at 1440, and at 390 the row
  staggers into two lines with a tick from each name up to its stave when the names are wider than the pitch.
- **A percent never lands on something.** Over the stave where there is room; on the wood just under its cut end when the stave reaches the top
  of the barrel or when it would run into the score chip; nudged clear of the pattern's dashed line.
- **The two foods are half as big again** (the board is 17% of the width, up to 200 px): rice grains and lentils are plain at a glance.
- **The cue sits over the water**, above the table and clear of every button and label; at the foot it covered "Compare with", and at the names
  it covered two of them.
- Checked again after the change: 7/7 tests, content check 0 failing, one unbroken drag runs 0 to 100% at 390, 768, 1280 and 1440, no console
  errors at any width, and Check stays out of the dock's scroll box under 1000 px.

