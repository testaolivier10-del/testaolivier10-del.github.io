# Tools v2: AP® Biology Signal transduction and amplification (brief and build notes)

Status file for the v2 rebuild of `bio/tools/signal-transduction-amplification.html` (rollout row 88, Premium, group P,
wave 11). Standard: `docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/bio-signal-transduction-amplification.md`. Branch `claude/tools-v2-bio4` (built with Cell cycle
checkpoints), collecting on `claude/tools-v2-all`. NOT merged: waiting for the independent review, with an accuracy
check. Decisions made for the owner are also in `docs/tools-v2-owner-log.md`.

## The one idea
**One hormone signal is multiplied at every enzyme step into a flood of glucose, and every step has its own off
switch.** CED 4.2 and 4.3 (signal transduction; changes in signal transduction pathways). Two tabs, one idea each:
"Amplify" (the epinephrine dose and the cascade it sets off) and "Switch off" (washout, GTP breakdown, phosphodiesterase,
phosphatases; drugs and toxins that jam a step).

## Research (rule 10)
| Source | Seen how | What it does | What we took |
|---|---|---|---|
| dmccreary, Biology Simulations, cAMP signaling cascade | not opened this session (the fetch was not permitted); plan's text only | step by step counts down the cascade | counts per step, the widening down the rows |
| Lodish, signal amplification in the cAMP PKA pathway | plan's text only | the textbook numbers per step | order of magnitude per step; the model keeps its own numbers |
| Cooper, animation 17.3 Signal amplification | plan's text only | membrane to cytoplasm drawing | the membrane band with receptors and cyclases in it |
| The old tool (origin/main) | read in full | the cascade in rows, play 0 to 300 s, drug taps, graphs | the model, the drugs, the questions |

What ours does better: every row is drawn as its molecules at a fixed scale, written on the row, so the count on the
right is always the lit molecules times that scale; between rows "× 1,000" divides the counts shown, only where an
enzyme multiplies the signal, so the student sees which steps amplify and which only pass the signal on.

## The design (Explore)
- **Picture:** the edge of a liver cell under a capillary: blood with red cells and epinephrine (orange); the plasma
  membrane drawn as a lipid bilayer (a tiled pattern) with 10 receptors (purple, each 100) and 10 adenylyl cyclases
  (teal, each 500) side by side in it; 25 G proteins on its inner face (each 2,000; on: blue α with gold GTP); then rows
  of cAMP (the second messenger, each 100,000, or 1,000,000 for a run where it would not fit), 20 PKA (each 1,000; on:
  the catalytic parts freed), 20 phosphorylase kinase (each 10,000) and 20 glycogen phosphorylase (each 100,000; on:
  green with a red phosphate), and glycogen shedding glucose that leaves the cell (each 200,000 a second). Two
  phosphodiesterases (PDE) sit at the end of the cAMP row. Which molecules light first is a fixed shuffle, so a row never
  reads as a bar.
- **Labels:** a line over each row: its name, its scale ("each drawn = 2,000"; "each 2,000" on a phone), the count (the
  model's, three significant figures) and, for an enzyme step, "× 29", "× 1,000", "× 4.0" (this row's count over the row
  above, from the counts shown; hidden after a washout, when the rows lag one another).
- **Amplify tab:** THE MAIN CONTROL: the dropper knob on the capillary (0, 1, 2, 5, 10, 20, 50, 100, 200 nM). Every change
  plays the 300 seconds from a resting cell (40 s a second); the time bar scrubs them; Watch it replays.
- **Switch off tab:** the same cell at 10 nM. THE MAIN CONTROL: Wash out on the capillary (a labelled button): the
  epinephrine is gone at 120 s and the clock plays to 300 s, the rows emptying from the top; "Add it back" undoes it.
  Quiet taps (the kit's tap look) on the receptors (an antagonist), the G proteins (normal, locked on like cholera toxin,
  locked off), the PDE (an inhibitor) and PKA (an inhibitor); each change replays from 0; "No drugs" clears them. A drug
  is named in red on its row.
