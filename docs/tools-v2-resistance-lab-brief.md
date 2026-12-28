# Tools v2: Microbiology Resistance Lab (brief and build notes)

Status file for `microbiology/tools/resistance-lab.html` (topic `antibiotic-resistance`; also listed under
`horizontal-gene-transfer` and `bacterial-mutation`; Premium). Standard: `docs/tools-v2-standard.md`. Nearest
neighbours, read before building: `docs/tools-v2-growth-curve-lab-brief.md`, `docs/tools-v2-mic-lab-brief.md`,
`docs/tools-v2-unknown-lab-brief.md`. Built 2026-12-28, waiting for the independent review.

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

**(d) Ours is better because** every resistant lineage carries the hour it started, drawn as a flag on the graph, so the
student can read off that the resistance was there before the drug at any dose and at any hour they choose, and because
a donor of another species can bring a plasmid and keep it.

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
plasmid one (12 wordings over 4 species pairs). `?seed=4242&type=why` opens one. The flask drawn for a "why" question is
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
- Node test (`scripts/test/microbiology-tool-resistance-lab.test.mjs`, 9 tests): the flask stepped again by a separate
  RK4 solver written in the validator (four doses, two course lengths, six times each, within 0.02 on the log scale);
  the mutations before the drug are identical whatever the drug does; a lineage that survives always started before the
  drug; the donor keeps its plasmid; within-species transfer beats cross-species; 300 seeded problems of every kind
  solved again with separate code; the picture of a "why" question matches its text; no advice about medicine.
- The course's own `node scripts/check-microbiology-content.mjs`: this tool passes.
- Browser (Chromium, `/tmp/rl/drive.mjs`): 1440, 1024 by 768, 768, 390, 844 by 390 and 320, light and dark, plus reduced
  motion at 390. Every tab, every setting clicked, keys on the knobs, all eight question kinds answered wrong and then
  right. No console errors, no sideways scroll at any size.
- By eye: shots at 1440, 1024, 844 by 390 and 390 in both themes, beside the Growth Curve Lab's and the MIC Lab's.

## Open
- Not put beside the Water pollution flagship (its preview page is behind Premium, as the MIC Lab's reviewer found);
  compared with the two neighbouring Microbiology tools instead.
- No real phone, no screen reader program, no students.
- On a phone held sideways the stage shrinks to fit the screen, so the drop is small (about 55 px across).
- The key card's pill overlaps the rim of the drop at narrow widths.
- The model follows a lineage as a smooth number once it has started, so no lineage dies out by chance. Said on "?".
- A new lineage can still start after the drug goes in at half the stopping amount, because the cells are still
  dividing then. That is real, and the cause line names it, but a reviewer should look at whether it reads clearly.

## Files
`microbiology/assets/tools/resistance-lab.js`, `.css`, `math/resistance-lab.js` (`MbiMath.resistanceLab`),
`microbiology/data/tools/resistance-lab.json`, `scripts/lib/microbiology-tool-checks/resistance-lab.mjs`,
`scripts/test/microbiology-tool-resistance-lab.test.mjs`, the cover
`assets/covers/tools/microbiology/resistance-lab.svg` with its `index.json` line, and one entry in
`microbiology/data/pages.json`.
