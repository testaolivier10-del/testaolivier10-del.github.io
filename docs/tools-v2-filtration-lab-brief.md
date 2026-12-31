# Tools v2: Human Physiology Filtration Lab (brief and build notes)

Status file for `humanphysiology/tools/filtration-lab.html` (chapter `kidney-physiology`, topic `gfr-autoregulation`, also
`nephron-processes`; Premium). Standard: `docs/tools-v2-standard.md`. Plan and evidence:
`docs/college-courses-3-tools/humanphysiology.md`, pick 7. Built 2026-12-31. **Independent review 2026-12-31: PASS**, with the fixes below.

## The one main idea
**A squeeze before the filter and a squeeze after it both lower the blood flow, but they move the pressure inside the filter
opposite ways, so one lowers the filtrate and the other raises it, until it is squeezed so hard that too little blood arrives.**

Care: the kidney is invented and the words say so. No advice on kidneys, blood pressure or any medicine; the validator fails the
build on advice ("you should take", "talk to your doctor", "your kidneys", "your blood pressure").

## Why students struggle, and why a tool
The planner graded the evidence **fair, by inference**: no study of students on the two arterioles was found, but the Leiden
interviews behind pick 1 show students who think a narrowing acts only on the spot and leaves the pressure upstream alone, which is
exactly why an efferent squeeze surprises; and [a 2026 meeting abstract](https://julnet.swoogo.com/iamse2026/session/4198990/filtering-out-the-confusion-in-renal-physiology-a-physical-model-innovation) (read by the planner) reports quiz means rising from 73% to 81% in the
year after a physical model of the two arterioles came in, with no control group. Check 2 is strong: two taps and one leak are
learned by hand in a minute, while the notes' table has sixteen entries to memorize.

## Research (rule 10), 2026-12-31
| a. Opened and used | b. Smart | c. Confusing or missing |
| --- | --- | --- |
| [KIDNEY.EXE, a single-nephron model used as a class lab](https://faculty-web.msoe.edu/tritt/bi374/lab.renalsimulation.pdf) (the lab sheet read; the program itself is a DOS executable and could not be driven here) | It is the same idea: the student sets the afferent and efferent resistances (defaults 0.100 and 0.0700 mmHg per mL/min) and halves or doubles each in turn, which is the comparison this tool is built around | A parameter prompt and a table of numbers: nothing is drawn, nothing moves, and the exercise needs a sheet of instructions to be any use |
| [A tutorial animation of glomerular filtration regulation](https://digfir-published.macmillanusa.com/life_11e/asset/activities02172017/act_5104_kidney_regulation/tutorial16-3.html) (opened: an "All" button and numbered steps) | The step buttons let a student replay one link of the chain | It plays at the student, who changes nothing; it covers only the fall in pressure, and gives no numbers at all |
| Our own A&P Calculators, Kidney (opened by the planner) | Clearance worked from a student's own numbers | It starts from urine and plasma values and shows no pressure anywhere, so the forces at the filter never appear |
| [The Physio Lab](https://thephysiolab.co.uk/learn) (opened: cardiac and ECG tools only) | — | Nothing renal, which is the gap |

d. Ours: two taps to squeeze with the three forces drawn beside the filter, so the student sees the flow, the pressure inside and
the drops go their separate ways, including the point where a hard efferent squeeze turns against itself.

## The design
- **Picture.** One glomerulus drawn large: the afferent arteriole on the left with a ring of muscle that thickens as it tightens, the
  ball of leaking capillaries inside Bowman's capsule, the efferent arteriole on the right with its own ring, red cells moving at the
  flow the model gives, proteins crowding toward the way out, and drops of filtrate falling into the capsule and down the tubule.
  Beside it the three forces as bars (what pushes out, the capsule, the proteins) with what is left over under them, and a measuring
  cylinder for the filtrate with a mark at the usual 120 mL/min.
- **Main control.** One knob under the picture: how wide the chosen arteriole is, 0.7 to 1.25 of its usual radius.
- **Quiet choices.** Two chips on the picture (Afferent, Efferent); a quiet knob at the left for the pressure of the blood arriving
  (60 to 180 mmHg); a dashed button under the cases for autoregulation.
- **Six cases:** at rest, afferent squeezed, efferent squeezed a little, efferent squeezed hard, a blocked ureter, low blood protein.

## Test yourself (seeded, endless; `?seed=4242&type=table` opens one)
Net pressure, GFR or the filtration coefficient from the three forces; which arteriole moved and which way, from the flow and the
filtrate; filtration fraction all three ways round; filtered load of sodium, glucose, urea or calcium, per minute or per day; one row
of the notes' table at a time; and the new GFR after a change of glomerular pressure. Two kinds hide the numbers while the question is
open, and the picture moves to the problem's own kidney at Check; the knobs are not live in Test yourself.

## Model
- Two resistances in a line, each going with the fourth power of its radius, around a capillary that leaks: plasma flow is
  (arterial pressure − glomerular pressure) ÷ afferent resistance, what leaves is the flow minus the filtrate, and the filtrate is
  Kf × the average along the capillary of (glomerular pressure − capsule pressure − the proteins' pull). The pressure inside is found
  by bisection so that what goes in matches what comes out; the validator and the test solve it again with a finer march and a
  different search.
- The rest setting is the course's own: 55 mmHg inside, a capsule at 15, an average protein pull of 30, 600 mL/min of plasma, 120
  mL/min filtered, a fraction of 20%. The two resistances (0.075 and 0.077 mmHg per mL/min) and Kf (14.5 mL/min per mmHg for this one
  drawn glomerulus) are set to give exactly that; for a sense of scale a rat single-nephron model puts Kf at about 0.08 nL/s per mmHg
  and finds the flow dependence of the filtrate running through the mean filtration pressure ([Brenner and colleagues](https://pmc.ncbi.nlm.nih.gov/articles/PMC302415/), abstract read), and the
  Gomez equations used in people assume a capsule pressure of 10 and a glomerular pressure near 60 ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC6347069/), read).
- The proteins' pull uses the classical Landis and Pappenheimer fit, 2.1C + 0.16C² + 0.009C³ with C in g/dL. **No primary source for
  those three numbers opened today**, so "?" calls them a model; they give 25.6 mmHg at the usual 7 g/dL and 36 mmHg at the 8.75 g/dL
  of blood that has given up a fifth of its plasma, which are this course's own figures.
- Directions, checked in the test against [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK482248/) (read: afferent constriction lowers GFR and plasma flow; efferent constriction
  raises GFR, lowers flow and raises the fraction): afferent 0.9 gives 452 mL/min and 58 filtered; efferent 0.9 gives 515 and 146;
  efferent 0.85 peaks at 150 and 0.7 falls back to 126, the turn the notes describe.
- **One disagreement with the notes**, logged in `docs/college-courses-3-needs-author.md` and said under "?": the notes' table says the
  filtration fraction stays about the same when the afferent arteriole narrows; here it falls (20% to 13% at 0.9; the reviewer corrected the number), because
  the net pressure is small and the filtrate falls faster than the flow. Test yourself does not ask that row.
- Autoregulation is one switch that sets the kidney's own afferent arteriole to hold the filtrate at 120 mL/min; it manages that from
  80 to 180 mmHg and not at 60, as the notes have it. Simplified, and said under "?": one glomerulus for two million, the pressure
  beyond the efferent arteriole held at 18 mmHg, the two mechanisms rolled into one and acting at once.

## Checks run (2026-12-31)
- `SITE=/tmp/prev-filtration-lab node scripts/tools-v2/filtration-lab-sweep.mjs 390,1440`: 396 checks, 0 problems. It drags the knob to
  both ends at both taps and checks that the afferent squeeze lowers the filtrate while the efferent squeeze raises the pressure
  inside, drags the pressure knob, turns autoregulation on and off, clicks every case, uses the keys, and answers every problem kind
  right and wrong; at every stop the picture, the cause line, the screen reader label and the model are checked against one another.
- `node --test scripts/test/humanphysiology-tool-filtration-lab.test.mjs` (8 tests): the course's rest numbers, 600 settings against a
  second solver, every row of the notes' table, the turn in a hard efferent squeeze, the blocked ureter and low protein cases,
  autoregulation from 80 to 180 and not at 60, 600 sentences, 400 problems of each of the six kinds.
- Screenshots at 390 and 1440, light and dark, looked at: `/tmp/fl-shots`. Fixed after looking: the panel of forces overflowed the
  picture on a desktop and squeezed the glomerulus into a corner on a phone (the forces now sit under the picture there), a bar's
  number was written in white over cream where the bar was short, the pressure knob's tag sat on the arteriole's label, and the
  cylinder and the sentence could disagree by a few mL while the picture was easing (every number on the picture is now eased
  together and the sentence is written from what is drawn).

**Redrawn 2026-12-31 (picture only; model, controls, numbers and problems untouched), to match the Loop of Henle Lab.** A renal corpuscle in
section in the kidney's cortex: both arterioles come in at the top, cut open inside rings of muscle that thicken and darken as they
tighten; loops of capillary wrapped in the feet of podocytes, a little fuller at a higher pressure; red cells and proteins held back;
drops off the loops, round Bowman's space (deeper blue with a blocked ureter) and out through the start of the proximal tubule; a kidney
with the place marked. Names are pills with leader lines, the cue stands beside its knob on the rail, and the note on an open question no
longer says "numbers hidden" when they are shown. Sweep at 390 and 1440 (396 checks) and at 320, 768 and 1024 dark with motion off (594): 0 problems.

## Independent review, 2026-12-31 (reviewer did not build it): PASS
Driven after the redraw at 320, 390, 768, 1024, 1280 and 1440, light and dark, motion off, by mouse, touch events and keys. Sweeps after the fixes: 1,506
checks, 0 problems. The model against the reviewer's own march (fourth order, 600 settings): within 1% of the filtrate. All six kinds solved again from
their words: 3,600 problems, 0 disagreements. The picture is at the level of the best ones: a renal corpuscle in section, muscle that thickens as it tightens.

**Fixed by the reviewer.**
1. "Which arteriole moved" had four problems in all, always with the same numbers. Each now has its own setting (218 different in 600).
2. The filtered load of urea was "nearly all taken back"; about half is. Its tolerance let a calcium answer be wrong by 20%.
3. "?" and this brief gave the fall of the fraction as 20% to 17% at 0.9; the model gives 13%.
4. A case jumped, and it kept autoregulation on, so no case was marked. A case now sets the whole kidney and eases in, by time and not by frame; the
   capsule and protein pressures ease with the rest, so the bars always add up. The sweep reads the sentence during the move.
5. Autoregulation at 100 mmHg changed nothing and did not say why. The sentence now says to change the pressure coming in.
6. A question stood beside the last problem's kidney, called "your own"; number problems ended on a kidney at rest called "this problem's". Both named right.
7. Wrong choices in "Up, down or the same" said only "Here it does not rise". They now give the reason to think with. British spellings gone.
8. The pressure tag lay on the afferent arteriole and its name; it runs inside its own lane now, with the unit. At 320 the sentence outgrew its room.

**The conflict with the notes (filtration fraction, afferent arteriole).** The notes' "about the same" is the usual class answer and should stand. The fall is real in
direction (less pressure inside, less net push) but this model overstates it, because its net pressure is only 8 mmHg and nothing else adapts. No key depends
on it: 18,000 problems scanned, none asks for or leans on the afferent fraction, and the validator fails the build if one does.

**Not blocking.** Every change is larger than in a living kidney, for the same reason; "?" says so. "Up, down or the same" has 14 problems, all there are.

## Open
- The drops of filtrate are a count, not a measured stream: one drop for every 8 mL/min.
- Tubuloglomerular feedback is named only in "?"; the macula densa is not drawn.
- No real phone, no screen reader, no student.

## Files
`humanphysiology/assets/tools/filtration-lab.js`, `.css`, `math/filtration-lab.js`, `humanphysiology/data/tools/filtration-lab.json`,
`scripts/lib/humanphysiology-tool-checks/filtration-lab.mjs`, `scripts/test/humanphysiology-tool-filtration-lab.test.mjs`,
`scripts/tools-v2/filtration-lab-sweep.mjs`, `assets/covers/tools/humanphysiology/filtration-lab.svg`, one entry in
`humanphysiology/data/pages.json` and one line in `scripts/lib/course-homes.json`.
