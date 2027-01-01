# Tools v2: Nutrition Danger Zone Lab (brief and build notes)

Status file for `nutrition/tools/danger-zone-lab.html` (Chapter 18, topic `food-handling`, also `foodborne-illness`, Premium).
Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/nutrition.md`, pick 5. Built 2026-12-30; waiting for the independent review.

## The one main idea
**Germs multiply by doubling while food is warm, so how fast the middle of the food cools decides the count.** Depth and surroundings decide the cooling.

**It never tells anyone that a food is safe to eat.** It reports temperatures, hours in the zone and counts, and says the rule ("the rule was kept", "the rule was broken");
"?" and every `reheat` answer send the reader to the USDA (when in doubt, throw it out). The validator fails the build if a problem says a food is safe.

## Why students struggle (check 1) and why a tool (check 2)
Sawant 2018 (PMC6310449, read by the planner): of 348 biotechnology and microbiology students only 14.5% worked out a cell count after repeated doubling, and 30.8% of the
third years used straight line growth. Evans 2021 (PMC8391554): of 207 student dietitians leftovers were the weakest topic, and 19% trusted smell and taste.
Check 2: temperature, time and count move together, and depth is something to try, not to read.

## Research (rule 10; done by the builder in the cloud browser, 2026-12-30)
| a. Opened and used | b. Smart | c. Confusing or missing |
|---|---|---|
| USDA ComBase **Perfringens Predictor**: **driven** this time (pH 6.5, 1% NaCl, uncured, a five point cooling curve 54 → 45 → 30 → 15 → 7 °C), chart and Data points read | Any temperature history, not one fixed temperature; the answer is a curve of log increase against time | A spreadsheet of typed numbers, no food and no picture; it refuses fewer than five points (the planner was stopped by that); nothing says what the numbers mean for a kitchen |
| USDA ComBase **Perfringens Predictor appendix** (the 27 page PDF, read page by page in the browser) | States the whole model and its fitted parameters, so the tool can carry the same science | Nothing a student could use |
| LevlPrep **Growth Curve Lab** (Microbiology, opened and its code read by the planner) | Time, a close up and the curve on one drag | One flask at one temperature; no cooling, no decision |

d. Ours: the student cools the same food in different ways and watches the middle, the hours in the zone and the count move together.

## The design
- **Picture (left, or top on a narrow screen):** a kitchen at night. A pot cut open with the solved temperature painted across the cut, a thermometer in the middle with its
  reading, steam while it is hot, a window, and a fridge. "In the fridge" turns the picture into the shelf inside it; the ice bath puts the vessel in a sink of ice water.
  A magnifier shows rods that divide while the middle is in the zone.
- **Chart (right, or below):** the same hours, the middle in red and the surface in grey, the 40 to 140 °F band shaded, a dot at this moment. The picture and the chart
  always read the same solved curve, so they cannot disagree.
- **Main control:** the hour of the evening, 0 to 12 h (the big progress bar), with **Run the evening** on the counter (stops at 3, 6, 9 and 12 h).
- **Five presets:** deep pot on the counter, deep pot in the fridge, four shallow pans in the fridge (one of them drawn, at the pot's own scale), a picnic at 95 °F,
  and out, in and out again (the hours add up).
- One plain sentence under the picture: where the food is, what the middle reads, what the count is and how long it has been in the zone.

## Test yourself (seeded, no limit)
Count after doublings, How many doublings (and how long), Hours in the zone (the stretches add up), Was the rule kept (two hours, or one above 90 °F),
What cools last (depth, surroundings, which part, and the depth squared), What heat does (a heat stable toxin, spores, living cells, and smell).
`?seed=4242&type=double` opens one. In a problem the chart is dropped, so the evening cannot be read off it.

## Model
- **Cooling.** Heat conduction solved on a grid of radius and depth (15 × 15) for a cylinder of food: every outer face gives heat to the air, the floor a third as much.
  Thermal diffusivity 1.4 × 10⁻⁷ m²/s and conductivity 0.60 W/m·K (beef is 1.23 to 1.33 × 10⁻⁷: Engineering ToolBox, *Foodstuff - Thermal Diffusivity*); surface
  coefficients 8 (still air), 12 (fridge) and 150 W/m²·K (stirred ice water), inside the ranges for free convection in air and in water (Incropera, *Fundamentals of Heat
  and Mass Transfer*, via Michigan Tech's table). The food does not move: no stirring, no evaporation, so this is the slow end, and "?" says so.
- **Growth.** Baranyi and Roberts with the parameters of the ComBase Perfringens Predictor's appendix (table 1: b 0.03901, Tmin 12.20, c 0.0947, Tmax 54.47, pHmin 4.76,
  pHs 6.25, awmin 0.9755, NO₂ 191), α₀ 0.01 for 1% salt, capped at 9 logs, for an invented soup at pH 6.5. The count follows the middle, the warmest part.
- **Checked against the predictor itself**: the five point curve above gives 0.075, 0.995, 2.085, 2.650, 2.900 and 2.989 logs at 1 to 6 hours in ComBase; this model gives
  the same within 0.09 log (`scripts/test/nutrition-tool-danger-zone-lab.test.mjs`, first test). The fastest doubling is 10 minutes at 45.5 °C.
- The step of the solver was checked against one four times finer: every temperature agrees within 0.02 °C.

## Checks run (2026-12-30)
- `node --test scripts/test/nutrition-tool-danger-zone-lab.test.mjs` (7 tests): the ComBase comparison, the shape of the growth rate, the cooling (the middle lags the
  surface everywhere, the deep pot takes more than twice as long as the pans to pass 70 °F, the picnic runs away, the pans stay low), the field against the curve, the
  sentence against the picture, and 400 problems of each of the six kinds re-solved from the words of the problem.
- `node scripts/check-nutrition-content.mjs`: 0 failing.
- Chrome at 390, 768 and 1440, light and dark, Explore and Test yourself, every preset at 0, 4, 7 and 12 hours, the finished card, reduced motion: no console errors.

## Open
- The cooling is conduction only, so a thin, stirred broth really cools faster than the picture shows. Said in "?", but a student could still take the deep pot's hours as
  a measurement rather than as the slow end.
- The strip counts the rule's zone (40 to 140 °F) while the count follows one germ that grows only between 54 and 130 °F; "?" explains the gap, nothing on the picture does.
- No real phone, no screen reader, no student.

## Files
`nutrition/assets/tools/danger-zone-lab.js`, `.css`, `math/danger-zone-lab.js`, `nutrition/data/tools/danger-zone-lab.json`,
`scripts/lib/nutrition-tool-checks/danger-zone-lab.mjs`, `scripts/test/nutrition-tool-danger-zone-lab.test.mjs`, `assets/covers/tools/nutrition/danger-zone-lab.svg`.

## Independent review, 2026-12-30: PASS
Reviewed by someone who built none of these three Nutrition tools. Driven in Chrome at 390, 768 and 1440, light and dark, every preset, every
problem kind, reduced motion and keyboard; no console errors at any width.

**The science, redone.** The ComBase *Perfringens Predictor* appendix was opened and read: table 1's fitted parameters (b 0.03901, Tmin 12.20,
c 0.0947, Tmax 54.47, pHmin 4.76, pHs 6.25, awmin 0.9755, NO₂max 191) and equation 1 are exactly what `mu()` computes, the 9 log cap is the
appendix's, and α₀ 0.01 is the value the appendix gives for an uncured product with 1% NaCl or more. The appendix's validity window (meat heated
to 70 to 95 °C, pH 5.2 to 8.0) covers the invented soup at 85 °C and pH 6.5. All six problem kinds were re-solved with the reviewer's own code
over **18,000 problems** (3,000 a kind): 0 disagreements with the key, no slip accepted, no true answer refused. The 40 to 140 °F zone and the
two hour / one hour rule were checked against an official USDA source (foodsafety.gov, the FSIS page refuses this browser).

**Safety.** Nothing in 18,000 problems, in the five presets' sentences or on the page says a food is safe or unsafe to eat; every `reheat`
answer ends at the USDA rule, and the validator fails the build on such a claim.

**Fixed by the reviewer (four).**
1. **The drag died.** At 1200 px and wider the cause line reserved only two lines (52 px), so when the sentence grew to two lines at about hour 8
   the scene shrank 5 px, the layout ran again and the hour control was rebuilt under the pointer: the drag stopped at hour 8 and never reached 12
   (measured at 1280 and 1440). The line now reserves three lines at every width, and `makeTime()` refuses to rebuild the control while a pointer
   holds it (`dragOn`). Checked again: one unbroken drag now runs 0 to 12 h at 390, 768, 1280 and 1440.
2. **Check in a scroll box.** At 641 to 999 px the frame caps the question card at 62% of the screen, and the four answer problems (`rule`, `slow`,
   `reheat`) pushed Check below that fold (768×700, 900×620). The tool's own CSS now lifts the cap in Test yourself, as `income-wealth-lab` does.
3. **A British spelling**: the chart's key read "the surface (grey)", which `check-site` fails on. Now "gray".
4. **Two labels that touched**: with shallow pans in the fridge, "Inside the fridge, 40 °F" ran into "52 °F in the middle" (it is now on the left
   of the shelf), and on a phone "One of four pans, 2 inches deep" sat on the chart's title (it is now kept inside the kitchen).

**Left for later, not blocking.** `What cools last` has four stems and `What heat does` four (the names and dishes vary); the other four kinds are
endless. In Test yourself on a desktop the stage keeps its 330 px picture and leaves a wide empty band below it, which is how every tool on this
frame behaves, so it is for the frame, not for this tool.
