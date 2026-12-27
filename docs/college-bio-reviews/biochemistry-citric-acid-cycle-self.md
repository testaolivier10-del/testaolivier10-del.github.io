# Biochemistry, citric acid cycle: author's own check (2026-12-27)

87 questions, 1 written problem (10 points). Every topic passes `check-biochemistry-content.mjs --topic`.

| Topic | Items | Apply or analyze | Problems | In sets | Select all (keys) | Figures |
|---|---|---|---|---|---|---|
| pyruvate-dehydrogenase | 18 | 17 | 13 | 13 | 2 | 2 |
| citric-acid-cycle-steps | 17 | 16 | 10 | 10 | 3 | 1 |
| citric-acid-cycle-accounting | 18 | 17 | 14 | 11 | 1 | 1 |
| anaplerotic-reactions | 17 | 16 | 10 | 9 | 2, 1 | 2 |
| citric-acid-cycle-regulation | 17 | 16 | 10 | 9 | 2 | 2 |

**Checked separately:** the carbon trace was run in plain Python with no course code (C=O label: 0, 100%; CH3 label: 0, 0, 50, 25, 12.5%).
Electrons: 8 for each acetyl (3 NADH + 1 FADH2), 10 for pyruvate, 12 for lactate, 24 for glucose, from formulas. Figures viewed as PNG.

**Sources opened:** free energies: table 17.2 of the Berg, Tymoczko, Stryer companion site (step 2 is its two halves added). Regulators:
Rose-Hulman CHEM 330 cycle handout. Complex, kinase, phosphatase, PDHA1: Wikipedia. Krebs and Nature: The Scientist.
From general knowledge, not looked up: Δ*G*°′ of -33.4 for pyruvate dehydrogenase, E. coli complex larger than a ribosome, pyruvate
carboxylase deficiency, IDH1/IDH2 drugs "since 2017", glyoxylate cycle in M. tuberculosis, arsenite, thiamine-responsive E1.

**Originality:** settings and numbers are invented, but the malonate plus fumarate set and the labeled acetyl set follow classic
experiments. No web search was made for look-alike problems in this chapter: the reviewer should do one.

**Open points**
- Free energies differ between books (aconitase +6.3 or +13.3, isocitrate dehydrogenase -8.4 or -20.9). The table says so.
- Lists of cycle regulators differ between books and species; the notes say so.
- The ADP set treats isocitrate dehydrogenase as a simple Michaelis-Menten enzyme and says the real one is cooperative.
- ATP values are 2.5 and 1.5; the older 3 and 2 are named in the accounting topic.
