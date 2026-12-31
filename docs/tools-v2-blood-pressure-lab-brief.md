# Tools v2: Human Physiology Blood Pressure Lab (brief and build notes)

Status file for `humanphysiology/tools/blood-pressure-lab.html` (chapter `blood-vessels`, topic `baroreceptor-reflex`, also `venous-return`,
`hemorrhage-shock`, `long-term-blood-pressure`; Premium). Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/humanphysiology.md`, pick 4.
Built 2026-12-31. **Independent review 2026-12-31: PASS**, one fix made by the reviewer (below).

## The one main idea
**Pressure is output times resistance; the reflex moves both, and wins back most of a push, never all of it.**

Care: every person is invented and says so. The tool gives no advice on fainting, on blood pressure or on any medicine, and the validator fails the build on advice ("you should take", "talk to your doctor", "your blood pressure").

## Why students struggle, and why a tool
The planner's evidence: feedback items are harder when the condition has to be turned round and the link is indirect (a test of 210 students, doi 10.1187/cbe.21-04-0092), and fifteen faculty rated the sensor and the control centre the hardest parts of homeostasis (PMC5002438). Check 2: cutting a nerve and repeating the same push shows what the reflex was doing, which no healthy person can feel.

## Research (rule 10)
| a. Opened and used | b. Smart | c. Confusing or missing |
| --- | --- | --- |
| [zmondai circulation simulator](https://zmondai.com/p/vrc.html) (driven by the planner, opened again 2026-12-30) | Volume really shifts between artery and vein; the venous return and cardiac output curves are built by hand | Nothing ever answers: there is no reflex at all |
| LevlPrep A&P Feedback loops and Predict the change (opened by the planner) | The acting part lights up; the arrows are right | The value always comes home, and no number says the correction is partial |
| [South Alabama CV simulation](https://southalabama.edu/ishr/cvsimulation) (page read; a Windows program, not run) | Five control points, pressures plotted live | Needs an install; one resistance for the whole body |

d. Ours: a push, an answer over seconds, and the same push again with one link cut.

## The design
- **Picture:** an invented person on a tilt table, seen from the side, with a window over the chest where the heart beats at the rate the model gives. The carotid sinus in the neck swells with the pressure it feels; pulses run up its nerve to the medulla and back down two nerves, to the heart and to the arterioles, as fast as each is firing. Blood pools in the leg veins as the table tips; a bag fills when blood is taken.
- **Main control:** one knob, "how big the push is", under the figure. **The push** is chosen by three chips on the picture: tilt up (0 to 90°), lose blood (0 to 1,200 mL), open the arterioles (0 to 45%). The knob runs 0 to 100 and each push reads its own value off it, so the rail never changes length.
- **Three scissors** cut the nerve from the sensors, the nerves to the heart or the nerves to the vessels, each with a dashed leader to the nerve it cuts.
- **Trace:** mean pressure over 32 seconds, with a dashed grey trace of the same push with the reflex off, and on a wide screen a bar that splits the push into what was taken out and what is left.
- **Six cases:** lying still, stand up, lose 500 mL, a drug opens the arterioles, the same with the nerves cut, high pressure for months (the sensors have reset).

## Test yourself (seeded, endless; `?seed=4242&type=cut` opens one)
Pressure from output and resistance (three ways round), firing up or down and what the medulla does, which handle moved (from the numbers before and after), how much was taken out (gain, three ways round), which link is cut (from what did and did not happen; the cut is **not** on the picture until Check), sensors that have reset (including where their curve now sits), first beats or later. Every number in the words is the number the key is worked out from.

## Model
- Venous return = (filling pressure − right atrial pressure) ÷ 1.2, and cardiac output = rate × stroke volume on a Frank-Starling curve; the two are matched by bisection, which is the notes' two curves crossing. MAP = output × resistance + right atrial pressure. Rest: 60 a minute, 79 mL, 4.8 L/min, 18.6, 90 mmHg, filling pressure 7 mmHg, resistance to venous return 1.2 (the notes' own figures).
- One sympathetic signal from a sigmoid on the pressure the sensors feel; the heart follows it with a time constant of 1.2 s and the vessels and veins with 12 s, so at 2 seconds the rate is most of the way and the resistance is under a third of it. Measured answers in people: heart rate in 1 to 2 s, pressure peaking at about 7 s, the vagus under a second and cardiac sympathetic nerves 2 to 3 s ([Monahan 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2793874/)).
- The sensors read the pressure halfway between heart and neck, because the carotid sinus is above the heart and the aortic arch is not. **This settles the trap the plan found:** with it, standing gives rate 77, stroke volume 51 mL and a mean pressure at the heart within 2 mmHg of where it started (the notes' example: 60 to 78, 80 to 56, 90 to 92), while the sensors still feel a fall and go on asking. A bleed or a drug gives a gain near 3, the notes' figure. The tool says which push it is measuring whenever the two differ.
- Chosen, not measured, and said under "?": 0.7 L pooled at 90°, a compliance of 0.2 L/mmHg, and how far one signal moves rate (+100%), resistance (+85%), the beat (+45%) and the veins (0.7 L). For a sense of a real tilt, 12 adults at 60° lost about 40% of stroke volume and 30% of output with resistance up 65% ([Table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC1890429/table/tbl1)); this model moves the same way but less far, which "?" says.
- Carotid threshold and saturation are the notes' 60 and 180 mmHg. Measured carotid values in young adults are lower (threshold 46, saturation 112, [PMC2980462](https://pmc.ncbi.nlm.nih.gov/articles/PMC2980462)); the course's range is used so the tool and the notes agree, and "?" names the difference.
- Cutting the sensor nerve means the brain hears nothing and holds its usual firing. In a real animal, cutting both sensor nerves raises the pressure, because silence is read as a low pressure. Said in "?" and logged for the owner.

## Checks run (2026-12-31)
- `SITE=/tmp/prev-blood-pressure-lab/site node scripts/tools-v2/blood-pressure-lab-sweep.mjs` at 390, 768, 1024, 1280 and 1440, dark, reduced motion and a phone on its side: 205 to 410 checks a run, 0 problems. It drags the knob to both ends of all three pushes, runs every case, cuts and mends every nerve (checking that the rate or the resistance really stops answering, and only that one), uses the keys, and answers every problem kind right and wrong; at every stop it checks that the picture, the cause line, the screen reader label and the model agree, that the picture keeps its height, and that no question shows its own answer.
- `node --test scripts/test/humanphysiology-tool-blood-pressure-lab.test.mjs` (9 tests): the rest numbers against the notes, the circulation re-solved by a second solver at 2,000 settings, the direction and size of the answer, each cut, the timing of the two halves, resetting, 800 sentences, and 400 problems of each of the seven kinds re-solved from their words.
- `node scripts/check-humanphysiology-content.mjs`: 0 failing.

## Independent review, 2026-12-31 (reviewer did not build it): PASS
Driven as a new student at 320, 390, 768, 1024, 1280, 1440 and a phone on its side, light and dark, with motion off: all six cases, all three pushes to both ends, each nerve cut and mended on the standing case, and every problem kind. No page or console error; nothing scrolls sideways; Check sits on the first screen in all seven kinds at 390, 768, 1024 and 1440 (at 1024 the dock hides 7 to 35 px of its foot under the question, with the frame's "More below"). The tool's own sweep (820 + 410 + 205 checks) and its 9 tests pass.

**Model redone.** The circulation was re-implemented from the brief's equations in the reviewer's own code (Frank-Starling output against the venous return line, bisection on right atrial pressure, the sigmoid drive with its two time constants) and run at 600 settings covering every push, every combination of cuts and resetting: **every number agrees to the last digit** (largest difference 0.0 mmHg). Checked against what the brief claims: rest lands on 60 a minute, 79 mL, 4.77 L/min, 18.6 and 89.8 mmHg; standing gives rate 77, stroke volume 50.5 mL and 88.5 mmHg at the heart, which is the notes' example and within 2 mmHg of rest, while the sensors still feel 77.5; a 500 mL bleed has gain 3.25 and the drug 2.68, both "near 3"; cutting the sensor nerve leaves rate and resistance exactly at rest in every case. The reflex never pushes the wrong way and never makes a push worse. The only oddity is harmless and explained in "?": tilting can leave the pressure **at the heart** up to 0.6 mmHg above rest, which is why the tool measures the tilt push where the sensors sit.
All seven problem kinds were generated 1,500 times each (10,500 problems) and every key re-solved from the words alone with separate code: **0 disagreements**. Also checked: every "which handle moved" has a stroke volume that really falls and a change too large to be read either way (no case within 3% of no change), every "which link is cut" is readable from the two numbers given, and the gain arithmetic is self-consistent in all three directions.

**One fix made by the reviewer.** The first cue ("Drag to tilt the table up") sat above the rail, and where the picture is short (1024 by 768) it covered the "cut heart nerves" and "cut vessel nerves" buttons. It now stands beside the knob; it touches nothing at any of the seven sizes, with motion on or off.

**Sources to open.** None opened by the reviewer tonight (no page reads were available), so Monahan 2007 (PMC2793874), PMC1890429 table 1, PMC2980462 and the course's own notes figures are taken on the builder's word. Nothing in them looks wrong from the numbers in the tool: the timing split (rate within a beat or two, vessels over 5 to 20 s) matches the time constants used, the tilt response is in the right direction and smaller than the measured one as the brief says, and the 60 to 180 mmHg working range is stated as the course's rather than the measured carotid range.

**Not blocking, for a later round.** The bar "This push, taken out and left" shows the settled split while the trace is still climbing, so for the first seconds it reports an answer the picture has not reached yet; it would read better held back until the trace levels, or labelled "when it settles". On a 320 px phone and on a phone on its side the cue sits below the fold, because the picture itself starts below it.

## Picture repaired 2026-12-31
The empty striped wall is now a clinic room by day (window, curtain, sink); "Medulla" and the sensors' label have leader lines and never touch each other, the scissors or the dial, lying or standing; the blood bag hangs on a stand; the knob is white in the dark theme; a low, wide screen puts the trace beside the room. Sweep at 390, 768, 1024, 1440, dark, reduced and a phone on its side: 0 problems.

## Open
- One signal for the whole body, so no organ is served differently (Blood Flow Lab is where organs differ); no beat in the pressure, so no pulse pressure and no firing pulse by pulse; no muscle pump, no breathing, no hormones, no kidneys.
- "Which link is cut" has about 330 different problems, the narrowest kind.
- No real phone, no screen reader, no student.

## Files
`humanphysiology/assets/tools/blood-pressure-lab.js`, `.css`, `math/blood-pressure-lab.js`, `humanphysiology/data/tools/blood-pressure-lab.json`,
`scripts/lib/humanphysiology-tool-checks/blood-pressure-lab.mjs`, `scripts/test/humanphysiology-tool-blood-pressure-lab.test.mjs`,
`scripts/tools-v2/blood-pressure-lab-sweep.mjs`, `assets/covers/tools/humanphysiology/blood-pressure-lab.svg`. Shared drawings: `hph-body.js` (heart, dial, cells), built with the Blood Flow Lab.
