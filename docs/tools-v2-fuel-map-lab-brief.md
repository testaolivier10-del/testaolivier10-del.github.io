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
3. The site's own nearest neighbors, read in full so this repeats neither: A&P **Pathway tracer**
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
   glycogen is the integral of what glycogenolysis has taken out: the store carries the blood through the first day
   and is about a third full at the end of it (33 g of 85), then runs down to 9 g at three days and under a gram
   within a week, with the last grams draining on their own after 60 h (`GLY_TAU`). That is how the tool reads the
   chapter's "it lasts for about a day": a day is how long it carries the work, not the hour the last gram goes, and
   Rothman still measured glycogen in the liver at 68 h.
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
| Gluconeogenesis as a share of glucose production | an average of 64% over the first 22 h, 82% over the next 14 h, 96% over the next 18 h; the tool's own averages over those stretches are 64.4 / 81.8 / 96.0% | Rothman and colleagues, Science 254:573 (1991), PMID 1948033 |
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
4. "No insulin at all" is one of the switches, because the chapter's own diabetes topic rests on it; it is labeled as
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

## The independent review (2026-12-28): **BLOCK**

Reviewer did not build it. The model and the problems were recomputed from scratch, not read off the tool's own
solutions: a second budget solved from the chapter; the liver glycogen curve integrated again at two step sizes
(empty at 28.6 h both ways); and 400 seeded problems of each of the six kinds re-solved independently.

**What stands.** The arithmetic is sound. All six kinds agreed with my own solutions: 0 disagreements on the
phosphate rule (400), on every switch direction (400), and on all six Work-the-numbers sub-kinds (protein spared,
glycerol, RQ, the arteriovenous oxygen comparison with 23/6/3 O₂ per palmitate, glucose and lactate, store life, new
glucose). Read the body: all 600 generated problems have readings that pick out exactly one of the six states. All
seven Set-up-the-body goals are reachable (swept 38,592 settings: every time, work and switch combination). Rothman
1991 and Bak 2018 were opened and quote exactly as the brief cites them. No console errors, no sideways scroll at
390, 768, 844×390, 1024×768 or 1440, light or dark; reduced motion is clean; the kidney earning its place at three
weeks works well, and the organs are drawn as themselves at the flagship's level.

**Must fix (blocking).**
1. **On a phone held sideways (844×390) the main control is off the first screen.** The time bar's top is 22 px
   below the fold, every switch and the cause line are further down, and the one cue on screen reads "Drag the time
   bar" while pointing at nothing the student can see. The landscape rule in the CSS says so on purpose ("the
   picture keeps its height and the controls scroll under it"). This fails rule 3 and the standard's own test. I
   tested scene height caps: the time bar only comes above the fold at a 170 px scene, which guts rule 12's picture
   and still leaves the switches below. The fix is a landscape layout (picture beside controls), which is the
   builder's call, not a tweak. The builder's own check reported 844×390 as fine apart from dropped captions.
2. **Rule 14: in Work the numbers the stage contradicts the question.** The budget problems carry no state, so the
   picture stays as the student left it. "A liver holds 100 g of glycogen. Glycogenolysis gives out 5 g of glucose
   an hour" is read beside a liver captioned "48 g glycogen" and "7.4 g/h glucose out". Two numbers for one organ,
   side by side. Either set the stage from the problem, or neutralise it for this kind.
3. **The gluconeogenesis shares misread Rothman.** `GSHARE` plants 64 / 82 / 96% as the value *reached at* 22, 36
   and 54 h. Rothman reports them as the **average across** 0–22, 22–36 and 36–54 h. Weighting the tool's own curve
   by its own glucose production gives **49% / 73% / 89%** for those windows, every one of them low, the first by 15
   points (3 SEM). Equivalently, over the first 22 h the model takes **51%** of the glucose it makes out of glycogen
   where Rothman measured **36%** — about 1.4× too much. That matters, because the brief's claim that "'it lasts
   about a day' is a result, not a claim" is a result of this: refit so the window averages land on 64/82/96 and the
   store is still at 16 g at 36 h and 7 g at 54 h, i.e. a day and a half to two days, not 28.6 h. Decide which
   reading you want and say it; do not keep the measured averages as point values and present the glycogen lifetime
   as an independent result. (The brief's own excuse, that the windows "sit a few hours later" because the clock
   runs from the meal, makes the fit worse, not better: 42 / 68 / 86%.)

**Fixed in this review** (text and label only; no answer key changed, the nine tests and the 300-seed validator
still pass):
- The student-facing "How the tool decides" said the budget "lands on about 86 g of glucose a day, half of it from
  the kidney, which is what Owen and colleagues measured". It lands on **81 g** at 49%, and Owen 1969 reports
  **86 g with 55% liver and 45% kidney**, not half. Both the panel and the "?" table now give the tool's own figure
  and Owen's separately. Same correction in the "?" simplification note and in the Work-the-numbers solution.
