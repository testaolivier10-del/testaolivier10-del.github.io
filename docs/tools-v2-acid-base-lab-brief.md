# Tools v2: Human Physiology Acid-Base Lab (brief and build notes)

Status file for `humanphysiology/tools/acid-base-lab.html` (chapter `fluid-acid-base`, topic `acid-base-disorders`, also
`buffers-henderson-hasselbalch`, `renal-acid-excretion`; Premium). Standard: `docs/tools-v2-standard.md`. Plan and evidence:
`docs/college-courses-3-tools/humanphysiology.md`, pick 2. Built 2026-12-31; waiting for the independent review.

## The one main idea
**pH follows the ratio of bicarbonate to dissolved CO₂, and the organ that did not cause the trouble moves its own value the same way, bringing the ratio partly back, never all the way.**

Care: every patient is invented and the words say so. No advice on breathing, diabetes or any medicine; the validator fails the build on advice ("you should take", "talk to your doctor", "your blood"), and "?" says that a blood gas alone is not a diagnosis.

## Why students struggle, and why a tool
The planner's evidence, graded strong for new doctors: in an audit of 120 junior doctors 83% named the acidemia but only 47% judged compensation rightly ([PMC11687335](https://pmc.ncbi.nlm.nih.gov/articles/PMC11687335/)); in a second of 55, 42% ([PMC12317739](https://pmc.ncbi.nlm.nih.gov/articles/PMC12317739/)); fellows rank acid-base the hardest part of nephrology ([Leehey and Daugirdas](https://pmc.ncbi.nlm.nih.gov/articles/PMC4792613)). So the tool aims at compensation, not at naming the first disorder. Check 2: the student *is* the answering organ, and feels an answer that is too small, right, or too far to be an answer at all.

