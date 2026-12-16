# Chapter 11 accuracy review (independent, 2026-12-15)

Chapter `regulation-tools`, seven topics. The reviewer did not write it. Every item, prerequisite question and written-problem
part was solved from the stem before the key was looked at, and `self-ch11.md` was read only after the content.

## Checked

| What | Count | Result |
|---|---|---|
| Questions solved from the stem | 140 of 140 | one broken key, four options that contradicted their own explanation, one duplicate option |
| Lesson prerequisite questions | 14 of 14 | right |
| Written problems | 3, 14 parts | right; one part's "check my number" box asked for a number the prompt never asked for |
| Numeric and setup keys, recomputed by hand and by script (no `GenCalc`) | 27 items + 2 FRQ checks | all agree |
| Sequences on both strands, own script (`/tmp/rev11/seq.mjs`) | 120 bp target and four primers, 78 bp target, 80 bp FRQ target and three primers, KpnI and BamHI sites, guide, PAM, cut, three edited alleles, both proteins | all agree with the text |
| lac tables rebuilt from my own model (repressor pool, then each copy, then CAP) | `lac-mutants-s2` (4 diploids), the lac written problem (3 strains × 4 conditions + the predicted fourth), every genotype item | all agree; every genotype question has exactly one answer among its options |
| Figures as PNG at 330 px and 640 px | 14 of 14 | biology right, no label touching a line or a label, each matches its caption and alt |
| Pages at 390 and 1280 px, light and dark, by script | 14 pages | no sideways scroll, no console error, every figure loads (the script's "image not loaded" lines were lazy-loading, checked by eye) |
| Looked at by eye | all seven notes at 390 dark and 1280 light, two lessons, three written problems, practice and review | fine |
| British spellings (coordinator's sweep) | all Chapter 11 sources | 4 found and fixed |

At the end of the review a full content run reports one `meta` failure that is not this chapter's and not mine:
`pages.json tool lac-operon: FAIL: no script genetics/assets/tools/lac-operon.js`. A tool builder working in the same folder has
registered `genetics/data/tools/lac-operon.json` in `pages.json` (both uncommitted, neither touched here) before its script
exists. It is reported by every run, including `--topic <id>`; the item, bank, written-problem and tool counts are 0 failing throughout.

**Keys that were wrong: one** (`gen-lac-mutants-1`). "Select all" items with exactly one right option: 4 of 19 after the fixes
(was 3 of 19). The map check is clean and the content check is clean for everything this chapter owns.

## Wrong or misleading, fixed

| Where | Change | Why |
|---|---|---|
| `gen-lac-mutants-1` | rewritten in place: "select every strain whose break this table identifies on its own", key = strain 6 only | the key named strains 4 and 5 as the ones that "have to be" sites, while its own explanation said the table cannot tell strain 2 from 4 or strain 3 from 5. The question as written had no answer. The rewrite keeps the id, the stimulus and the teaching point, and adds a fourth one-answer "select all" to the chapter |
| `lac-mutants-s1` text | "Five of them carry a break ...; one behaves as the wild type does" | it said every strain had a break, but strain 1 is inducible for both proteins, which is wild-type behavior |
| `lac-operon` notes | the operator is "just downstream of the promoter, between it and the start of `lacZ`" (was "just upstream of the promoter") | O1 is centered at +11, overlapping the −10 region and ending near the start of `lacZ`. The lesson prerequisite, the glossary and the figure already had it downstream, so the notes were the outlier |
| `lac-operon` notes (twice), `figures/lac-operon.json` alt, `lac-operon-attenuation.svg` description | with tryptophan plentiful the ribosome reaches the leader's stop codon "just past region 1" and covers part of region 2 (was "the stop codon, which sits in region 2") | the standard account is that the ribosome paused at the stop codon covers part of segment 2. The drawing itself already said "ribosome covers region 2" |
| `gen-lac-operon-5` | option 6 is now "cyclic AMP supplied in the medium raises the activity even when lactose is absent" (false, cultures 3 and 5 read 2 there) | the old option, "cyclic AMP enters the cell from the medium", was true and admitted to be true in its own explanation, in a question asking for every supported conclusion |
| `gen-cloning-pcr-sequencing-4` | option 6 now says the KpnI sites lie in the **last** 40 bases (false; they begin at 8 and 28) | same defect: the old option was true ("True of the sequence", said its explanation) and not keyed |
| `gen-genome-editing-5` | option 6 now says the three clones were each cut at a different place (false) | same defect |
| `gen-cloning-pcr-sequencing-10` | option 4 is now 5′-ATCGTAACGCTTAG-3′, the read written backwards | the old option, 3′-TAGCATTGCGAATC-5′, is the same molecule as option 3 read the other way, so two options were one answer; its explanation also called it "the read reversed" when it was the reverse complement |
| `gen-lac-mutants-15` | stem: "every row whose scores **can only be explained by** an `I` allele acting on a copy other than its own" | in row 4 the superrepressor does reach the wild-type copy; the scores simply cannot show it. The old stem made row 4 a second defensible answer. The explanation for that option was rewritten to say so |
| `gen-eukaryotic-regulation-2` | stem now gives the kidney column of the series (4, 5, 62, 9, 5) | it quoted only the −2,400 and −1,100 rows, but the key localizes the silencer to −1,600 to −1,100, which needs the row in between |
| `frq-lac-mutants-two-copies`, part (d) | the prompt now also asks how many times higher the glucose-free readings are; the sample answer gives 12 | the part carried a "check my number" box whose key was 1,800 ÷ 150, a number the prompt never asked for |
| `genome-editing` notes | added the 1 July 2026 FDA extension of Casgevy to children aged 2 and older, and "as of December 2026 we found no other approved one" | the notes gave "12 and older", which has been out of date since July 2026 |
| `genome-editing` notes | added that sources put the PAM-proximal span at 8 to 14 bases, so ten is a rule of thumb | settles `ch11-seed-region` |
| `epigenetics-rna-interference` notes | "Three of the five are shown here" | the worked problem said five cell lines and showed three rows |
| `lac-mutants` notes | Jacob and Monod "around 1960" (was "in the 1950s") | the partial-diploid work and the operon model are 1959 to 1961 |
| `cloning-pcr-sequencing` questions, `forward-reverse-genetics` questions (×2), `epigenetics-rna-interference` figure alt and its SVG description | hybridisation → hybridization, colour → color (×2), recognises → recognizes | British spellings; `check-site` rejects them in visible text. Nothing else in the chapter's questions, notes, lessons, glossaries, written problems, figure data or SVGs matched a 30-word British-spelling sweep |

## Checked and left alone

- Every expression table was rebuilt from an independent model: settle the repressor pool for the cell (any `I`<sup>s</sup> wins,
  else any `I`<sup>+</sup>, else none), then read each DNA copy for promoter, operator and its own `Z` and `Y`, then take the best
  result per protein, with CAP deciding only the rate (2 resting, 150 slow, 1,800 fast). Every published row agrees, including the
  superrepressor-with-`O`<sup>c</sup> strain and the cyclic AMP rescue, and the trp table multiplies out (2 × 70 × 8 = 1,120).
- All sequence work agrees on both strands: the bottom strand printed under each target is the exact complement; primer X and
  primer B are the only bottom-strand primers; W/Z and Y/C are top-strand; the only converging pairs are W+X (120 bp) and A+B
  (80 bp); KpnI cuts at 8 and 28 and BamHI at 61; the 78 bp target's PAM is 43 to 45, its guide 23 to 42, its cut between 39 and
  40 (3 bp from the PAM, between codons 13 and 14); the FRQ target's PAM is 42 to 44, guide 22 to 41, cut between 38 and 39,
  inside codon 13. Translating the three clones gives exactly the proteins claimed, including the detail that clone 1's codon 13
  still reads GAT because the base pulled in from downstream is also a T.
- Off-target items: with position 1 at the PAM-distal end, site R's mismatches (16 and 18) and site S's (20) fall inside every
  published seed span, so no item depends on the exact number.
- Epigenetics wording: the strict definition (through cell division, no sequence change) is used consistently in the notes, the
  glossary, the lesson and `gen-epigenetics-rna-interference-6`; the cross-generation claims are hedged and the Bird 2024 source
  was opened and verified (Front. Epigenet. Epigenom. 2:1434253).

## Originality

Searched by organism, numbers and task, each as its own search; the tool returns titles and snippets, so "no match" means nothing
close surfaced.

| Ours | Closest found | Action |
|---|---|---|
| lac partial-diploid genotype tables (`lac-mutants-s2`, the written problem, the notes' worked problems) | widely circulated single-genotype multiple-choice items, e.g. `I+ P+ O+ Z+ Y−` / `I+ P− O+ Z+ Y+` on Chegg, Quizlet and several course flashcard sets; our `s2` row 3 and the first worked problem are its mirror image, with `Z−` where it has `Y−` | kept, and logged as `ch11-lac-genotype-overlap` in needs-author. Five alleles and two structural genes give a small genotype space, so overlap cannot be avoided; no stem, table, numbers or task matches a published one |
| four-condition wild-type table (off, off, high, low) | the same table is in every textbook | generic, like <i>Aa</i> × <i>Aa</i>. Kept |
| mouse promoter deletion series, 100 / 96 / 12 / 6 in liver and 4 / 62 / 9 / 5 in kidney, with flipped and moved constructs | only real promoter-deletion papers and method protocols | kept |
| 5,800 bp restriction map, EcoRI 1,200 / 1,800 / 2,800 and HindIII 2,500 / 3,300 | other teaching maps with other numbers (miniPCR, Vanderbilt, Boston University) | kept; the genre is standard and the numbers are ours |
| fungal sporulation ordering (`sns1`, `neg1`, `spk1`) | research papers on sporulation only, no problem set | kept |

Not searched again, because the author searched them and nothing in them changed: the STR trio, the microRNA reporter, the
methylation drug series, the fish screen counts, the off-target site list.

## Could not be confirmed

- The author's "Griffiths, Klug, Sanders, Snustad, MIT 7.03" sets were compared only through what a web search returns.
  The textbooks themselves could not be opened here, so a problem that exists only inside a printed book would not have surfaced.
- Whether any approved genome-editing therapy other than Casgevy exists: nothing turned up in the FDA novel-approval lists for
  2025 and 2026, and the notes now say "as of December 2026" rather than claiming it is the only one.
- `ch11-epigenetic-strictness` stays open: it is a choice for the owner, not a fact to settle. The other three Chapter 11 open
  points are now settled in `docs/genetics-needs-author.md`, with sources.

## Teaching

Notes run 1,217 to 1,421 words, against 1,072 to 1,348 in the chapters already reviewed, so this chapter is at the top of the
range but not outside it (Chapter 2's `one-gene-crosses` is 1,348). One sentence that only repeated the sentence before it was
merged into it along with the fixes above; nothing else read as filler, and the length is carried by worked problems, which the
guide asks for.

## Follow-up: worked problems given their own data (2026-12-15)

In four topics the notes' worked problem used a subset of the data the practice set then uses, so those items were partly
pre-solved on the notes page. Each worked problem now has its own data and the practice sets are untouched. New numbers and
sequences were generated and checked with my own script (`/tmp/rev11b/`), not `GenCalc`.

| Topic | Was | Now |
|---|---|---|
| `eukaryotic-regulation` | mouse liver and kidney, −2,400 / −1,100 / −700 / −120, 100 / 96 / 12 / 6 and 4 / 62 / 9 / 5; flip and move 96 / 92 / 88 | a rat gene in a muscle line and a skin fibroblast line, −3,200 / −1,900 / −800 / −150 to +60, muscle 100 / 94 / 9 / 5 and fibroblast 3 / 48 / 7 / 4; flip and move 94 / 97 / 85. The silencer is now found at the first step and the enhancer at the second, the other way round from the practice set |
| `epigenetics-rna-interference` | three rows lifted from the five-line practice table (3%, 71%, 46%) | three lines of its own, A 6% / 100 / 103, B 58% / 14 / 52, C 89% / 3 / 36 (a twelvefold rise in C). The reporter problem now runs 100 / 35 / 97 / 91 with six changed bases, against the practice set's 100 / 28 / 96 / 31 with seven |
| `cloning-pcr-sequencing` | the practice set's 120 bp target and its primers W, X and Y under other names; the product was the whole fragment | a 90 bp target of its own with three 20-base primers. The working pair is P2 + P3, the product is 80 bp, and the last 10 bases are not copied, so the arithmetic is no longer "the product is the fragment". The decoy P1 is the same stretch as P3 on the other strand. The lesson's misconception box was moved to the new numbers (20-base primers, 80 bp product) |
| `genome-editing` | the practice set's 78-base target, PAM 43 to 45, guide 23 to 42, cut between 39 and 40, clones −1, −3, +1 | a 69-base coding region of its own, PAM 38 to 40 (TGG), guide bases 18 to 37, cut between 34 and 35, which falls **inside** codon 12 rather than between codons. Clones: −9 (in frame, three residues gone), +1 T and −2 (both frameshifts). Gaining one base and losing two land in the same register, so clones 2 and 3 share a tail, which is a new point the practice set does not make |

Checked afterwards: every sequence re-derived on both strands (the new 90 bp primers each occur once, P3 is nowhere on the top
strand, the 69-base region translates to the protein quoted, and all three clones were translated again); every arithmetic claim
recomputed (36 ÷ 3 = 12, 100 → 35 is about two thirds lost, 85 of 94 survives the move); every practice item in the four topics
re-solved against the new notes, each still with exactly one answer and none of them now worked through on its notes page; no
figure or alt text carries any of the changed data, so none needed changing. Content check and map check clean, the map check run
against the built preview so the notes prose is scanned too (36 pages). The four pages were previewed again at 390 and 1,280 px in
light and dark: no sideways scroll, no console error, every figure loads. Originality: the four new 20-base sequences return no
web hits at all, and no teaching problem was found for the muscle-against-fibroblast deletion series or the edited-allele trio.
`genome-editing` is now 1,482 words and `cloning-pcr-sequencing` 1,447, up from 1,418 and 1,419, because the new worked problems
carry more explicit sequence; four sentences that repeated a slip bullet or an item were cut to hold the rise down.
