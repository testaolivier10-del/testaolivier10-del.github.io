# Plate Count Lab (Microbiology, `counting-cells`)

Standard: `docs/tools-v2-standard.md`. Files: `microbiology/assets/tools/plate-count-lab.js` and `.css`,
`microbiology/assets/tools/math/plate-count-lab.js`, `microbiology/data/tools/plate-count-lab.json`,
`scripts/lib/microbiology-tool-checks/plate-count-lab.mjs`, `scripts/test/microbiology-tool-plate-count-lab.test.mjs`,
cover `assets/covers/tools/microbiology/plate-count-lab.svg`. Premium (`"premium": "tools"`).

**One idea.** Dilute until the colonies can be counted, then multiply back; only a plate with 30 to 300 counts.

## Does this pass the two checks? (the plan called the evidence thin; this is what the search found)

The plan's own note was honest: `PMC3577249` shows the topic is taught everywhere with contrived sums, but says
nothing about students struggling. Two better studies were found, and they change the answer.

1. **March, Jensen, Porter and Breakwell 2011** (JMBE 12:152, PMC3577249, doi 10.1128/jmbe.v12i2.316), ~100
   allied-health microbiology students at Brigham Young. A four-question pretest of plain standard-plate-count calculations, after the slides had been posted:
   **mean score 0 per cent, n = 96.** "Not one student in the class was able to calculate a simple standard plate count
   problem prior to the lecture." A 15-minute lecture took them to 67.8 per cent, an authentic-data activity to 91.7.
2. **Boomer et al. 2021** (JMBE 22:2237, `10.1128/jmbe.v22i1.2237`), n = 64 **biology majors** in a general
   microbiology CURE, after the viable-counting lab had been taught and practised: **88 per cent could do one-step
   dilution math, 54 per cent two-step and only 37 per cent three-step**, rising to 60 per cent on the lab final.
   Self-assessment was 73 per cent, so they also think they can do it. The paper names it: "Solving complex dilution
   math was the greatest barrier for students being able to understand this research experiment", and the greatest
   barriers to skills mastery were "the nuances of multistep viable counting procedures and outcomes".

So check 1 is no longer thin: this is not an easy sum students happen not to have met, it is one that a majority of
*majors* still cannot do after being taught it and after doing it at the bench.

Check 2 is the closer call, and the honest reading is that it passes **narrowly, and only for the parts a tool can
reach**. March's own data say a lecture plus worked problems carries students a long way on the arithmetic alone
(0 to 68 to 92 per cent), so a tool that was only a dressed-up sum would add nothing the notes and the question bank
already do. What neither paper's students got from paper were the three things Boomer names as the surviving
barrier, all of them procedural and visual:

- **which tube a plate came from, and what that does to the answer.** On paper the dilution is a symbol; here the
  student makes every transfer, and the tube's broth really grows paler down the row.
- **why the countable range exists.** Not a rule to memorise. The tool deals colonies from a Poisson distribution, so
  a plate of 4 comes back anywhere from 0 to 8 when you press "Plate it again" (none of the answer, or twice it)
  while a plate of 150 comes back between 126 and 174, about a sixth either way.
- **going the other way.** Boomer's three-step problems are gram-to-flask-to-plate: choosing the series *before* you
  plate. That is a design task, and the "How many are there" knob makes the countable window slide along the row one
  tube per factor of ten, which no worked example can show.

Verdict: **pass, build.** The arithmetic stays in the notes and the question bank, where it already works; the tool
carries the procedure, the range and the planning. If a later reviewer disagrees, the honest fallback is that
`count` (the plain sum) is the weakest of its five question kinds, not the tool.

## Rule 10: the best existing versions, opened and used (2026-12-28)

**(a) What was opened.**

1. **Biomed Guide, "Bacterial counting virtual lab"** (biomedguide.com/virtual-labs/bacterial-counting-virtual-lab/)
   — the closest thing anywhere. Four steps run in order, four samples, plates drawn with real colony dots, a report
   step that asks whether you trust the run.
