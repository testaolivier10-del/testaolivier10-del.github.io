# Tools v2: A&P Calculators (brief and build notes)

Status file for the v2 rebuild of `anatomy-physiology/tools/calculators.html` (rollout row 70, group C, free). Standard:
`docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/anp-calculators.md`; finished A&P examples: `docs/tools-v2-anp-graphs-brief.md`,
`docs/tools-v2-anp-feedback-loops-brief.md`. Branch `claude/tools-v2-anp2` (from `claude/tools-v2-all`, with Word roots).
NOT merged: the independent review comes first. Decisions made for the owner are one line each in
`docs/tools-v2-owner-log.md`.

## What the old tool does (kept whole in Test yourself)
89 calculators in 15 groups (`anatomy-physiology/data/tools/calculators.json`, built to
`assets/tool-data/calculators.json` by `scripts/build-anp.mjs`, validated by `scripts/lib/anp-tool-checks/calculators.mjs`),
each with Calculate (live worked steps, ranges, meaning, presets, the family picture of `calc-art.js`) and Practice
(a random problem, tolerance, full solution, item `calculators:<id>:practice`). Rollout: "89 calculators in one tool;
sliders are away from the picture they change" (rework).

## The one idea and the screens
**A body formula is a picture with numbers on its parts: change one input and the result changes by a predictable
amount, and you see why.** Owner's bar (2026-12-23): the calculations a student meets, each with a drawn picture whose
parts carry the numbers. Eight tabs, one formula each (two rows of four on a phone):

| Tab | Formula (course source) | What is drawn | Main knob / quiet knob |
|---|---|---|---|
| 1 Heart | CO = HR × SV (`cardiac-output`) | a heart in front view with a window into the left ventricle, which fills and squeezes out the stroke volume each beat (cavity area tracks the volume; 50 mL stays); the bolus up the aorta; a 6 s ECG strip; one minute's output poured into 1 L bottles, **one stripe per beat** | heart rate on the ECG strip / stroke volume beside the ventricle |
| 2 Oxygen use | VO₂ = CO × (CaO₂ − CvO₂) (notes `gas-exchange`, the Fick principle) | 100 mL blood packets carrying their O₂ as dots through a muscle, dots leaving into the fibers; the minute's blood as one tile per 100 mL, the orange part the O₂ taken | venous O₂ left / blood flow |
| 3 Pressure | MAP ≈ DBP + ⅓ PP (`blood-pressure-flow`) | a bedside monitor: three beats of the arterial wave drawn with exactly that time average, so the shaded area above the MAP line equals the area below; pulse pressure bracket; "ABP 120/80 (93)"; the artery in cross section stretching with the pressure now | systolic on the peak / diastolic on the trough (one never pushes the other: 10 mm Hg apart at least) |
| 4 Breathing | VE = TV × RR; VA = (TV − 150) × RR (`lung-volumes`) | chest, airways and lungs breathing at the rate, the diaphragm moving with the breath size; a 30 s breathing strip; one minute's air in 1 L bottles, each breath grey (dead space, stays in the airways) then blue (reaches the alveoli) | breath size on a mL scale / rate on the strip |
| 5 Kidney | C = U × V ÷ P (`renal-function-urine`) | a nephron draining into a cup holding one minute of urine with its creatinine as dots (one per 0.1 mg); the plasma it came from beside it, **the same dots** at 1.0 mg/dL | urine creatinine / urine flow |
| 6 Body size | BMI = kg ÷ m²; blood ≈ 70 mL/kg (`energy-balance-thermoregulation`, `blood-composition`) | a person drawn to the height on a rule and to the BMI's width, on a scale (kg and lb); a BMI dial with the course's adult bands; the blood in 1 L bottles | weight / height |
| 7 Solutes | Posm ≈ 2 Na + glucose ÷ 18 + urea N ÷ 2.8 (`electrolyte-balance`) | a drop of plasma with every particle drawn (one per 5 mOsm/kg): Na⁺ with its anion, glucose, urea; an osmolality gauge with 275 to 295; the sum as a stacked bar | sodium / glucose |
| 8 Units (was Doses; review fix 2026-12-23) | mg/dL × 10 = mg/L; ÷ mass of 1 mmol = mmol/L; × charge = mEq/L (`fab-calcium-units`, `glucose-units`) | 1 L of plasma as 10 bands of 1 dL (the top band carries the mg in 1 dL, a brace the mg in 1 L); the liter's mass counted in millimole packets (the last part full), each packet with its charges (a solid + per whole mEq, an outline for part of one) | the lab result beside the beaker (low end, usual, high end of each substance) / the substance: calcium, magnesium, glucose |

