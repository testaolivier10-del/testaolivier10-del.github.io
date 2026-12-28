# Fuel Map Lab (Biochemistry, `fuel-map-lab`)

Premium tool for Chapter 18, topic `fed-fasted-states` (with `tissue-metabolism`, `hormonal-control`,
`glycogen-regulation`, `ketone-bodies`). Standard: `docs/tools-v2-standard.md`. Row and brief:
`docs/college-bio-tools.md`.

**The one idea.** Insulin, glucagon and what the body is doing decide which pathways run, and the organs trade fuels
through the blood. Not a map to memorize: the student moves one body from a meal to forty days without food, or sends
it on a sprint or a long run, and watches who gives out and who takes in.

**Why it is a tool** (the two checks, `docs/college-bio-tools.md`): pathway dynamics and regulation is a named
threshold concept that students meet as rote memorization (Loertscher 2014, PMC4152212; PMC8715806), and the thing to
learn is a set of flows between organs that change together, which a picture can show and a list cannot.

## Rule 10: the best existing versions, opened and used

**(a) What was opened.**
1. **VisualizeBiology, Blood Glucose Regulation Simulator** (visualizebiology.com/tools/blood-glucose-regulation).
   Driven: ran the clock, drank the 75 g glucose, switched the person to type 1, read the Graph, Cells and Budget views.
2. **Interactive Activities for Metabolic Pathways**, University of Saskatchewan (sites.usask.ca/iamp), the Glycogen
   Metabolism exercises. Driven: the cAMP cascade ordering task and the true-or-false set on the regulators.
3. The site's own nearest neighbours, read in full so this repeats neither: A&P **Pathway tracer**
   (`docs/tools-v2-anp-pathways-brief.md`) and **Feedback loops** (`docs/tools-v2-anp-feedback-loops-brief.md`), and
   Biochemistry's newest, **Electron Transport Lab** (`docs/tools-v2-electron-transport-lab-brief.md`).
Two more could not be opened and are recorded as such: Princeton's **Competitive Catabolism** multi-nutrient simulator
(metmodel.princeton.edu) was down on 2026-12-28 (upstream connect error), and Amplify's **Metabolism Sim** is behind a
school sign-in.

**(b) What is smart in them, and is used here.** VisualizeBiology draws one loop of blood past real organs and moves
real particles along it; it names the split in one honest line ("the liver releases 10.0 g/h, 42% from glycogen");
it asks the student to predict before a change; and it offers one "budget" view where supply has to meet demand. The
USask exercises make the cascade itself the task, in order, with an immediate check.

**(c) What is confusing, missing or annoying, and is fixed here.** VisualizeBiology stops at one day and at one fuel:
no fatty acids, no ketone bodies, no fasting beyond a night, so the fed-fasted-starved story the course teaches is not
there; five panels of controls are on screen at once; and it is pitched at homeostasis and insulin dosing, not at which
enzyme is phosphorylated and why. The USask exercises are text only (their own page says they are too busy for a
phone), and they test the order of a cascade without ever showing what happens to the body.

**(d) What ours does better, in one sentence.** Ours runs the whole arc the course teaches, from the meal to forty days
and into a sprint and a long run, on one picture where every organ's uptake and output is drawn, and lets the student
take one hormone or one enzyme away and watch the body find another way.

## The picture

