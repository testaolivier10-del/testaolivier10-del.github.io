# Tools v2: Developmental Psychology Positive Screen Lab (brief and build notes)

Status file for `developmentalpsychology/tools/positive-screen-lab.html` (Chapter 4, topic genetic-counseling, Premium). Standard:
`docs/tools-v2-standard.md`. Plan: `docs/college-courses-4-tools/developmentalpsychology.md`, pick 2. Built 2026-12-30; reviewed the same day: PASS.

## The one main idea
**How many positive results are real depends on how rare the condition is.** The test stays the same. Second tab: a screen gives a chance, a diagnostic test an answer.

## Why people struggle (check 1): strong
- West and Brase 2023 (PMC10429283, read again 2026-12-30): 399 undergraduates. Told in percentages, 0 to 1.5% solved a prenatal screening problem; told in counts of people, 27 to 29%.
- Bramwell 2006 (PMC1526944) was read by the planner, not again by the builder: most midwives and many obstetricians got such a problem wrong.
- So the tool shows counts of people everywhere, never percentages alone.

## Research (rule 10), 2026-12-30
| a. Opened in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| UNC cell-free DNA calculator. First screen read (age 20, week 10: 80%, 41%, 11%); the planner moved the age | One slider, three conditions beside each other, says it is no diagnosis | A table of percentages with no people in it, the format that fails; no reason why trisomy 13 is so low; brand names |
| Perinatology.com, risk by age and week. Used for five ages at week 16 | Gives the chance before any test, names its source tables | Rows of 1 in N; nothing on what a positive result then means |

d. Ours sends a whole town through the test, so the few false alarms from a huge group are seen standing beside the real ones.

## The design
- **Tab 1, Who tests positive?** A town at dusk, 1,000 windows, each 100 pregnancies; the affected share is lit green blue. Samples run through one machine. Everyone
  with a positive result stands in the room below, one person each: green blue has the condition, ochre a false alarm. The width of a color is its share.
- **Main control:** the mother's age, 20 to 40. Quiet: the condition. Presets: Age 25, Age 40, Trisomy 13, An older blood test, A negative result.
- **Tab 2, What next?** The womb in section: placenta, fluid, mother's blood. Drag the week (10 to 22), pick a step, see the needle or probe go where the sample is.
  A slip of paper says "A chance", "An answer", "Signs" or "Still a chance". Dalia, 27, of the notes, sits with the counselor.
- **Motion:** the counts run from the old setting to the new, and room, windows, labels and sentence read the same numbers on the way. Samples move on the belt, a few people shift, the
  fetus drifts. Reduced motion: a short fade and a still, complete picture.
- **The line under the picture** is one or two plain sentences (`K.cause().say`).
- **Neutral:** no word such as abnormal, normal or bad news; no choice praised; "No more tests" stands beside the others. The validator rejects such words in questions, solutions and right answers.

## Test yourself (seeded, no limit)
Count the results, How many are real?, Which number is it?, Which group?, A negative result, What next?, Find the age (on the picture). Real screens and invented ones, which say so.
Different texts in 1,500 draws: over 700 for the two counting kinds, over 300 for the terms and What next?, over 200 for negative results, at least 60 for Which group? and 90 for Find the age.

## Model and accuracy
- has = N / (1 in), found = has × detection rate, false alarms = (N − has) × false positive rate, each rounded to whole pregnancies, as a student would.
- Cell-free DNA: Gil and others 2017, abstract read in a library record: 99.7, 97.9 and 99.0% found (trisomy 21, 18, 13), 0.04% false positives each. The interval for trisomy 13 is 65.8 to 100%; "?" says so.
- Trisomy 21 by age (1 in 1,177, 1,040, 700, 296, 86), the quad screen (81%; 4.9, 4.6, 3.8%), CVS 10 to 13 weeks and 1 in 455, amniocentesis from 15 and 1 in 900: American Family Physician
  2020;101(8):481, read. The test checks our predictive values against its tables 3 and 4 at all five ages.
- Trisomy 18 and 13 by age at 16 weeks: Snijders 1995, **as given by the perinatology.com calculator, not read in the paper**. Its trisomy 21 values come from another table and differ a little (1 in 76 at 40).
- Between the table ages a straight line in the logarithm. The notes' worked problem (1,163, 1,160, 40, 96.7%) comes out the same.
- Simplified, and said behind "?": one age, one fetus, one test, no "no result", no scan or family history before the screen, placenta and fetus taken to agree.

## Checks run (2026-12-30)
- 10 node tests; the validator solves 300 problems of each kind again from the words of the question; `check-developmentalpsychology-content.mjs` passes.
- Chrome: real drag to both ends, keys, all presets, the counts against the sentence also in the middle of a change, both tabs, every kind of problem wrong then right, at 1440, 390 (also reduced
  motion), 844 by 390, 320, 768, 1024 and 1920. No page errors, no sideways scroll. Seen at 390, 768 and 1440, light and dark, beside the flagship.

## Independent review (2026-12-30): PASS, after small fixes made by the reviewer
- Opened at 390, 768 and 1440, light and dark (also 1024, 844 by 390, motion off), beside the flagship: real drags to both ends, keys, every preset, the tour, "?", and one problem of every kind answered wrong, then right (or shown). No page errors, no sideways scroll.
- Counts redone from the words of the question: 4,000 seeds each of Count the results, How many are real?, Which number is it?, Which group? and Find the age, 0 wrong keys. Of A negative result only the missed count was
  recomputed; the other wordings, and What next?, were read.
- Fixed: (1) the purpose line said "the more positive results are false alarms", but their number stays at 40 and only the share grows; (2) Which number is it? could say that 99,864 of 99,864 negatives were right, which reads as
  certainty; (3) an unrounded 29.8% was refused where whole pregnancies give 31%; (4) a finished What next? left a third of the picture empty when no slip came; (5) "Within 2" now says "2 of 100".
- Sources opened (page summaries): AFP 2020 (every age, both tests, CVS, amniocentesis) and Gil 2017 (library record) match. Bramwell 2006: with percentages no midwife and 1 obstetrician was right; with counts 13 obstetricians were,
  midwives still none. So counts did not help everyone.
- **Open:** Snijders 1995 was not opened, so trisomy 18 and 13 by age still rest on the perinatology.com calculator alone.

## Open
- Snijders 1995 itself is still unread (see the review).
- With the older test 4,973 people are a texture, not single figures. That is the point, but no one can count them.
- On a phone on its side the room is below the fold. No real phone, screen reader or student.

## Files
`developmentalpsychology/assets/tools/positive-screen-lab.js`, `.css`, `math/positive-screen-lab.js` (`DvpMath.positiveScreenLab`), `developmentalpsychology/data/tools/positive-screen-lab.json`,
`scripts/lib/developmentalpsychology-tool-checks/positive-screen-lab.mjs`, `scripts/test/developmentalpsychology-tool-positive-screen-lab.test.mjs`,
`assets/covers/tools/developmentalpsychology/positive-screen-lab.svg`.
