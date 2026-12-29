# Immunology, immune-memory-tolerance (chapter 12): review (2026-12-29)

140 questions and the two written problems solved without the key, then compared. Every numeric key recomputed in plain Python and read against the arithmetic in its
explanation. **Wrong keys: none.** No web tool was used tonight, so nothing was looked up; the facts below were judged from knowledge, and what I am not sure of is listed.

## Changed
- Figure `memory-b-cells-two-fates`: the label "germinal center B cell" lay across both arrows. It now sits above the cell. Nothing else in the picture changed.

Nothing else was edited. The arithmetic, the option sets and the explanations hold up, including the two places where a distractor is the other row of the same table
(`memory-t-cells` 2, `regulatory-t-cells` 11).

## Figures
All sixteen looked at as PNGs. Correct, readable, matching caption and alt text after the one fix. Two of them (`peripheral-tolerance-five-ways`,
`neuroimmunology-reflex-steps`) are lists of labelled rows rather than pictures; each topic's other figure carries the drawing, so they were left alone.

## Compared with our own courses
`python3 scripts/college_overlap.py immunology immune-memory-tolerance` gives 473 shared runs, all of them stock question wording ("what does the last row show",
"by what factor does"). No sentence, table or question of this chapter matches one in Microbiology, General Biology, A&P, Genetics, Evolution, Cell and Molecular Biology
or AP® Biology. The sets closest in subject are Microbiology `immune-memory` s1 (two injections, IgM and IgG) and General Biology `vaccines-immune-disorders` s1 (two
antigens in a llama); `memory-b-cells` s1 follows one antigen with a share-of-IgG column and a half-life part, so it was kept.

## Generality
Named in a line where classes differ: the three memory subsets ("books draw the lines a little differently"), CD45RA on late effector cells, the 5 to 10% that survive
contraction, trained immunity lasting "months to a few years", 5 to 10% of blood CD4 cells as regulatory, Helios as "mostly" thymic, and the still-argued anatomy between
the vagus and the splenic nerve. No key marks as wrong a definition another college teaches as right.

## Needs a source (for the pass with web)
1. 12.2 hook: smallpox memory T cells "halved every 8 to 15 years" and volunteers vaccinated 75 years earlier (Hammarlund 2003). The hook leans on both numbers.
2. 12.8: the vagus nerve stimulation device approved in the United States in 2025 for rheumatoid arthritis (no product named). It is also the stem of `neuroimmunology` 8.
3. 12.7 hook: the 2025 Nobel Prize in Physiology or Medicine for the regulatory T cell work, and the 1995 CD25 depletion experiment behind it.
4. 12.5: that transplacental IgG transfer is small before about 28 weeks and that a term baby can exceed the mother's level.
5. 12.4: that trained effects have been measured a year after a vaccine, and the H3K4me3 and H3K27ac marks named for TNF and IL-6.
6. 12.1: the 90 to 95% of effector T cells lost in contraction, and the antibiotic experiments of the early 2000s that the "preset program" item rests on.

## Lookalike search still to do (no search was possible tonight)
1. `regulatory-t-cells` s1 (CD4 transfer with the CD25 group removed, put back in the last row) — the 1995 design, closest to published work.
2. `peripheral-tolerance` s1 (a viral protein made only in the pancreas, broken by the real virus) — a classic transgenic design.
3. `memory-t-cells` s2 (two mice sharing blood, 2% partner cells in skin) — the standard parabiosis table.
4. `trained-immunity` s2 (a tuberculosis vaccine at birth or at 6 weeks, deaths from all causes) — invented but shaped like the West African trials.
5. `immunity-across-life` s2 (three mothers, one vaccinated three days before delivery).
6. `memory-b-cells` s2 (transfer of memory B and memory T cells into mice without lymphocytes).

## Not checked
No fact was verified against a source tonight. `node scripts/check-immunology-content.mjs --topic <id>` and `check-immunology-map.mjs` are clean for all eight topics; the
map check reports nothing used before it is taught, so the alias problem the author listed is no longer there.
