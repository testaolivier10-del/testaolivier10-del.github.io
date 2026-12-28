# Tools v2: Cell Biology Signaling Lab (brief and build notes)

Status file for `cellbiology/tools/signaling-lab.html` (topic pathway-epistasis, also rtk-ras-mapk and pi3k-akt; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28; waiting for the independent review.

## The one main idea
**Break a step or jam it on and see what still gets through. Two changes at once tell you the order.**

## The confusion it targets
Knight, Wood and Smith 2013 (PMC3867757, read in full): students learn in genetics that the upstream mutation is always epistatic, then
meet signaling paths, where the downstream one is. Their pretest average was 61.2% and the posttest 78.9% (one course, one group).
They also misread "turns off" arrows, and draw what a mutant does instead of the normal job. So: both kinds of path are here with the same
taps, many paths have a step that turns the next one off, and a wrong order is answered with the dish it would have given.

## Research (rule 10)
**(a) What was opened, 2026-12-28.** No open tool for ordering a signaling path was found, and none of these could be used to the end.

| Tool | What I could do |
|---|---|
| Genetics Cognitive Tutor, Gene Interaction: Pathway Modeling (Carnegie Mellon) | Its page and a labeled picture of the exercise; the tutor needs a license and sign-in |
| Cell Collective, research edition | The gallery of 236 published models opened without sign-in; the one model I opened failed with "An error occurred while loading this panel" |
| Cell Signaling Cascade Overview (dmccreary) | Read its text; the simulation stayed blank |

**(b) Smart, and used.** The Tutor works in both directions, from process to result and from result to process, and marks each step at once.
Cell Collective lets you set any part and watch the rest. dmccreary's colors tell compartments apart.
**(c) To fix.** The Tutor is forms and menus, with enzyme style pathways only on the pages seen. Cell Collective's networks have tens of parts
as gray dots with crossing lines, and no question to answer. dmccreary's only highlights.
**(d) Ours in one sentence.** You break or jam a drawn step, watch the change run to the genes, see the pair beside its two single changes,
and then order unknown paths whose data prove exactly one answer.

Not repeated: AP® Biology's Signal transduction and amplification is about counts and off switches of one cascade; Genetics' Epistasis Lab is
about offspring ratios.

## The design
- **Tabs 1 and 2, Growth signal and Insulin signal:** a cell from membrane to nucleus (or ribosomes). Tap a step: broken, stuck on, normal.
  A switch adds or removes the signal. The change runs down the path step by step, and the cause line comes in with it, never ahead.
- **Tab 3, Enzyme chain:** tyrosine, HPD, homogentisate, HGD, fumarylacetoacetate, FAH, fuel. Tap an enzyme: what piles up?
- **Under the picture:** with two changes, each alone and both together as dishes (or jars), and one sentence: LATER, EARLIER, or cannot show.
- **Real cells:** one line names a drug, a mutation or a disease for the last change.
- "?": the two kinds of path side by side, all real cases, reading the picture, what is simplified.

## Test yourself (seeded, no limit)
Order the steps (three or four genes, arrows can turn off), Can the data tell? (about a third to a half cannot), Predict the pair (switches,
enzymes, drugs), Pick the next experiment (only one of four separates two paths), Find the fault (a blot, with or without a drug), Change the
cell (58 tasks). `?seed=4242&type=order` opens one. Genes named by letters and their dishes are invented, and "?" says so.

**One answer that the data prove:** the validator lists every straight path (all orders, all signs; 48 for three genes, 384 for four) and keeps
those that explain every dish. Order problems must leave one. "Cannot tell" must leave both orders open.

## Model and accuracy
- Switches as in Avery and Wasserman 1992 (PMC3955268, read through a summary): each step on or off, null or constitutive, one straight path.
- **PTEN is not a step in the row.** It erases what PI3K makes. No PTEN: PIP3 adds up even without insulin (Sun 1999, PMC26859, through a
  summary: more active Akt, growth without serum). No PTEN and no PI3K looks like no PI3K, and the tool says why instead of "later".
- Drugs and the step each blocks: erlotinib (EGF receptor), trametinib (MEK), ulixertinib (ERK; it does not stop the P on ERK, so the blot reads
  P-RSK), pictilisib (PI3K, 193 times weaker on mTOR: PMC4287394), MK-2206 (Akt), rapamycin (mTORC1), nitisinone (HPD).
  Sotorasib and vemurafenib are named only with their limits
  (vemurafenib's: PubMed 26466569). Looked up: ulixertinib, pictilisib, nitisinone, vemurafenib. Erlotinib, trametinib, MK-2206 and rapamycin, the stuck mutations (L858R, V600E, E17K,
  PI3K 1047) and the mTOR and TSC cases are textbook knowledge or the notes', not looked up one by one.
- Nitisinone lowers homogentisate and raises tyrosine in alkaptonuria (PMC4582028); approved for it in the US in June 2025 (PubMed 41377225).
- Trametinib is left out of the blots: it can change the P on MEK itself.

## Checks run (2026-12-28)
- Test file: all 1,458 set-ups of the two signals against separate plain logic; every pair of changes; every three gene path with every set
  of changes; the notes' worked problems; 300 seeded problems of each type solved again; planted mistakes caught.
- `scripts/tools-v2/signaling-lab-sweep.mjs` (Chromium, real taps and Enter): 320 to 1920, 844 by 390, dark and reduced motion at 390, 768
  and 1440. No console errors, sideways scroll or overlapping controls; each picture fits a phone on its side.

## Open
- On a 1024 by 768 laptop the dishes of an order problem lie below the picture ("More below"); the insulin tab's cards reach the edge when the
  cause line takes two rows.
- "Two paths or one" from the notes (multiplying percentages) is not here. No real phone, screen reader program or students.

## Files
`cellbiology/assets/tools/signaling-lab.js`, `.css`, `math/signaling-lab.js` (`CelMath.signalingLab`), `cellbiology/data/tools/signaling-lab.json`,
`scripts/lib/cellbiology-tool-checks/signaling-lab.mjs`, `scripts/test/cellbiology-tool-signaling-lab.test.mjs`,
`scripts/tools-v2/signaling-lab-sweep.mjs`, `assets/covers/tools/cellbiology/signaling-lab.svg`.
