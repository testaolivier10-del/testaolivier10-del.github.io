# Tools v2: Human Physiology Blood Flow Lab (brief and build notes)

Status file for `humanphysiology/tools/blood-flow-lab.html` (chapter `blood-vessels`, topic `blood-flow-resistance`, also `arterioles-blood-flow-control`, `regional-circulations`,
`circulation-design`; free). Standard: `docs/tools-v2-standard.md`. Plan and evidence: `docs/college-courses-3-tools/humanphysiology.md`, pick 1. Built 2026-12-30. **Independent review 2026-12-31: PASS**, two small fixes made by the reviewer (below).

## The one main idea
**Organs sit side by side, so opening or closing one changes the total resistance and, through it, everyone else.**

## Why students struggle, and why a tool
The planner's evidence, not opened again: 348 students, 69 to 73% wrong on parallel resistance and on removing a limb (PubMed 23464839, abstract); the Leiden interviews name the wrong ideas used as wrong answers here
(blood splits evenly, total flow stays the same when a branch closes, a narrowing acts only on the spot, organs are served in turn). Check 2: shut one organ and see five others gain.

## Research (rule 10)
| a. Opened and used | b. Smart | c. Confusing or missing |
| --- | --- | --- |
| [zmondai circulation simulator](https://zmondai.com/p/vrc.html) (driven by the planner; opened again 2026-12-30, read only) | Blood volumes really shift between artery and vein; resistance is drawn as a waist in the tube | One resistance for the whole body; nine graphs; no organs |
| LevlPrep College Physics Circuit Lab (opened by the planner) | Every branch carries its number | A battery that never changes its push. A heart is not that |
| [South Alabama CV simulation](https://southalabama.edu/ishr/cvsimulation) (page read; a Windows program, so not run) | Five sliders, live pressures | One peripheral resistance; needs an install |

No free tool with organs in parallel turned up. d. Ours: six drawn organs on one supply, and a switch for what stays the same, the heart's output or the pressure.

## The design
- **Picture:** heart and lungs in a chest, one artery, six rows (arteriole with its ring of muscle, organ, small vessels, vein), one vein back. Red cells travel the whole loop, bright until the organ, dark until the lungs.
  On a wide screen a gauge and "all organs as one tube" stand on the right. On a phone the loop is mirrored, so the knobs are under the right thumb.
- **Main control:** a knob on a rail under each arteriole, shut to 1.6 times the usual radius. **Quiet choice:** "Stays the same": heart's output (opens here, because then the others visibly change) or pressure.
- **Cases:** at rest, after a meal, easy run, muscle shut, all squeezed. Each runs over 0.7 s; every number on the picture is worked out from what is drawn at that moment. A drag acts at once.
- **Motion that is data:** cells passing any point per second go with the flow there (spacing and speed each with its square root). The sweep counts them. An organ turns pale with little blood and glows with much.

## Test yourself (seeded, endless; `?seed=4242&type=who` opens one)
New radius, new flow; radius for a flow; total resistance; does the total rise (clamp, narrow, open, limb removed, dialysis fistula); what do the others get; new pressure or output (one or two organs); share of the output;
through the lungs (sum, missing organ, right against left ventricle); set it on the picture (bring pressure back with three organs, reach a flow, reach an output). Every problem ends on a picture with the same numbers, except the limb and
the fistula, where the solution says "roughly". A question whose picture would show its answer hides the numbers until Check. Answers may carry units, commas and either unit of volume.

## Model
- Flow = (Pa − Pv) × conductance; conductance goes with radius⁴; TPR = 1 ÷ the sum; output = the sum = the flow through the lungs. Rest 92 and 2 mmHg, TPR 17.3 (the notes work one out as 18 for 5.0 L/min).
- Rest flows 750, 250, 1,400, 1,100, 1,000, 700 mL/min: 5.2 L/min, the notes' own figure (gut, liver and kidneys 2.5, muscle 1.0, brain 0.75, skin 0.4). Checked against [Columbia, chapter 5](https://www.columbia.edu/~kj3/Chapter5.htm)
  (750, 250, 1,250, 1,100, 850, 800 of 5,000) and OpenStax A&P's table, read in the [Lumen copy](https://courses.lumenlearning.com/pgcc-ap2/wp-json/pressbooks/v2/chapters/766) (750, 250, 1,400, 1,100, 1,200, 1,100 of 5,800).
- Easy run: the fourth roots of that table's mild exercise over rest. Meal: +1.0 L/min, from [PMC5032199](https://pmc.ncbi.nlm.nih.gov/articles/PMC5032199/) (superior mesenteric artery 0.3 to 1.3, output +1.1 L/min).
- Chosen, not sourced, and "?" says so: the heart gives up at 200 mmHg or 25 L/min; every organ's knob has the same range.

## Checks run (2026-12-30)
- `SITE=/tmp/prev-blood-flow-lab/site node scripts/tools-v2/blood-flow-lab-sweep.mjs` at 390, 768, 1024, 1280 and 1440, dark, reduced motion and a phone on its side: 540 checks, 0 problems at each. It drives every knob to both ends, every case with either thing held, the keys, and every problem kind right and wrong; it counts the red cells passing each organ against the model (within 2%) and checks that the cause line, the picture and the model never disagree.
- `node --test scripts/test/humanphysiology-tool-blood-flow-lab.test.mjs` (8 tests): the notes' numbers, an own circuit against the model at 3,000 settings, the sources of the run and the meal, the sentence, and 400 problems of each kind
  solved again from their words. 5,000 of each kind run once by hand: 0 disagreements.
- `node scripts/check-humanphysiology-content.mjs`: 0 failing. Looked at in Chrome at 390, 768, 1024, 1280 and 1440, light and dark, Explore and Test yourself.

## Open
- Steady flow, no beat in the pressure, no reflex (tool 4) and no autoregulation: said under "?". Capillaries and veins of an organ count with its arterioles.
- "Does the total rise?" has only about 115 different problems; the idea has two answers.
- No real phone, no screen reader, no student.

## Independent review, 2026-12-31 (reviewer did not build it): PASS
Driven as a new student at 320, 390, 768, 1024, 1280, 1440 and a phone on its side, light and dark, with motion off; every case, both "stays the same" choices, every knob to both ends, the keys, and every problem kind answered right and wrong. No page or console error at any width; nothing scrolls sideways; the picture keeps its height through every drag; Check is on the first screen in all nine kinds at 390, 768, 1024 and 1440 (the dock's scroll box is overridden under 1000 px, as the brief says).

**Model redone.** The nine kinds were generated 2,000 times each (18,000 problems) and every key re-solved from the words of the problem alone, with the reviewer's own code: the fourth-power law, parallel conductances, the held-output and held-pressure solutions, the lungs as the sum, and for "set it on the picture" the goal band re-reached from the stated solution. **0 disagreements.** Also checked and found right: every stated organ flow matches the model's rest table, the solution line of "what do the others get" names the flow the circuit gives, every "set" target lies inside its own goal band, and no solution asks for a radius outside the knob's range. The tool's own sweep (1,080 + 540 + 270 checks) and its 8 tests pass unchanged.

**Two fixes made by the reviewer.**
1. The first cue sat on top of a knob: `side: 'above'` put the bubble over the kidneys knob (27 px of 27 at 320, 390, 1024, 1280; 7 to 9 px at 768 and 1440), so the first thing a student saw covered a control. It now stands beside its own knob (right of it on a wide screen, left on a phone) and touches nothing at any of the seven sizes, with motion on or off.
2. Solving "set it on the picture" said only "The picture shows it." — the one kind where a right answer was never called right. It now reads "Right. That does it.", which is also what the tool's own sweep had been asking for (the sweep failed on all three seeds before the fix).

**Sources to open.** Opened by the reviewer: PMC5032199 (the meal: SMA 0.3 to 1.3 L/min, output +1.1 L/min, exactly as the brief uses it). Not opened tonight, so taken on the builder's word: the Columbia chapter 5 table, the OpenStax rest and mild-exercise table and PubMed 23464839. One link was wrong whatever the table says and is fixed: "?" cited OpenStax 20.2 for the organ table, and 20.2 has no organ table (it is Poiseuille and mean arterial pressure); it now points at 20.4, the section that carries the exercise distribution. The numbers themselves look right to me: rest 5.2 L/min with brain 750 and kidneys 1,100 mL/min is the standard table, and the easy-run ratios give muscle 2.4 L/min, which is the right size for mild work.

**Not blocking, for a later round.** "Does the total rise?" still has about 115 problems, the thinnest kind. The gauge and the one-tube panel on the right only appear at 1,000 px and over; between 640 and 1,000 the total resistance is one small line of text, which is the weakest part of the picture.

## Files
`humanphysiology/assets/tools/blood-flow-lab.js`, `.css`, `math/blood-flow-lab.js`, `hph-body.js` (shared drawings: heart, lungs, six organs, arteriole, gauge), `humanphysiology/data/tools/blood-flow-lab.json`,
`scripts/lib/humanphysiology-tool-checks/blood-flow-lab.mjs`, `scripts/test/humanphysiology-tool-blood-flow-lab.test.mjs`, `scripts/tools-v2/blood-flow-lab-sweep.mjs`, `hph-sweep-lib.mjs`, `assets/covers/tools/humanphysiology/blood-flow-lab.svg`.
