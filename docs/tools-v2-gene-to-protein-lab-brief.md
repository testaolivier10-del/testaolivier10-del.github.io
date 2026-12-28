# Tools v2: Cell and Molecular Biology Gene to Protein Lab (brief and build notes)

Status file for `cellbiology/tools/gene-to-protein-lab.html` (Chapter 6, topic genetic-code-trna, Premium; also serves rna-splicing,
ribosome-cycle and eukaryotic-transcription). Standard: `docs/tools-v2-standard.md`. Built 2026-12-28; independent review 2026-12-28: **PASS** (see Review).

## The one main idea
**A change in DNA matters only through what it does to the RNA, and then to the protein.**

## Why students struggle
- Stop codons: asked what a new stop codon does, 38% were wrong about transcription and 31% about replication; the usual wrong idea is that
  it halts copying and gives a shorter RNA (Prevost, Smith and Knight 2016, CBE Life Sci Educ, PMC5132362).
- Copying against expressing: before a PCR lab only 9 of 49 second-year students said a gene is amplified whether or not it is expressed
  (Wright 2013, PMC3706170).
- DNA to RNA: 20% of 128 students described the arrow as one molecule turning into another (Wright, Fisk and Newman 2014, PMC4041510).

All three were read through a summary of the page, not word for word.

## (a) The best existing tools, opened in a browser 2026-12-27
| Tool | How far it was used | (b) Smart, and used here | (c) Confusing, missing or annoying, and fixed here |
|---|---|---|---|
| Concord Consortium, DNA to Protein | Run: transcribed, translated, the Edit DNA box opened | Letters pair one by one; the chain leaves with named amino acids | The gene ends at its stop codon, so the RNA ends there too: it shows the very mistake students make. No promoter, intron or untranslated ends. Editing means retyping the whole sequence, and what changed is not marked. Translate refuses until a slow film has ended |
| Gene Explorer (UMass Boston), JavaScript version 1.1 | Run by the reviewer 2026-12-28 (intro.bio.umb.edu, JsGenex_Exam): typed in a gene with promoter, intron and terminator, then the same gene with one base of the splice signal changed. The older Java version does not run | Pre-mRNA, mRNA and protein are worked out at once from any sequence; the old protein stays under the new one | It opens on four bases and an empty protein, so the student must bring a gene. Made up signals (GUGCG, CAAAG, GGGGG). Upper case inserts, lower case changes. A broken signal silently turns all of it into one exon; nothing says why or that cells more often skip an exon. Small text, nothing moves |
| Learn.Genetics, Mutate a Gene | Opened; **the interactive did not start** (no WebGL in that browser) | Its page says plainly that a change need not change the protein | By its page: a piece from the middle of a gene, so no promoter, splicing or stop to lose |

Learn.Genetics, Transcribe and Translate a Gene: opened by the reviewer; its start picture could not be pressed in that browser, so not used.
PhET Gene Expression Essentials opened, but its parts are drawn on one canvas that my browser could not drag. It has no letters to change.

**(d) What ours does better:** tap any one base of a ready gene that has real signals and see straight below it which molecules change,
which do not, and why in words, then watch that same change at work. (Gene Explorer has the intron and the promoter, but not the why.)

## The design
- **Change a base:** four rows of letters. The chosen base is always in the middle, and a yellow path runs from it down to its amino acid
  or stops where the base drops out ("Cut out with the intron"). A, C, G, T, Add, Delete stand over it. The rows turn over one after the
  other, DNA first. Each row says what happened to it. Eight ready made changes, a new gene, the code table one tap away.
- **Run the gene:** the same gene with the same change: polymerase, cap, splicing with its loop, tail, pore, ribosome, release. As
  polymerase passes the stop codon a red label says "copied, not obeyed".
- **Copy the DNA:** the same gene before a cell divides. Everything is copied, the change too, and no protein is made.
- Colors: blue gray DNA, pink RNA, green new DNA (as in the Replication Fork Lab), teal protein, orange only for "changed".

## Test yourself (seeded, no limit), five parts, 19 kinds of problem
DNA to RNA (template, coding strand, which strand, anticodon); RNA to protein; one change in a codon; which molecule changes (a place, a
table of results, lengths after a new stop); copying and expressing. `?seed=12&type=where` opens one; `?tab=run` or `?tab=copy` a tab.