Every number on the picture sits on the part it measures, is read from the SHOWN value (the knob sets a target and
the picture chases it), and agrees with the cause line, which is the formula with today's numbers
("72 beats/min × 70 mL each beat = 5.04 L/min"). A takeaway replaces it once a knob is released and the picture has
settled. Start over on the picture. "?" per tab: what the formula is, what is drawn, the simplifications, the lesson
and notes links, "Practice problems on this", "Show me how".

## Test yourself
"What to practice" (on the stage): eight generated kinds, one per tab, each drawn on the same picture with the given
numbers and the unknown as "?" (the bottles, tiles, wave, plasma or syringe stay empty until Check, then fill,
animated), and **All 89 calculators** (the old tool unchanged, its two modes as a small inner switch "Work it out" |
"Practice", every item id and record unchanged). A problem: the question, one forgiving answer box (commas, spaces and
a unit are fine; the other unit the course uses converts, so 5,040 mL/min is right for 5.04 L/min; right within one unit
in the last place shown or 1.5%), Check, the hint ladder (method first, then the numbers), one more try after a miss
(only the first check is recorded, decision 92), Show the answer, then the finished card ("Next problem", "Try this one
again", "Full explanation" with every step, "Read the lesson: X"). New items `calculators:x-<kind>:drill` (review links
`#x-<kind>` open that kind). No repeats: 25 fresh seeds until the text is not among the last 30 of that kind (session).

Depth (counted over 4,000 seeds, `scripts/test/anp-tools-v2-calc-words.test.mjs`; floors 1,000 problems and 150 answers
per kind, 150 problems and 25 answers per variant):

| Kind | Variants | Distinct problems / answers (3,000 seeds) |
|---|---|---|
| Cardiac output | CO; SV from CO and HR; HR from CO and SV | 2,978 / 811 |
| Oxygen use (Fick) | VO₂; CO (Fick); venous O₂ | 2,743 / 328 |
| Mean arterial pressure | MAP; pulse pressure; systolic from MAP | 2,699 / 177 |
| Minute and alveolar ventilation | VE; VA with a dead space of 120 to 180 mL; TV from VE | 2,909 / 790 |
| Renal clearance | spot sample; 24 hour collection | 2,991 / 464 |
| BMI and blood volume | BMI; blood volume; weight for a BMI | 1,677 / 652 |
| Plasma osmolality | Posm; glucose mg/dL to mmol/L; mmol/L to mg/dL | 1,796 / 680 |
| Lab units (was dose by weight) | Ca or Mg mg/dL to mmol/L; to mEq/L; mmol/L to mg/dL | 1,337 / 300 |

## Research (rule 10)
Not opened in this session: the plan's sources were read as text only (Virtual Labs blood flow model, the Guyton venous
return simulator paper, Khan Academy and PhET's instant response). Taken: the vessel or organ drawn and the knob on it,
the number on the picture, forgiving answer input with a hint ladder. What ours adds: one minute's output as countable
units (bottles with a stripe per beat or breath, tiles per 100 mL, dots per 0.1 mg) so the product in the formula is
something you can count on the picture.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Eight Explore tabs (heart, oxygen use, pressure, breathing, kidney, body size, solutes, doses), not the plan's five:
   the owner's list (CO, MAP, Fick, blood volume, BMI, ventilation, GFR and clearance, osmolarity, dosage and units).
   Radius and flow, filtration pressure and the blood pH formula stay in All 89 calculators (A&P Predict and Graphs
   draw radius; the plan's filtration and pH screens were not in the owner's list).
