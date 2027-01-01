# Tools v2: Nutrition Water Sodium Lab (brief and build notes)

Status file for `nutrition/tools/water-sodium-lab.html` (Chapter 9, topic `dehydration-overhydration`, also `fluid-balance` and
`fluids-exercise`, Premium). Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-4-tools/nutrition.md`, pick 7.
Built 2026-12-30; waiting for the independent review.

## The one main idea
**Low blood sodium is mostly too much water, and water then moves into the cells.**

**Safety, built into the tool and into the validator.** No drinking target, no plan, no reading of the reader's own body: the validator fails the build on
"drink at least", "you should drink", "aim for", "eight glasses" and the like, anywhere in the page text or in a problem. Every case problem ends with
*"Confusion, fainting or a seizure after heavy drinking is an emergency: in the US, call 911."* and the "?" sheet says that a person who finishes a long effort
heavier than they started, with a headache or confusion, should not be given more to drink.

## Why students struggle (check 1) and why a tool (check 2)
Namineni 2022 (PMC9050964, read by the planner): of 210 marathon runners 84% had heard of exercise hyponatremia, 32% could name a symptom and under 5% gave drinking to
thirst as prevention. Winger 2011: runners' ideas of the physiology often echo advertising. Check 2: the amount of water, the amount of sodium and the concentration are
three different things, and pouring them apart is what the tool does.

## Research (rule 10; the planner drove these, the builder used the same two again, 2026-12-30)
| a. Opened and used | b. Smart | c. Confusing or missing |
|---|---|---|
| VisualizeBiology **Osmosis Lab** (started and watched run) | Arrows for the net flow while the levels change; a dial for the pull of the salt | A bench chamber, not a body: nothing links drinking and sweating to blood |
| PhET **Membrane Transport** | Particles that can be put in by hand, a clean membrane | No water movement at all, so the one thing this topic needs is missing |
| LevlPrep **AP® Biology Osmosis** (its brief read) | A cell in a beaker, done well | A beaker, not a person: no intake, no sweat, no blood |

d. Ours: one runner's drinking and sweating change the blood, and a brain cell beside it swells or shrinks.

## The design
- **Picture (left, or top on a narrow screen):** a road in open country. The runner runs (his legs swing, the road moves under him, sweat drops fall), with what he has
  drunk and sweated as two counters. Beside him the body in cut away: two tanks, outside the cells and inside them, with the sodium drawn as grains in the outer one, and
  the blood reading over them. Top right, one brain cell in its skull, swelling or shrinking with the concentration.
- **Chart (right, or below):** blood sodium hour by hour with the usual 135 to 145 shaded and a dot at this moment. Picture and chart read the same run.
- **Main control:** the hour of the run, 0 to 4 h, with **Run the four hours** (stops at every hour).
- **Five runs:** drinks to thirst (holds the line), drinks far too much (falls to 127), sweats and drinks nothing (rises to 153), a sports drink and still too much (falls
  more slowly: it is not a cure), salty sweat with water (falls while the weight goes **down**, the case that catches people out).
- The strip at the foot is the water kept or lost, in kilograms, because that is what a runner can actually weigh.

## Test yourself (seeded, endless)
Up, down or the same (in against out), Water or sodium (which one moved, read off the weight), Which way water moves (into or out of a cell, and why the brain first),
Balance in litres (all three ways in and all four ways out), Sweat rate (from a weight change, with what was drunk and passed), Read the case (too much, too little or the
quiet middle, with the emergency line). `?seed=4242&type=sweat` opens one.

## Model
- Blood sodium = the exchangeable sodium plus potassium divided by the body water, the simplified Edelman relation as the open review
  [PMC8084789](https://pmc.ncbi.nlm.nih.gov/articles/PMC8084789/) gives it. One invented runner, 70 kg with 42 L of body water, and his size is never a control.
- Water in: what is drunk. Out: sweat, and at most 0.2 L an hour of urine while the work is hard (the hormone that saves water stays up). Sweat is 43 mmol of sodium a
  litre (about 1,000 mg, the course's figure) and 60 in the salty sweat run; a sports drink is 20 mmol a litre (about 460 mg, the course's figure).
- A cell's volume goes with 1 ÷ the concentration outside, so the drawn brain cell swells by about 12% at 125 mmol/L.
- Hand check in the test: 40 L of body water at 140 mmol/L plus 3 L kept reads 130, as the plan says.

## Checks run (2026-12-30)
- `node --test scripts/test/nutrition-tool-water-sodium-lab.test.mjs` (7 tests): the hand check and the sodium held in the body at every step of every run, the five runs
  against what their names promise, the cell's swelling, the sentence against the run, **the safety rules** (every case ends at the emergency line; nothing anywhere sets a
  drinking target), and 400 problems of each of the six kinds re-solved from the words of the problem.
- `node scripts/check-nutrition-content.mjs`: 0 failing.
- Chrome at 390, 768 and 1440, light and dark, Explore and Test yourself, all five runs at 0 to 4 h, reduced motion: no console errors.

## Open
- The kidneys are one rule (at most 0.2 L an hour while running), not a model: a person who stops running makes far more urine, and the tool does not show that.
- Sodium that the body itself moves in and out of bone and cells is left out; so are blood pressure, aldosterone and ADH as such, beyond that one rule.
- One runner of one size, so nothing here transfers to a particular person. Said in "?" and in every problem's lead.
- No real phone, no screen reader, no student.

## Files
`nutrition/assets/tools/water-sodium-lab.js`, `.css`, `math/water-sodium-lab.js`, `nutrition/data/tools/water-sodium-lab.json`,
`scripts/lib/nutrition-tool-checks/water-sodium-lab.mjs`, `scripts/test/nutrition-tool-water-sodium-lab.test.mjs`, `assets/covers/tools/nutrition/water-sodium-lab.svg`.

## Independent review, 2026-12-30: BLOCK, fixed the same day, recheck PASS
Reviewed by someone who built none of these three Nutrition tools. Driven in Chrome at 390, 768 and 1440, light and dark, all five runs, every
problem kind, reduced motion and keyboard; no console errors at any width.

**What blocked it.** The key of *Up, down or the same* came from the water balance alone (`net = (drink − sweat) × hours`), while the picture
beside it runs the Edelman relation, in which the sweat also carries sodium out. Re-solving 5,000 of those problems with the tool's own physics:
**1,444 (29%) disagreed with the key, and 500 (10%) had the opposite sign**, 170 of them by 2 mmol/L or more. The worst are exactly the case the
tool exists to teach: drinking 1.2 L an hour while sweating 1.4 L an hour for five hours ends near **136 mmol/L**, almost hyponatremia, and the
key said "Up: the blood is concentrated", with a reason line that told the student more water left than came in so the blood was not thinned.

**The fix (by the reviewer).** The model file now has `naAfter(drink, sweat, hours, sports)`, the same physics as the five runs, and the problem is
keyed from it: up or down at 2 mmol/L or more from 140, the same within 0.7, and anything in between is thrown away and another problem built, so
the answer is never a judgement call. The draw now aims at each of the three answers in turn, so none is right more than about a third of the time.
The hints, the reason lines and the worked answer now carry both halves (water kept or lost, and the millimoles the sweat took out), and when a
runner finishes lighter with a falling reading the answer says so. The validator re-solves it the same way, independently, and refuses a problem in
the band. **Recheck:** 18,000 problems across the six kinds re-solved with the reviewer's own code, 0 disagreements; `node --test
scripts/test/nutrition-tool-water-sodium-lab.test.mjs` 7/7; `node scripts/check-nutrition-content.mjs` 0 failing.

**Also fixed.**
- **The drag died at 1280**: the cause line reserved two lines on a wide screen, so a longer sentence resized the scene mid drag and the hour
  control was rebuilt under the pointer. Three lines are reserved at every width now, and the control is not rebuilt while a pointer holds it.
- **Check in a scroll box** under 1000 px (768×700, 900×620) on the four answer problems: the tool's own CSS lifts the frame's 62% cap in Test
  yourself, as `income-wealth-lab` does.
- **British spellings in reader text**: "litres" and "millilitres" are now "liters" and "milliliters" (the answer box still accepts both).
- **Two label collisions**: "usual 135 to 145" ran into the 140 tick and the dot at hour 0 (it now sits under the top of the band), and on a phone
  "Run the four hours" covered the top of the sodium axis (it now sits on the road above the chart).

**Checked and sound.** The safety rules hold: no drinking target anywhere in 18,000 problems or on the page, every case problem ends at the
emergency line, and the "?" sheet keeps the warning about a runner who finishes heavier. The balance, sweat rate, osmosis and case kinds were
re-solved independently with 0 disagreements (the only flags were balances of ±0.002 L, where the sign is inside the tolerance and the answer is
0.00 L either way).
