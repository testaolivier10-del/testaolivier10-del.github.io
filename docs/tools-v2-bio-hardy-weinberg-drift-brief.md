# Tools v2: AP® Biology Hardy-Weinberg and the forces of evolution (brief and build notes)

Status file for the v2 rebuild of `bio/tools/hardy-weinberg-drift.html` (rollout row 59, Premium, group P, wave 11).
Standard: `docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/bio-hardy-weinberg-drift.md`. Branch `claude/tools-v2-bio-lean3` (built with Graph builder),
collecting on `claude/tools-v2-all`. NOT merged: waiting for the independent review, with an accuracy check. Decisions
made for the owner are also in `docs/tools-v2-owner-log.md`. It stays a different screen from the integrated
Hardy-Weinberg tool (its Punnett square of pea plants).

## The one idea
**Chance alone changes allele frequencies, and more so in small populations.** CED 7.3 to 7.5. Four tabs, one idea
each: "Drift" (the island's size), "Selection" (which beetles survive), "Gene flow" (migrants by raft), "Inbreeding
(F)" (inbreeding changes genotypes, not p; renamed from "Mating" in the review fixes).

## Research (rule 10)
| Source | Seen how | What it does | What we took |
| --- | --- | --- | --- |
| Genie, a real time drift simulation (Evolution: Education and Outreach) | plan's summary only | individuals drawn as animals that breed | beetles, one per adult, replaced each generation |
| Biomics teaching apps, genetic drift simulator | plan's summary only | many replicate p lines at once | ten islands at once, faint, the one on the beach bold |
| UCLA Library, founder effect vs bottleneck; PhET Natural Selection | known only | bead and bunny pictures for events | Storm and Founders as quiet events on the Drift tab; the bird over the beach |

No page was opened in this lean round (the plan's research was used as is). What ours does better: the population is
drawn as the animals the model samples, generation by generation, beside the lines it makes, and each force has its
own picture and one control.

## The design (Explore)
- **Picture:** a beach seen from above (sea, a sand island with a wet rim) with ground beetles drawn as beetles: AA
  dark, Aa dark with pale spots, aa pale with a dark rim (pattern and colour). One beetle per adult up to 50, then 50
  apportioned with "each beetle 10" on the size sign. A key at the foot gives each genotype's adults. Beside it (below
  on a phone) a field notebook: p, the frequency of A, over 100 generations, ten islands faint and island 1 (the one on
  the beach) bold, with a cursor at the generation shown, island 1's p or "A lost at 38", small marks where islands
  lose or fix A.
- **Main control, per tab:**
  - Drift: drag the shoreline (N 4, 10, 20, 50, 100, 200, 500, 1,000 or very large); the island grows or shrinks with
    the knob. Quiet: Storm (5 adults for 2 generations from generation 30) and Founders (5 beetles start the island
    at generation 30).
  - Selection (N 500): three handles, one per genotype, its survival (fitness 0 to 1), each beside its beetle; a bird
    over the island. Quiet chips: Lethal aa (1, 1, 0) and Aa best (0.8, 1, 0.6 from p 0.1).
  - Gene flow (island of 20): the raft's load, the share of migrants each generation (0 to 50%); the raft carries that
    many beetles; quiet: the mainland's p on the mainland. The notebook draws the mainland's p as a blue line.
  - Inbreeding (F) (very large, no drift): F, the chance that a beetle's two copies are identical by descent; those
    beetles ringed in purple (review fixes: not pairs, F is not a share of matings); the notebook shows genotype bars
    against the Hardy-Weinberg lines. Quiet: p on the beach.
- **Every tab:** the starting p as a quiet knob on the notebook's p axis at generation 0; the time bar (generation 0 to
  100) and Watch it (10 generations a second, each generation's beetles replacing the last, the lines drawn up to it);
  New run (same settings, new chance seed). A change redraws the whole run at once (cached per setting).
- **Cause line:** "N 20 → 40 gene copies drawn → 9 of 10 islands lost an allele"; Selection "aa survive 0.50 → fewer a
  copies passed on → q falls to 0.08 by gen 100" (Aa best: "both alleles kept"); Gene flow "10% migrants
  → pulled toward 0.50 → 0 of 10 islands lost an allele"; Inbreeding "F 0.50 → Aa 25%, not 50% → p stays
  0.50" (review fixes). Every number is read from the generation shown. Takeaways after Watch it (Drift, Selection, Gene flow).
- **Cue:** "Drag the shore to change the island".
- **Motion only while something happens:** Watch it; a fade and a short crawl as a generation replaces the last.
  Reduced motion: no crawl, a short cross fade.

## Navigation map
| Screen | What is there | Leads to | Back |
| --- | --- | --- | --- |
| Explore, tabs 1 to 4 | tabs, purpose, Show me how, the beach and notebook with the tab's control, time bar, Watch it, New run, cause line | Test yourself; "?"; tour (the tab's control, the time bar, New run) | back arrow |
| Test yourself, Predict the population (opens first; `#practice`, `?seed=`) | dropdown (Predict the population, Guess N, Questions), the problem's picture, parts one at a time, Hint | finished card: New problem, Try this one again, Full explanation | Explore; the dropdown |
| Test yourself, Guess N (`#guess`) | eight islands' p lines on notebook paper; three choices, Check | finished card: Next population | Explore; the dropdown |
| Test yourself, Questions (`#questions`, `#frq`) | five stimulus questions and the mini FRQ, unchanged | | Explore; the dropdown |
| "?" | Show me how; this setting and seed; the ten islands' p and fates; four island sizes side by side (the old Compare population sizes); the generation shown against Hardy-Weinberg with chi-square (both df); how the model works | | close or Esc |