2. **ConductScience CFU / Dilution Series Calculator** (conductscience.com/tools/cfu-calculator) — a professional
   calculator: a table of counts by dilution, method-specific countable ranges sourced to FDA BAM, TNTC/TFTC
   flagging and a weighted estimate over every valid plate.
3. **PhET Concentration** (phet.colorado.edu) — not about plate counts, but the best interactive treatment anywhere
   of "diluting makes it thinner", with colour as the readout and a probe for the number.

**(b) What is smart in each, and is used here.** Biomed Guide: the four-step order, drawn plates rather than a table,
and sabotage options ("don't mix", a short incubation) that teach by going wrong. ConductScience: naming the
countable range to a standard, flagging rather than silently dropping a plate, and keeping *every* countable plate in
a weighted estimate. PhET: the dilution is visible in the liquid itself, and the readout is attached to the thing.

**(c) What is wrong in each, and is fixed here.** Biomed Guide makes the whole dilution series with one button, so
the student never does a transfer; its eight tubes all look identical, so nothing is diluted on screen; colonies
appear instantly with no growth; the counts hide behind a press; there is one run per sample and no endless practice;
it never goes the other way (plan a series); and its two canned mistakes do not show up as a number in the answer.
ConductScience computes for you, draws no plates, teaches nothing, and buries the tool in product listings. PhET has
no counting, no countable window and no units of "per mL times a volume".

**(d) In one sentence.** Ours makes the student do every transfer and every plating on a bench where the broth really
pales down the row and the colonies really grow, deals the counts from the Poisson distribution that is the reason
the 30 to 300 range exists, keeps every countable plate by the FDA's own weighted mean, and practises in both
directions, endlessly.

## What the student does

Three tabs, one main control each (rule 11).

1. **Dilute and plate.** Tap the next tube: a pipette crosses, a drop falls, the tube fills and its broth steps a
   tenth paler. A dashed ring appears under every tube you have made; tap it to spread a plate. "Incubate overnight"
   grows the colonies in. Each plate shows its count, then its verdict, and the one countable plate is ringed with
   its sum spelled out under it. Quiet settings: the sample (four, sourced), 1 mL into 9 mL or into 99 mL, and
   0.1 mL spread or 1 mL poured.
2. **How many are there.** One knob, 10³ to 10¹⁰ CFU per mL. Eight tubes and their eight plates refill live, and the
   countable plate walks one tube along for every factor of ten. "Plate it again" redraws the same row from the same
   tubes, which is the Poisson point made in one press.
3. **A slip at the bench.** Pick one of four slips. The tube it happened in is ringed in red, the reported number and
   the real one stand side by side, and the cause line says the factor and which way.

## Test yourself (five kinds, endless, both ways)

`count` one plate to CFU per mL · `pick` which of four plates may be counted · `design` how many 1 in 10 steps to
land in the range · `pool` every countable plate by the weighted mean · `slip` correct a reported number.

While a question is open the picture shows the counts and nothing that would answer it: no ring, no verdict word, no
sum. They appear on the finished card, where the solution and the picture say the same thing.

## The model, and where its numbers come from

`MbiMath.plateCountLab`, pure, no DOM. Every number on screen comes from it; the validator and the test recompute
each one with separate code.

- **CFU per mL = C / (d × V)**, through `MbiCalc.cfu`. Checked against the worked problem in the course notes
  (1 in 100, then 1 in 10, 0.2 mL, 84 colonies → 4.2 × 10⁵).
- **Pooled** = ΣC / Σ(V<sub>i</sub> × d<sub>i</sub>) over the countable plates only. This is the weighted mean of
  **FDA BAM chapter 3, D-1**, written so it takes any set of plates. The test runs BAM's own worked example (232 and
  244 at 10⁻², 33 and 28 at 10⁻³, 1 mL plates) and gets BAM's own answer: denominator 0.022, **24,409**.
- **Countable range: 30 to 300**, as the course's notes and OpenStax *Microbiology* 9.1 use it, everywhere in the
  tool. **FDA BAM chapter 3** (the conventional plate count of foods, AOAC 966.23) uses **25 to 250**; it is quoted
  in "?" and used in the test, and never mixed into the tool's own numbers. The check fails if either moves.
