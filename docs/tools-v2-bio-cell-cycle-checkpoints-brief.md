# Tools v2: AP® Biology Cell cycle checkpoints (brief and build notes)

Status file for the v2 rebuild of `bio/tools/cell-cycle-checkpoints.html` (rollout row 87, Premium, group P, wave 11).
Standard: `docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/bio-cell-cycle-checkpoints.md`. Branch `claude/tools-v2-bio4` (built with Signal transduction),
collecting on `claude/tools-v2-all`. NOT merged: waiting for the independent review, with an accuracy check. Decisions
made for the owner are also in `docs/tools-v2-owner-log.md`.

## The one idea
**Checkpoints stop cells that should not divide; a broken brake or a stuck accelerator lets them through.** CED 4.6 and
4.7 (the cell cycle; regulation of the cell cycle). Three tabs, one idea each, all on the same drawn cycle:
"Cyclins" (cyclins rise and fall while the CDKs stay; each full cyclin–CDK opens the next gate), "DNA damage" (p53 holds
damaged cells at the G1 and G2 checkpoints; without it they divide) and "Brakes and accelerators" (growth factor, Rb,
Ras, cyclin D decide whether a cell leaves G1; cancer as a broken brake or a stuck accelerator).

## Research (rule 10)
| Source | Seen how | What it does | What we took |
|---|---|---|---|
| HHMI BioInteractive, The Eukaryotic Cell Cycle and Cancer (LabXchange) | not opened this session (the fetch was not permitted); known from the plan's text | a cycle ring with gates, tap a checkpoint, mutations | the ring with gates, made into a dish whose cells sit in their phase |
| Ohio State, cell cycle regulation and cancer | plan's text only | proto-oncogene against tumor suppressor | the two broken switches: stuck accelerator, broken brake |
| The old tool (origin/main) | read in full | ring of dots, sliders in a panel, graphs, Find the broken checkpoint | the model, the mystery dish and its record ids |

What ours does better: the dish itself is the cycle (each drawn cell is 100 cells of the model, in its phase, held at
its gate, red marked when damaged, blebbing when it dies), so a tap on p53 or Rb is seen as cells piling through a gate,
and the cyclins are drawn inside a cell beside their graph rather than only as curves.

## The design (Explore)
- **Picture:** a culture dish from above (glass rim, medium), split round its rim into G1 (green), S (blue), G2 (violet)
  and M (amber) with G0 in the middle; the sectors are sized to hold the cells, so each phase name carries its hours
  ("G1 9 h"). Gate bars at the G1, G2 and spindle checkpoints, each named along its bar; a gate lifts (green) when open
  and snaps (red) when broken.
- **Cyclins tab:** one cell rides the ring (THE MAIN CONTROL: the knob on the rim, `K.handle`, 0 to 24 h; Watch it plays
  one cycle, slowed through M). Inside it 4 CDK2 and 4 CDK1 (grey) stay; cyclins E (green), A (blue), B (amber) sit in
  them as they rise; the nucleus copies its DNA in S; chromosomes line up and separate in M; the cell pinches in two.
  Beside it (below on a phone) the graph of the three cyclins over 24 h with "CDK always there" and a cursor at the
  cell's hour; the hole of the dish names what is bound ("cyclin B–CDK1, 4 of 4 CDK1"). Gates open from the drawn
  counts: G1 when 4 cyclin E–CDK2 are made, G2 when 4 cyclin B–CDK1, the spindle checkpoint when every chromosome is
  attached (cyclin B is then broken down).
- **DNA damage tab:** the dish (ApBioMath.cellCycle, full growth factor). Controls: the UV lamp's knob (quiet, 0 to 5% of
  cells damaged per hour), p53 on the bench (tap to break or mend, the kit's tap look), the spindle poison vial (tap to
  add or wash out), "Normal cells" when anything is broken. Every change replays the 72 hours (12 h a second); the
  time bar scrubs them. A gauge counts Cells, Damaged DNA and Died from the cells drawn (× 100).
- **Brakes and accelerators tab:** the same dish without damage. THE MAIN CONTROL: the growth factor dropper (0 to 100%,
  gold dots in the medium). Ras and cyclin D (accelerators) and Rb (brake) on the bench, tap to jam or break. Gauge:
  Cells and Resting (G0).
- **Cause line** (`K.cause`), from what is drawn: "UV damages DNA → p53 holds damaged cells → 900 of 6,000 cells
  damaged"; "Rb lost: brake gone → E2F always free → 8,000 cells, still dividing"; on Cyclins "Cyclin B–CDK1 full → G2
  checkpoint opens → Mitosis next". The result pill waits 12 hours. Takeaways after Watch it, one per tab.
- **Opens** on Cyclins at 0.25 h with the cue "Drag the cell round its cycle" (above the knob, once per device). Damage
  opens at 2%/h UV, p53 working, 72 h; Brakes at 0% growth factor, 72 h (every cell resting in G0).