## Model and accuracy
- `express(gene, bases)` is the only place that decides what a change does. Rules from the notes: TATA box 30 before the start (TATAAA or
  TATATA works), GU, AG and the branch point A (19 before the end), cut 15 after AAUAAA (AUUAAA works), first AUG with a purine three
  before or a G after.
- Said behind "?": the gene is invented and short; steps follow one another; a broken splice signal always keeps the intron in (also said and drawn on the page when it happens, see Review); no new
  splice sites; "hardly any" for a broken box or tail signal; no nonsense-mediated decay (no stop here lies 50 bases ahead of the joint).
- Problems about an early stop place it in the last exon, where that decay does not act.

## Checks run (2026-12-28)
- Node: every single change (substitute, add, delete at every base) in 12 genes: one DNA always gives one result, and the words fit the
  model; the ready made changes in 30 genes; the film step by step; 300 problems of each part solved again by a separate checker with its own
  code table; planted mistakes caught.

## Browser
Widths 320, 390, 768, 844 by 390, 1024, 1440, 1920, every tab with five kinds of change, stepped through: no name label touches another or
leaves the picture, no sideways scroll, no page errors (reduced motion). All 19 kinds of problem answered wrong and then right at 390, 844,
1024 and 1440 (768 and 1024 in dark). With motion on: rows turning over, swipe, tap on the mRNA, knob to both ends, keys, Add, Undo, New
gene, Play, tour, hints. Median frame 17 ms while playing, 33 ms at the slow end.

## Review (independent, 2026-12-28): PASS
- **Splicing, fixed.** A student could have left thinking that a broken splice signal always keeps the intron in. In human genes the usual
  result is that the exon is skipped (Abramowicz and Gos 2018, PMC6060985; Krawczak 2007, PMID 17001642, abstract: unless another usable site is
  near). Skipping needs an intron on both sides of the exon; this gene has one intron, so keeping it in is right here. Now a small drawing
  and two sentences say so under the picture whenever a splice signal is broken, the cause line says "this gene's only intron", and "?" says
  it in full. They also say that much of such RNA never leaves the nucleus, as the course's notes on export and decay do.
  Test yourself: the skipped exon problem now starts from a broken signal, and both it and the kept intron say which is more common.
- **The course's notes:** nothing conflicts. `rna-splicing` does not say what a broken signal does; `rna-export-decay` and the Genetics
  notes agree with the above.
- **Phone on its side, fixed.** The ready made changes sat above the picture. They now come after it: the picture starts at 218 px, as in
  the Replication Fork Lab, and after one scroll the whole picture and the changes fit on 844 by 390.
- **Also fixed:** the tour pointed at empty space if the tab was changed in the middle of it; "Nucleus" and "Cytosol" touched the row names
  on low screens; on a phone "1 base changed" touched "Intron".
- **Checked with the reviewer's own code and code table:** 400 genes (strands, template read 3′ to 5′, frame, start, stop, ends, GU, AG, the
  branch point, five ways to break splicing in each) and 400 problems of each of the 19 kinds (except the four answered by facts, `site`,
  `machine`, `cells`, `build`, which were read): no mismatch. 780 random clicks at 390, 844 and 1280: no error, no sideways scroll.
- Not blocking: on a phone the cause line and the splicing note lie below the picture, so they need a scroll; the picture gets about 80 px
  lower on a desktop when the note appears.

## Open
- Not compared side by side with the Water pollution flagship. No real phone, screen reader program or students.
- The home page's tool line (`scripts/lib/course-homes.json`) is left to the lead.

## Files
`cellbiology/assets/tools/gene-to-protein-lab.js`, `.css`, `math/gene-to-protein-lab.js` (`CelMath.geneToProteinLab`),
`cellbiology/data/tools/gene-to-protein-lab.json`, `scripts/lib/cellbiology-tool-checks/gene-to-protein-lab.mjs`,
`scripts/test/cellbiology-tool-gene-to-protein-lab.test.mjs`, cover `assets/covers/tools/cellbiology/gene-to-protein-lab.svg`.