- **Colonies are Poisson draws** with mean (CFU/mL × d × V), seeded, so a repaint never changes a count. `spread()`
  gives the middle 95 per cent of a repeat plate, and every line on screen quotes it: the takeaway line, and since
  the review the "?" sheet too, which used to say a plate of 150 "holds to a few per cent" when it holds to a sixth.
- **Turbidity** of a tube: 1 − 10^(−conc × 5 / 8 × 10⁸), the same curve the Growth Curve Lab uses (an optical
  density of 1 over 1 cm is about 8 × 10⁸ *E. coli* per mL; BioNumbers 104831 measured 7 × 10⁸ in LB). Below about
  ten million per mL a tube looks clear, which is the point of the tab that asks how many are in it.
- **Samples**, drawn at random inside a sourced range, in Explore and in every problem that names one (the review
  found Test yourself attaching a sample's name to a free concentration: 83 per cent of `count` and `design`
  problems fell outside the named sample's own range, one of them raw milk at 1.6 × 10⁹ CFU per mL, 8,000 times
  the FDA limit the "?" sheet quotes. `sampleRun()` now draws the sample first and fits the series to it, and a
  test holds the line): an overnight broth culture 10^8.7 to 10^9.3 per mL; raw milk
  10^4 to 10^5.3, bracketing the 100,000 per mL that the **FDA Pasteurized Milk Ordinance** sets for one producer's
  milk before commingling; pond water 10^2.6 to 10^4.4; a gram of soil 10^6 to 10^7.6.
- **Every slip is exact volume arithmetic**, no invented biology: 0.1 mL into 9 mL is 1 in 91, so the report comes
  out 9.1 times too low; 1 mL into 99 mL is 1 in 100, so 10 times too low; a whole 1 mL spread and worked out as
  0.1 mL, and a skipped tube with the labels kept, are each 10 times too high.

Simplified, and said in "?": every cell here grows into exactly one colony and none is missed, so the number the
tool calls the truth is a count of colony-forming units, not of cells; mixing is perfect except where a slip is
chosen.

## Decisions made for the owner

In `docs/tools-v2-owner-log.md`, dated 2026-12-28.

## Checks

- `node --test scripts/test/microbiology-tool-plate-count-lab.test.mjs` — 14 tests, including BAM's worked example,
  the notes' worked problem, the Poisson mean, the slip ratios and 300 seeded problems of each of the five kinds.
  The fourteenth was added in the review: the size of the pools `count` and `design` draw from (2,671 and 811
  different questions), and that a problem which names a sample states a number that sample really has.
- The validator runs 1,500 problems and re-solves each with its own code.
- Driven in Chrome at 390×780, 768×900, 1024×768, 1440×900 and 844×390 (a phone on its side), light and dark:
  no console errors, nothing overflowing, axe-core WCAG 2 A/AA clean, reduced motion gives the complete still
  picture, every tube and plate is a real button with its own name.

## Known, not fixed

- **The "?" sheet squeezes the stage on a small laptop.** Confirmed in the review and written up for the lead in
  `docs/tools-v2-sheet-column-bug.md`, with three corrections to the line that stood here: it is **Test yourself**
  only (`tool-kit2.css` already overrides Explore back to one column), it is a **band from 1000 px to about
  1200 px** rather than exactly 1024 (the stage falls to 192 px at 1000, 216 at 1024, 292 at 1100), and it lives in
  `assets/course/tool-studio.css`, the std frame **every** tool uses, not in the kit. Not a one-line fix: with the
  third column gone the sheet still carries its desktop styles and would drop into a second grid row rather than
  overlay, so it needs the Explore treatment and a sweep across the courses.
- On a 390 px phone the seven tubes cap a plate at about 22 px of radius. The counts stay legible, but a wider
  phone is a better picture.
