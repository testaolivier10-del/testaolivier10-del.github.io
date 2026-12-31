# Tools v2: General Biology Plant Mass Lab (brief and build notes)

Status file for `generalbiology/tools/plant-mass-lab.html` (Photosynthesis, topic calvin-cycle, free: the course's first tool).
Standard: `docs/tools-v2-standard.md`. Plan: `docs/college-courses-3-tools/generalbiology.md`, pick 1. Built 2026-12-30, waiting for review.

## The one main idea
**A plant's dry mass comes from CO2 and water, and leaves again as CO2 and water.** The soil adds about 4%. Respiration never stops, in the light either.

## Why students struggle (check 1): strong
- Wilson and others 2006 (PMC1681358, opened again 2026-12-30): seeds sprouted in the dark, does dry mass rise, stay or fall? 70% wrong at first, 76% after discussion.
  The plan's "1 in 33 named CO2 and water" belongs to another question, on a person losing weight, so it is not used here.
- Parker and others 2012 (PMC3292062, opened again): 263 to 449 students an item. 31 to 56% right on how plants lose mass, 49 to 80% on how they gain it. Wrong ideas: gases
  weigh nothing, minerals or fertilizer make the mass.

## Research (rule 10)
| a. Opened | b. Smart | c. Confusing or missing |
|---|---|---|
| Cornell leaf simulator (driven by the planner) | A day's total for carbon and water side by side; says what it leaves out | One leaf, charts and symbols; no plant that gains weight |
| LabXchange Photosynthesis and Cellular Respiration (launched; first section read, its lab bench looked at; the protocol steps not run) | Four tubes with a control for light and for the plant; you predict first | A long page of text before anything can be touched; a dye's color stands for CO2, and mass is never seen |

No third working tool was found (three searches). d. Ours puts a living plant on a scale, shows both CO2 streams at once and lets the student follow one carbon atom.

## The design
- **Picture:** a potting bench at night, so the lamp is the only light. A bean plant with roots in a glass pot on a brass scale, a paper that records dry mass, three jars: how much
  of the change is atoms from CO2, water and soil. Drawn plant in `generalbiology/assets/tools/gbi-plant.js`, shared with picks 3 and 5 (`"plant": true` in `pages.json`).
- **Main control:** drag the lamp. Quiet: the day, on the paper. Buttons: Grow 10 days, Follow a carbon (or tap a CO2 molecule).
- **Presets:** Full sun, Dim (in equals out), Lamp off, Seed in the dark, Seed in the light. The seeds are the student's own surprise: taller and lighter.
- **Motion:** CO2 drifts into the leaves and out of leaves, stem and roots in true proportion; water climbs; the plant grows, pales and droops; stars and clouds behind the window.
  Motion off: the same molecules standing still, Next 2 days, the marked carbon in steps.
- **Colors:** teal CO2 in, orange CO2 out, brown dry mass, blue water.

## Test yourself (seeded, no limit)
Heavier or lighter? (five situations), Grams in, grams out, Follow the atoms, Net exchange, Read the record (a two day trace), Set the lamp. At least 900 different
problems of each kind in 1,500 draws. `?seed=102&type=set` opens one.

## Model and accuracy
- dO/dt = (0.30 L / (L + 20) - 0.05) O, L in percent of full sun. **The rates are chosen**, for a readable picture: 5% burned a day, balance at 4% of full sun, 20% growth a day in full
  sun. "?" says so. Checked against: sunflower leaves balance near 2% of full sun (PMC4701145), and a whole plant needs more; dark grown bean seedlings (cultivar Cacahuet-72,
  core.ac.uk 322409062) spend 32.6% on respiration, the tool's seed about a third after eight days (the source summary gave no days).
- The plan's leaf rates (21 and 1 µmol per m² per s) are not used: they need a leaf area, and grams a day are what a scale shows.
- 1 g of sugar: 1.47 g CO2 and 0.60 g water in, 1.07 g O2 out. Of its atoms 168/180 came from CO2, 12/180 from water. The jars show atoms, so "0.35 g went into CO2" is less than the CO2's
  whole mass, which includes O2 from the air.
- Minerals 4%; C, O, H 45, 45, 6% (LibreTexts Botany, 4.3.01). Van Helmont: 5 to 169 pounds, soil 200 pounds less about 2 ounces (Saupe, CSB/SJU).
- Simplified, and said behind "?": lamp day and night, new mass counted as sugar, no shading, no limits of water or minerals, no photorespiration, seed leaves open on days 3 to 6.

## Checks run (2026-12-30)
- 9 node tests; the validator solves 300 problems of each kind again with a plant grown in small time steps; `check-generalbiology-content.mjs`.
- Chrome, real drags to both ends, keys, the day knob, Grow, Follow, tour, "?", every kind of problem wrong and then right: 1440, 768, 390 dark. Looked at also 1024, 1920, 844 by 390, 320,
  and motion off. No page errors, no sideways scroll.

## Open
- No real phone, screen reader or student. On a phone on its side the scale is below the fold; lamp and plant are on the first screen.
- For about a third of a second after the lamp moves, the line below already gives the end values while the scale still turns.

## Files
`generalbiology/assets/tools/plant-mass-lab.js`, `.css`, `gbi-plant.js`, `math/plant-mass-lab.js` (`GbiMath.plantMassLab`), `generalbiology/data/tools/plant-mass-lab.json`,
`scripts/lib/generalbiology-tool-checks/plant-mass-lab.mjs`, `scripts/test/generalbiology-tool-plant-mass-lab.test.mjs`, `assets/covers/tools/generalbiology/plant-mass-lab.svg`.
