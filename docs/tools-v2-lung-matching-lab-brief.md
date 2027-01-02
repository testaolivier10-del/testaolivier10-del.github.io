# Tools v2: Human Physiology Lung Matching Lab (brief and build notes)

Status file for `humanphysiology/tools/lung-matching-lab.html` (chapter `gas-exchange-transport`, topic `ventilation-perfusion`, also
`oxygen-transport`, `alveolar-gas-equation`; Premium). Standard: `docs/tools-v2-standard.md`. Plan and evidence:
`docs/college-courses-3-tools/humanphysiology.md`, pick 3. Built 2026-12-31; waiting for the independent review.

## The one main idea
**Blood from well aired and poorly aired alveoli mixes by oxygen content, so a well aired half cannot make up for a poorly aired one.**

Care: every patient is invented and the words say so. No advice on breathing, oxygen or any treatment; the validator fails the build on advice, and "?" says that a blood gas alone is not a diagnosis.

## Why students struggle, and why a tool
The planner's evidence, strong for the parts: of about 700 undergraduates, nearly 90% held a wrong idea of how arterial PO₂ and saturation relate and about 60% were wrong on how rate and depth change ([advances.1999.277.6.s127](https://www.sciencegate.app/document/10.1152/advances.1999.277.6.s127), abstract). No study of V/Q itself was found, and the plan says so. Check 2: two alveoli and one mixing vessel show why the average of 20.2 and 16.4 mL/dL is not the average of their pressures, which is exactly the step a page of text cannot make visible.

## Research (rule 10), opened in the cloud browser 2026-12-31
| a. Opened and used | b. Smart | c. Confusing or missing |
| --- | --- | --- |
| [UF simplified alveolar gas equation](https://vam.anest.ufl.edu/websims/AGE/AGE_JS/AGE_JS.html) (driven: inspired oxygen 0.21 → 0.50 took the alveolar PO₂ from 100 to 309 and the saturation from 98 to 100) | Each term of the equation is its own control, and the point moves on the curve as you drag | Its own axis reads "P**a**O₂ = P**A**O₂", which is the very assumption that fails here; one perfect alveolus, no blood, no mixing |
| [mysimulator.uk Ventilation-Perfusion Matching Lab](https://mysimulator.uk/medicine/ventilation-perfusion-matching-lab/) (opened; its buttons answer but the 3D view stays black and every readout stays "–", because the cloud browser has no WebGL) | Five regions with their own sliders, and a mismatched preset that keeps the totals identical | Nothing could be read in this browser; from its own description, "efficiency" is one invented number rather than contents that mix |
| Johns Hopkins gas exchange lung model | | Failed for the planner: it needs Java, so nothing is claimed about it |
| Our Biochemistry Oxygen Binding Lab (opened by the planner) | The curve and its shifts, done well | One stream only: nothing mixes, which is this tool's whole job. We link to it for the shifts and do not rebuild them |

d. Ours: two halves that each get their own share of the air and the blood, cells that leave each half with its own colour, and one vein where the two streams meet by content, with the three points on the curve.

## The design
- **Picture.** A windpipe splitting into two bronchi, each as wide as that half is aired, with air running down it at that half's pace; two alveolar sacs tinted by the oxygen in them (grey when starved, pale blue when rich); a capillary around each sac where red cells arrive dark from the pulmonary artery and brighten as they pass; one vein where both streams meet and take the mixture's colour. Beside it the oxygen curve carries the two halves and the mixture.
- **Main control.** The air knob: what share of the 4.2 L/min of alveolar ventilation goes to the left half, 0 to 95%. At 0 a plug is drawn in the bronchus and the half is marked "no air".
- **Quiet control.** The blood knob: what share of the 5.0 L/min goes to the left half. At 100% the right half has no blood at all, which is dead space, drawn as a dashed empty capillary.
- **Two chips:** room air or pure oxygen.
- **Six cases:** matched, a plug of mucus, a half shut airway, a clot in one artery, the standing lung's top and bottom (V/Q 3.0 and 0.60, the notes' own figures), and the plug again on pure oxygen.
- On a wide screen a bar says what the mixing costs, against what the same air and blood would carry if they were matched, with the share of blood that leaves as if it had met no air.

## Test yourself (seeded, endless; `?seed=4242&type=mix` opens one)
Oxygen content (both ways round), mix two streams, the mixture's saturation, how large is the shunt (both ways round, the notes' own equation), will oxygen help (shunt, low V/Q, too little breathing, thin air), high or low V/Q read off a group's alveolar gases, dead space or shunt from what was stopped. Every number in the words is the number the key is worked out from, and the "dead space or shunt" problems carry their own lung, which the picture moves to at Check.

