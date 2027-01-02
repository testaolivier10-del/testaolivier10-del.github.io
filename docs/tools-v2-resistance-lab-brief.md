# Tools v2: Microbiology Resistance Lab (brief and build notes)

Status file for `microbiology/tools/resistance-lab.html` (topic `antibiotic-resistance`; also listed under
`horizontal-gene-transfer` and `bacterial-mutation`; Premium). Standard: `docs/tools-v2-standard.md`. Nearest
neighbours, read before building: `docs/tools-v2-growth-curve-lab-brief.md`, `docs/tools-v2-mic-lab-brief.md`,
`docs/tools-v2-unknown-lab-brief.md`. Built 2026-12-28. **Independent review 2026-12-28: PASS**, after one must fix
made by the reviewer (section "Independent review" below).

## The one main idea
**The drug does not make resistance. The few cells that were already resistant live through it and take the room the
others leave, and a plasmid can hand resistance on, even to another species.**

Why students struggle, and which wrong ideas this tool is aimed at: Richard, Coley and Tanner 2017 (CBE Life Sci Educ
16:ar55, PMC5589435) tested 484 undergraduates. 73% wrote something inaccurate when asked to explain antibiotic
resistance; 81% agreed that "individual bacteria develop mutations in order to become resistant to an antibiotic and
survive"; 57% agreed that "bacteria develop resistance to antibiotics because of changes within humans"; 37% agreed
that individual bacteria are genetically similar and equally likely to be killed. The three named forms of thinking
behind those (teleology, anthropocentrism, essentialism) are the three wrong answers the tool argues with, by name:
*they change because they need to*, *the drug makes the change*, *the person becomes resistant*, and *they were all
alike and the survivors were lucky*. Gene transfer is unfamiliar as well (PMC9753655, cited in the plan).

## Research (rule 10)
**(a) Opened and used in the cloud browser, 2026-12-27**
1. New Visions Antibiotic Resistance Simulation (simulations.newvisions.org/antibioticresistance.html): stepped five
   generations by hand, dosed with drug A, watched the counts of the eight genotypes.
2. All-Science Sims, Antibiotic Resistance Evolution (all-science-sims.vercel.app): ran it with the antibiotic off and
   then on, read its model notes (logistic growth, mutation-selection balance, a fitness slider).
3. Simorium "Antibiotic resistance: evolution on a plate" could not be opened: its 3D engine failed to load in the
   cloud browser ("The 3D engine could not load"), so only its controls and headings were seen. Not used as a source.

| | (b) Smart, so we use it | (c) Confusing, missing or annoying, so we fix it |
|---|---|---|
| New Visions | Resistant cells are there before any dose; the dish and the count graph move together; three drugs show that resistance is to a drug, not to drugs in general | Mutation is a 2% per division chance that can also *remove* resistance, which is nothing like the real rate and quietly teaches that traits come and go. Nothing dates the mutation, so a student cannot see that it came first. No explanation beside the picture, and no questions |
| All-Science Sims | A clear model note; the resistant fraction is shown; the fitness cost keeps resistant cells rare with no drug | The two groups are smooth numbers that never go below one cell, so nothing is ever rare in a real sense. Mutation has no date either. No plasmids at all (its own notes say so). The picture is dots on a dark field, with no sense of a culture |

**(d) Ours is better because** every resistant lineage carries the hour it started, drawn as a flag on the graph, so
the student can read off when the resistance arose and compare it with the hour the drug went in, at any dose; and
because a donor of another species can bring a plasmid and keep it. (Reviewer, 2026-12-28: the tool does do this, and
the flag is dated and drawn at every setting. What it cannot promise, and no longer claims, is that the flag always
falls *before* the drug: with the drug in from the first hour at the lowest mutation rate a flag can land inside the
band, which is real and is now said in the cause line and in "?".)

Changed after using them: the mutation rate is a real per-division rate with three settings, never a per-cell chance of
gaining or losing resistance; the graph carries the date of each lineage; the drop shows one resistant cell as soon as
one exists, so "rare" is visible without pretending it is common.

## The design
- **Picture:** a drop of the culture under a microscope (canvas, rendered rods that divide) beside the two counts on log
  paper (SVG). Green is an ordinary cell, orange carries resistance, purple is the donor of another species with its
  plasmid ring. The drug shows as violet in the broth. One cause line under it, always read from the model.
- **Before the drug:** drag time; flags on the graph date every resistant lineage; drag "drug in" to any hour; the
  mutation rate is 1 in 10⁶, 10⁸ or 10¹⁰ per division. Put the drug in early enough and nothing is resistant yet, and
  the flask dies out: the drop says "nothing left alive".
