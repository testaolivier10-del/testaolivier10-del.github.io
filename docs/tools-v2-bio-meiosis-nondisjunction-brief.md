# Tools v2: AP® Biology Meiosis and nondisjunction (brief and build notes)

Status file for the v2 rebuild of `bio/tools/meiosis-nondisjunction.html` (rollout row 33, Premium, group P, wave 11).
Standard: `docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/bio-meiosis-nondisjunction.md`. Branch `claude/tools-v2-bio-lean2` (built with Operons), collecting
on `claude/tools-v2-all`. NOT merged: waiting for the independent review, with an accuracy check. Decisions made for
the owner are also in `docs/tools-v2-owner-log.md`.

## The one idea
**A pair that fails to separate leaves gametes with one chromosome too many or too few.** CED 5.1 and 5.2 (meiosis,
genetic diversity; nondisjunction). Two tabs, one idea each: "Meiosis I error" (homologs stay together: all four
gametes are wrong) and "Meiosis II error" (sister chromatids stay together: two of the four are wrong).

## Research (rule 10)
| Source | Seen how | What it does | What we took |
|---|---|---|---|
| dmccreary, Biology Simulations, Nondisjunction | page read as text | three synchronized columns (normal, MI error, MII error), Next / Previous through five stages, red glow on the failing column, gametes bordered green (n) or red (n + 1, n − 1) | the gamete verdict on every gamete; one division per tab instead of three columns side by side (they do not fit a phone) |
| Biomanbio nondisjunction models | landing page read as text only (the game itself not described) | the student models MI and MII errors, trisomy, monosomy | nothing claimed beyond the idea of moving the chromosome yourself |
| HHMI BioInteractive meiosis animations | known only | spindle fibers pulling chromatids | fibers drawn from each pole to each kinetochore, shortening as they pull |

What ours does better: the error is made on the drawn cell by a tap, the division replays with the stuck pair dragged
to one pole, and every gamete's sign is counted from the chromatids drawn in it.

## The design (Explore)
- **Picture:** a dividing animal cell (membrane drawn as one outline around up to four cells, so cleavage furrows
  pinch), a nuclear envelope that fades in prophase I, centrosomes that move to the poles, spindle fibers from the
  pole to each kinetochore, three homologous pairs of three lengths (mother's copy vermillion and solid, father's blue
  and striped, so colour is never the only cue), X shaped duplicated chromosomes, single chromatids in the gametes and
  a nucleus in each gamete. On a wide stage meiosis I divides left and right and meiosis II top and bottom; on a phone
  the other way round, so the four gametes are always a 2 × 2 grid. A key in the corner: "from mother", "from father".
- **Main control, on the picture:** tap a pair (tab 1) or one chromosome (tab 2). It gets an amber "stuck" clamp, the
  picture jumps to that division's metaphase and plays it to the gametes (1.5 stages a second). A tap on the stuck pair
  lets it separate again; a tap on another pair moves the error (one at a time, as the model). Keyboard: an invisible
  button per chromosome (focus ring when focused), Enter or Space. A pointer acts on the nearest drawn chromatid
  within 26 px (never on a box).
- **Time bar** (`K.progress`, 0 to 8, the stage name above it) and **Watch it** (`K.player`, holds 0.55 s at each stage).
- **Gamete signs** at the gametes only: "n + 1" and "4 chromosomes" (amber when wrong), counted from the chromatids
  drawn inside each gamete's ellipse (the sweep checks this against ApBioMath.meiosis).
- **Cause line** (`K.cause`): "Long pair stays together → Both go to one cell → 2 gametes n + 1, 2 n − 1"; the result
  pill appears only once the gametes are drawn. Takeaway after Watch it: "A meiosis I error makes all four gametes
  abnormal; a meiosis II error, two of the four."
- **Opens** at metaphase I (tab 1) and metaphase II (tab 2), no error. Cue: "Tap a pair to make it stick" (once per
  device, below the plate, covers nothing).
- **Reduced motion:** a tap shows the gametes at once behind a 260 ms cross fade; Watch it steps stage by stage.
- On screen outside the picture: 2 tabs, purpose line (10 words), Show me how, time bar, Watch it, cause line.

