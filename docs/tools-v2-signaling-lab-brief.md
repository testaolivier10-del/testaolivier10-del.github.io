# Tools v2: Cell Biology Signaling Lab (brief and build notes)

Status file for `cellbiology/tools/signaling-lab.html` (topic pathway-epistasis, also rtk-ras-mapk and pi3k-akt; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28; independent review 2026-12-28: **PASS** (see the last section).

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

## Test yourself (seeded)
Order the steps (three or four genes, arrows can turn off), Can the data tell? (about a third to a half cannot), Predict the pair (switches,
enzymes, drugs), Pick the next experiment (only one of four separates two paths), Find the fault (a blot, with or without a drug), Change the
cell. `?seed=4242&type=order` opens one. Counted over 3,000 seeds (reviewer, 2026-12-28): Order 2,980 different problems, Pick the next
experiment 2,974, Predict the pair 2,417, Can the data tell? 2,262 — those four do not repeat. **Find the fault has 46 and Change the cell 58**,
all there are: twenty faults by the drug beside them, and every start, goal and locked step that leaves a right answer and a trap. Say "endless"
only of the first four. Genes named by letters and their dishes are invented, and "?" says so.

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
- The insulin tab's cards reach the edge when the cause line takes two rows. At 1024 by 768 the bottom 28 px of the picture of a Find the fault
  problem is below the fold; the blot itself, which the problem is about, sits above it and is whole.
- "Two paths or one" from the notes (multiplying percentages) is not here. No real phone, screen reader program or students.

## Independent review, 2026-12-28: PASS
Done with the reviewer's own code and sources, nothing imported from the tool's model.
- **Orders and signs.** My own enumerator listed every order and sign of each problem's genes (all of them, not only the ones a normal cell
  answers) and kept those that give every dish. 1,500 Order problems: exactly one path fits each, and it is the key. 1,500 Can the data tell?:
  every answerable one leaves one first gene, and all 554 "cannot tell" leave exactly two orders open. The other four kinds redone from my own
  logic for the two real paths and the enzyme chain (800 Predict the pair, 800 Pick the next experiment, 800 Find the fault blot by blot, 400
  Change the cell with every one-step move graded): 0 disagreements.
- **Drugs and mutations.** Checked by me, not by the builder: erlotinib (EGFR TKI), trametinib (allosteric MEK1/2), MK-2206 (allosteric Akt),
  rapamycin (mTORC1 through FKBP12), sotorasib (covalent on the cysteine at KRAS codon 12, no effect on normal K-Ras), Ras at codons 12, 13 and
  61 (GTP hydrolysis lost) and the 19% figure (Prior 2020, PMID 32209560, "approximately 19% of patients with cancer harbor Ras mutations"),
  EGFR L858R, BRAF V600E, AKT1 E17K (PH domain, sits on the membrane; 6.3% of breast cancers, PMC4982009), PIK3CA H1047R (kinase-domain hotspot,
  raises P-Akt). All stand as written; nothing had to be taken out. mTOR in kidney tumors and the inherited insulin receptor are hedged ("some")
  and left as the builder had them.
- **Knight, Wood and Smith 2013 (PMC3867757), read in full.** It says what the brief says: students "memorize the rule that the more upstream
  mutation is always epistatic", the logic differs between the two kinds of path, pretest 61.2% and posttest 78.9% in one group. It also names
  the two faults this tool is built around: reading an inhibitory arrow backwards, and drawing the mutant instead of the gene's normal job. The
  tool answers a wrong order with the dish that order would have given, which is the paper's own correction. It targets what it names.
- **Enzyme chain.** Tyrosine, HPD, homogentisate, HGD, fumarylacetoacetate, FAH matches the degradation pathway, and each break piles up the
  right compound (nitisinone raises tyrosine, no HGD is alkaptonuria, no FAH is tyrosinemia type 1). Two steps are left out, not one; "?" now
  says both (the reviewer's fix).
- **First screen.** The purpose line, the three tabs and the cue "Tap Raf to break it" are the only things above the picture, and nothing else
  competes: a student who reads nothing taps the one highlighted step. Nothing quieted or cut.
- **Fixed in review.** The 1024 by 768 Order problem: the dishes now end 4 px above the fold instead of 198 px below it (a lower floor for the
  picture in `fitHeight`, denser dish rows in a short wide window). The "?" line on what the enzyme chain leaves out.
- **Rule 10.** (a) to (d) are all there, and (d) is true of the tool as built. I tried the rivals once more in the cloud browser:
  research.cellcollective.org now bounces every model link to a marketing page with a sign-in, so it is further out of reach than when the
  builder tried; dmccreary's cell-signaling page is a 404. None can be run to the end. (a) stands as written.
- **Sweep rerun after the last fix:** 4,008 checks at 320 to 1920, dark, reduced motion and a phone on its side. 0 problems.

## Files
`cellbiology/assets/tools/signaling-lab.js`, `.css`, `math/signaling-lab.js` (`CelMath.signalingLab`), `cellbiology/data/tools/signaling-lab.json`,
`scripts/lib/cellbiology-tool-checks/signaling-lab.mjs`, `scripts/test/cellbiology-tool-signaling-lab.test.mjs`,
`scripts/tools-v2/signaling-lab-sweep.mjs`, `assets/covers/tools/cellbiology/signaling-lab.svg`.