- **Dose and course:** the dose (none, half, 8 ×, 300 × what stops the ordinary cells) and a second knob for how long
  the drug is given. Half kills nobody and still enriches the resistant; 8 × clears the ordinary cells and the
  resistant fill the flask; 300 × is above the resistant cells' own limit and the flask is sterile.
- **A plasmid arrives:** 0, 10⁵ or 10⁷ donors, of another species or the same one. The pilus is drawn, the plasmid
  copy crosses, and the donor keeps its own ring. Transfer within a species is faster than between species.
- Behind "?": where resistance comes from (a table), the model, what is simplified, where every number comes from, and
  a plain statement that this is a flask and not advice.

## Test yourself (seeded, no limit)
Eight kinds: How many were resistant before, How often the mutation arises, Two drugs at once (the notes' worked
problem), Which cells grow at this dose, **Why the resistant cells took over** (the misconception question: the three
wrong options are the three documented wrong ideas), A plasmid passes on, Which route moved the gene (DNase and filter),
Resistant or only resting (persisters). In 400 seeds every kind gives at least 30 different problems except the
plasmid one (24 over 8 species pairs, raised from 12 over 4 by the reviewer). `?seed=4242&type=why` opens one. The flask drawn for a "why" question is
the flask the question describes: its seed is chosen so that the first lineage starts at the hour the text gives.

## Model and sources
`microbiology/assets/tools/math/resistance-lab.js`; equations at the top of that file. One closed flask, cells per mL,
stepped every 0.01 h, each group moved by its exact factor over the step.
| Value | Used | From |
|---|---|---|
| Growth and killing | ψmax 0.75, ψmin −4.0, κ 0.75, zMIC 3.4 mg/L (log10 per hour) | Regoes and others 2004, Antimicrob Agents Chemother 48:3670 (PMC521919), Table 1, ampicillin against *E. coli* O18:K1:H7 |
| A resistance mutation | 1 in 10⁸ divisions by default, 10⁶ and 10¹⁰ offered | The course's own notes on bacterial mutation. Krašovec and others 2014 (Nat Commun 5:3742, PMC4007418) show the rate to rifampicin resistance is not fixed: lowering the density can raise it at least threefold. Said on "?" |
| Plasmid transfer | 10⁻¹¹ mL per cell per hour between species, 10⁻⁹ within one | Inside the published spread (Quon and others 2025, Front Microbiomes, report 5 × 10⁻¹⁷ to 5 × 10⁻⁹ for clinical plasmids), at the high end so transfer can be seen in a day. Kosterlitz and others 2022 (PLoS Biol, PMC9352209) is the source for the within-species rate being much the higher of the two |
| 64 × more drug for a resistant cell, 5% slower growth | Chosen for this tool | Said on "?" as chosen, not measured |
| The flask holds 2 × 10⁹ cells per mL | Room is the only limit | As in the Growth Curve Lab, whose top comes from the course's Chapter 6 figure |
Organism: a laboratory strain of *E. coli* in broth. No patient, no dose for a person, no named treatment.

**Stopping early.** The tool shows what its model does and says plainly, in "?" and nowhere else, that whether stopping
a course early makes resistance more likely is contested: reviews report that shorter courses work as well as longer
ones for many common infections and that the evidence tying either length to resistance is thin (for example Johnson,
Heriot and Jamrozik 2026, PMC7619178; Hanretty and Gallagher 2018, PMID 29679383), and that how long to take a medicine
is a question for a doctor. A test fails the build if any file of this tool tells anyone to finish or to stop a course.

## Checks run (2026-12-28)
- Node test (`scripts/test/microbiology-tool-resistance-lab.test.mjs`, 10 tests after the review): the flask stepped again by a separate
  RK4 solver written in the validator (four doses, two course lengths, six times each, within 0.02 on the log scale);
  the mutations before the drug are identical whatever the drug does; a lineage that survives always started before the
  drug; the donor keeps its plasmid; within-species transfer beats cross-species; 300 seeded problems of every kind
  solved again with separate code; the picture of a "why" question matches its text; no advice about medicine.
- The course's own `node scripts/check-microbiology-content.mjs`: this tool passes.
- Browser (Chromium, `/tmp/rl/drive.mjs`): 1440, 1024 by 768, 768, 390, 844 by 390 and 320, light and dark, plus reduced
  motion at 390. Every tab, every setting clicked, keys on the knobs, all eight question kinds answered wrong and then
  right. No console errors, no sideways scroll at any size.
- By eye: shots at 1440, 1024, 844 by 390 and 390 in both themes, beside the Growth Curve Lab's and the MIC Lab's.
- Reviewer, 2026-12-28: the model integrated again by a third solver, all 3 200 seeded problems solved again by
  independent code, both cited papers opened and every number in this brief checked against them, and the whole
  size sweep measured in Chromium rather than judged by eye. See "Independent review".

