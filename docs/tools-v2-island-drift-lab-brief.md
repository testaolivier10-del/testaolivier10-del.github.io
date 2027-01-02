# Tools v2: Evolution Island Drift Lab (brief and build notes)

Status file for `evolution/tools/island-drift-lab.html` (Chapter 7, topic population-structure-fst, Premium).
Standard: `docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-beak-selection-lab-brief.md`. Built 2026-12-28;
independent review 2026-12-28: **PASS** (see Review).

## The one main idea
**Drift pulls populations apart. Gene flow holds them together. Color never matters here.**

## Why students struggle (check 1)
Andrews and others 2012 (PMC3433298, read through a page reader, not line by line): 244 answers about drift from introductory and upper
division biology students. 83% held at least one wrong idea; after teaching still 75%. The most common single one: drift is animals
getting used to their environment (16%). Drift was also mixed up with mutation (7%), gene flow (6%) and selection (5%), most often by the
upper division students (49% had an idea of that kind). So "Which process?" makes students tell the four apart from data alone, and the
wrong answers in "Explain it" are these ideas.

## Research (rule 10)
| a. Opened in the cloud browser | b. Smart | c. Confusing or missing |
|---|---|---|
| HHMI Population Genetics Explorer, Replicated Simulations. Used: five populations of 20, 60 generations | Several populations at once on one graph; same settings, different luck | Lines only, no living thing; the populations never meet; migration is a hidden switch; no FST; settings and result do not fit one screen |
| Virtual Biology Lab, Genetic Drift (Buri's flies). Used: ten vials of 10, run for three generations | Real flies in ten vials beside the lines | Flies are tiny; ten number boxes and ten more; no gene flow, no FST |
| mysimulator.uk, two island populations. Opened, sliders seen; its 3D picture stayed black in our browser, so not played | Two islands with migrants in transit, close to our idea | Two islands only; no FST; selection on the same screen |

Biology Simulations, Population Genetics: opened, its simulation did not load. LevlPrep's nearest tool (AP® Biology Hardy-Weinberg and
the forces of evolution) shows one island and p; nothing there compares populations.

d. Ours draws every butterfly on six islands at once, lets visitors be seen to fly, and turns the difference into FST two ways: as a live
number, and as the two-colored butterflies missing from a net.

## The design
- **Tab 1, Six islands:** Visitors (0, 1 every second generation, 1, 2, 4) and Butterflies on each island (5, 10, 20, 30). Play or one
  generation at a time, 40 in all. The next visitors are ringed in violet, fly over the water, and then the young replace the adults.
  Beside it FST as a bar with a mark for the long run, and a line for each island. Moving the island size starts the islands again.
- **Tab 2, One net, two islands:** 25 butterflies on each, one knob each. The net sorts them; missing two-colored ones are dashed.
  Missing share = FST.
- Shares, counts and FST are read from the butterflies as drawn, also in the middle of a change.

## Test yourself (seeded, no limit)
Work out FST (or HS, HT; sizes may differ), One net two islands, Visitors and FST, Cut off, Which process?, Explain it (13 questions),
Make it happen (on the picture). Different ones in 1500 draws: at least 900, 400, 500, 250, 900, 300, 100. `?seed=11&type=fst` opens one.

## Model and accuracy
- Wright-Fisher islands with visitors who swap places. Exact expected HS and HT for this model are worked out in the file and agree with
  the drawn butterflies over 700 to 3000 runs at all 20 settings.
- Known equations: many islands and no visitors give 1 − (1 − 1/(2N))^t; many large islands give 1/(4Nm + 1) for any N.
- **Six small islands do not give 1/(4Nm + 1).** One visitor settles at 0.17 to 0.26 (the rule: 0.20), four among five butterflies at 0.17
  (the rule: 0.06). The mark on the bar is the exact value for the setting, and "?" says so.
- The notes' ponds (16 instead of 25) and hot springs (0.24) come out the same.

## Checks run (2026-12-28)
- 300 problems of each type solved again another way; every setting of every "Make it happen" graded.
- Chrome: both knobs dragged to the end, keys, Play to the end, One generation, both tabs, "?", each problem type wrong then right at 1440 light and
  390 dark, reduced motion at 390; 320, 768, 844 by 390, 1024 and 1920 for layout. No page errors, no sideways scroll.

## Open
- No real phone, screen reader or student.

## Review (2026-12-28, independent)
**PASS.** Checked:
- Model rewritten from scratch with another random source: FST after 40 generations agrees with the exact values at all 20 settings (largest gap
  0.015, sampling noise). 1500 problems of each of fst, flow and time solved again from their text alone: no miss.
- Used at 390, 768, 1024 and 1440, light and dark, and 844 by 390: both knobs and both net knobs dragged to the ends, Play to 40, every problem type
  wrong then right, reduced motion. Beside the flagship (Premium answered as on, in the test only) the picture is at its level.
Fixed: at 1024 and 768 "all blue" and "all orange" ran into each other and off the picture; the phone cue is short and leaves most of the Visitors
knob free; "orange share" no longer lies under the lines; "Make it happen" had 53 different goals and now has about 250 (new: a limit on the
long-run FST with as few visitors as possible).
Rule 10: parts a to d read as honest (what was not played or did not load is said). The three outside tools were not opened again, so what is said
about them, and the Andrews 2012 numbers, rest on the builder's reading.

## Files
`evolution/assets/tools/island-drift-lab.js`, `.css`, `math/island-drift-lab.js` (`EvoMath.islandDriftLab`), `evolution/data/tools/island-drift-lab.json`,
`scripts/lib/evolution-tool-checks/island-drift-lab.mjs`, `scripts/test/evolution-tool-island-drift-lab.test.mjs`, `assets/covers/tools/evolution/island-drift-lab.svg`.