## Navigation map
| Screen | What is there | Leads to | Back |
|---|---|---|---|
| Explore, tab 1 or 2 | tabs, purpose, Show me how, cell, time bar, Watch it, cause line | Test yourself (top bar); "?" sheet; Show me how tour (3 steps: tap, time bar, Watch it) | the tool's back arrow |
| Test yourself, Count the chromosomes (opens first; `#practice`, `?seed=`) | "What to practice" dropdown (New numbers, Make this gamete, Questions), the problem figure, parts one at a time with Hint, Show the answer | finished card: Next problem, Try this one again, Full explanation | Explore (top bar) |
| Test yourself, Make this gamete (`#make`) | its own cell with ⇄ flip buttons at metaphase I, time bar, "Divide to the gametes"; side panel: target gamete drawn, Check my gametes, Show me a way, Undo my changes | finished card: Next gamete, Try this gamete again | Explore; the dropdown |
| Test yourself, Questions (`#questions`, `#frq`) | the five stimulus questions and the mini FRQ, unchanged | | Explore; the dropdown |
| "?" | Show me how; this setting's four gametes and zygotes; the nine stages; chromosomes and DNA per cell (two graphs and the table); line ups and crossing over (2ⁿ and the model's counts); mitosis compared | | close or Esc |

## Pool sizes (depth rule)
- **Count the chromosomes** (kind `mei` in `bio/assets/tools/bio-skill-problems.js`; 20 organisms in
  `data.practice.contexts`, 2n from 6 to 78). Distinct problems / distinct answer sets over 4,000 draws:
  meiosis I error 40 / 17, meiosis II error 80 / 17, which division 140 / 51, zygote 60 / 51, line ups (2ⁿ, organisms
  with n ≤ 24) 15 / 13. Line ups is bounded by one problem per organism. Floors checked in the validator
  (`checkPractice`): 30, 60, 100, 40, 12. Every key recomputed from 2n there, never through the solver.
- **Make this gamete** (ids `meiosis-nondisjunction:make-<normal|extra|missing>:a`, unchanged): targets from 2n = 4, 6 or
  8: normal 28, extra 144, missing 48 distinct gametes.
- Questions: the five stimulus items and the mini FRQ, unchanged.