2. One minute's volume is drawn as 1 L bottles with one stripe per event (beat or breath): the count of stripes is the
   rate, the stripe spacing the volume per event.
3. The MAP wave is drawn with exactly the one third time average (a shape raised to a power found by bisection), so the
   two shaded areas are equal; "?" says the rule fits a resting heart.
4. The kidney screen holds plasma creatinine at 1.0 mg/dL; Test yourself varies it (0.6 to 3.0).
5. Blood volume (70 mL/kg) sits on the Body size screen beside BMI (both from weight), not on its own tab.
6. Dosage: a made-up order and vial that name no drug (A&P teaches no dosing topic); the conversion 2.2 lb per kg in
   problems, 2.20462 on the scale. Superseded 2026-12-23: dosage dropped, tab 8 is Units ("Review fixes").
7. Knob values are labels on the picture placed by the tool (first beside the knob, then clear of every knob and Start
   over), not the kit's HTML tags, so the sweep can hold every label 4 px apart at 360 px.
8. Test yourself has the eight new kinds and All 89 calculators in one dropdown; the old Calculate and Practice are an
   inner switch inside "All 89 calculators".

## Accuracy
Every formula and constant is the course's own (calculators.json, notes): CO 70 × 70 mL ≈ 5 L/min; resting VO₂ 250 mL/min
with arterial 20 and venous 15 mL O₂/100 mL; MAP DBP + ⅓ PP, 70 to 100 normal, under 65 risky; anatomical dead space
150 mL; creatinine clearance 120 to 125 mL/min, 10 to 20% above GFR (secretion); BMI bands 18.5, 25, 30 (adult); blood
about 70 mL/kg; Posm 2 Na + glucose ÷ 18 + BUN ÷ 2.8, normal 275 to 295; glucose 1 mmol/L = 18 mg/dL. The pure parts
are tested against the course's worked numbers (`anp-tools-v2-calc-words.test.mjs`, "the formulas agree with the
course"). Points for a person: `docs/anp-needs-author.md`, "Calculators, tools v2 (cx-*)". The independent review
should repeat the science check.

## What was built
- `anatomy-physiology/assets/tools/calculators-explore.js` and `.css` (new): the eight screens, the view (picture, knobs,
  label placement, cause line), Explore (tabs, cue, tour, "?"), the generated kinds and their grading, the Test yourself
  panel and the stand in studio for the old tool (`AnpCalcExplore.start(studio)`).
- `anatomy-physiology/assets/tools/calculators.js`: four lines (the stand in studio and `ready()` after its data loads);
  without the kit it behaves as before.
- `anatomy-physiology/data/pages.json`: `"kit2": true`, the new script and stylesheet, new blurb, lede and desc.
- Tests: `scripts/test/anp-tools-v2-calc-words.test.mjs`; sweep `scripts/tools-v2/anp-calculators-sweep.mjs` (every screen
  at its usual values, each knob at both ends, both knobs together, a frame mid change; labels and knobs 4 px apart,
  nothing clipped, no text under 11 px, the picture the largest thing, the cause line at most two rows on a phone and on
  screen at 390, 1024 and 1280; stripes = beats, tiles = 100 mL lots, cup dots = plasma dots; a problem of every kind).

## Checks
See the head commit's message and the report; summary kept in "Checks run" below.

### Checks run (2026-12-23)
- Unit tests: `node --test scripts/test/anp-tools-v2-calc-words.test.mjs` and the A&P tool tests pass.
- Sweeps (one width per process): 390 and 1440, light and dark (the task's scope for this session; the ten width sweep
  is left to the integration round).
- `check-anp-content --check`, `check-site`, `check-weight`, `check-tool-use` (local copy of its list), `check-legibility`
  on the two pages.

