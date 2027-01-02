# Tools v2: Microbiology Growth Curve Lab (brief and build notes)

Status file for `microbiology/tools/growth-curve-lab.html` (Chapter 6, topic growth-curve, also listed under
generation-time; free, the first tool of the course). Standard: `docs/tools-v2-standard.md`. Pattern:
`genetics/assets/tools/chi-square-lab.js`. Built 2026-12-27. Independent review: PASS 2026-12-27 (below).

## The one main idea
**Steady doubling makes a straight line on a log scale; the line bends when food runs out or a drug acts.**

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| D. McCreary, Bacterial growth curve MicroSim (page read; it is a specification, not a running tool) | Temperature and nutrient sliders, animated log curve, phase bands | Phases named on the graph | The student moves time; cells, broth and curve move together; a tested, sourced model |
| Labster, Bacterial Growth Curves (public description only) | Grow *E. coli* with a compound, plot on a semi-log scale, find the rate | Growth with and without a compound; measuring from the plot | No long set-up; two points and one step per doubling |
| Others found by search (Virtual Labs, Wolfram Demonstrations) | Not opened | Nothing | |

## The design
- **Picture:** a flask before a card with lines (they fade as the broth clouds), a close up of what the cells do, log paper.
- **Growth curve:** drag time along the curve. Settings: doubling time, food (1/16, 1/4, full), log or ordinary scale.
- **Measure doubling:** drag A and B. A sheet works out *N*₀, *N*, *n*, *t*, *g* as in the notes; one blue step per doubling. It starts
  with A in the lag on purpose, so *g* is too long and the cause line says why.
- **Add a drug:** drag the hour it is added. Stops growth, bursts growing cells, kills every cell; the line without it stays in gray.
- Behind "?": formulas, phases, the three kinds of drug, how to read the picture, what is simplified.
- **Test yourself** (seeded, no limit): measure *g*, count after a time, end of the lag, what the cells are doing, what changed.
  `?seed=12345&type=lag` opens one problem.

## Model and sources
One closed flask, stepped every 0.01 h; equations at the top of `math/growth-curve-lab.js`.
| Value | Used | From |
|---|---|---|
| Start, top, phases | 10⁵ and 2 × 10⁹ cells per mL, 2 h lag, about 8 h stationary, death about tenfold in 10 h | The course's own Chapter 6 figure and practice data, not measured values |
| Top against food | about 1.2 g glucose per L at the notes' 0.45 g dry cells per g and 2.8 × 10⁻¹³ g per cell | BioNumbers 103904 (280 fg, 40 min doubling) |
| Food at half speed | 5 × 10⁵ cells' worth, about 0.3 mg glucose per L | Chosen low for a clean bend. BioNumbers 111049 gives 77 to 99 mg/L and says reports span over three orders of magnitude |
| Bursting drug | Kills in proportion to the growth rate; nothing without growth | Tuomanen 1986, PubMed 3534137 (abstract, by a summary). The factor 2 is ours |
| Kills every cell | Tenfold each hour, growing or not | Ours, for illustration |
| Cloudiness | OD 1 is about 8 × 10⁸ cells per mL, 5 cm of broth | Agilent's OD600 calculator (8 × 10⁸); BioNumbers 104831 measured 7 × 10⁸ (MG1655 in LB, Sezonov 2007). It varies by instrument and strain; clear below 10⁷ as in the notes |
Organism: a harmless laboratory strain of *E. coli*. No drug doses, no pathogen.

## Checks run (2026-12-27)
- Node test: the model against a separate RK4 run (27 setups), closed formulas, the notes' worked problems, every claim about food
  and drugs, 300 problems of each type (the curve recheck of phase and change problems on the first 40), planted mistakes.
- Browser (reduced motion): 604 states at 360, 390, 768 and 1440 light, after settling: no touching or cut labels, sideways scroll or
  console errors. All question types right and wrong. By eye 390, 768, 1440 light; 390 and 1440 dark.
- Keys on the time knob, spoken value, a change caught halfway, frame times (median 17 ms, 95th percentile up to 50, not throttled).

## Open
- No cover in `assets/covers/tools/microbiology/` (outside the builder's files), so the Tools page card shows no picture.
- No real phone, no screen reader program, no students. On a phone the question stands above the picture, as the frame does it.
- The close up shows about the same number of cells at any count; only "?" says so.

## Independent review (2026-12-27): PASS
- **Science:** the flask stepped again with a separate solver at 1/10 of the step (45 setups, 4 times each): within 0.03 on the log scale.
  300 problems each of measure, count and lag solved again: no differences. Cloudiness value now has a source (table above).
- **Fixed:** "?" now says the killing speeds are made up; a living count under 100 ran along the axis as a flat line (it now leaves
  the graph, labeled "living: under 100"); the key said "dead" before a death phase question was answered; on a phone the key
  covered the card behind the flask; at 320 the count card covered the close up.
- **Driven:** keys on all four knobs (Home, End, arrows, Page keys), a mouse drag with motion on, a touch drag at 320, 390 and 844 by 390;
  all five problem types wrong then right (typed ones also blank) at 390 light, and 390, 768 and 1440 dark. No page errors, no sideways scroll.
- **Not checked:** a real phone, a screen reader, frame times, the Test yourself finished cards by eye at 768 and 1440 in light.

## Files
`microbiology/assets/tools/growth-curve-lab.js`, `.css`, `math/growth-curve-lab.js` (`MbiMath.growthCurveLab`),
`microbiology/data/tools/growth-curve-lab.json`, `scripts/lib/microbiology-tool-checks/growth-curve-lab.mjs`,
`scripts/test/microbiology-tool-growth-curve-lab.test.mjs`, one entry in `microbiology/data/pages.json`.