- **Cause line**, from the counts shown: "500 receptors bound → 2,090,000 cAMP → 3,430,000 glucose a second"; after a
  washout "Epinephrine washed out → It leaves the receptors → G proteins break down GTP", then "G proteins off → PDE
  breaks cAMP down → …", then "cAMP gone: PKA off → Phosphatases switch enzymes off → …". Takeaways after Watch it.
- **Opens** on Amplify at 10 nM, 300 s, cue "Drag the epinephrine dropper" (below the knob, inside the blood, once per
  device).
- **Motion:** molecules switch on and off with a short fade; glucose travels out while it is released; epinephrine fades
  in and out with the dose. The blood cells stand still (moving them cost a frame budget and taught nothing). Reduced
  motion: no travelling glucose, a short cross fade, Watch it goes to the end.
- Outside the picture: 2 tabs, purpose line, Show me how, time bar, Watch it, cause line.

## Navigation map
| Screen | What is there | Leads to | Back |
|---|---|---|---|
| Explore, tab 1 or 2 | tabs, purpose, Show me how, the cell, time bar, Watch it, cause line | Test yourself; "?"; Show me how (3 steps: the dropper, Wash out, the time bar) | back arrow |
| Test yourself, Follow the signal (opens first; `#practice`, `?seed=`) | dropdown (Follow the signal, Questions), the cascade drawn as a column of named steps with the problem's numbers or the drug marked, parts with Hint and Show the answer | finished card: Next problem, Try this one again, Full explanation | Explore |
| Test yourself, Questions (`#questions`, `#frq`) | the five stimulus questions and the mini FRQ, unchanged | | Explore; the dropdown |
| "?" | Show me how; the cell now (each step's count and scale); glucose over 300 s; four doses; the note on scales; How this model works | | close or Esc |

## Pool sizes (depth rule)
Kind `sig` in `bio/assets/tools/bio-skill-problems.js`; keys recomputed in the validator
(`scripts/lib/apbio-tool-checks/signal-transduction-amplification.mjs`, `checkPractice`): amp from the numbers printed in
the problem (each must be printed), drug and off from the validator's own runs of ApBioMath.signal with the class
borders written out again; a ratio near a border fails. 300 draws a context (distinct problems / distinct answer sets):
- **amp** (epinephrine or glucagon in a liver cell, epinephrine in a fat cell, an odor in a smell neuron, PKA to glucose,
  one photon in a rod cell; how many at a step): 285 / 244 (floors 250 / 200).
- **drug** (8 named drugs, toxins and mutant G proteins × 7 doses × 3 times, two of five quantities, higher / about the
  same / lower): 268 / 33 (floors 200 / 20), answers counted as (quantity, keyed option) pairs; a quantity whose ratio
  sits between the classes is never asked.
- **off** (washout at 120 s with or without a drug, 7 doses, 8 times after; how much of glucose release's rise is left,
  and what switches a named step off in a normal cell): 269 / 12 (floors 200 / 10); 12 is the whole answer space.
- Fixed option lists for every choice question; the validator fails a question whose key always sits in one place.
- Questions: unchanged (ids `signal-transduction-amplification:liver:1` to `5`, stimulus `sig-s1`, mini FRQ). The old
  tool had no other drill.

## What moved
| Old | Now |
|---|---|
| Epinephrine slider | the dropper on the capillary (Amplify, main control) |
| Washout time slider | Wash out at 120 s (Switch off, main control); the exact washout time is fixed |
| Play 0 to 300 s, read time slider | the time bar and Watch it |
| Tap a stage to focus it; step to plot | every row shows its count all the time |
| G protein select, antagonist / PDE / PKA checkboxes | quiet taps on the receptors, G proteins, PDE and PKA (Switch off) |
| Graphs over time and against dose | "?" (glucose over time, a four dose table) |
| Run one trial, run a series, clear runs (with scatter) | dropped (Explore records nothing); "How this model works" no longer mentions scatter |
| Questions, stimulus, mini FRQ | Test yourself, unchanged |

## Decisions made for the owner
1. Each row has its own fixed scale written on it (receptors 100, cyclase 500, G proteins 2,000, cAMP 100,000, PKA 1,000,
   phosphorylase kinase 10,000, phosphorylase 100,000, glucose 200,000 a second); cAMP's goes to 1,000,000 for a run
   that would not fit (a blocked PDE or a G protein locked on).
2. "× N" between rows only where an enzyme multiplies the signal (binding steps carry none); hidden after a washout.
3. Washout is fixed at 120 s (the old slider's default); the student chooses when to press it, not the time.
4. Drugs only in Switch off; Amplify holds the dose alone.
5. A new practice part, Follow the signal (three asks), opens Test yourself.
6. The blood cells do not drift (performance; no teaching value).
7. The runs table and trial scatter are dropped.

## Build notes
- Files: `bio/assets/tools/signal-transduction-amplification.js` and `.css`; data `explore` and `practice` blocks ("How
  this model works" updated); `"kit2": true`; the page loads `bio-skill-problems.js`. The moving layer (glucose,
  epinephrine) is a second svg over the first, so the cell is not painted again each frame.
- Sweep (kept): `node scripts/tools-v2/bio-signal-sweep.mjs <width> [--shots dir] [--perf]` on the shared runner. 16
  states a theme (seven Amplify, nine Switch off), first visit, two Test yourself hashes. Agree probe: every row's lit
  molecules equal the model's count over the row's scale at the clock's second, every count equals the model's (three
  significant figures), the glucose travelling equals the glucose row's drawn number, the "×" chips equal the ratio of
  the counts shown, the cause line's numbers equal the counts shown.
- Verified 2026-12-23: sweep 0 failures at 390 and 1440, light and dark (992 checks a width); perf (CPU × 4, two cores
  shared with other agents' sweeps, so noisy): 390 median 16.7 ms, p95 33 to 50 ms; 1440 median 16.7 to 33 ms, p95 50 to
  67 ms over repeated runs; apbio tool tests; content check; `build-apbio --check`; `check-site`; `check-weight`;
  `check-legibility`; `check-tool-use` with a local list (frame v2, four events, none under automation).
- Test hooks: `window.__sg`.

## Weak spots (for the reviewer)
- The research sources in the plan could not be opened this session.
- Perf at 1440 during a replay sits at the edge of the budget on this shared machine (every row changes on every frame
  while the 300 s play at 40 s a second); a quiet machine should confirm.
- At rest the model has basal activity (100 active G proteins, 24,800 cAMP, 1,540 glucose a second): rows show 0 drawn
  for those (they round below one molecule) while the counts show the basal numbers.
- Epinephrine in the blood is a saturating picture (up to 16 molecules), not a count; the knob's tag gives the dose.
- The "× N" ratios are of counts, not per-molecule rates (each receptor keeps about 29 G proteins on; each cyclase holds
  about 1,000 cAMP against phosphodiesterase); the note in "?" says they divide each row's count by the row above.

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/bio4-review-2026-12-23.md` (BLOCK, six must fixes). Every must and should fix for this
tool is done; owner log rows dated 2026-12-23 ("Review bio4").
- **Must fix 2 (off, "left").** The practice figure for an off problem is now the model's glucose release after the
  washout: the share of the rise still above resting, 0 to 180 s (`ApBioProblems.sigLeftCurve`, capped at 100%), with
  dashed lines at half and a twentieth, the y axis in two linear pieces (0 to 10% on the lower 30%, so 3% and 7% sit
  clearly either side of 5%), and the asked time marked on the curve. The question reads "Read the curve: ..."; the keys
  are still read from the model, from the same numbers the curve draws (the validator checks the curve gives the key).
  Steps print "x% of the rise is left" capped at 100% (should fix 4).
- **Must fix 3.** Cholera toxin: "An hour beforehand, the cells (in the second dish) were treated with cholera toxin, ...";
  keys unchanged. Needs-author `sig-v2-practice-drugs` records why (GM1 on hepatocytes; 15 to 60 min lag).
- **Must fix 4.** A mutant G protein is made by the cells: "In place of the normal G protein, the cells make ...", in
  both the drug and the off ask (the off ask used to add it "together with" the hormone).
- **Must fix 6 (layout).** The dose knob sits lower (y 60 on a phone, 62 wide) so its tag is inside the picture; the
  blood is taller on a phone (124); the blood's two labels ride on top of the moving layer with a dark outline, the
  knob's track starts to their right and no epinephrine molecule is placed over them. A sweep check covers it (below).
- **Should fixes.** 3: a drug given from the start says so before its name ("From the start, the second dish also gets
  ..."); quantity labels are whole phrases ("Glucose released per second"). 7: the membrane's two labels are two texts,
  the second placed past the widest the first can be; the labels sit 8 to 12 px clear of the receptors' epinephrine; the
  receptor tap moved to the right of the membrane (its hand no longer lands on "Adenylyl cyclase"); the antagonist's red
  name is on the receptors' label line. 8: unlit G proteins, PKA and both kinases are drawn faint (opacity 0.4); a lit
  PKA's freed parts move 5 px. 10: the practice column's pills take the width their names need, text centred in them.
  11 and 12: needs-author `sig-v2-pka-pde4` and `sig-v2-glucose-1-phosphate`; "How this model works", the `amp` text and
  the practice figure say glucose 1-phosphate, then glucose.
- **Replay speed (owner budget 50 ms p95 at 1440).** The review measured median 33.3, p95 50.1 ms. Causes found with a
  CPU profile: every count written by replacing its text node fired the studio's observers of added nodes (Enlarge's
  `hasPic`, chips, tidy), each measuring the page, on every frame; the kit's clock name did the same; the cause line was
  rebuilt as HTML each frame; every molecule's colour fade ran on each change. Fixes (no kit or studio file touched):
  counts, chips and cause chips change their text node's value (`setTxt`); the clock name and the cause line are
  written at most about 7 times a second while playing (at once when paused); rows whose drawn count did not change are
  not touched (rank arrays in place of `indexOf`); the back (blood, bilayer pattern, glycogen) is its own composited
  layer; no colour fades while playing. Measured (`node scripts/tools-v2/bio-signal-sweep.mjs 1440 --perf`, CPU × 4,
  50 nM, two cores shared with other agents, load 3 to 3.7): median 16.7 ms, p95 33.4 ms in three runs; 390: median
  16.7, p95 16.8. Main-thread CPU per frame from a trace: median 10.0, p95 31.5 ms (the old code at a similar load:
  median 39.5, p95 84.1).
- **Tests and sweep.** `scripts/test/apbio-tools-lean4.test.mjs` has one test per content must fix (2 to 4 here: the
  curve gives every off key; cholera toxin always pretreated with keys unchanged; mutant proteins made by the cells and
  no swallowed "from the start"). The sweep's agree probe adds the must fix 6 checks (the dose tag inside the picture;
  the blood labels whole, on top and clear of the knob, its track, every epinephrine molecule shown and the Wash out
  buttons; no tap target on a row's words by more than 4 px) and two practice checks (`?seed=2#practice` and
  `?seed=5#practice`: a curve, two guide lines, the mark on the asked time, the question asking that time). 1,200
  checks a width, 0 failures at 390 and 1440, light and dark.
- Pool sizes after the fixes (300 draws a context): amp 285 / 244, drug 268 / 33, off 269 / 12 (unchanged).