- The Work-the-numbers "new glucose" solution ended "So 36 g of new glucose a day. Owen measured about 86 g a day",
  with the student's own correct answer ranging 36–90 g depending on the ketone share. It compared a brain-only
  figure with Owen's total production, which includes the 45 g the question had just told the student to leave out.
  Reworded to say why the two differ.
- The "?" row for Rothman now states that he reports an average per stretch and that this tool runs below it over
  the first day (must fix 3 remains open: the curve itself is unchanged).
- The lean-versus-chapter note was incomplete as well as buried: it said only that the tool's ketone bodies "rise
  earlier". Measured against the chapter's own figure, the tool is **higher** from day 2 to about week 2 (3.0 mM
  against 1.8 at three days) but **lower** on day 1 (0.30 against 0.67) and after three weeks (6.0 against 6.33), so
  it is not one shift. The sharpest difference is the crossing with glucose: **day 5.1 here against day 9.7 in the
  figure**, and the figure's own caption tells students "passes glucose after about ten days". The note now says in
  bold that every ketone body reading in the tool is a lean adult, gives both crossing days, and tells a student
  answering on the chapter's figure to read its days. The notes were left alone: they are the course's, not this
  slug's, and the obesity curve they draw is correctly sourced.
- On a phone the blood card shortened "Ketone bodies" to "Ketones". The reading shown is β-hydroxybutyrate, which is
  not a ketone. It now gives the course's own name, at a smaller size so it still fits.
- The "glucose and ketone bodies both high" goal is reachable in only 22 of 38,592 settings — insulin off **and**
  the first four hours after the meal — while its hint said only "that takes no insulin at all". The hint now names
  the meal. (See should fix 1 for why the window is so narrow.)

**Should fix (not blocking).**
1. With no insulin at all and three days without food, blood glucose reaches only 7.5 mM: the model adds a flat
   3.5 mM and nothing else, so a fasted body with no insulin never passes 9 mM. The chapter's diabetes topic rests
   on this switch, and untreated type 1 runs far higher. That is also why the goal above has a 22-setting window.
2. The kidney is the one organ drawn without a number. At three weeks it makes 40% of the glucose while the liver
   beside it is captioned "2.2 g/h glucose out", against the brief's "every organ's uptake and output is drawn".
3. At 844×390 every state chip is 32 px tall, under the 34 px the builder's own check reports meeting.
4. On a phone in portrait the cause line sits below the fold, and the first-move cue covers the fat organ's
   readout while it is up.

Rule 10's parts (a) to (d) are all present, and (d)'s claim holds: no other tool opened runs the meal-to-forty-days
arc with the switches on one picture.

## The builder's answer to the review (2026-12-28)