## Pool sizes (depth rule)
Predict the population (kind `hwd` in `bio-skill-problems.js`, every number from `ApBioMath.popgen`; the validator
recomputes each key by hand), 300 draws a context, distinct problems / distinct answer sets:
- Selection against a phenotype (q′ and its direction): 262 / 173 (floors 200 / 120).
- Gene flow (one generation and t generations): 292 / 296 (250 / 250).
- Non-random mating (Aa, AA, does p change): 230 / 122 (180 / 100).
- Heterozygote advantage (q*): 172 / 35 (120 / 30).
- Founders ((1 − q)^(2n) and one copy against q): 182 / 70 (120 / 50).
- Which force (13 scenes with fills and numbers; the force and what it changes): 102 / 5 (80 / 5; five forces).
- Guess N (old ids `hardy-weinberg-drift:guess-n<N>:a`): a new seeded run every time, three answers (10, 100, 1,000;
  only clear-cut runs are drawn). Questions and mini FRQ: unchanged.

## What moved
| Old | Now |
| --- | --- |
| Draw generations, Read generation slider | time bar and Watch it on every tab (the whole run drawn at once on a change) |
| N, replicates, generations | N is the Drift tab's shoreline; replicates fixed at 10 and generations at 100 |
| Starting p | a quiet knob on the notebook's p axis (on the beach on Mating) |
| Fitness of AA, Aa, aa | Selection tab, the main control |
| Migrants' share and migrant p | Gene flow tab: the raft (main) and the mainland's p (quiet) |
| Inbreeding F | Mating tab, the main control |
| Mutation u, v | "?" (the model's step 2; too slow to see in 100 generations) |
| Bottleneck and founder event with start, size, length | Storm and Founders on the Drift tab, fixed at generation 30, 5 adults (2 generations for the storm) |
| Seven scenario presets | each tab's opening state; Lethal aa and Aa best as chips on Selection |
| Run with a new seed, the seed box | New run; the seed shown in "?" |
| Record this run, runs table, Compare population sizes, Clear runs | "?" (this run's islands; four sizes side by side); the runs table dropped |
| Genotypes against Hardy-Weinberg, chi-square | "?" for the generation shown |
| Guess N, Questions, stimulus, mini FRQ | Test yourself, same ids and links |

## Decisions made for the owner
1. Four tabs with one main control each; Selection runs at N 500, Gene flow at N 20, Mating very large.
2. Replicates fixed at 10 and generations at 100; Storm and Founders fixed at generation 30 with 5 adults.
3. Mutation has no tab; it stays in the model and in "?".
4. Recording runs and the runs table dropped; Compare population sizes and chi-square moved to "?".
5. A new practice part, Predict the population (six kinds); Guess N kept as is.
6. Beetles: one per adult up to 50, else apportioned to 50; Mating draws 100 beetles in the model's shares.

## Build notes
- Files: `bio/assets/tools/hardy-weinberg-drift.js` and `.css`; data: `explore` and `practice` blocks; `"kit2": true`;
  the page now loads `bio-skill-problems.js` (`scripts/build-apbio.mjs`). Validator:
  `scripts/lib/apbio-tool-checks/hardy-weinberg-drift.mjs` (keys by hand, floors); tests:
  `scripts/test/apbio-tools-lean3.test.mjs`.
- Perf: runs cached per setting; the notebook is built once per setting with whole lines under a clip, and a new
  generation moves only the clip's edge, the cursor, the dot and the label.
- Sweep (kept): `node scripts/tools-v2/bio-hardy-weinberg-drift-sweep.mjs <width> [--shots dir] [--perf]`: 16 states a
  theme (Drift N 20 at generations 100, 0 and 37, N 4, N 1,000, very large, storm, founders; Selection aa 0.5, lethal
  aa, Aa best; Gene flow 10% and none; Mating F 0.5, 0 and 1), the first visit, three Test yourself hashes. Agree probe:
  the beetles drawn are the generation shown by genotype; the key, the generation sign and the notebook's label give
  the model's numbers at that generation; "k of 10 islands lost an allele" is the lines ended by then; Mating's bars are
  the shares drawn.
- Verified 2026-12-22: sweep 0 failures at all ten widths, light and dark (680 checks a width); perf while Watch it plays
  (CPU × 4, other agents running) 390: median 16.7 ms, p95 33 ms; 1440: median 16.7 ms, p95 50 ms; apbio tests; content
  check; `build-apbio --check`; `check-site`; `check-weight`; `check-legibility` on both pages; `check-tool-use` with a
  local list (frame v2).
- Test hooks: `window.__hd`.

## Weak spots (for the reviewer)
- The fitness handles' tags on a phone show only the number (the beetle beside each names the genotype).
- Selection at N 500 still drifts a little, so its ten lines are close but not one.
- Guess N's picture is the lines alone (no islands drawn).

## Review fixes (2026-12-22)
Review: `docs/tools-v2-reviews/bio-lean3-review-2026-12-22.md`. This tool's share:
- Must fix 5: the fourth tab and its control are "Inbreeding (F)", and F is "the chance that an individual's two copies
  are identical by descent" in the purpose line, the knob's label, "?" (with why it is not a share of matings: half of
  matings between first cousins gives F ≈ 0.03) and the practice text. The picture rings round(100F) single beetles,
  "identical by descent", all homozygous (AA : aa as p : q); no pairs. Cause line "F 0.50 → Aa 25%, not 50% → p stays
  0.50", and "Aa 50%, as Hardy-Weinberg" at F 0. The slip reads "Multiply 2pq by (1 − F)". Sweep: rings = round(nF),
  no pairs, no "matings" in the cause line.
- Must fix 4: `flowClear` keeps only gene flow draws where p′ − p, and the exact answer against the linear slip (and
  against p′ and p), exceed twice the tolerance; hints name the problem's source (lake, crop field). Test: 2,000 draws.
- Beyond the exam: heterozygote advantage and inbreeding problems open with a "Beyond the AP® exam" line; founders
  stay unmarked (reviewer's call).
- Which force: 18 scenes (drift in bottles, armored sticklebacks, a removed dam, snow geese pairing by color are new);
  the cue phrases that stated the answer are gone; the second part is each scene's own question (what follows in that
  population), options in a new order each draw. Validator: the key is the scene's authored answer, the scene does not
  contain it, the answer moves.
- Guess N: four sizes (10, 30, 100, 1,000), each kept only when clear cut (10: at least 7 of 8 islands lost an allele;
  30: 2 to 6; 100: at most 1 with spread over 0.15; 1,000: none with spread under 0.10; about 90% of seeds pass), a dot
  where each line ends (nudged apart), and a second question: how many of the 8 islands lost an allele (new record id
  `hardy-weinberg-drift:guess-lost:a`). 20, 50, 200 or 500 were not added: not clear cut in 8 runs.
- Should fixes 7 to 10: no "not 50%" at F 0; Selection says "a lost by chance at gen 94" once island 1's line ends;
  the notebook label sits above or below the bold line; on a phone the F knob sits higher (key clear) and the p knob
  starts right of the ring legend.
- Checks: as Graph builder's (same commit); sweep at 390 and 1440, light and dark, 0 failures.
