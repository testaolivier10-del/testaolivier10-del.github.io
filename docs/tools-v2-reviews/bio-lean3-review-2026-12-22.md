# Independent review: AP® Biology lean 3 (Graph builder; Hardy-Weinberg and the forces of evolution), 2026-12-22

Branch `claude/tools-v2-bio-lean3`, head 733e8b5f8. Pages `bio/tools/graph-builder.html` and
`bio/tools/hardy-weinberg-drift.html`. Read against `docs/tools-v2-standard.md`, the lean process and "Depth, not just
breadth" in `docs/tools-v2-builder-brief.md`, `docs/apbio-authoring-guide.md` and both briefs. No code was changed.

**Verdict: BLOCK.** Five must fixes, all in content or numbers; the pages themselves work (no console errors, every
screen reachable and back, drag, tap and Enter all plot).

## How it was checked
- Science and statistics: every generator recomputed by hand in a separate script (not the validator), 2,000 draws a
  Predict the population kind (12,000 in all) and 200 tables a Plot the data template (4,600); at least 15 problems a
  kind read in full (keys, options, slips, steps); all 31 Which graph? contexts and all 13 Which force scenes read.
- Explore: Drift at N 4, 10, 20, 50, 100, 200, 1,000 against generations 0 to 100 (63 states): the key, the beetles
  drawn and the generation sign agree in every state (p = (2·AA + Aa) / 2N from the key matches the sign to 0.005; the
  key adds to N up to 50; the drawn beetles equal the key up to 50). Selection, Gene flow and Mating settings by hand;
  Mating's shares checked against p²(1 − F) + pF, 2pq(1 − F), q²(1 − F) + qF. Graph builder: every row plotted on each
  tab and drawn as each kind; the points and error bars sit at the table's numbers; tap, drag and Enter plot, a drop off
  the paper does not.
- New user: "?", Show me how, Test yourself and its dropdown, every Test yourself part driven to its finished card
  (New problem, Full explanation, Try this one again, Read the lesson), Esc closes the sheet, Explore returns.
- Browser at 390 and 1440, light and dark. `node --test scripts/test/apbio-tools-lean3.test.mjs` (8 pass) and the
  graph / Hardy-Weinberg tests in `apbio-tools.test.mjs` (2 pass).

## Must fix (all touch content or numbers)
1. **Plot the data: error bars below zero make the full-credit scale negative, and a correct axis from 0 fails.**
   `graphData` gives every row an error of at least `eMin`, so a reading of 0 gets ±0.1 and the low end goes below 0.
   Shown: yeast-time (0, 0) ±0.1, reference y-scale −1 to 9 (or −5 to 25); substrate-rate (0, 0) ±0.1, y −2 to 10;
   bacteria-time (0, 0.01) ±0.02, y −0.2 to 1.4. The page's own grading (`graph-builder.js` line 674, the same
   `checkScale`) then marks a student's y-axis from 0 as "Some values fall off the y-axis". Happens in 200 of 200
   yeast-time tables, 136 of 200 substrate-rate, 122 of 200 bacteria-time. Right: a volume, a rate or an absorbance
   cannot be negative; a reading of 0 at time 0 (or substrate 0) has no spread, so its error should be 0 (or the low
   end clamped at 0) and the reference scale should start at 0.
2. **Which graph? `gt-nests` keys the x-axis backwards.** Text: "...to see whether heavier females lay more eggs."
   Shown key: x = clutch size, y = the female's body mass. Right: body mass is the variable that explains or
   predicts, so x = the female's body mass, y = clutch size.
3. **Which graph? `gt-students` has two right answers for the x-axis.** Text: "...to see whether one predicts the
   other." Shown key: x = arm span only. Nothing in the text says which predicts which, so height is just as right.
   Right: say which one is to predict the other ("to see whether arm span predicts height"), or accept either.
   (`gt-trees` and `gt-leaves` are close to this too: see should fix 6.)
4. **Predict the population, gene flow: "nothing changed" is graded right.** With m = 2% and a gap of 0.15 to 0.2, p′
   differs from p by 0.003 to 0.004, inside the 1% tolerance. Shown: p 0.65, mainland 0.85, m 2%: key 0.654, and
   typing the starting 0.650 is accepted. 89 of 2,000 draws. Separately the second part accepts the linear
   (wrong) method in 366 of 2,000 draws (for example p 0.70, mainland 0.50, m 10%, t 3), so it does not test "the gap
   shrinks by (1 − m)". Right: draw only m, gap and t where p′ − p and the linear-vs-exact gap exceed twice the
   tolerance (or give m ≥ 5% and t ≥ 3 with a larger gap).
5. **Mating: F is called "the share of matings between relatives".** Explore's cause line "50% of matings related →
   Aa 25%, not 50%", the purple pairs, the needs-author note and the slip "(1 − F), the share of matings that are
   random" all equate F with the share of matings between relatives. That is not what F is: F is the chance that an
   individual's two copies are identical by descent; half of all matings being between first cousins gives F ≈ 0.03,
   and even full selfing every generation is needed for F to approach 1. A student would learn that "half the
   matings between relatives halves the heterozygotes", which is false. Right: name the control "Inbreeding (F)"
   and say "F 0.50 → Aa 25%, not 50% → p stays 0.50"; the slip should read "multiply 2pq by (1 − F)". The practice
   problems' own wording ("The inbreeding coefficient is F = ...") is fine.