Every fix the reviewer made is kept, above all the bold note that every ketone body reading in the tool is a lean
adult, with both crossing days (day 5.1 here, day 9.7 in the chapter's figure).

**Must fix 1, the phone held sideways: done, as a landscape layout.** Under 1000 px wide and 560 px tall in landscape
the stage becomes a grid: the picture on the left with the cause line under it, and a column on the right holding the
time bar and the switches, which also stands beside the cause line so neither pushes the other down
(`.fm-stage.is-land`; the JS moves the controls into `.fm-side` and back). At 844×390 the purpose line, the state
chips, the time bar with its reading, all six switches, "Healthy body", the cue and the cause line's first row are now
on the first screen (measured: the stage ends 13 px above the fold), with the picture 172 px tall. The cue moved under
the time bar, so it covers nothing in the picture (should fix 4).

**Must fix 2, rule 14 in Work the numbers: done.** While one of those problems is open the picture carries no numbers
at all: no store bars, no per-organ rates, no blood readings and no hormone bars, and the blood's card reads "The
numbers are in the question". The organs, the blood and the names stay, so there is still a picture.

**Must fix 3, the gluconeogenesis shares: refitted to Rothman's averages.** `GSHARE` now has nine anchors fitted so
that the tool's own production-weighted averages over 0–22, 22–36 and 36–54 h come out at **64.4 / 81.8 / 96.0%**
against his 64 / 82 / 96. The validator and the test check those three averages, not point values. What it does to the
store, which the reviewer rightly asked for: the liver now holds **33 g at 24 h, 19 g at 36 h, 13 g at 54 h, 9 g at
72 h** and under a gram within a week, instead of being empty at 28.6 h; 62% of all the glycogen it ever gives out is
given out in the first day (the validator asks only for more than 60%; the brief first said 72%, corrected by the
reviewer). The brief and "?" now say what "about a day" means under this
fit, as above, rather than presenting an empty store at 28.6 h as an independent result. The last grams drain with a
30 h time constant after 60 h, because a share alone would freeze the store at a few grams; Rothman's own 68 h
measurement is the reason the tail is there at all.

**Should fix 1, no insulin in a fast: done.** The flat +3.5 mM became +3.5 mM rising by a further 8 mM over the first
three days, so a fasted body with no insulin reads 9.4 mM at twelve hours, 10.5 at a day and 15.5 at three days
(capped at 26). The "glucose and ketone bodies both high" goal is now reachable in 115 of 3,072 swept settings instead
of 22, and its hint no longer says the meal is the only way.

**Should fix 2, done:** the kidney now carries its own "g/h glucose out", like every other organ.
**Should fix 3, mostly done:** the state chips are 34 px at 844×390. The six switches are 32 px there, and
"Healthy body" with them: they are the secondary row, and the three extra pixels each would push the cause line off
the screen. Flagged rather than hidden.
**Should fix 4, done** for the cue (see must fix 1) and partly for the cause line: on a phone in portrait the picture
gives back 44 px and the cause line's first row is now on the first screen, its second row just below it, which is the
kit's own portrait shape (the stage takes its natural height and the page scrolls).

Rechecked after the fixes: the nine tests, the 300-seed validator (now also checking the three window averages and the
glycogen curve integrated again at a tenth of the step), `check-biochemistry-content.mjs`, `check-site.mjs`, and the
sweep at 390, 768, 1440, 844×390 and 390×844 with motion off, light and dark, in eight states and all six question
kinds. No console errors, no sideways scroll, nothing clipped.

## The reviewer's recheck (2026-12-28): **PASS**

Each claim verified against my own code and my own eyes, not against the builder's report.

**Must fix 1, the phone held sideways: fixed.** Measured at 844×390, 740×360 and 896×414: the state chips, the time
bar with its reading, all six switches, the cue and the cause line are on the first screen at every one, with no
sideways scroll. At 844×390 the last switch ends at 319 px and the cause line is fully on at 326, inside the 390.
(Nit: on landscape the cue sits over the picture, not under the time bar as the note says. It is transient.)

**Must fix 2, rule 14 in Work the numbers: fixed.** With a budget problem open the picture carries no store bars, no
per-organ rates, no blood readings and no hormone bars; the blood's card reads "The numbers are in the question".
The organs, the blood and the names stay. Nothing on the stage contradicts the problem.

**Must fix 3, the shares: fixed, and honestly.** Reweighting the tool's own curve by its own glucose production, at
two step sizes of my own choosing, gives **64.4 / 81.8 / 96.0%** over 0–22, 22–36 and 36–54 h against Rothman's
64 / 82 / 96 — and the first 22 h now take **36%** of the glucose made from glycogen, which is his figure exactly.
The store reads 85 g at 4 h, 59 at 12, 33 at 24, 18 at 36, 13 at 54, 9 at 72, under a gram at 137 h; half gone at
19 h. The "?" wording ("a day is how long it carries the work, not the hour the last gram goes") is a fair
description of that curve.

**Should fixes verified.** With no insulin the fasted body now reads 9.4 mM at 12 h, 10.5 at a day and 15.5 from
three days on, while a healthy body stays inside 1.7–8.2 mM over every time and work, so the switch is a clear
signal. "Glucose and ketone bodies both high" is reachable in **2,130 of 38,592** swept settings, 11,228 of them
with the meal over, against 22 before. The kidney carries its own rate. State chips are 34 px everywhere; only the
six switches are 32 px at 844×390, flagged openly.

**Nothing broke.** All six problem kinds re-solved against my own code over 400 seeds each: 0 disagreements on the
phosphate rule, every switch direction and all six Work-the-numbers sub-kinds. All 600 Read-the-body problems still
pick out exactly one state. All seven goals still reachable. Nine tests, the 300-seed validator,
`check-biochemistry-content.mjs` (0 failing) and `check-site.mjs` (OK) all pass. No console errors, no sideways
scroll and no undersized chips at 390, 768, 1024×768, 1440 and 844×390, light and dark, with motion off, driving
every state.

**Four stale texts the refit left behind, fixed by me in the recheck** (text only; no answer key changed):
- The Read-the-body hint still said "an empty store means more than a day has passed". Under the new curve the store
  is a third full at a day and never empty within days. It now says a store well under half means more than a day.
- The Read-the-body solution for three days still said "Liver glycogen is **gone**, so **all** of the glucose is made
  new", while the picture beside it reads 9 g and glycogenolysis is still 0.29 g/h. It now gives the grams left and
  says nearly all. This was the same rule 14 clash the review blocked on, reintroduced by the refit.
- The "empty the store" goal still said "Liver glycogen lasts about a day", but the goal first passes at 90 h, so a
  student following the hint would set a day and find 33 g left. It now says days, not one.
- The brief said 72% of the glycogen ever given out goes in the first day. Integrating it myself two ways gives
  **62%** (the validator only asks for more than 60%). Corrected above.

Status: **Built 2026-12-28; review BLOCK 2026-12-28, all three must fixes made the same day; recheck 1 PASS
2026-12-28** (four stale texts from the refit fixed by the reviewer).

