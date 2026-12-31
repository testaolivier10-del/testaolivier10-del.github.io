# Tools v2: Human Physiology Heart Loop Lab (brief and build notes)

Status file for `humanphysiology/tools/heart-loop-lab.html` (chapter `heart-physiology`, topic `pressure-volume-loops`, also
`contractility-afterload`, `frank-starling`, `heart-failure`; Premium). Standard: `docs/tools-v2-standard.md`. Plan and evidence:
`docs/college-courses-3-tools/humanphysiology.md`, pick 5. Built 2026-12-31. **Independent review 2026-12-31: PASS**, after the reviewer redrew the heart and fixed the faults below.

## The one main idea
**Filling, the load the aorta puts on the beat and the strength of the muscle each move a different side of the loop, and the
ventricle beside the loop moves with the point you are holding.**

Care: every patient is invented and the words say so. No advice on the heart, valves or any medicine; the validator fails the build
on advice ("you should take", "talk to your doctor", "your heart").

## Why students struggle, and why a tool
The planner graded the evidence **thin**, and it still is. [Hopper 2018](https://scholarworks.indianapolis.iu.edu/server/api/core/bitstreams/df4db868-4231-4e88-8a25-37c94f72e865/content) (read by the planner) says the authors saw in earlier exams that
medical students often lacked an adequate grasp of these loops and expected most to miss the lost upright sides in a leaking valve;
after their exercise 175 students averaged 79% on matched items, with no before score. So the tool aims at exactly the two things
that paper names: which side moves, and what a leak does to the upright sides. Check 2 is strong: the loop is the path of a beating
chamber, and it means nothing until the chamber and the point move together.

## Research (rule 10), 2026-12-31
| a. Opened and used | b. Smart | c. Confusing or missing |
| --- | --- | --- |
| [The Physio Lab pressure-volume loop](https://thephysiolab.co.uk/PV_Loop.html) (driven in the cloud browser: Controls, then "Increased afterload", which moved the live values from EDV 120, ESV 50, SV 70, EF 58% to ESV 53, SV 67, EF 56%) | The live EDV, ESV, SV, EF and EDP under the picture; the normal loop kept dashed behind the new one; each phase, valve event and fence line is tappable and answers in a sentence | Twelve canned scenarios and no handle at all: nothing is dragged, so the student never finds out which side an influence moves. The changes are small and fixed (70 to 67 mL), there is no heart in the picture, and a scenario's name gives the answer away |
| [Columbia Heart Simulator](https://ccnmtl.columbia.edu/projects/heart/sim.html) (opened; its two exercise links now redirect to the Columbia CTL home page, so the simulator itself **failed**, as the planner also found) | Its page shows the design: sliders for filling pressure, contractility, afterload and rate, and an exercise that asks the student to predict lower, same or higher for five values before showing them | Dead. Even in the screenshots the picture is four sliders and an abstract plot, with the numbers as the only feedback |
| [Cornell Cardiosimulator examples](https://cardiosimulator.bme.cornell.edu/examples/) (opened: recordings and a user guide for a MATLAB app to download, nothing to drive in a browser) | It couples the ventricle to a windkessel load, so the loop drifts over several beats, and its examples name what to watch | Not a web tool, a wall of traces, and aimed at pump engineers rather than at a first course |

d. Ours: the student grabs the side of the loop itself, and a drawn ventricle fills, shuts its valves, ejects and relaxes with the point.

## The design
- **Picture** (redrawn by the reviewer, see the review)**.** A left ventricle cut open from the front: a thick muscular wall around a chamber whose size is the volume it holds at
  that moment, the mitral valve with its cords and two papillary muscles, the aortic valve and the aorta, the left atrium above with
  its lung veins, and red cells crossing whichever valve is open. Beside it, on the same volume scale, the loop, the end-systolic
  line, the filling curve and a bracket under the loop for the stroke volume. A measuring glass takes what reaches the aorta on
  each beat; with a leaking valve the share that goes back to the atrium is drawn going back, and labelled.
- **Main control.** One knob **on the loop**, at the side the chosen influence moves: the right side (filling), the top left corner
  (the load) or a point far up the end-systolic line (strength). One knob with three ranges, so the picture never gains a control.
- **Quiet choice.** Three chips on the picture: Filling, Aortic load, Strength.
- **Six cases:** at rest, more filling, a heavy aorta, adrenaline, a weak heart, a leaking mitral valve. The beat before the change
  stays as a faint dashed loop with "before".

## Test yourself (seeded, endless; `?seed=4242&type=which` opens one)
Read the loop (stroke volume, ejection fraction, output, what is left behind), which valve moves at which corner, name the phase,
which influence changed from the numbers before and after, stroke volume from the course's own equation, stroke work, which valve
fault fits a loop. Corner, phase and valve are asked both ways round. Three kinds hide the numbers on the picture while the question
is open, and the picture moves to the problem's own beat at Check; the knob is not live in Test yourself, so the picture can never
disagree with the question.

## Model
- `ESV = V₀ + P ÷ E` with V₀ = 10 mL and E = 2.0 mmHg per mL, the course's own equation and its own worked problem.
- The filling pressure sets the end-diastolic volume on Klotz's normalized filling curve (Aₙ = 27.78, Bₙ = 2.76, V₀d = V(0.6 − 0.006P)),
  built through 120 mL at 8 mmHg. The equations were taken from [a modelling paper that states them in full](https://arxiv.org/pdf/2404.02807) (read 2026-12-31); the Klotz
  protocol itself was not opened.
- The load is an arterial elastance: the end-systolic pressure is Ea × the volume ejected into the aorta, so the three influences are
  solved together (`Pes = Ea(EDV − V₀) ÷ (1 + Ea/E)`). At rest Ea = 90/65 = 1.38 mmHg per mL, chosen to land on the course's rest beat;
  measured in healthy adults Ees ≈ 2.3 and Ea ≈ 2.2 mmHg per mL ([Chantler and Lakatta](https://pmc.ncbi.nlm.nih.gov/articles/PMC2576043/), read), a ratio near one, which this model's 0.7 is
  within the published spread of.
- A leak sends a share of the beat back to the atrium: the ventricle sees Ea × (1 − leak), the loop loses its upright sides, and only
  the rest reaches the aorta. Severe is usually a regurgitant fraction of 50% or more and moderate 30 to 49% ([StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK553135/), read); the case uses 40%.
- Checks in the test: the rest beat is 120, 55, 65 mL at 90 mmHg with a filling pressure of 8; the notes' three cases (90 and 120 mmHg
  at E 2.0, then 120 at E 3.0) give 65, 50 and 70 mL; the model and a second solver agree at 2,000 settings; the drawn loop closes and
  its area is the stroke work.
- Simplified, and said under "?": one beat with nothing fed back from the body, so the notes' "same at first, then EDV rises" is left
  to the student to do by hand; the aortic pressures are drawn as 0.85 and 1.10 of the end-systolic pressure; the split of a leak into
  before and after the aortic valve is drawn as one half each; the ejection fraction at rest is 54% here, because the course's own
  V₀ and E put the end-systolic volume at 55 mL.

## Checks run (2026-12-31)
- `SITE=/tmp/prev-heart-loop-lab node scripts/tools-v2/heart-loop-lab-sweep.mjs 390,1440`: 530 checks, 0 problems. It drags the knob four
  ways at each of the three influences, clicks every case, uses the keys, and answers every problem kind right and wrong; at every stop
  it checks that the picture, the cause line, the screen reader label and the model agree, that the beat is a beat, that the picture
  keeps its height, that the controls stay inside the picture and off each other, and that a blind question never shows its own numbers.
- `node --test scripts/test/humanphysiology-tool-heart-loop-lab.test.mjs` (8 tests): the course's worked problems, 2,000 settings against
  a second solver, each influence moving its own side, the loop closing and its area, the leak losing the upright sides, 800 sentences,
  400 problems of each of the seven kinds re-solved from their own words.
- Screenshots at 390 and 1440, light and dark, looked at: `/tmp/hl-shots`. Fixed after looking: the knob's range was the first
  influence's for all three (so a drag did nothing but the first), the drawing was a flat blob (redrawn with a wall, cords, papillary
  muscles, valves, atrium and aorta), the picture sat in a grey disc with empty bands on a phone, the stroke-volume label sat on the
  volume ticks, the first cue ran off the right edge at 390, and the glass counted the backward share of a leaking beat as if it had
  reached the aorta.

## Independent review, 2026-12-31 (reviewer did not build it): PASS
Driven at 320, 390, 768, 1024, 1280 and 1440, light and dark, motion off, by mouse, touch (real touch events) and keys; every case, all three
handles to both ends, all seven kinds right and wrong. Sweep at five widths plus dark with motion off: 2,172 checks, 0 problems. All seven kinds
solved again from their words by the reviewer's own code: 4,200 problems, 0 disagreements after the fixes (test and sweep now hold them).

**Wrong science or wrong words, fixed.**
1. The left atrium and the veins from the lungs were blue. They carry bright blood; they are red now, and only the right side is blue.
2. The heart was the wrong way round for a view from the front: the aorta leaves on the inner side and the mitral valve lies outside it.
3. "Which influence changed": a heavier load often moved the end-systolic line too (slope down by up to a quarter), so a weaker muscle fitted as well.
   Load and filling now keep one line; only a stronger muscle gets a steeper one.
4. With a leaking mitral valve the picture said "both valves shut" and "Mitral shut". It says the valve leaks, and the leaflets stand apart.
5. "The top of the loop at 90 mmHg", while the drawn top is 99: the sentence now says where the beat ends. It was three long sentences, now two.
6. Stroke work of 1 J was "a small apple lifted 10 cm" (that is 0.1 J). It is now the right height for the answer.
7. After Check the picture claimed "this problem's beat" but showed the rest beat for two kinds, a clamped beat with other numbers for reading a loop, and
   upright sides for a leaking *aortic* valve. The model now fits the exact beat (`fit`), has its own V₀, and draws the aortic leak. The sweep checks it.
8. In "which corner" and "name the phase" the picture printed the phase and the valves, which is the answer. Hidden until Check.
9. A question stood beside the last problem's beat, under "your own beat, numbers hidden" with the numbers showing. Now "A beat at rest".
10. "5.2 L/min", "2 mmHg per mL" and "7,770 mmHg·mL" were refused as not a number.
11. The validator's check on the drawn pressures was commented out by its own comment.

**Behavior, fixed.** A case jumped; it now arrives over 0.7 s with the picture, the knob, the label and the sentence on one set of numbers. With motion off the
beat could not be followed and the glass stayed empty: "Next phase" steps it. The load knob missed the finger with a leaking valve. After a case, a drag of
another side was still described as the case. The knob was dark on the cream plot in the dark theme.

**Picture, redrawn.** Lungs behind, the uncut right side, atrium with veins, one lining round chamber and both doors, cords and papillary muscles on the wall,
leaflets and cusps that open, and an aorta that arches over and pours into the measuring glass, so what is ejected is seen arriving.

The later change to the plot's lettering (ffc071432) was swept again: still PASS.

**Not blocking.** Filling only reaches 94 to 140 mL, because the filling curve is steep and the knob stops at 20 mmHg.

## Plot labels, 2026-12-31 (after the review)
The units stand in the plot's title, not on the axis numbers; the filling curve's name is larger, on its own patch and turns to the other side where it would run off the paper.

## Open
- The rate is carried only so that output can be worked out; it is not drawn as a clock anywhere.
- A stiff ventricle is in the model and in Test yourself but is not one of the six cases (one line in the owner log).
- No real phone, no screen reader, no student.

## Files
`humanphysiology/assets/tools/heart-loop-lab.js`, `.css`, `math/heart-loop-lab.js`, `humanphysiology/data/tools/heart-loop-lab.json`,
`scripts/lib/humanphysiology-tool-checks/heart-loop-lab.mjs`, `scripts/test/humanphysiology-tool-heart-loop-lab.test.mjs`,
`scripts/tools-v2/heart-loop-lab-sweep.mjs`, `assets/covers/tools/humanphysiology/heart-loop-lab.svg`, one entry in
`humanphysiology/data/pages.json` and one line in `scripts/lib/course-homes.json`. Shared drawings: `hph-body.js`, unchanged.
