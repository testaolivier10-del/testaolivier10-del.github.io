# Tools v2: AP® Biology Lac and trp operons (brief and build notes)

Status file for the v2 rebuild of `bio/tools/operons.html` (rollout row 46, Premium, group P, wave 11). Standard:
`docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process); plan: `docs/tools-v2-plans/bio-operons.md`.
Branch `claude/tools-v2-bio-lean2` (built with Meiosis), collecting on `claude/tools-v2-all`. NOT merged: waiting for the
independent review, with an accuracy check. Decisions made for the owner are also in `docs/tools-v2-owner-log.md`.

## The one idea
**What is in the medium decides whether the repressor sits on the operator.** CED 6.5. Two tabs, one idea each: "Lac
operon" (lactose, as allolactose, pulls the repressor off; glucose keeps CAP away: inducible) and "Trp operon"
(tryptophan puts the repressor on: repressible).

## Research (rule 10)
| Source | Seen how | What it does | What we took |
|---|---|---|---|
| bio-sims LacOp tutorial | page read as text | sugars and mutations set in tabs, then "Run Pathway & Make Graph" gives a time course; CAP and plasmid (merodiploid) tabs | the time course after a change, read minute by minute; mutants as a puzzle (Which mutant?) |
| LabXchange, Prokaryotic Gene Regulation | landing page read as text only (mechanics not described) | lac operon activity with questions | nothing claimed |
| PhET Gene Expression Essentials | known only | RNA polymerase drawn moving along DNA, mRNA growing | polymerase running along the genes trailing new mRNA |

What ours does better: one tap on a jar changes the medium, and the cell answers on the same picture: the repressor
and CAP move, polymerase runs or stops, and the mRNA and enzyme counts follow the model's time course.

## The design (Explore)
- **Picture:** the medium (a blue band) with jars at its edge; an E. coli cell below (outer membrane, wall, inner
  membrane, cytoplasm); the DNA as a double helix across the cell with lacI (trpR), the CAP site, promoter, operator
  and genes coloured on it and named under it (on a phone lacI sits on a short stretch above, "… the same DNA").
  Proteins drawn as blobs with their names inside: repressor (purple; allolactose or tryptophan drawn on it when bound),
  CAP (teal, two cAMP on it without glucose), RNA polymerase (slate) that runs along the genes trailing new mRNA. mRNA
  ribbons (green) and enzymes (gold clusters) float in the cell, one per 10 units of the model's level. A small gauge
  keys them and shows each count as a bar.
- **Main control:** tap a jar (Lactose, Glucose; Tryptophan) to pour its molecules in; tap again to rinse them out.
  Every change starts a clock at 0 min: the repressor and CAP move within 1.5 min, then the drawn counts follow the time
  course (mRNA within minutes, the stable enzyme over two hours, diluted by growth). It plays at 16 min a second.
- **Quiet second control:** tap a gene or the operator on the DNA to break it (lacI → lacI⁻ → lacIˢ → lacI; O → Oᶜ;
  lacZ → lacZ⁻; trpR → trpR⁻; trp O → Oᶜ): a red jagged mark and the name changes; "Normal genes" (on the picture)
  mends all. A gene change is a change at 0 min too.
- **Time bar** (minutes since the last change, 0 to 120, named "20 min after lactose went in") and **Watch it** (shown
  once there is a change).
- **Cause line:** "Allolactose lifts repressor → CAP helps polymerase → Lots of mRNA"; "No lactose: repressor on operator
  → Polymerase blocked → Almost no mRNA"; trp: "Tryptophan activates repressor → Polymerase blocked → Almost no mRNA".
  The result pill is read from the ribbons drawn (rising, falling, lots, a little, almost none); while the proteins
  move it says only that. Takeaway after Watch it: "Lac is switched on by its sugar; trp is switched off by its product."
- **Opens** with no sugar in the medium (lac) and no tryptophan (trp), settled. Cue: "Tap the lactose jar".
- **Motion only while something happens:** only the running polymerases move when nothing changes; reduced motion stops
  them and shows each new state behind a short cross fade.

## Navigation map
| Screen | What is there | Leads to | Back |
|---|---|---|---|
| Explore, tab 1 or 2 | tabs, purpose, Show me how, the cell with jars and DNA, time bar, Watch it, cause line | Test yourself; "?"; tour (jar, gene, time bar) | back arrow |
| Test yourself, Predict the cell (opens first; `#practice`, `?seed=`) | dropdown (New numbers, Which mutant?, Questions), the strain's DNA and medium drawn, four parts (lac) or two (trp), Hint | finished card: Next problem, Try this one again, Full explanation (the picture then shows repressor, CAP and mRNA) | Explore |
| Test yourself, Which mutant? (`#mutant`) | flasks of strain X in two to four media with mRNA ribbons and enzymes drawn; side panel: the levels table, options, Check | finished card: Next strain, Try this strain again | Explore; the dropdown |
| Test yourself, Questions (`#questions`, `#frq`) | five stimulus questions and the mini FRQ, unchanged | | Explore; the dropdown |
| "?" | Show me how; this cell's steady levels; the last change's time course (plot and table); every strain in every medium; the model's notes; going further (cis and trans) | | close or Esc |