## Independent review (2026-12-28, by someone who did not build it): PASS

Checked against the whole standard. What the reviewer did, and found:

**The sources, read in full, not taken from the brief.** Richard, Coley and Tanner 2017 (PMC5589435) was opened and
every number in this brief checked against it: 484 undergraduates, 73% producing scientifically inaccurate
explanations, 81% agreeing with the teleological item, 57% with the anthropocentric item, 37% with the essentialist
item, and the three construals named as the paper names them. All correct, and the item wordings are quoted
faithfully. Regoes and others 2004 (PMC521919) was opened: Table 1 gives ampicillin ψmax 0.75 h⁻¹, ψmin −4.0 h⁻¹,
κ 0.75, zMIC 3.4 μg/mL against *E. coli* O18:K1:H7, exactly what the model uses, and the paper states its rates are
the change per hour in log₁₀, so the model's ln 10 factor is right.

**The model, recomputed.** The pharmacodynamic function was evaluated by hand at eleven concentrations and matches
`psi()` to five decimals, with ψ = 0 at the MIC as the paper defines it. The whole flask was then integrated again
by a separate RK4 solver written for this review (step 0.002 h against the tool's 0.01 h Euler-with-exact-factors),
over eleven settings and eight times each. Every group above about 10⁴ cells per mL agrees within 0.05 on the log
scale; the handful of larger gaps are all in groups under 10⁴·¹ in a flask of 2 × 10⁹, where the "below one cell per
mL is gone" floor and the step size part company. Nothing a student can see. The brief's three headline claims hold:
half the stopping amount kills nobody and still lifts the resistant from 5.6 × 10³ to 3.4 × 10⁶; 8 × clears the
ordinary cells and the resistant fill the flask; 300 × leaves the flask sterile by 12 h. The donor's count never
falls by transfer, and transfer within a species beats transfer between species by about sixty fold at 6 h.

**Every answer key.** 3 200 problems (400 seeds × 8 kinds) were regenerated and solved again by independent code
written from the question text alone. **Zero** wrong keys, zero mismatches between a stem and its key, and every
wrong option carries a "why" line. Depth in 400 seeds: already 93 distinct problems, arise 79, two 166, window 45,
why 374, route 281, persist 295, transfer 12.

**Must fix, found and fixed by the reviewer.** The brief asks whether a lineage can start after the drug at half the
stopping amount, and it can — but the tool's words denied it. Sweeping every reachable setting found **45** of them
where the first resistant lineage starts *inside* the drug band; the worst is the headline "Before the drug" tab at
1 in 10¹⁰ with the drug in from 0.0 h, where the first flag lands at 9.7 h, nearly ten hours after the drug. Driven
live, the tool then drew the flag "first resistant cell, 9.7 h" inside the violet band while:
- the cause line said "a copying error at 9.7 h, **with no drug in the flask**",
- "?" said the flag dates each one "**always before any drug**",
- the tour said "The resistant cells were there before it, **whatever hour you choose**".

A picture that contradicts its own caption breaks rule 14, and here it does it on the one claim the tool exists to
make. Fixed: the cause line now says which case it is ("while the drug was in and the cells were still dividing",
with "the drug did not write it, it only cleared the rest"); the "?" row and the tour step were rewritten to the
claim that is actually true and is the stronger one anyway — *the drug cannot reach back and make a cell resistant*.
The validator was widened to the settings that hid this (`at` 0 and 0.2, mutation rate 1 in 10¹⁰) and its one
impossible assertion scoped to `at >= 1`; a new test forbids any file from promising that resistance always predates
the drug, and asserts that the after-the-drug case really is reachable, so the words cannot drift back.

**Smaller fixes made by the reviewer.**
- The key pill overlapped the drop at every narrow width (by 35 px at 390, 30 at 320, 12 at 768, 3 at 844 × 390).
  It is now one row above the drop, as the Growth Curve Lab's key is one row; measured gap is 8 px or more at every
  size, and the desktop sizes are untouched.
- On a phone held sideways the readout was being clipped by the foot of the stage, by 5 px before this round. The
  drop now takes what is left after the key above it and the readout below it, so nothing is cut.
- `transfer` was the one shallow kind, 12 problems over 4 species pairs. Four more Enterobacterales pairs were added
  (24 problems), and the test's floor for that kind raised from 12 to 24.
- `events()` in the model was dead code that returned a count of 1 for every lineage; it now returns what its own
  header says.

**Pressed and found sound.** The donor keeping its plasmid is right in the model, in the cause line and in all three
`transfer` wordings. Transfer across species is offered, drawn, and slower than within a species, as the sources
say. "Lineages never die out by chance" does overstate how surely a new mutant survives — in a real flask most new
lineages are lost to drift in their first few generations — but it does not teach the misconception backwards: the
main idea is when the gene arose, not how many lineages persist, and "?" states the simplification plainly under
"What is simplified". Left as is, and recorded here. No file in this tool tells anyone to take, finish or stop a
medicine; the contested point is marked as contested in "?" with two reviews cited and sent to a doctor, and a test
enforces it.

**Measured, not guessed.** Checked in Chromium at 1440 × 900, 1024 × 768, 768, 390 × 844, 844 × 390, 667 × 375 and
320, light and dark, and with reduced motion on and off, driving every tab, every dose, every mutation rate and all
eight question kinds. **No console errors at any size**, no sideways scroll anywhere, every tab and dose switching
cleanly in both motion settings. The drop is 309 px across at 1440, 251 at 1024, 164 on a phone and 148 on a phone
held sideways. Test yourself follows the owner's navigation map: hints as "Hint 0 of 2", a per-option "why" on a
wrong answer, and a finished card with "Next question" as the one main button and "Try this one again" under it.
The picture at 1440 stands beside the flagship: a lit drop of rendered rods with depth, log paper, no empty bands.

**Should fix, left to the builder (neither blocks).**
1. The end label at the right edge is drawn at the height of the value *at the current time*, not at the end of the
   curve. On first load the green "ordinary" tag floats at 10⁵ at the far right where the green curve is already
   dead, so it names nothing drawn beside it (rule 15). Either move these labels to the current time's x or drop
   them when that group's curve does not reach the right edge.
2. The first-move cue "Drag to let time pass" lands on top of the "first resistant cell, 1.5 h" flag label at 390
   and at 1440, hiding the tool's most important label until the first drag. It clears on that drag, so it is a
   first-impression problem, not a lasting one; it needs a placement call on the shared cue, so it was not changed
   here.

## Builder follow-up (2026-12-28): the reviewer's two should fixes, both done

1. **The end label now names the line that reaches the right edge, at the height it ends.** `ends()` read the value at
   the *current* time, so on first load a green "ordinary" tag floated at 10⁵ at the far right where the green line was
   already dead. It now reads each group at the end of the graph and drops any group that is gone by then, so at every
   size on first load the only label there is "resistant", beside the orange line that does end there (measured at
   1440, 844 × 390 light and dark, 390 with reduced motion and 320: labels `["resistant"]`, with S = 0 and
   E = 1.5 × 10⁹ at 24 h). On the plasmid tab all three lines reach the end and all three keep their names.
2. **The first-visit cue no longer covers the flag.** Its `side` was `up`, which is not one of the kit's four sides
   (`above`, `below`, `left`, `right`), so no transform applied and the bubble hung down and right from the knob,
   straight over "first resistant cell, 1.5 h". It is now `above`, with the anchor kept at least 46 px below the top
   of the plot so the bubble stays on the paper. Measured overlap with the flag label is 0 px² at 1440, 844 × 390
   (light and dark), 390 with reduced motion and 320; it was the label being covered at 390 before.

Nothing the reviewer changed was touched, and the stronger claim it put in ("the drug cannot reach back and make a
cell resistant") is untouched in the cause line, in "?" and in the tour. Reran after the change: the tool's 10 node
tests pass, `node scripts/check-microbiology-content.mjs` reports 0 failing tools, and the full browser sweep
(1440, 1024 × 768, 768, 390, 844 × 390, 320, light and dark, reduced motion, every tab and setting, all eight
question kinds wrong then right) found no console errors and no sideways scroll.

## Open
- Not put beside the Water pollution flagship (its preview page is behind Premium, as the MIC Lab's reviewer found);
  compared with the two neighbouring Microbiology tools instead.
- No real phone, no screen reader program, no students.
- The model follows a lineage as a smooth number once it has started, so no lineage dies out by chance. Said on "?".
  Reviewed 2026-12-28 and kept: see "Pressed and found sound" above.
- The two should fixes above are done; see "Builder follow-up".

## Files
`microbiology/assets/tools/resistance-lab.js`, `.css`, `math/resistance-lab.js` (`MbiMath.resistanceLab`),
`microbiology/data/tools/resistance-lab.json`, `scripts/lib/microbiology-tool-checks/resistance-lab.mjs`,
`scripts/test/microbiology-tool-resistance-lab.test.mjs`, the cover
`assets/covers/tools/microbiology/resistance-lab.svg` with its `index.json` line, and one entry in
`microbiology/data/pages.json`.
