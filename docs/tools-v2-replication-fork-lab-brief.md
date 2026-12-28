# Tools v2: Cell and Molecular Biology Replication Fork Lab (brief and build notes)

Status file for `cellbiology/tools/replication-fork-lab.html` (Chapter 4, topic replication-fork, free; also serves replication-origins
and telomeres-telomerase). Standard: `docs/tools-v2-standard.md`. Built 2026-12-27. Independent review 2026-12-27: **PASS** (below).

## The one main idea
**New DNA grows only 5′ to 3′ and the old strands run opposite ways, so one side is made in pieces.**

## Why students struggle
In interviews, one upper-division student could say of the 5′ to 3′ direction only that they had been told it since eighth grade, and an
introductory student was unsure which strand leads and which lags (Southard et al. 2016, CBE Life Sci Educ 15:ar7, PMC4803096; read
through a summary). So the tool makes the direction something you cause by moving the fork, not a label.

## The best existing tools: rule 10, parts a to c (opened in a browser 2026-12-27/28)
| (a) Tool | How far it was used | (b) Smart, and used here | (c) Confusing, missing or annoying, and fixed here |
|---|---|---|---|
| Replication Fork Explorer (dmccreary.github.io/biology) | A marker opened, the quiz opened | Tap any part and read its job at once: ours now does this on the first tab | A still picture under 13 numbered markers with crossing lines. Nothing moves, so the order of events is not seen. The quiz asks only for names |
| NetLogo Web, DNA Replication Fork | Set up, run, instructions stepped to 2 of 7. The drag tasks were not done: my browser could not take hold of a drifting enzyme | The student moves the helicase; free nucleotides with their three phosphates drift in | Seven pages of instructions and about 15 controls before anything happens. No 5′ or 3′ in what I saw. Its page says that any open nucleotide can be copied, so the reason for pieces is missing |

Only these two interactive ones were found. BioMan's replication game answered with a server error. The Samford page is an animated GIF and
the LabXchange item is a video (seen in search results, not opened).

**(d) What ours does better:** you move the fork yourself, forward and back, see why each piece must start again, and can stop any one protein
to see what its job was.

## The design
- **One knob for time in all three tabs.** On "Copy DNA" it lies beside the fork, and the fork itself can be grabbed. Wide pictures run
  right; narrow ones are turned (never mirrored, so the helix stays right handed) and run down.
- **Copy DNA:** helix, helicase, topoisomerase, binding protein, primase, polymerase III with its clamp, polymerase I, ligase. Tap one for
  its job.
- **Stop a protein:** eight buttons (or tap it on the picture). It stops at the red mark and drifts off; a flag shows where a healthy fork
  would be; one red label names what piles up.
- **Chromosome end:** human, letter by letter. The last primer leaves a gap of 12 letters. Telomerase brings its RNA, adds GGTTAG three
  times, and the other strand is filled in. A divisions slider shrinks the telomeres.
- Colors: blue gray old strands, green leading, orange lagging, pink RNA, purple telomerase, red what goes wrong.

## Test yourself (seeded, no limit), five parts, 26 kinds of problem
Read a fork (3′ ends, which side is in pieces, where the next nucleotide or primer goes, oldest or newest piece, what ligase can seal; four
views of the fork; marks on the picture can be tapped). Which protein failed (a picture without proteins, pulse and chase data, a tube with
one protein left out). Write the bases (next nucleotides, primer, new strand, telomerase repeat). Pieces, time and twist. Chromosome ends.
`?seed=12&type=missing` opens one; `?tab=out` or `?tab=end` opens a tab.

## Model and accuracy
- The fork shows *E. coli*; the end shows human proteins. "?" says so. *E. coli* helicase rides the lagging template (moves 5′ to 3′), human
  helicase the leading one.
- Course numbers: 1,000 bp a second; pieces of 1,200 (the notes: 1,000 to 2,000); telomeres 7.5 kb, 70 bp lost each time, stop near 5.0 kb.
- Helicase without polymerase: about 35 nt a second (PMC11470591, read through a summary). Twist: one turn per 10.5 bp opened.
- Telomerase adds GGTTAG in vertebrates (PMC2527122, read through a summary). The full RNA stretch 3′-CAAUCCCAAUC-5′ is
  the 5′-CUAACCCUAAC template of Feng et al. 1995, Science 269:1236, read the other way (reviewer opened the abstract, PubMed 7544491).
- Not measured, and said behind "?": how far a fork gets after a protein stops. Simplified there too: flat DNA behind the fork, long primers,
  no trombone loop, the last primer at the very last letter, trimming left out of the picture.

## Checks run (2026-12-27)
- Node tests: at every step, for every stopped protein, new strands grow only at 3′ ends, pieces never overlap, nothing is sealed over RNA,
  nothing jumps. 300 problems of each type solved again by a separate checker; planted mistakes caught.
- Chromium at 320, 390, 768, 844 by 390, 1024, 1440, 1920: 20-odd moments of each tab with every protein stopped, and every kind of problem
  answered wrong then right: no labels touching, no marks touching, no sideways scroll, no page errors (in reduced motion). With motion on:
  the knob dragged to both ends, keys, the fork grabbed. Dark looked at by eye at 390 and 1440. Median frame 17 ms while playing.
- The builder did not compare it with Gel Lab (its Premium card was in the way); the reviewer did.

## Open
- No real phone, screen reader program or students.
- The home page's tool line (`scripts/lib/course-homes.json`) is not changed: that file is shared.

## Independent review (2026-12-27): PASS
- Science: strand ends, primers, fragments and all eight stopped proteins checked in frames, and the chromosome end letter by letter at ten
  moments. Sources opened: Feng 1995 abstract (template); PMC11470591 (helicase about 35 nt a second alone, near 1,000 coupled);
  PMC3812275 (short fragments pile up without ligase, and keep their RNA without polymerase I and RNase H); O'Donnell Lab page (clamp ring,
  direction). The last three were read through a summary or in part. Not found in a source: how fast twist or hairpins stop a fork ("?" says so).
- Picking checks: passes. The evidence of struggle is thin (interviews in one study, Southard 2016, reread); no larger study of
  replication direction turned up in three searches. Direction and order in time are clearly better seen than read.
- Fixed: the helix turned left handed in mirrored problem views; the name of the binding protein pointed at bare DNA when no bead was drawn, and
  beads lay over polymerase; on short screens names ran into the knob and "stops here"; "12 letters short" came back while telomerase left;
  cause line colors at the chromosome end (leading green, lagging orange, telomerase purple); a note behind "?" that real pulses put more label in short pieces.
- Phone on its side (844 by 390): the picture is now 376 px and fits the screen; Gel Lab and Membrane Potential are 560, Cell Cycle 780.
- Look: level with Gel Lab at 1440. The sweeps get past Premium by answering `assets/premium.js` with `has()` true, in the test only.
- Broken on purpose: knob dragged off the stage, buttons mashed, tabs changed while playing, blank and nonsense answers, 60 problems wrong
  then right: no errors. Nine screen sizes, 103 moments each, reduced motion: no names touching each other or a control.

## Files
`cellbiology/assets/tools/replication-fork-lab.js`, `.css`, `math/replication-fork-lab.js` (`CelMath.replicationForkLab`),
`cellbiology/data/tools/replication-fork-lab.json`, `scripts/lib/cellbiology-tool-checks/replication-fork-lab.mjs`,
`scripts/test/cellbiology-tool-replication-fork-lab.test.mjs`, cover `assets/covers/tools/cellbiology/replication-fork-lab.svg`.