One vessel of blood runs across the stage (down it on a tall screen). Each organ is a station beside it, drawn as
itself, with a branch into the blood: brain, liver, muscle, fat, the gut while a meal is being taken up, and the kidney
once it is making a real share of the glucose. Fuels travel along the branches as drawn molecules, one color per idea
everywhere: glucose blue, fatty acids gold, ketone bodies orange, lactate green, amino acids purple. Each organ carries
its own store and its own number on its far side from the blood (liver glycogen in grams, muscle glycogen that never
leaves, the brain's split between glucose and ketone bodies). The blood's own card holds what is dissolved in it and
the two hormones, as bars, because what the liver reads is the ratio.

Controls: the **time bar** is the main one (the first half of it is the first day, the second half runs to forty days);
six **state chips** jump to a state; six quiet **switches** take one hormone or one enzyme away; "Healthy body" undoes
everything. Reduced motion draws every flow as an arrow of its color instead of moving molecules.

## The model (`biochemistry/assets/tools/math/fuel-map-lab.js`)

One budget, solved for a lean adult human of about 70 kg:

1. The brain needs the energy of 120 g of glucose a day and the body uses about 7000 kJ a day at rest (the chapter).
2. How much of the brain's energy comes from ketone bodies is a curve of time (`KB`).
3. So the glucose that must be supplied each hour is known: the brain's share plus the 45 g a day that red cells and
   the other tissues without mitochondria take and give back as lactate.
4. It comes from the gut, from liver glycogen, or from gluconeogenesis, in measured shares (`GSHARE`, `KID`). Liver
   glycogen is the integral of what glycogenolysis has taken out, so "it lasts about a day" is a result, not a claim.
5. What the glucose does not cover of the energy need comes from fat, so the fat burned, the fatty acids released and
   the glycerol that reaches gluconeogenesis are all one sum.

Checks that the budget is right, in the validator and the test: at 5 to 6 weeks it lands on 81 g of glucose a day with
49% from the kidney, against the 86 g, half from the kidney, that Owen and colleagues measured.

### Every number, and where it comes from

| Number | Value here | Source |
| --- | --- | --- |
| The brain's need | 120 g of glucose a day | The course's notes (`fed-fasted-states`, `ketone-bodies`) |
| Liver glycogen | 100 g full, 70 g when the meal arrives | The course's notes (`tissue-metabolism`) |
| Muscle glycogen | 400 g, and it never leaves the muscle | The course's notes (`tissue-metabolism`) |
| Fat, carbohydrate | 38 and 17 kJ a gram | The course's notes (`tissue-metabolism`) |
| β-Hydroxybutyrate | 0.62 mM at 36 h, 2.24 at 60 h, 3.0 at 72 h, about 4 to 5 after a week | Lean volunteers, gathered in the 2026 systematic review PMC13762781 (Andriessen 2023, Bak 2018, Solianik 2023, Stec 2023) |
| Gluconeogenesis as a share of glucose production | 64% in the first day, then 82%, then 96% | Rothman and colleagues, Science 254:573 (1991), PMID 1948033 |
| Glucose made at 5 to 6 weeks | about 86 g a day, half from the kidney | Owen and colleagues, J Clin Invest 48:574 (1969), PMID 5773093 |
| The brain's fuel after weeks | ketone bodies become its main fuel | Owen and colleagues, J Clin Invest 46:1589 (1967), PMID 6061736 |
| Glucose and free fatty acids through a fast | glucose falls and holds, fatty acids rise through 72 h | Hojlund and colleagues, Am J Physiol 280:E50 (2001), PMID 11120658, and the chapter's own figure |
| A long run | muscle glycogen the largest fuel, blood glucose next, fat about a quarter | Romijn and colleagues, Am J Physiol 265:E380 (1993), PMID 8214047 |

### Where sources disagree (behind "?")

Lean and heavier people ketose at different speeds: at 72 h of fasting β-hydroxybutyrate reached 3.0 mM in lean men and
1.9 mM in men with obesity in the same study (Bak 2018). The tool follows the lean figures, so its ketone bodies rise
earlier than the chapter's own figure, which was drawn after the classic measurements in volunteers with obesity. Said
in "?" with both numbers.

### What is simplified (also in "?")

- Protein broken down is shown as a level, never as grams: much of the glucose made comes back as lactate, so a gram
  figure is easy to read wrongly. The chapter's own saving sum is in Test yourself instead.
- The glucose-alanine and Cori cycles are counted in the budget but not drawn as cycles; gut hormones, cortisol and
  growth hormone are left out; body weight does not change.
- A sprint is not balanced over its seconds: it is paid for by phosphocreatine and muscle glycogen, which the picture
  shows without a sum.
- Blood glucose falls in proportion to how far the liver and kidney fall short; the size of that fall is illustrative,
  its direction and its cause are not.
- Switching a hormone or an enzyme off means this body never had it working, so the picture is the whole history, not a
  change made at that moment.
- No diet, fasting or health advice anywhere. Diabetes appears only as the chapter teaches it, through the "no insulin
  at all" switch, and the tool points at the chapter's own topic.

## Test yourself (six kinds, all generated)

| Kind | What it asks |
| --- | --- |
| Read the body | Six readings from one state; name the state |
| Which organ, which fuel | The chapter's tissue table and the slips it warns about (muscle exporting glucose, the liver burning ketone bodies, fat becoming glucose) |
| Switch one thing off | Predict what happens to glucose, ketone bodies, fatty acids, the liver's output or its store |
| Work the numbers | The chapter's worked problems made endless: protein spared by ketone bodies, glucose from glycerol, RQ, an arteriovenous difference, how long a store lasts, the new glucose a day |
| The phosphate rule | Does this enzyme gain or lose phosphate, and is it then on or off |
| Set up the body | Seven goals met with the real controls (make the brain take half its energy from ketone bodies; empty the store; keep it full a day later; three days with no ketone bodies; glucose and ketone bodies both high; make muscle pour lactate; drop glucose with the glycogen still there) |

## Decisions made on the owner's behalf (also one line in `docs/tools-v2-owner-log.md`)

1. Protein loss is a level, not a number (see above).
2. The kidney is drawn only once it makes a real share of the glucose, so the picture stays at four organs most of the
   time and earns the fifth.
3. The hormones are shown as two bars, not as blood levels: the course teaches the ratio, not the units.
4. "No insulin at all" is one of the switches, because the chapter's own diabetes topic rests on it; it is labelled as
   a switch, not as a disease, and "?" points at the topic.
5. A sprint is a state chip rather than a second time bar: the time bar stays one idea.

## Files

`biochemistry/assets/tools/fuel-map-lab.js` and `.css`, `biochemistry/assets/tools/math/fuel-map-lab.js`,
`biochemistry/data/tools/fuel-map-lab.json`, the entry in `biochemistry/data/pages.json`, the cover
`assets/covers/tools/biochemistry/fuel-map-lab.svg`, the validator
`scripts/lib/biochemistry-tool-checks/fuel-map-lab.mjs` and the test
`scripts/test/biochemistry-tool-fuel-map-lab.test.mjs`.

## The builder's own check (2026-12-28)

Shots at 390, 768 and 1440, light and dark, in eight states each (opening, every chip, insulin off, HMG-CoA synthase
off), plus a phone on its side (844 by 390), reduced motion and a first visit; every Test yourself kind opened at each
width. No console errors, no sideways scroll, nothing clipped, every control at least 34 px tall. The validator
(300 seeded problems of each kind, the budget solved a second way at 121 points in time, every switch on every body)
and the test (nine cases) pass, and `node scripts/check-site.mjs` passes.

Weak spots for the reviewer to look at: the drawn molecules are small beside the organs on a phone; the liver's and the
muscle's stacked captions are the first things dropped when a short landscape screen runs out of room; and the ketone
curve is the lean one, which is a choice, not a fact (see "Where sources disagree").

Status: **Built 2026-12-28**, waiting for the independent review.