## Not done, and what I am not happy with
- No ten width sweep (390 and 1440 only, light and dark); no real phone, no screen reader pass.
- The heart and the person are drawn at a fair level, not the flagship's; the kidney's tubule is schematic.
- The research pass is the plan's text, not pages opened in this session.
- On a phone the eight tabs take two rows.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/anp2-review-2026-12-23.md` (BLOCK, 7 must fixes). Decisions made for the owner are rows
of that date in `docs/tools-v2-owner-log.md` and spec decision 109.

Must fixes:
1. Renal clearance practice: redraws until C is 15 to 180 mL/min (was up to about 780). Tested on 4,000 seeds.
2. Kidney screen: each knob is clamped against the other so U × V ÷ P stays at or under 200 mL/min (U 250 allows V up to
   0.8; V 4 allows U up to 50); the plasma column runs 0 to 200 mL (ticks every 25), so it is never full beyond its
   label and the dots (at most 20 in Explore) never wrap. The plasma title shows the problem's plasma creatinine
   (it read 1.0 mg/dL in every problem). "?" adds that no kidney clears faster than its plasma flow.
3. The person fits the numbers: cardiac output problems draw heart rate and stroke volume, then name only a person whose
   range holds both (resting adult 55 to 100 beats/min and 55 to 100 mL; trained runner at rest 48 to 60 and 80 to 120;
   runner during a race 140 to 180; stress test 110 to 180; a patient with a fast rhythm 130 to 180 with 40 to 75 mL;
   and four more). Ventilation: the same for tidal volume and rate (resting adult 400 to 700 mL at 10 to 20; sleeping;
   shallow breathing after surgery; an opioid; fever; labor; a swimmer; slow deep breaths). No child (a child's
   volumes and dead space are smaller). A test checks every seed against the ranges.
4. to 6. are Word roots (its brief).
7. No Explanation button before an answer: the old tool's why nodes get `ls-off` while the generated part shows (the
   studio counts only children that are neither hidden nor ls-off), re-applied whenever a class in the panel changes,
   because the studio sets ls-off by mode itself. The sweep now fails if the button shows before an answer.

Owner decision (cx-dose): dosage by weight is dropped; tab 8 is **Units** (table above). Glucose conversions also stay
as a Solutes practice variant (the course's 18 mg/dL per mmol/L).

Should fixes:
- Body size: 11 bottles (150 kg is 10.5 L); the dial runs 13 to 45 with a 40 mark and the knobs clamp each other to keep
  the BMI on it; problems use BMI 15 to 45.
- Solutes: the stacked bar has its own marked scale from 0 to 400 (no second, unmarked scale); the gauge runs 240 to 400,
  so every value is on it; 12 glucose places (1,000 mg/dL is 11 particles); a faint drop highlight in dark mode.
- Oxygen use: VO₂ at least 150 mL/min in problems (redrawn) and in Explore (the venous oxygen and flow knobs clamp each
  other).
- Doses: gone (the trailing zeros and the 0.03 mL syringe went with it).
- The first Test yourself item reads "Problem 1" (the item made before the first one shown no longer counts).
- At 390 the heart's bottle title is short and right of the "Drag" chip ("1 min, in 1 L bottles").

Checks: `node --test scripts/test/anp-tools-v2-calc-words.test.mjs` (8 tests, new: clearance range, person fits, VO₂,
BMI and bottles, the bar's scale, units values, no dose kind), the A&P tool tests, `check-anp-content --check`,
`build-anp --check`, `check-site`, `check-weight`, `check-legibility` on the two pages, and the sweep at 390 and 1440,
light and dark (73 checks each, 0 failures; new: no Explanation button before an answer, Problem 1 first, the kidney at
the knobs' ends, the units packets equal the mmol/L and the solid charges the whole mEq/L).

Recheck fixes (2026-12-23): the resting adult, older adult, teenager, monitored and post-surgery hearts also need
HR × SV ≤ 8,000 mL/min (redrawn otherwise; tested on 4,000 seeds). On a phone the BMI dial's title is "BMI (kg/m²)" at
the left edge, clear of the weight knob above it.