## Pool sizes (depth rule)
- **Predict the cell** (kind `op` in `bio-skill-problems.js`, answers from ApBioMath.operon.state, keys recomputed from
  the rules in the validator's `checkPractice`): every lac genotype (lacI⁺/⁻/ˢ, O⁺/ᶜ, lacZ⁺/⁻: 12) in four media = 48
  situations, every trp genotype (4) in two media = 8; lac weighted 2:1. Distinct answer sets: lac 6, trp 2. This is the
  whole state space of the model (the concept has few states); the validator fails if any situation is unreachable.
- **Which mutant?** (ids `operons:mutant-<id>:a`; the old eight ids kept, double mutants new, e.g. `mutant-lacIs-Oc`):
  16 hidden genotypes (single mutants and wild type three times as likely) × the media shown (any two to four of the
  four lac media; both trp) × option sets drawn from the other data classes, so hundreds of distinct problems; options
  are always one per data class on the media shown (a level differs by at least 5 units), so exactly one fits. Answer
  classes by data: five lac, two trp (plus the trp super-repressor distractor).
- Questions: unchanged.

## What moved
| Old | Now |
|---|---|
| lac / trp / merodiploid radio | two tabs; the merodiploid only as "Going further" text in "?" |
| Medium chips and "Before 0 min the cells grew with" | jars on the picture; "before" is whatever was there before the last tap |
| Gene selects and taps | quiet taps on the DNA, "Normal genes" |
| Time course graph, every medium graph, read the cells at, steady state level | the time bar; "?" (time course plot and table, every strain in every medium) |
| Run one trial, run every medium, clear runs | "?" tables; the runs table dropped |
| Which mutant is this?, `#mutant`, ids | Test yourself, generated, same ids |
| Questions, stimulus, mini FRQ, Going further | Test yourself unchanged; Going further in "?" |

## Decisions made for the owner
1. Jars as the main control, gene breaks quiet, "Normal genes" to mend.
2. The time bar measures minutes since the last change (0 to 120).
3. Graphs, trial runs and the merodiploid mode to "?"; the runs table dropped.
4. Which mutant? generated with exactly one fitting option (the old quiz accepted two answers for lacI⁻ / Oᶜ).
5. A new practice part, Predict the cell.
6. No decorative wobble; only real motion.

## Build notes
- Files: `bio/assets/tools/operons.js` and `.css`; data `explore` and `practice` blocks (intro rewritten); `"kit2": true`;
  the page loads `bio-skill-problems.js`. The time course in Explore uses the model's own equations started from the
  levels at the moment of the change (so a second change mid course is smooth); "?" and the questions use
  ApBioMath.operon.course unchanged.
- Sweep (kept): `node scripts/tools-v2/bio-operons-sweep.mjs <width> [--shots dir] [--perf]`. 12 states per theme (lac
  settled, lactose at 1, 10 and 120 min, glucose, lacI⁻, lacIˢ, Oᶜ, lacZ⁻, trp settled, tryptophan, trpR⁻); first visit;
  three Test yourself hashes. Agree probe: drawn ribbons and enzymes equal the time course's counts, the gauge bars equal
  the drawn counts, a settled repressor is on the operator exactly when the model blocks it, the cause line's "blocked"
  and mRNA words match the drawing.
- Verified 2026-12-21: sweep 0 failures at all ten widths, light and dark (520 checks a width); perf (CPU × 4, other
  agents running) 390: median 16.7 ms, p95 33 ms; 1440: median 16.7 ms, p95 50 ms; apbio tests; content check;
  `build-apbio --check`; `check-site`; `check-weight`; `check-legibility`; `check-tool-use` with a local list.
- Test hooks: `window.__op`.

## Weak spots (for the reviewer)
- On a 360 px phone the promoter and operator are drawn wider than real (schematic) so their names and the proteins'
  names fit; the repressor overlaps the polymerase a little when it blocks it (on purpose, it reads as "in the way").
- The basal leak (1 unit) draws no ribbon; the cause line says "Almost no mRNA" and "?" explains the leak.
- Predict the cell has only 56 situations (the model's whole space); repeats come sooner in the trp kind.
- lacZ⁻ cells still "see" allolactose (model simplification, logged as operons-v2-picture).
- Which mutant?'s flasks are small on a phone; the table in the side panel carries the numbers.

## Review fixes (2026-12-22)

Review: `docs/tools-v2-reviews/bio-lean2-review-2026-12-22.md`.
- Must fix 3: `whyOf` uses `why.OcToo` / `why.trpOcToo` ("the operator could not be bound by a repressor either")
  when the strain makes no repressor; Oᶜ alone keeps its old line. Test: `apbio-tools-lean2.test.mjs`.
- Must fix 4: every lacZ⁻ Predict the cell problem states "As in most textbook problems, assume lactose still gives
  allolactose in this strain (real lacZ⁻ cells need a lab inducer such as IPTG …)", and the Which mutant? caption adds
  `why.Zassume` when a lacZ⁻ strain is the answer or an option. The validator fails a lacZ⁻ problem without it.
- Should fixes: dropdown reads "Predict the cell" (shared `pickLabel` option); `genOp` paragraphs balanced; "Going
  further" no longer names a mode that is gone; at 390 the promoter and operator are wider (polymerase 82 wide) so RNA
  polymerase and the repressor no longer overlap, and Normal genes sits above the gauge; dark DNA parts brighter with a
  stronger edge; cause line "mRNA but no new enzyme"; the clock's words change every minute (only the bar is
  throttled); the Which mutant? fieldset keeps its bottom border above Check; "CAP site" named under its stretch on
  wide screens (too narrow on a phone).
- Depth (owner: every kind deep). Three new contexts, old ids (`op-lac`, `op-lac2`, `op-trp`) and step keys kept:
  `op-lac-time` and `op-trp-time` (ask `time`: wild-type cells settled, then lactose added, moved from glucose to
  lactose, lactose taken away, glucose added; trp taken away or added; at 1, 2, 4, 10, 20, 40 or 80 min: is the
  repressor on, how far mRNA and enzyme have moved, and for a fall the percent left with no new synthesis) and
  `op-lac-cap` (ask `cap`: crp⁻ or cya⁻ with lacI⁺ or ⁻ and lacZ⁺ or ⁻, cAMP added in some media without glucose).
  `ApBioMath.operon.state` gets optional `crp`, `cya`, `camp` fields (no change without them). Graded tryptophan levels
  were not added: the model is on or off and leaves attenuation out (`operons-trp-levels`). The validator recomputes
  every key from its own rules and an Euler integration of the time course, and fails a time that sits near a class
  border. Contested points: `operons-practice-cap-mutants`, `operons-practice-time-course`, `operons-trp-levels`.
- Pool sizes (300 draws a context; distinct problems / answer sets): lac 48 / 6, trp 8 / 2 (the whole single copy
  space), lac time 28 / 17, trp time 14 / 10, lac CAP mutants 46 / 6. Floors on both in the validator's `FLOORS`.
- Verified: apbio tests, content check, `build-apbio --check`, `check-site`, `check-weight`, `check-legibility`,
  operons sweep at 390 and 1440 light and dark (68 states, 0 failures).
