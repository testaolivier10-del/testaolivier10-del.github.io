# Chapter 8: state (lead, 2026-12-15)

Written: 8.1 bacterial-mutants (20 items), 8.2 conjugation (19), 8.3 interrupted-mating (19), 8.4 transformation-transduction
(20). NOT written: 8.5 phage-genetics. An automated safety check stopped the author on that topic; it was not retried and must
not be worked around. Olivier decides. The chapter's written problems are still to do.

Not checked by the author: numbers outside `GenCalc`; notes pages at 390 and 1280 px; originality of most worked problems (the
8.3 circular map set has the general form of Sanders 17 and 18); historical statements (Lederberg 1952, Griffith, Avery,
Wollman and Jacob). Sources read: WWU chapter 7 (100 minutes, 46 kb a minute), MIT 7.03 lecture 13 (P1 holds about 100 kb).

## Written problems (author, 2026-12-15)

Two, 10 points each, joining topics 8.1 to 8.4 only. Neither uses plaque counts, phage crosses or life cycles. No safety check stopped
this work. They are not yet independently reviewed.

| File | What it asks |
|---|---|
| `frq-interrupted-mating-lost-labels` | phenotypes from a growth table; which of four strains is Hfr, F+ or F−; two choices in the medium; a circle from three Hfr strains; the distance between two F insertion points |
| `frq-transformation-transduction-two-selections` | media for two selections; the middle gene; why selecting the middle gene gives no rare class; cotransformation fractions; why a gene 360 kb away never travels along |

**Checked with own code, no `GenCalc`.**
- Circle, forward: the published times follow from the map. Backward: a search of every length from 41 to 160 minutes, every direction and
  every offset gives one solution (84 minutes; *gly* 9 *rha* 16 *trp* 7 *bio* 21 *mtl* 12 *fuc* 19).
- Donor types: of the 12 ways to share out one Hfr, one F+ and two F−, one fits the mating table.
- Three close genes: crossovers counted for all three possible orders. Only with *nal* in the middle is the class of 4 colonies the one that
  needs four. A simulated piece model guided the class sizes. Fractions 0.375 and 0.555; 360 kb.
- Pages at 390 px with the rubric open (looked at); 1280 px (first problem looked at before the last table edits, both measured after).
  Tables were cut off at 390 px at first; reshaped, and now fit.

**Originality.** Three web searches. Compared: Griffiths IGA 11e chapter 5, Sanders 3e chapter 6 (page 2), UW practice set 4, Portland State
week 7. These were read as extracts, and some of their tables were missing.
- IGA has four unlabeled strains typed from a table of recombinant frequencies. Ours starts from growth tables and tests the partners as donors.
- Circles from Hfr times, with insertion points, are a standard form (IGA, Sanders 16 to 18, Portland 7.5). Genes, times and the question of the
  distance between two insertions are ours; no match found.
- IGA orders three close genes and finds a distant one from four drug resistances; Sanders 20 and UW ask for media and order. Our two
  selections side by side and the question about the middle gene had no match.

## Topic 8.5, phage genetics (author, 2026-12-16)

Written at the owner's request of 2026-12-16. The first paragraph of this file is the state of 2026-12-15 and is kept as history. No safety
check stopped this work, and nothing was reworded to avoid one.

Files: notes (about 1,250 words, 3 worked problems, 2 figures), lesson, 21 questions (17 in four sets, 18 problems), glossary (6 concepts),
`phage-genetics-cycles.svg`, `phage-genetics-cross.svg`, and one written problem, `frq-phage-genetics-three-mutants` (10 points).
Not in the topic: deletion mapping of phage mutants, three-factor phage crosses, the one-step growth curve.

**Checked.** `check-genetics-content.mjs` (topic and whole course), `check-genetics-map.mjs`, `node --test scripts/test/genetics-*.test.mjs`
(147 pass). Every number recomputed with a Python script that shares no code with `GenCalc`. Notes, lesson and written problem looked at
at 390 px; notes at 1280 px; no sideways scroll, no console errors. Figures looked at at 288 px, the width a phone shows them.

**Not checked.** No independent accuracy review. Each item was solved again by its author only, on the same day.

**Fact sources.** Benzer 1955, PNAS 41:344 (rII mutants: plaques on strain B, none on K carrying lambda; wild type on both; recombinants
found at very low proportions). Hershey and Rotman 1949, Genetics 34:44 (crosses by mixed infection). Kimball, Biology, 8.08 (frequency =
2 x plaques on K over plaques on B). UW Genome Sciences 411 lab 6 (turbid plaques, lysogen immunity). virology.ws, "Multiplicity of
infection" (Poisson shares). T4 timing and burst size are given as round figures ("about half an hour", "a hundred or more").

**Originality.** Two web searches. All data are invented: phage, hosts, mutant names, traits and counts.
- Set 2 and the written problem plate the progeny of a cross on two hosts at different dilutions. That is the standard form of an rII
  problem (Klug, Concepts of Genetics, has one with plates on B and K12). Ours adds the control row and a second cross to compare, and the
  written problem builds a three-site map. Read as an extract only.
- Set 3 is a complementation table of phage mutants, with a new mutant to place and a cross inside one gene. Sanders 3e chapter 6,
  problem 22, has eight mutants, a new mutant and recombinants. Ours has five mutants in three genes and asks for a prediction. Read as
  an extract only. A reviewer with the books should compare both.
- Set 4 (four kinds of plaque) has the general form of a two-factor cross (IGA 11e 5.4 shows Hershey's h and r cross). Traits and counts
  are ours.