- **On a phone on its side (844 × 390) the plates need a scroll.** The page is 625 px tall in a 390 px viewport:
  the tubes, the first cue and the tube filling are above the fold, but the plate row, the counts, the ring, the
  cause line and the sample controls are not. `fitHeight()` already has a landscape branch (`vh - 96`), but the
  frame above the scene is 218 px, not 96, and no scene height can fit header, tabs, purpose line, scene, cause
  line and controls into 390 px. Left as is because the bar is the course's own: `growth-curve-lab`, reviewed PASS
  on 2026-12-27, is 929 px tall in the same viewport with its cause line at y = 726, against 625 and 520 here.

## What the review changed (2026-12-28, reviewer)

Recomputed with separate code: every dilution and chain, CFU per mL by a different route (× 10^k rather than ÷ d),
`pooled` against BAM's own printed example and against mixed volumes, all four slip ratios from first principles,
`bestStep` and `stepsInRange` by exhaustive search, the Poisson generator's mean and variance over 40,000 draws at
six means, and 10,000 generated problems re-solved from the numbers the question states and graded both ways
(right answer accepted, every named miss refused). **Zero disagreements** with the model, before or after the fixes.
Sources opened and checked line by line: BAM chapter 3 (the 25-250 range, AOAC 966.23, and D-1's example — 232 and
244 at 1:100, 33 and 28 at 1:1000, 537/0.022 = 24,409 ≈ 24,000 — all exactly as the brief says), OpenStax
*Microbiology* 9.1 ("Microbiologists typically count plates with 30-300 colonies"), the course notes' worked
problem, the 2025 PMO ("Individual producer milk not to exceed 100,000 per mL prior to commingling"), and both
education studies, which hold up word for word: March's Table 2 (pretest **0%**, n = 96, 67.8, 91.7) and its
sentence "not one student in the class was able to calculate a simple standard plate count problem prior to the
lecture"; Boomer's 88 / 54 / 37, 60 on the final, 73 self-assessed, n = 64 majors, and both quoted sentences.

Seven things fixed:

1. **A named sample stated a concentration it cannot have.** 83 per cent of `count` and `design` problems, worst
   case raw milk at 1.6 × 10⁹ CFU per mL beside a "?" sheet quoting the FDA's 100,000. `sampleRun()` now draws the
   sample, then its concentration inside the sourced range, then the volume and the number of steps that land the
   plate in 30 to 300 — and only when exactly one number of steps does, so `design` keeps a single right answer.
2. **The cause line threw away a countable plate.** With two plates inside the range the picture pooled them (as
   BAM and the "?" sheet say to) while the cause line under it quoted the first plate alone: two different answers
   on one screen, on the tool's own point. The cause line now pools and matches the sum above it.
3. **"A plate with 150 colonies holds to a few per cent"** in "?". It holds to 126-174, a sixth either way, which
   is what the takeaway line three inches below had been saying all along. Both ends now come from `spread()`.
4. **"Plate a thicker tube"** when there is no thicker tube. Pond water at 0.1 mL leaves nothing countable in
   roughly half of all runs, and the advice then pointed at a tube that does not exist. It now says "pour 1 mL
   instead", which is a control on the screen and which drops the failure rate to under 2 per cent.
5. **The fresh-plate stack covered the last plate's count and verdict** at 768, 1024 and 1440 (clear only at 390
   and 1920). `benchKit` is now drawn before the row instead of after it, so the stack stands behind the plates.
6. **Leaving tab 1 and coming back reset the cause line to "nothing diluted yet"** over a row of grown plates.
7. **"1 steps of 1 in 10"**, and "only 1 mL went on the plate, so divide by 1 as well", both reachable now that
   one-step problems are.

Also corrected in this brief: the authors of the 2011 study (March, Jensen, Porter and Breakwell, not Hinton and
Gleason), and the two claims above about the Poisson spread.

Not verified: rule 10 (a) says three existing tools were opened and used. Their descriptions are specific and
consistent with what is known of them, but the reviewer could not reopen them (no credit left on the fetch tool),
so (a) is taken on the builder's word. (b), (c) and (d) are present, and (d)'s four claims were each checked
against the running tool and hold.

**Verdict: PASS.**
