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
  ([PDF](https://www.zoology.ubc.ca/~woodcm/Woodblog/wp-content/uploads/2016/06/WOOD-ET-AL-1979-JEB.pdf)) give 67.8% for a flounder and 46.0% for a tench, trout lower. Schmidt-Nielsen's original was not found. Notes not changed.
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
