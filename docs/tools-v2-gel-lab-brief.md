# Tools v2: Cell Biology Gel Lab (brief and build notes)

Status file for `cellbiology/tools/gel-lab.html` (Chapter 8, topic gels-blots, Premium; also serves restriction-cloning in the same
chapter). Standard: `docs/tools-v2-standard.md`. Pattern: `docs/tools-v2-membrane-potential-lab-brief.md`. Built 2026-12-27;
independent review 2026-12-27: PASS.

## The one main idea
**Cut sites set the lengths of the pieces, and small pieces run farther.**

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| MathBench "Playing with plasmids", Univ. of Maryland (page read through a summary; its applets not opened) | Click sites onto a plasmid and run the gel; find a missing site; design a plasmid for a gel, several answers accepted | Forward and backward; any map that fits is right | Sites are dragged and the bands follow; a wrong map gets a reason |
| Benchling virtual digest (help page read through a summary) | One lane per digest, a ladder, click a band for its size | Lanes side by side | The DNA stands beside the gel; one piece is traced through every lane |
| UBC Science Creative Quarterly virtual lab (page read through a summary) | Digest lambda DNA, then run it | Nothing copied | |
| Wikipedia, agarose gel electrophoresis (read through a summary) | Distance against log size, where it fails, uncut circles | What is simplified | |

## The design
- **Picture:** a double helix (circle or line) with enzymes gripping each site, and a gel in its tank with wells, wires and glowing bands.
- **Tab 1, Cut the DNA:** drag a site and the bands move. 0 to 3 sites per enzyme, circle or line (it unbends), three lanes (first
  enzyme, second, both). A lane's button shows the DNA cut by what is in that tube. A tapped piece is ringed in every lane. "Run the
  gel" fills the wells and runs all bands at steady speeds. It opens on the notes' 5.0 kb PstI and SalI plasmid.
- **Tab 2, Read a size:** a reading line crosses the gel onto a graph that shares its height, then drops to the size. Log or ordinary
  scale. It opens on the notes' band at 41 mm, about 1,700 bp.
- The cause line works back in words: "PstI gives 3.6 + 1.4, SalI cuts the 1.4, into 1.1 + 0.3 kb".
- Behind "?": a table of this gel, how to count pieces, work back and read a size, what is simplified.

## Test yourself (seeded, no limit)
Predict the pieces, Which lane is it, Read a size, Count the cuts (two equal pieces may hide in one band), Work back to a map (on the
picture; your bands come up dashed after Check), Which way is the gene. Named slips: circle taken for a line, positions for lengths, a
total that is off, an ordinary scale, pieces mixed up with cuts. `?seed=66&type=map` opens one; `?tab=read` opens tab 2.

## Model and accuracy
- Lengths are whole tenths of a kb, so sums are exact. Sites of one enzyme stay 0.3 kb apart, of two enzymes 0.1 kb.
- Distance: straight against log size through the notes' two points (3,000 bp at 32 mm, 1,000 bp at 50 mm).
- "Read a size" accepts 8% either way; "Work back to a map" 0.1 kb per piece, and any map that gives the bands.
- Simplified, and said behind "?": the line is perfectly straight; an uncut circle is two bands whose places (as if 0.65 and 1.6 times
  its length) are only for illustration; every site is cut; overhangs are not counted; the run is speeded up.

## Checks run (2026-12-27)
- Pieces against a separate model that walks the DNA block by block (more than 10,000 maps); the why line on 3,000 random maps; 300
  problems of each type solved again; the notes' worked problems.
- Playwright (Chromium): a site dragged round the circle and to both ends of the line, keys, random clicks, bands against the separate
  model; 360 problems at 390 and 180 at 1440 answered, no labels touching; wrong then right for all six types at 390 and 1440, three
  at 768 dark; Explore at 320 to 1920 and 844 by 390; reduced motion; dark. No console errors, no sideways scroll.
- By eye beside the Membrane Potential Lab. The Water pollution flagship opened only as its Premium card, so it was not compared.
- Frames during a run, on a busy machine: median 17 ms at 1440 and 390; with the CPU slowed 4 times 17 at 390 and 117 at 1440.

## Independent review (2026-12-27): PASS
- **Recomputed separately:** 60,000 digests (circles, lines, shared sites, no cut) and the ladder distances agree. Map grading agrees on
  73,582 placements for 250 seeds, turned and mirror-image maps included; pieces of equal length are counted and marked 2×.
- **Fixed:** on a line with two sites of the first enzyme, a wrong order of its pieces was answered "Move" the second enzyme, which no
  place could satisfy; it now says to move the first enzyme's sites. "3600,1100,300" was misread. In dark, the choice that was not chosen
  looked chosen. At 768 the leader of "1.1 kb" ran under "0.3 kb" (site names now go when the DNA has little room). The total steps
  aside for the first cue.
- **Phone drag:** a touch drag on the opening plasmid reached every step, 5 to 8 px each; the map check accepts 0.1 kb either way.

## Open
- On the longest DNA an inner site's step is only about 4 px on a phone. On a phone on its side the picture is taller than the screen.
- No cover. No real phone, screen reader program or students.

## Files
`cellbiology/assets/tools/gel-lab.js`, `.css`, `math/gel-lab.js` (`CelMath.gelLab`), `cellbiology/data/tools/gel-lab.json`,
`scripts/lib/cellbiology-tool-checks/gel-lab.mjs`, `scripts/test/cellbiology-tool-gel-lab.test.mjs`.