## What moved
| Old | Now |
|---|---|
| Next step, Back, Play to gametes, Go to step | the time bar and Watch it |
| 2n = 4 or 6 | Explore fixed at 2n = 6; Make this gamete uses 2n = 4, 6 or 8 |
| Crossing over checkbox | "?" (described, and the model's count of gametes with every line up and sister arrangement) |
| Line up selects, Next line-up | Make this gamete (⇄ on the plate); "?" (2ⁿ) |
| Try every line-up | "?" (the model's count, Me.series) |
| Nondisjunction dropdowns and taps | the main control, a tap on the picture |
| Chromosomes / DNA per cell graph | "?" (both graphs and the full table) |
| Record these gametes, Clear runs, runs table | dropped (Explore records nothing); "?" shows the four gametes and zygotes of the setting |
| Make this gamete, `#make`, ids | Test yourself, same ids and grading (one of the four gametes equals the target) |
| Questions, stimulus, mini FRQ | Test yourself, unchanged |

## Decisions made for the owner
1. Two tabs with one error kind each; the tap replays the division (the plan's design).
2. Explore at 2n = 6 with a fixed mixed line up; flipping and 2n = 4 or 8 only in Make this gamete.
3. Crossing over out of the picture, into "?".
4. The runs table dropped.
5. A new practice part, Count the chromosomes, opens Test yourself.

## Build notes
- Files: `bio/assets/tools/meiosis-nondisjunction.js` and `.css`; data `explore` and `practice` blocks; `"kit2": true`
  in `bio/data/pages.json`; `scripts/build-apbio.mjs` loads `bio-skill-problems.js` on this page (additive).
- Sweep (kept): `node scripts/tools-v2/bio-meiosis-sweep.mjs <width> [--shots dir] [--perf]` on the shared runner
  `scripts/tools-v2/bio-lean-sweep-lib.mjs` (Premium unlocked by routing only). 14 states per theme: every stage with no
  error, the stuck pair at anaphase I and the gametes, stuck sisters at metaphase II, anaphase II and the gametes; first
  visit cue; three Test yourself hashes. Agree probe: signs equal drawn chromatids and the model, every chromatid inside
  a drawn cell, no result words before the gametes, the stuck word only with the clamp.
- Verified 2026-12-21: sweep 0 failures at all ten widths, light and dark (544 checks a width); perf (CPU × 4, other
  agents running) 390: median 16.7 ms, p95 33 ms; 1440: median 16.7 ms, p95 50 ms; apbio tests 74/74; content check;
  `build-apbio --check`; `check-site`; `check-weight`; `check-legibility` on the page; `check-tool-use` with a local list
  (frame v2, four events, none under automation).
- Test hooks: `window.__mei` (the sweep reads the drawn state through it).

## Weak spots (for the reviewer)
- Chromosomes are small on a phone (about 40 px long): the meiosis II plate in the short daughter cells sets the size.
- The X shape is two straight crossed rods, not bent chromatids; no centromere pinch.
- Make this gamete's taps mean different things before and after meiosis I (stick a pair, or keep sisters together);
  the side panel says so, but a cold user may need the "?" line.
- Count the chromosomes' figure is a schematic tree of cells with numbers, not drawn chromosomes (2n up to 78).
- The sweep checks the Explore stage closely; Make this gamete's own stage is checked for presence and text size only.

## Review fixes (2026-12-22)

Review: `docs/tools-v2-reviews/bio-lean2-review-2026-12-22.md` (BLOCK, four must fixes, 14 should fixes; this tool's
share below, the rest in the operons brief).
- Must fix 1: `refHtml()` runs in `tap()` and in the replay's end callback, so "?" names the stuck pair or sisters and
  shows gametes 3, 3, 4, 2 and zygotes 6, 6, 7, 5 right after the tap (both tabs). Test: `apbio-tools-lean2.test.mjs`.
- Must fix 2: `mSay` writes into the visible `.mei2-mfb` line (a live region already), so "One error at a time …" and
  every tap confirmation are seen. The screen reader only `mLive` is gone.
- Should fixes: the dropdown reads "Count the chromosomes" (shared `skillTool` gets `pickLabel` / `pickSub`, an option
  only this tool and operons pass); exact counts keep their off-by-one slips (`helpN`: drops only a slip the grader
  accepts; other kinds keep the old rule), with new slips (1 normal gamete after a meiosis I error, 3 after meiosis II);
  "an onion plant" (`art()`); the zygote hint names trisomy, monosomy and neither; "?" no longer mentions M / P labels
  or a crossing over switch; the action row has room above it at 390.
- Depth (owner: every kind deep). New kinds in `genMei` (`bio-skill-problems.js`), old modes, ids and step keys kept:
  `stage` (chromosomes and chromatids in a named cell at metaphase II or a gamete, after a meiosis I or II error; the
  cell is ringed and every number hidden), `origin` (the n + 1 gamete holds homologs or identical sisters: which
  division, its partner gamete, how many normal), `sex` and `sexinv` (contexts with `xy: true`, the nine mammals: X
  and Y nondisjunction in either parent; the inverse XXY / XYY / XXX question with where the chromosomes came from),
  `named` (human: trisomy 21, 18, 13), `luinv`, `lumat`, `luzyg`. `diagnose` now says at most one error happened.
  The validator recomputes every new key through its own token model of one pair through meiosis (`tokMeiosis`), and
  for `sexinv` checks that exactly one parent and division can make the stated child. Contested points:
  `meiosis-practice-sex-chromosomes`, `meiosis-practice-stage-counts` in `docs/apbio-needs-author.md`.
- Pool sizes (300 draws a context; distinct problems / distinct answer sets): mi 40 / 17, mii 80 / 17, diagnose
  139 / 51, zygote 60 / 51, lineups 15 / 13, stage 308 / 53, origin 522 / 34, sex 95 / 32, sexinv 45 / 32, named 6 / 2,
  luinv 15 / 13, lumat 15 / 13, luzyg 9 / 8. Floors on both in `FLOORS` (validator), enforced by the content check.
- Verified: apbio tests (85 pass), content check, `build-apbio --check`, `check-site`, `check-weight`,
  `check-legibility` on both pages, meiosis sweep at 390 and 1440 light and dark (76 states, 0 failures).
