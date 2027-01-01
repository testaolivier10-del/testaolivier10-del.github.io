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

**Redrawn 2026-12-31 after the BLOCK (pictures only; model, problems and checks untouched).** The inside of a nucleus, with the locus as one DNA rope unwinding from its chromosome and turning round at the edge, so the segments are about twice as large. RAG is a drawn protein with one arm for a 12 (hollow blocks) and one for a 23 (solid): it takes hold of the tapped segment, says what it still needs, pulls the loop, cuts it, and the circle leaves and stays in view; TdT builds the seam. Before the first joint the paper shows what RAG looks for, for the locus in hand; after it, the joint as a double strand and the gene so far, held back until the joint is built (3.4 s). `makeJoint` keeps the locus as it was (`before`) for the picture. The question pictures use the same DNA.

## Weak points for the reviewer

- `who` has 8 variants and `rule` 32; everything else runs into the hundreds. `frame` has 37 distinct
  (gained, lost) pairs, which is what the question is.
- The seam sequences are invented, so a student cannot look a segment up; "?" says this plainly.
- The joint's animation is about 3.4 seconds and cannot be replayed except by making another joint.

## Independent review (2026-12-31): BLOCK on the picture, then PASS on recheck 1 (at the end)
By an agent that built none of these, in Chrome at 390, 768 and 1440 (and 320, 1024 by 768, 1280 by 720, 844 by 390), light and dark, motion on and off.

**What blocks.** Rule 12. Side by side with the flagship (`environmental-science/tools/water-pollution.html`, a full-bleed lake with soil, plants and fish), this stage is a schematic: rounded flat boxes in a row, a thin legend and a readout panel. Measured on the stage area at 1440, the three commonest colours cover **86% of it before the first joint and 78% after** (white 45% and the pale grey band 37%), against 25% for the Acid-Base Lab's stage. The band between the locus and the signal legend is empty at every width, and before the first joint the whole right-hand panel holds four lines of text in an otherwise blank card; at 390 the same panel is a 230 px empty box. The brief does not record a side-by-side with the flagship, which rule 12 asks for. Everything else in the tool is sound, so this is a redraw of the stage, not a rebuild: fill the band (the cell or nucleus the locus sits in, the circle that floats off, RAG itself at rest), give the segments material instead of flat fills, and let the readout panel hold something before the first joint.

**Fixed by the reviewer (verified):**
- **A question whose words and key disagreed.** With one try, the "fails" variant of `tries` asked "What share of cells **gets a good joint** on a single try?" and keyed 66.7%, the share that fails: a student answering 33.3%, the right answer to the question as written, was marked wrong. It now asks for the share that fails, with a hint to match (about 5% of `tries` problems were affected).
- **Rebuttals on the right answer.** `opts` carried each option's "why" even when that option was the correct one, so the key for every `frame` problem (300 of 300) and a quarter of `rule` problems held a line contradicting itself ("leaves 0 over when divided by three, so the frame is shifted" beside "Yes: ... so J stays in frame"). The right option now carries no rebuttal. They were never shown to a student (`grade` shows a why only on a wrong pick), so nothing a student saw was wrong.
- **Rule 14, the known fault: the line ran ahead of the joint.** The cause line announced the finished joint ("RAG held the two signals ... TdT added 2 ...") at about 0.1 of the 2.2 second animation, 11 of 17 samples at 1440 and 8 of 12 at 390. While the cut, the circle and the seam are being drawn it now says only what is happening, and the result line is written when the animation ends (checked at 1440, 1024 and 390, motion on and off: 0 early frames, and the full line is in place 3.2 s after the tap).
- **The known fault: the first cue covered what it points at.** Where the locus wraps, the cue sat on the second row and covered 3 to 5 segment buttons (320, 390, 1024 by 768, 844 by 390, motion on and off). It is now placed under the lowest row: 0 covered at all seven sizes, both motion settings, and still on the first screen.

**Model redone.** The eight kinds were re-solved in Python from each problem's own words and data: **2,400 problems, 300 of each kind, 0 disagreements**, with P nucleotides checked against the reverse complement of the untrimmed end, the seam checked to be P + N + P, the 12/23 table, the frame arithmetic, (2/3)^n, the kit products, which V went with the circle, 2^n for TRECs and the four enzymes' jobs. Depth in 2,000 draws: seam 1,826, combos 2,000, left 1,271, frame 754, rule 640, trec 280, who 191, **tries 120** (the brief says everything but `who` and `rule` "runs into the hundreds"; `tries` and `trec` do not, and the brief should say so).

**Everything else checked:** all 15 rules but 12 hold; no sideways scroll, no control under 36 px, no overlapping control, no console or page error at seven sizes in both themes; all eight Test yourself kinds open, draw and label themselves, Check sits well inside the first screen on the four typed kinds, and an illegal pair is refused with its own message in Explore. 10 node tests and the content check pass.

### Sources to open (no web calls were allowed in this review)
The IMGT segment counts, the one in three and 5/9, the TREC ratio, and the 12/23 rule, all cited to the course notes; the sequences are stated to be invented. None looks wrong.

### Recheck 1 after the redraw (2026-12-31): PASS
Looked at 390, 1440 and 844 by 390, light, dark and motion off; the cue also measured at 320, 768 and 1024.
- **Rule 12 now holds:** a nucleus with its envelope and chromosome, the locus as one DNA rope, RAG as a protein that holds, loops and cuts, the circle kept in view, and a reader panel that is useful before the first joint.
- **Fixed:** on a phone on its side the cue covered the TdT slider (it now says "Tap two" and stands clear of it), and the "gene so far" line was cut off at both ends; on rows that run right to left the seam's letters
  stood the wrong way round against their neighbors and the reader panel; at 1440 "cut out, never copied" lay on a signal's "12".
- **Rule 14:** 0 frames with the result line before the joint is built. All eight kinds answered wrong, then right, on the page at the three sizes; no page error, no sideways scroll. The model was not changed.