## Research (rule 10), opened and driven in the cloud browser 2026-12-31
| a. Opened and used | b. Smart | c. Confusing or missing |
| --- | --- | --- |
| [Grogono sea level diagram](https://acid-base.com/sea-level-diagram) (driven: the point dragged to PCO₂ 15, SBE −2.6, which read pH 7.68 and "Consider: Acute hyperventilation") | Every point on the map gets a plain sentence; the shaded zones are what real patients do | Base excess, which this course does not use; no lungs or kidneys and no time, so the student never *does* the answer; the point jumps to a disorder with no cause |
| [NurseSavvy acid-base simulator](https://nursesavvy.com/tools/acid-base-simulator) (driven: the DKA case read pH 7.26, PCO₂ 23, HCO₃⁻ 10; the bicarbonate slider taken 10 → 27 and the pH ran to 7.69) | A patient for each case; the expected band and the three reading steps are shown; the sources are named | Two bare sliders: nothing physiological moves, the "compensation" is set by hand with no organ and no clock, and the same slider that is the disorder is also the answer |
| Our Biochemistry Buffer Lab (opened by the planner) | A real titration with the buffer giving way | A closed beaker: CO₂ cannot leave, which is the whole reason the bicarbonate pair works in a body |

d. Ours: the cause strikes one value, the student moves **the other organ**, and the picture, the ratio and the map show how much of the pH change that took out and where it stops.

## The design
- **Picture.** An open chest: lungs on the left breathing at the pace that holds this PCO₂, with CO₂ puffs leaving the windpipe; kidneys on the right with bicarbonate moving back into the blood or down the tubule; the blood running between them. From the blood, two glass tubes **on one ruler** (0 to 48 mmol/L): a tall teal column of bicarbonate and a sliver of dissolved CO₂, with a drawn magnifier over the acid tube showing its bottom 3 mmol/L enlarged, since the acid is a twentieth of the base. Between them the ratio badge (`24.0 ÷ 1.20 = 20`, "base ÷ acid"), and the pH standing at the left as a scale with the healthy range.
  - A balance with pans was built first and **thrown away**: weighing 24 mmol/L of base against 1.2 of acid would have to tip the wrong way, or lie about the amounts. One ruler, a ratio and a magnifier say the same thing without a lie (rule 14).
- **Main control.** One knob under the picture: the answering organ's value (PCO₂ 10 to 70 mmHg for a metabolic cause, bicarbonate 8 to 46 mmol/L for a breathing one). The knob runs 0 to 100 inside, so the rail never changes length.
- **Quiet choice.** First hours or after days, shown only where the kidneys are the ones answering; the lungs answer a metabolic disorder in minutes, which the sentence says.
- **Five cases:** diarrhea, untreated diabetes (ketoacids, a high anion gap), long vomiting, slow breathing after a sedative, a week at altitude.
- **The map** (bicarbonate against pH, as in the notes) keeps the path: where the blood started, the raw disorder with no answer yet, the rule's band, and where the student has it. On a wide screen a bar splits this change in pH into what the answer took out and what is left.

## Test yourself (seeded, endless; `?seed=4242&type=fit` opens one)
pH from the two values (three ways round), name the first disorder, the expected answer of the other organ (all four disorders, hours and days), does the answer fit or is there a second disorder, hours or days from the size of the kidneys' answer, the anion gap (value and what it means), which organ is answering. Four kinds hide the numbers on the picture while they are open, and the picture moves to that problem's blood only at Check; the knob is not live in Test yourself, so the picture can never disagree with the question.

## Model
- pH = 6.1 + log₁₀(HCO₃⁻ ÷ (0.03 × PCO₂)), the course's own equation. The cause sets one value; the student sets the other.
- Expected answers are the course's table, which the [Merck Manual compensation table](https://www.merckmanuals.com/professional/multimedia/table/primary-changes-and-compensations-in-simple-acid-base-disorders) (read 2026-12-31) gives with the same numbers: Winters 1.5 × HCO₃⁻ + 8 ± 2; 0.6 to 0.75 mmHg per mmol/L for a metabolic alkalosis and not past about 55 mmHg; 1 to 2 (acute) and 3 to 4 (chronic) per 10 mmHg up; 1 to 2 and 4 to 5 down. This tool uses 0.7, 1 and 4, 2 and 4.5, the notes' own figures, with a band of ± 2 because books differ by about a unit; "?" says so.
- Checks against the notes, all in the test: 24 and 40 give 7.40; 18 and 48 give 7.20; pH 7.46 with PCO₂ 34 gives 23.4 mmol/L; PCO₂ 60 gives 7.26 in the first hours and 7.35 after days; Winters at a bicarbonate of 12 gives 26.
- Anion gap from sodium 140 with chloride following the bicarbonate, except in the ketoacid case where the acid's anion stays in the gap (gap 12 against 24 at a bicarbonate of 12). Merck's typical gap is 12; the notes' usual range is 8 to 12, which the tool uses.
- Simplified, and said under "?": one cause at a time with the primary value held still, no cell or bone buffers, no potassium or chloride of their own, the kidneys instant, the lungs' drawn pace a sketch (no breaths a minute is ever claimed), the lung cap at 55 mmHg and a kidney floor of 12 mmol/L.
- Winters is a fit to real acidoses, so near a bicarbonate of 24 it lands above 40; the model caps the expected PCO₂ at 40 there, because the lungs never answer an acidosis by holding CO₂ back.

## Checks run (2026-12-31)
- `SITE=/tmp/prev-acid-base-lab/site node scripts/tools-v2/acid-base-lab-sweep.mjs` at 390, 768 and 1440, light and dark, with reduced motion, and a phone on its side (844 and 667): 251 checks a width, 0 problems. It drags the knob to both ends in every case, clicks every case, both timings and the keys, and answers every problem kind right and wrong; at every stop it checks that the picture, the cause line, the screen reader label and the model agree, that the picture keeps its height, that the controls stay inside the picture and off each other, and that a blind question never shows its own numbers.
- `node --test scripts/test/humanphysiology-tool-acid-base-lab.test.mjs` (9 tests): the notes' worked answers, the four rules re-derived by a second file, every setting of every case graded (no answer, the rule, half an answer, past the rule, the wrong way), the anion gap, 800 sentences, 400 problems of each of the seven kinds re-solved from their own words.
- `node scripts/check-humanphysiology-content.mjs`: 0 failing.
- Screenshots at 390, 768 and 1440 in light and dark, looked at: `/tmp/ab-shots`, `/tmp/ab-dark`, `/tmp/ab-red`, `/tmp/ab-land`.

## Open
- The picture in Test yourself shows the student's own Explore case until Check, with a pill that says so. A reviewer may prefer it blank.
- The size of each cause is fixed by its case; there is no second knob for how big the trouble is.
- No real phone, no screen reader, no student.

## Files
`humanphysiology/assets/tools/acid-base-lab.js`, `.css`, `math/acid-base-lab.js`, `humanphysiology/data/tools/acid-base-lab.json`,
`scripts/lib/humanphysiology-tool-checks/acid-base-lab.mjs`, `scripts/test/humanphysiology-tool-acid-base-lab.test.mjs`,
`scripts/tools-v2/acid-base-lab-sweep.mjs`, `assets/covers/tools/humanphysiology/acid-base-lab.svg`, one entry in
`humanphysiology/data/pages.json` and one line in `scripts/lib/course-homes.json`. Shared drawings: `hph-body.js` (lungs, kidneys, red cells), unchanged.