## Should fix
1. Which graph?: the "Why does that kind fit?" options are always in the same order as the kinds (line, bar,
   scatter), so the third part is answered by the second (option n for kind n). Shuffle them, or deal reasons that
   do not map one to one. (Content.)
2. Which graph?: a wrong pick gets only "Not yet" and the generic method. Scatter for a line context should say what
   Explore and Plot the data already say ("accepted by many rubrics; a line shows the trend better"). On the
   contested point: keep line as the key for "shows these data best" (it is worded as best, Plot the data already
   accepts scatter through `alsoAccept`); the keys do not need to accept both, but the feedback must not call scatter
   simply wrong. `gt-numbered-plots` keyed bars is right. (Content.)
3. Plot the data titles say a fixed count the table does not have: "Earthworms at four sites" and "Stomata on five
   plants" are drawn with 3 to 5 rows (seen: three sites, three plants). Use `{rows}` or a word without a number.
   (Content.)
4. Plausibility of invented numbers (needs-author `graph-builder-v2-generated-tables`): seed-mass uses 0.35 to 0.8 g
   for bean, pea and sunflower alike (seen "10 sunflower seeds", 0.40 to 0.79 g); sunflower seeds are about 0.05 to
   0.1 g and peas 0.15 to 0.35 g: give each seed its own range. Amylase-pH puts the peak at pH 6.5 to 7.5 for saliva,
   fungal and barley amylase alike; fungal and barley amylases peak near pH 5: give each source its own optimum.
   Antibiotics: the plain disc (6.0 to 6.2 mm) gets ±0.4 to 0.5, so its bar reaches below the 6 mm disc. The rest read
   as plausible: catalase, lamp distance, sucrose cores (zero crossing 0.3 to 0.67 M; potato's is usually 0.2 to
   0.35 M), Daphnia, agar cubes, sugars (lactose near zero), light colors (green lowest), earthworms, catalase
   tissues, stomata, dogs, leaves, finches, arm span, fish (W ≈ 0.01 L³), pines. (Numbers.)
5. Predict the population depth: Which force has 13 scenes, 5 answer sets, and the second part follows from the first
   (each force has exactly one "what"); several scenes state the answer to part 2 ("while the frequency of each allele
   stays the same", "allele frequencies have not changed"). Add scenes where the cue words are absent and mix the
   "what" options. Guess N has three answers (10, 100, 1,000); add sizes in between (20, 50, 200, 500) where the run is
   still clear cut, or ask a second question per run (how many islands lost an allele). (Content; depth rule.)
6. Which graph? `gt-trees` (trunk diameter vs height) and `gt-leaves` (leaf area vs dry mass): add the purpose ("to see
   whether thicker trunks go with taller trees") so the x-axis key is decided by the text. (Content.)
7. Mating cause line at F = 0 reads "Aa 50%, not 50%": drop the "not ..." pill when F = 0. (Words.)
8. Gene flow hints say "the gap to the mainland" when the source is the lake or the crop field; use the problem's
   source. (Words.)
9. Selection cause line: at the default (aa 0.5, N 500) island 1 ends "q falls to 0.00 by gen 100" ("A fixed at 94").
   Deterministic selection leaves q ≈ 0.02 at generation 94; the last copies were lost by drift, not selection (rare
   recessives hide in heterozygotes). Say "a lost by chance at 94" once the line ends, or read q from the run before
   the end. (Words.)
10. 390, Mating: the F knob's "Drag" tag covers the key's "aa 37.5%". 390, Drift: the bold line runs through the
    notebook's "p 0.88" label. (Layout.)
11. Beyond the exam (needs-author `hwd-v2-practice`): mark heterozygote advantage (q* = s / (s + t)) and the inbreeding
    formulas (AA = p²(1 − F) + pF, Aa = 2pq(1 − F)) as beyond the AP® exam; neither is in the CED. Founders
    ((1 − q)^(2n)) is the product rule applied to the founder effect (CED 7.3) and can stay unmarked. One generation of
    selection and one-way gene flow can stay too. (Content.)

## Judged correct
- Selection one generation (q′ = (pq·w_Aa + q²·w_aa) / w̄): 2,000 draws, every key and direction right; q unchanged is
  never inside the tolerance; the slips never equal the key.
- Inbreeding numbers, heterozygote advantage (s ≠ t, both alleles kept, the p* slip), founders ((1 − q)^(2n); every
  "much higher / about the same / much lower" draw is clear cut: no ratio in 0.5 to 0.8 or 1.25 to 2), Which force
  keys: all right. The validator's half-way rounding differences (0.8725 → 0.873) are inside the tolerance.
- Which graph? keys for the other 29 contexts are right; line contexts are all set values, bar contexts all
  categories (numbered plots included), scatter contexts all two measured values.
- Explore agrees with itself: beetles, key, generation sign, notebook label and "k of 10 islands lost an allele" (9
  of 10 at N 20 matches the "?" sheet's five fixed and four lost); Mating's bars and key match the formulas; Graph
  builder's points, error bars and ticks match the table; each wrong "Draw as" kind gets its reason (bars hide the
  trend; a line invents in-between values; joined seeds mean nothing; dots amber "accepted").
- "?" sheets: Graph builder lists the three kinds and the scale used; Hardy-Weinberg lists this run's ten islands, four
  sizes, chi-square for the generation shown (both df, with the low-count warning) and the model.
- 390 and 1440, light and dark: no overflow or console error seen beyond should fix 10.
