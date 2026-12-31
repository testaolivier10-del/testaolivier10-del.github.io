# V(D)J Lab (Immunology, fourth tool, Premium)

Built 2026-12-31 under `docs/tools-v2-standard.md` (all 15 rules and the Test yourself map) and the plan in
`docs/college-courses-3-tools/immunology.md`, pick 4. Topic `rag-recombination`; also `vdj-gene-segments`,
`receptor-diversity`.

**One idea.** Choice makes thousands, the ragged seam makes the rest, and two joints in three are unreadable.

Files: `immunology/assets/tools/vdj-lab.js` and `.css`, `immunology/assets/tools/math/vdj-lab.js`,
`immunology/data/tools/vdj-lab.json`, `scripts/lib/immunology-tool-checks/vdj-lab.mjs`,
`scripts/test/immunology-tool-vdj-lab.test.mjs`, one entry in `immunology/data/pages.json`.

## Rule 10: the best existing versions

a. **Opened and driven in the cloud browser**, 2026-12-31: **none could be opened, and that is the finding.**
`mysimulator.uk`, whose own counter says 54,333 simulations, returns **0 results** for "V(D)J" in its search box,
and its immunology category has eight simulations, none on receptor assembly. `heyprof.app`'s catalogue has DNA,
mutations, PCR, operons and the code wheel but nothing on V(D)J. The Davidson College B cell animation named in the
plan is dead Flash. Research tools (IGoR, VDJviz, AIRRSHIP) analyze finished repertoires; they do not teach the
joint. The nearest things that were opened and used are the two antigen-presentation simulations used for the MHC
Presentation Lab (`docs/tools-v2-mhc-presentation-lab-brief.md`), plus our own `gene-to-protein-lab` and `gel-lab`
in Cell and Molecular Biology, which are the two nearest on the site: a sequence the student edits with the
consequence drawn.
b. **Smart, and taken:** from `gene-to-protein-lab`, that an edit to a sequence should show its consequence in the
molecule immediately; from the paper-and-yarn classroom activity the course notes describe, that the segments
should be physical things you pick up.
c. **Fixed here:** paper segments cannot show the signals, the circle, the trimming or the frame; and nothing on
screen anywhere lets a student try an illegal pair and be refused.
d. **Ours:** the student taps two segments and RAG either refuses the pair, in those words, or runs the whole
joint, and the seam it builds is then read out base by base and counted in threes.

## The picture

A locus along its chromosome on a `LevlFx.canvas`, with the chromosome itself drawn in the corner and zoom lines
down to the band. Every segment carries its signal drawn as the real thing: a triangle for the block of 7, a line
whose length is the spacer, a square for the block of 9, with "12" or "23" under it. The segments are real
buttons in an overlay, so a keyboard works and every one has a name and a pressed state. On a joint: RAG appears
over the pair, the circle with the signal joint floats away, the segments between them disappear with it, and the
seam is built base by base under the chromosome. On a narrow screen the chromosome runs on to a second row rather
than shrinking the blocks to nothing.

Beside it, the joint read out: the end of one segment, the P runs in green, the N run in pink, the start of the
next, the codon brackets, and a verdict for the gene so far. Finished genes are tallied, which is how the one in
three shows itself.

**Main control:** tapping two segments. **Secondary, quiet:** a drag for how many bases TdT adds, three chips for
trimming, and "Start the locus over". Six preset cases, including the illegal 23 with 23 and the other chromosome.

## The model (`ImmMath.vdjLab`)

Exact sequence arithmetic, no randomness where the answer has to be checkable. Sourced on "?":
- the signal's three parts and the 12/23 table, the four steps of the joint, P nucleotides as the mirror image of
  an untrimmed end and none at all on a trimmed one, TdT's N nucleotides, the circle that is never copied, the
  IMGT segment counts, the one in three and the 5/9 of two tries, and the TREC ratio as 2^n: the course notes.
- **Chosen, not measured:** the segment sequences, written for this tool and copied from no database; the small kit
  on screen; the hairpin always opened 2 bases off center; trimming taking the same number off both ends. Every
  segment is written so that an untouched joint reads through, which makes the seam the only thing that decides the
  frame; "?" says so.

The page's units carry the ends they still have, so a V joining a DJ uses the D's own V-side end, and the frame is
counted across both joints. The codon brackets in the panel show six bases of the left segment and six minus
(trimmed mod 3) of the right, so what is left over at the end of the row **is** that joint's own shift: the
picture, the brackets and the verdict cannot disagree.

## Test yourself (eight kinds, generated)

`seam` (name every extra base: P against N, the notes' own problem), `frame` (productive or not), `tries` (1/3,
5/9, and over a sample of cells), `combos` (the kit, with the kappa-or-lambda trap), `rule` (12/23, why a heavy
chain takes a D, why kappa does not, what the spacer does), `left` (what is still on the chromosome), `trec`
(divisions, cells per circle, circles left), `who` (which enzyme, which joint, and what a broken one costs).
The `rule` pictures draw the signals unlabeled where the question asks which spacer is where, so no figure answers
its own question.

## Checks

`node --test scripts/test/immunology-tool-vdj-lab.test.mjs`: 10 tests, all passing, including the whole 12/23
table, the P and frame arithmetic, the notes' 240 / 42 / 10,080 and 5/9, and 300 seeded problems of all eight kinds
re-solved with separate code. `node scripts/check-immunology-content.mjs`: 0 failing. Screenshots at 390, 768 and
1440 in light and dark, looked at, plus reduced motion and the "?" sheet: no console errors, nothing overflowing,
no touching labels.

## Decisions made for the owner (also one line each in `docs/tools-v2-owner-log.md`)

- Tapping two segments is the main control, with the segments as real buttons over the canvas, rather than a drag.
- The chromosome wraps onto a second row under about 580 px instead of shrinking the blocks.
- Every segment is written to read through when untouched, so the seam alone decides the frame.
- A refused pair is a teaching moment, with its own message, rather than something the tool prevents.

## Weak points for the reviewer

- `who` has 8 variants and `rule` 32; everything else runs into the hundreds. `frame` has 37 distinct
  (gained, lost) pairs, which is what the question is.
- The seam sequences are invented, so a student cannot look a segment up; "?" says this plainly.
- The joint's animation is about 2.2 seconds and cannot be replayed except by making another joint.