- **Motion only while something happens:** cells glide to their new places, divide (an M cell becomes two G1 cells), die
  (blebs, fade); nothing moves when the clock stands still. Reduced motion: no gliding, a short cross fade, Watch it goes
  to the end.
- Outside the picture: 3 tabs, purpose line, Show me how, time bar (dish tabs), Watch it, cause line.

## Navigation map
| Screen | What is there | Leads to | Back |
|---|---|---|---|
| Explore, tab 1, 2 or 3 | tabs, purpose, Show me how, the dish (with the riding cell and graph on tab 1), time bar, Watch it, cause line | Test yourself; "?"; Show me how (3 steps: the knob, a protein tap, the time bar) | back arrow |
| Test yourself, Predict the cells (opens first; `#practice`, `?seed=`) | dropdown (Predict the cells, Find the broken checkpoint, Questions), the problem's figure (the cycle with the asked cell ringed, or the situation named), parts one at a time with Hint and Show the answer | finished card: Next problem, Try this one again, Full explanation | Explore |
| Test yourself, Find the broken checkpoint (`#find`) | a mystery dish drawn at 24, 36 or 48 h; side panel: the clue table, four answers, Check | finished card: Next dish, Try this dish again | Explore; the dropdown |
| Test yourself, Questions (`#questions`, `#frq`) | five stimulus questions and the mini FRQ, unchanged | | Explore; the dropdown |
| "?" | Show me how; Cyclins: the cyclin–CDK table; dish tabs: the dish now (hours 0 to 72), cells over time, DNA per cell now, the scale; How this model works | | close or Esc |

## Pool sizes (depth rule)
Kind `cc` in `bio/assets/tools/bio-skill-problems.js`; every key recomputed in the validator
(`scripts/lib/apbio-tool-checks/cell-cycle-checkpoints.mjs`, `checkPractice`) by its own rule, never through the solver;
floors enforced by the content check and `scripts/test/apbio-tools-lean4.test.mjs`. 300 draws a context (distinct
problems / distinct answer sets):
- **time** (cells counted by stage under the microscope, or by DNA content; share and minutes or hours in a stage):
  600 / 595 (floors 400 / 400).
- **dna** (12 organisms, 11 named cells, the G1 or the G2 amount given: DNA in pg, chromosomes, chromatids): 228 / 47
  (floors 180 / 40). The answer space is bounded by organism × (1, 1.5 or 2 times G1).
- **arrest** (11 situations: no growth factor, Rb lost, Ras stuck on, too much cyclin D, a spindle poison, cyclin B that
  cannot be broken down, CDK2 or CDK1 blocked, DNA damage with or without p53; two of five questions): 164 / 12 (floors
  80 / 10). Answers counted as (question, keyed option) pairs.
- **gene** (9 genes × 5 changes × 6 tissues; accelerator or brake, toward cancer or not, one copy or both): 191 / 4
  (floors 150 / 4): the four answer sets are the whole space.
- Every choice question has one fixed option list (same count and lengths every time); the key's place changes with the
  situation, and the validator fails a question whose key always sits in one place.
- **Find the broken checkpoint** (ids `cell-cycle-checkpoints:find-<p53|growth|spindle|normal>:a`, kept): four cases with
  drawn variants (UV 1 to 4%/h, growth factor 0 to 100%, Rb, Ras or cyclin D, read at 24, 36 or 48 h), four shuffled
  answers, exactly one fits.
- Questions: unchanged.