## Model
- Each half: V/Q × (inspired PO₂ − alveolar PO₂) = 8.63 × (end capillary content − mixed venous content), solved by bisection; the blood leaving a half is in equilibrium with its gas. CO₂ by the same balance on a straight line through the notes' own two numbers (48 mL/dL at 40 mmHg, rising 0.4 for each mmHg).
- The curve is Severinghaus's standard equation: P50 26.9 mmHg and 97.7% at 100 mmHg, against the notes' "about 27" and "about 97". Content = 1.34 × Hb × S + 0.003 × PO₂ with Hb 15 g/dL, the notes' equation.
- Checks, all in the test: a matched lung gives alveolar PO₂ 101 and PCO₂ 40 (the notes: about 100 and 40); V/Q 3 gives 135 and 27 and V/Q 0.6 gives 86 and 43 (the notes' standing lung: about 130 and 28, 90 and 42); the notes' own mixing problem, 20.2 and 16.4 mL/dL, averages to 18.3; half the blood shunted takes the arterial PO₂ to 54 mmHg on air and only 63 on pure oxygen, while a narrow airway (V/Q 0.2) goes from 66 to over 500.
- Simplified, and said under "?": two halves rather than a spread; mixed venous blood held still (so a real shunt is worse than this one); no Bohr or Haldane shift; hypoxic pulmonary vasoconstriction off (so a real shunt is smaller than this one); diffusion complete; the drawn pace of air and cells follows the shares, not a measured rate.

## Checks run (2026-12-31)
- `SITE=/tmp/prev-lung-matching-lab/site node scripts/tools-v2/lung-matching-lab-sweep.mjs` at 390, 768 and 1440, light and dark, with reduced motion, and a phone on its side (844 and 667): 188 checks a width, 0 problems. It drags both knobs to both ends, runs every case, switches the gas, uses the keys, and answers every problem kind right and wrong; at every stop it checks that the picture, the cause line, the screen reader label and the model agree, that the picture keeps its height, and that the controls stay inside the picture and off each other. It also checks the two facts the tool exists for: pure oxygen moves a half shunt by less than 25 mmHg, and rescues a narrowed airway by more than 40.
- `node --test scripts/test/humanphysiology-tool-lung-matching-lab.test.mjs` (8 tests): the curve and the content equation against the notes' worked problems, 600 ratios re-solved by a second solver, the mixing (including that mixing pressures would give a far higher answer), shunt against dead space, 600 sentences, and 400 problems of each of the seven kinds re-solved from their own words.
- `node scripts/check-humanphysiology-content.mjs`: 0 failing for this tool (the only failure in the course is another builder's `heart-loop-lab`, whose validator is not written yet).
- Screenshots at 390, 768 and 1440 in light and dark, looked at: `/tmp/lm-shots`, `/tmp/lm-dark`, `/tmp/lm-red`, `/tmp/lm-land`.

## Redrawn 2026-12-31
The scene was redrawn (model, problems and controls unchanged): two drawn lungs in a chest that breathe, each cut open over one cluster of air sacs with a capillary along the walls whose tint and cells brighten as they pass, a plug of mucus or a clot where the case has one, and one vein where the two colors mix; an oxygen pair in the sacs is 10 mmHg, and twice the blood is twice the cells. The curve's names hang below it on leader lines, and the cue sits beside its knob. Sweep at 390, 768, 1024, 1440, dark, reduced and a phone on its side: 0 problems.

## Open
- Two halves only. A third would show the spread of a real lung but would crowd the picture and double the controls.
- In Test yourself the picture keeps the student's own case (with a pill that says so) except where the problem carries a lung of its own.
- No real phone, no screen reader, no student.

## Files
`humanphysiology/assets/tools/lung-matching-lab.js`, `.css`, `math/lung-matching-lab.js`, `humanphysiology/data/tools/lung-matching-lab.json`,
`scripts/lib/humanphysiology-tool-checks/lung-matching-lab.mjs`, `scripts/test/humanphysiology-tool-lung-matching-lab.test.mjs`,
`scripts/tools-v2/lung-matching-lab-sweep.mjs`, `assets/covers/tools/humanphysiology/lung-matching-lab.svg`, one entry in
`humanphysiology/data/pages.json` and one line in `scripts/lib/course-homes.json`. Shared drawings: `hph-body.js` (lung, cells, tube), unchanged.

## Independent review (2026-12-31): PASS
By an agent that built none of these, in Chrome at 390, 768 and 1440 (and 1024 by 768, 844 by 390), light and dark.

- **Model redone.** I wrote the two-compartment lung again in Python from the physiology (the ventilation-perfusion equation V/Q (PiO₂ − PAO₂) = 8.63 (Cc′ − Cv̄) solved by bisection, Severinghaus's curve, content = 1.34·Hb·S + 0.003·P, mixing by content weighted by blood share) and ran it against the tool's own model over **800 settings** of the two knobs on room air and on pure oxygen: **0 disagreements** in either half's PO₂ and content and in the mixture. All seven problem kinds were then re-solved from each problem's own words: **2,100 problems, 300 of each, 0 disagreements**, including the shunt equation both ways round, the mixture's saturation, which way the V/Q is from a group's alveolar gases (my own solver reproduces every stated alveolar PO₂ to within 4 mmHg), and when oxygen helps.
- **Fixed, rule 14: the sentence ran the whole way ahead of the picture.** While the halves eased to a new state the line already named the final arterial PO₂: 49 of 252 frames at 1440 and 56 of 550 at 390, with the line reading 481 mmHg beside a picture drawing 122. `says(st, shown)` now takes the blood being drawn and, while it is still moving, names no number at all ("the air, the blood and the colors are still changing"); the page rewrites the line every frame it moves. After the fix: **0 of 659 frames at the two widths**, the picture keeps its height, and the builder's own sweep still passes (376 checks, 0 problems at 390 and 1440).
- **Rules:** all 15 hold. The two lungs in a chest, cut open over their air sacs with the capillaries, the plug or clot of the case and the vein where the two colours meet, with the oxygen curve and the cost bar beside them, is at the flagship's level and fills the stage in both themes. No sideways scroll, no control under 36 px, no overlap, no console or page error at five sizes in both themes. All seven kinds open and draw, and Check is on the first screen at 1440, 1024 and 390 for every one of them. 8 node tests and the content check pass (140 topics, 2,428 items, 0 failing).
- **Not perfect (not blocking):** at 390 the first cue's bubble overlaps the knob it points at by about 5 px; on a phone on its side it opens below the fold; at 1024 by 768 the side panel scrolls by 49 px on the longest kind, with Check still above the fold.

### Sources to open (no web calls were allowed in this review)
The undergraduate study (90% and 60%), the UF alveolar gas applet and mysimulator.uk, and the notes' own figures (V/Q 3.0 at the top and 0.60 at the bottom of the standing lung, 20.2 against 16.4 mL/dL, the CO₂ line through 48 mL/dL at 40 mmHg). The constants are standard and check out: PB 760, PH₂O 47, PIO₂ 149.7 on room air and 713 on pure oxygen, mixed venous PO₂ 40 at 75% saturation, Hb 15 g/dL, 4.2 L/min of alveolar ventilation against 5.0 L/min of blood, which is the matched V/Q of 0.84 the tool opens with.
