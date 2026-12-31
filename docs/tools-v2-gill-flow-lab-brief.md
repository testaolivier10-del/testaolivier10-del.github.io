# Tools v2: General Biology Gill Flow Lab (brief and build notes)

Status file for `generalbiology/tools/gill-flow-lab.html` (Circulation and gas exchange, topic gas-exchange-surfaces, Premium).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-3-tools/generalbiology.md`, pick 6. Built 2026-12-31, waiting for review.

## The one main idea
**Opposite flows keep a difference alive along the whole gill, so oxygen keeps crossing.**

## Why students struggle (check 1): fair, no student count
- UC Irvine instructors ([PDF](https://sites.uci.edu/stemlec/files/2014/09/2012Countercurrent1.pdf), read again through WebFetch 2026-12-31): many undergraduate Biology majors do not see how opposite flow helps heat cross, even after
  reading or a short lecture, and find it hard to link a model to the animal. Their data come from 20 lab groups and are temperatures, not test scores. One more search found no study that counts it.

## Research (rule 10)
- a. **No working gill or countercurrent tool was found** in the planner's two searches and one more (2026-12-31). The Macmillan page loads now and holds two still figures. The Irvine lab (two tubes pressed together or apart) was read.
- b. Smart: the same tubes measured both ways, at several speeds. c. Fix: one pairing for each run, and only the end temperature is seen.
- d. Ours turns the blood around in place and shows the difference at every point while the new pattern forms.

## The design
- **Picture:** a trout in a stream, its gill under a magnifier, and one thin plate: water above, a wall one cell thin, red cells below. Color, molecules and arrows all follow the same two profiles; a chart draws them as curves.
- **Main control:** a button that turns the blood around. Quiet: water speed, plate length.
- **Cases:** Same way (opens here), Opposite ways, Trout at rest, Short plate, Duck's leg (heat).
- **Motion:** the blood slows, stops and runs back. Each spot changes only when the new stream has reached it, so the profile forms along the plate. The line under the picture first says what to watch and names the result only when
  the picture stands still.
- **Colors:** blue water, red blood, gold oxygen or heat, green the direction. Red is not used for "wrong".

## Test yourself (seeded, no limit)
Same way or opposite, How full at best, Lost and gained, Change one thing, Heat in a leg, Set the gill. At least 900 different problems of each kind in 1,500 draws. `?seed=102&type=set` opens one. Curves and crossing stay covered
until a question is answered; where the direction is asked, the red cells stand still.

## Model and accuracy
- Two streams, crossing in step with the local difference: the usual heat exchanger equations. Checked against a stepwise integration at all 144 settings (within 0.0002).
- With equal streams: opposite n ÷ (1 + n), same way (1 − e^(−2n)) ÷ 2, never above half. n = 4 at full length is set. The notes' figure (a difference of 10 all along, blood 90) is n = 9 and is in the tests.
- **Trout at rest:** Hughes and Shelton 1967 ([J Exp Biol 46:339](https://cob.silverchair.com/jeb/article/46/2/339/21204/The-Exchange-of-Oxygen-and-Carbon-Dioxide-Across), through WebFetch): the blood can carry 0.2 to 0.3 of what the water can;
  blood leaves near full; about 30% of the oxygen is taken at 15 °C and 11% at 5 to 8 °C. The case gives 96% and 24%.
- **For the lead: the notes say a fish "can take up more than three quarters" of the oxygen.** The same paper calls 70 to 80% a guess for fish in still water. Wood and others 1979
  ([PDF](https://www.zoology.ubc.ca/~woodcm/Woodblog/wp-content/uploads/2016/06/WOOD-ET-AL-1979-JEB.pdf)) give 67.8% for a flounder and 46.0% for a tench, trout lower. Schmidt-Nielsen's original was not found. **The notes, lesson, questions and glossary were corrected by the independent review on 2026-12-31: see the end of this file.**
- Set, and said behind "?": 40 and 5 °C in the leg; oxygen in blood as a straight line; the length of the plate.

## Checks run (2026-12-31)
- 10 node tests; the validator solves 300 problems of each kind again from their own words, and compares every tag with the drawn plate; `check-generalbiology-content.mjs`.
- Chrome: the button, real drags to both ends of both knobs and arrow keys at 1440, 1280, 1024, 768, 390, 320 and 844 by 390; every kind of problem wrong and then right at 1440, 1024 and 390; the tour's first step; motion off.
  Looked at 390, 768 and 1440 in light and dark, beside the flagship. No page errors, no sideways scroll.

## Open
- No real phone, screen reader or student. On a phone on its side the two knobs are below the fold.
- The leg's water-speed knob reads "Warm stream": in a real leg both streams are equal.

## Files
`generalbiology/assets/tools/gill-flow-lab.js`, `.css`, `math/gill-flow-lab.js` (`GbiMath.gillFlowLab`), `generalbiology/data/tools/gill-flow-lab.json`,
`scripts/lib/generalbiology-tool-checks/gill-flow-lab.mjs`, `scripts/test/generalbiology-tool-gill-flow-lab.test.mjs`, `assets/covers/tools/generalbiology/gill-flow-lab.svg`.

## Independent review (2026-12-31): PASS
By an agent that built none of these, in Chrome at 390, 768 and 1440 (and 1024 by 768, 844 by 390), light and dark.

- **Model redone.** The two streams were integrated again in Python, with a shooting method for the countercurrent case (the blood's outlet value at the water's inlet end solved by bisection), and every kind re-solved from each problem's own words: **1,800 problems, 300 of each of the six kinds, 0 disagreements**. That covers reading the two profiles (same way or opposite, where the gap is largest), the limits (same-way flow stops halfway between the two inlets; opposite flow can approach the water coming in), the oxygen and heat balances in all five and five wordings, the duck's leg, and the stated before and after values of every "Change one thing" problem, which my own integration reproduces to better than 1.2 points. The suggested way for every "Set the gill" goal meets its limits.
- **Rule 14 holds, and the staging is right.** Sampled every 20 ms through all five cases at 1440 and 390: while a stream is turning or a knob has moved the line says only what to watch, and the result line appears when the picture stands still: **0 of 296 samples where a stated number differed from the one drawn**.
- **Rules:** all 15 hold. The trout in its stream with the gill under a magnifier and one plate drawn large, with colour, molecules and curves on the same two profiles, fills the stage at every width in both themes. The first cue is on the first screen and covers nothing at any of the five sizes; no sideways scroll, no control under 36 px, no overlap, no console or page error. All six kinds open and draw. 10 node tests and the content check pass.
- **Not perfect (not blocking):** at 390 the Check button is about 190 px below the first screen on "Lost and gained" and "Heat in a leg" (page scroll, not an inner box).

### The notes' "more than three quarters" (the lead's task, done)
The General Biology notes claimed "A fish can take up more than three quarters of the oxygen in the water this way". The measured values in this tool's own sources are lower: about 30% in a resting trout at 15 °C and 11% at 5 to 8 °C (Hughes and Shelton 1967, which calls 70 to 80% a guess for fish in still water), 67.8% for a flounder and 46.0% for a tench (Wood and others 1979). Corrected in this commit:
- **Notes** (`generalbiology/data/notes/gas-exchange-surfaces.html`): the sentence now reads "about a third to two thirds of the oxygen", with the three measured figures, and says that the higher numbers up to about 80% are estimates for still water, not measurements; the figure's caption now says its numbers are an idealized model and a real gill takes less.
- **Lesson** (`data/lessons/gas-exchange-surfaces.json`): the summary carries the same range.
- **Glossary** (`data/glossary/gas-exchange-surfaces.json`): `countercurrent-exchange` now says what it buys, a third to two thirds, where same-way flow could never pass half.
- **Questions** (`data/questions/gas-exchange-surfaces.json`): the invented run 1 took 75% of the oxygen; it now takes 62% (water 100 to 38, blood 15 to 77, still a balanced pair), and the trout in the second stimulus takes 60% instead of 75%, so it needs 12.5 L of water an hour against the mole's 1.5 L. Five items and their worked answers, mistakes and option reasons were moved with them.
- `node scripts/check-generalbiology-content.mjs`: 182 topics, 3,165 items, 0 failing.