## What moved
| Old | Now |
|---|---|
| Tap a checkpoint on the ring to read it | the gates are drawn and named; what each does is the cause line and "?" |
| Growth factor and DNA damage sliders | the dropper (Brakes tab, main control) and the UV lamp knob (Damage tab, quiet) |
| Mutation and drug checkboxes | taps on p53, Rb, Ras, cyclin D and the spindle poison vial on the picture; "Normal cells" |
| Read the dish at (hours) | the time bar and Watch it |
| Graphs over time, DNA content histogram, against growth factor; output to plot | "?" (cells over time, DNA per cell now, the dish's table); the against-growth-factor graph dropped |
| Run one trial, run a series, clear runs, runs table | dropped (Explore records nothing) |
| Find the broken checkpoint (tap a gate, then the fault) | Test yourself, one question with four answers, same ids |
| Questions, stimulus, mini FRQ | Test yourself, unchanged |

## Decisions made for the owner
1. Three tabs on one drawn cycle: Cyclins, DNA damage, Brakes and accelerators (the plan had two; the owner's bar asks
   for cyclins and CDKs rising and falling).
2. The cyclin levels are a teaching model (order and rise and fall, not measured amounts), said in "?".
3. The dish's sectors are sized to hold the cells, not by hours; the hours are written by each name.
4. One drawn cell per 100 cells of the model; every count on the picture is the drawn cells × 100.
5. Find the broken checkpoint asks one question with four answers (the old two-step accepted G1 or G2 for a lost p53).
6. A new practice part, Predict the cells (four asks), opens Test yourself.
7. The runs table and the against-growth-factor graph are dropped.

## Build notes
- Files: `bio/assets/tools/cell-cycle-checkpoints.js` and `.css`; data `explore` and `practice` blocks (intro and "How this
  model works" updated); `"kit2": true` in `bio/data/pages.json`; `scripts/build-apbio.mjs` loads `bio-skill-problems.js`
  on this page (additive).
- The dish: `Dish()` reconciles the drawn cells to the model's counts at the clock's half hour (a cell keeps its element
  as it moves forward round the cycle; an M cell becomes two G1 cells; a held damaged cell left over when deaths rise
  dies with blebs; others fade).
- Sweep (kept): `node scripts/tools-v2/bio-cell-cycle-sweep.mjs <width> [--shots dir] [--perf]` on the shared runner. 17
  states a theme (six cyclin times, five damage states, six brake states), first visit, three Test yourself hashes.
  Agree probe: every kind of drawn cell (phase, held, damaged) equals the model's count / 100, the elements on the page
  too, the gauge and the cause line's numbers equal the drawn cells × 100; on Cyclins the cyclins in the drawn CDKs equal
  the model's counts, the gates open exactly when their cyclin–CDK is full, the graph's cursor sits at the cell's hour.
- Verified 2026-12-23: sweep 0 failures at 390 and 1440, light and dark (992 checks a width); perf (CPU × 4, other agents
  running) 390: median 16.7 ms, p95 33 ms; 1440: median 16.7 ms, p95 50 ms; apbio tool tests (51 pass with the new
  lean 4 file); content check; `build-apbio --check`; `check-site`; `check-weight`; `check-legibility` on the page;
  `check-tool-use` with a local list (frame v2, four events, none under automation).
- Test hooks: `window.__cc`.

## Weak spots (for the reviewer)
- The research sources in the plan could not be opened this session; the design follows the plan and the old tool.
- Cells are small on a phone when the dish is crowded (101 drawn with too much cyclin D at 72 h).
- The p53 and spindle poison controls sit on a bench beside the dish, not at the gates; the gate bars change instead.
- Without p53 the G2 gate is drawn shut: the model still holds damaged cells there briefly (half leave each hour), so a
  few held cells can still show there.
- The practice figure for the gene and arrest asks is the cycle with the situation named, not a drawing of the gene.
- With a spindle poison and damage, held cells in M are split into damaged and undamaged in proportion (the model does
  not report the held ones' damage on their own).

## Review fixes (2026-12-23)
Review: `docs/tools-v2-reviews/bio4-review-2026-12-23.md` (BLOCK, six must fixes). Every must and should fix for this
tool is done; owner log rows dated 2026-12-23 ("Review bio4").
- **Must fix 1.** The Predict the cells figure names the phases without Explore's hours (`phaseLabels(g, fs, true)`), so
  a time problem's own cycle (an onion root tip's 24 h, a 7.6 h S phase) is never contradicted by "M ½ h" or "S 10 h".
  Explore and Find the broken checkpoint keep their hours.
- **Must fix 5.** The gene sentence puts the copy before the change ("In one of its two copies of the Ras gene, a cell
  in the breast has ..."); a deletion reads "has lost one of its two copies of the p53 gene to a deletion"; gene
  amplification is worded on its own ("the Ras gene has been copied many times over, so the cell makes far more of the
  normal protein") and asks no copies question (it is not a change in one copy). The validator fails a broken sentence
  and expects no copies part for amplification. Answer sets for `gene`: 5 (was 4).
- **Should fixes.** 1: the apoptosis question asks about "a damaged cell" (without p53 it is not held). 2: a lost or
  disabled accelerator copy keys "No: it does not push the cell to divide" (the explanation says one working copy may
  leave the cell hardly changed); cyclin D's gain reads "a mutation that stops the protein from being broken down, so it
  builds up in the cell". 5: the DNA slip about cytokinesis shows only for copied DNA; G0, G1 and a held G1 cell get
  "it holds the G1 amount", a daughter cell "each daughter holds as much as a G1 cell"; "In humans, 2n = 46" (plural
  names). 6: Show me how's last step on Cyclins points at Watch it and says so (the time bar is hidden there). 9 (phone):
  the riding cell is drawn over the gate names, a name fades while the cell passes over it, and the cell is a little
  bigger (0.47 of the ring's width); the first visit starts at 2 h (off the spindle checkpoint bar); on Brakes the growth
  factor dropper is on the right over the wide G1 sector, "G1 9 h" sits low on its sector, and "Normal cells" is at the
  top left, so G2 is clear.
- **Tests and sweep.** `scripts/test/apbio-tools-lean4.test.mjs`: must fix 1 runs `phaseLabels` from the page's own
  source both ways and checks the practice figure calls it bare; must fix 5 draws every gene × change and checks the
  sentence. The cell cycle sweep opens `?seed=7#practice` (a squash) and `?seed=9#practice` (a DNA stain) and fails any
  hours on the figure. 1,008 checks a width, 0 failures at 390 and 1440, light and dark.
- Pool sizes after the fixes (300 draws a context): time 600 / 595, dna 228 / 47, arrest 164 / 12, gene 191 / 5.
