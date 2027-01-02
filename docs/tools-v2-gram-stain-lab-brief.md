# Tools v2: Microbiology Gram Stain Lab (brief and build notes)

Status file for `microbiology/tools/gram-stain-lab.html` (Chapter 1, topic staining; also listed in Chapter 2, topic
bacterial-cell-walls; free). Standard: `docs/tools-v2-standard.md`. Level to match: `docs/tools-v2-membrane-potential-lab-brief.md`.
Built and reviewed 2026-12-27: PASS.

## The one main idea
**Each step acts on the wall, so a skipped or mistimed step gives a wrong color.**

## Research (rule 10)
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| Staining Studio, singhgursahib0007.github.io (read through a summary) | Buttons pour four liquids on a mixed smear; no times | Known cells of both kinds on one slide | Times that matter, steps that can be skipped, the wall itself |
| A Gram stain simulation reviewed by MERLOT, id 790280 (the review, read through a summary) | Steps can be done wrong, then a microscope view | Wrong steps are allowed | Its reviewer's complaint: students are never told what went wrong. Here the cause line says it at once |
| Labster, Pearson and McGraw Hill labs (search listings only, not opened) | Paid virtual labs | Nothing | |

## The design
- **Picture:** a bench with four numbered bottles and a slide on its tray; above it the cells through the lens, and one wall of each
  kind cut across (thick mesh; thin mesh under an outer membrane), in the colors of the notes' figures.
- **Tab 1, Do the stain:** tap a bottle and it pours; the seconds run and the dye goes in, clumps, is washed out or is replaced.
  A later bottle skips the ones before it. Tapping an earlier one goes back to that step. Undo and New slide.
- **Tab 2, Change a step:** a finished slide; pick a bottle, drag its time (0 leaves it out), or switch to an old culture.
- Lens, walls, slide, result words and cause line all read one set of running times (`A.t`), so they agree in the middle of a change.
- **Not color alone:** each result is a word beside a drawn cell; the two kinds differ in shape; purple is much darker than pink;
  colorless cells have dashed outlines; dye, iodine and safranin are three different shapes; a skipped bottle is crossed out.
- Behind "?": this slide's steps, what each step does, how to read the picture, a table of wrong colors, what is simplified.

## Test yourself (seeded, no limit)
Predict the slide, Find the slip, Read an unknown (beside known cells), A different wall (eight cases), Set the steps (on the picture).
The lens is covered while it would give the answer away, and the picture plays the steps afterward. `?seed=4242&type=slip` opens one.

## Model and accuracy
- Dye taken up, clumps formed and safranin taken up rise toward full within seconds. What a wash leaves is exp(−(t/τ)^n), with its own τ
  for each wall, for clumps and for loose dye. A cell is purple with half of its dye or more.
- The τ values are **set, not measured**: they make the usual times work and the slips do what the Chapter 1 notes say. "?" says so.
- Times: CDC's video gives 15 s, 15 s, a few seconds until the runoff is clear, 30 s; the SUNY MCC lab manual gives 1 min, 1 min,
  5 to 10 s, 1 min. "Usual" on the time line is 15 to 60 s for the dyes, 5 to 15 s for alcohol, 30 to 60 s for safranin.
- Dye is drawn in the wall (Wilhelm and others 2015, PubMed 25879387: crystal violet does not cross the cell membrane).
- Left out, and said behind "?": the rinse after each step happens by itself; acetone is faster; smear thickness; iodine's own tint.
- Left out, and said behind "?": safranin left on far too long can slowly replace the purple (ASM protocol, PMC10679832).

## Review (independent, 2026-12-27): PASS
- **Steps against published guides.** ASM Gram Stain Protocols (Smith and Hussey, 2016): 1 min, 1 min, 5 to 15 s, 30 s to 1 min; too much
  alcohol gives pink gram-positive cells, too little gives purple gram-negative cells; old cultures give a mix; a whole wall is needed.
  Iodine: microbeonline.com says that without it the stain would wash out of all cells. The outer membrane is lost in the alcohol
  (Beveridge and Davies 1983, PMC217903, abstract). No page was found that states the color with crystal violet, alcohol or safranin left
  out; those three follow from what each step does and agree with the notes. The wall-less cases rest on ASM's "whole wall" rule.
- **Dropped:** the "outer membrane stripped off before the stain" case. Sources say only that alcohol strips it during the stain.
- **Fixed:** with reduced motion on a phone, a right answer in Find the slip or Read an unknown threw a drawing error and stopped the
  scroll and focus (the site's reduced motion rule gave the new height a tiny transition). An old culture with a 60 s wash blamed the old
  walls; it now says too much alcohol. Half washed cells had a pink outline before any safranin. "?" now covers long safranin and thick smears.
- **Seen:** 390, 768 and 1440, light and dark, all five problem types with a wrong and then a right answer (or the answer shown).

## Checks run (2026-12-27)
- All 8,748 settings of the four times, on four walls, against a lab manual's table written apart from the model; single cells against
  a step by step solver; the cause line at every setting and step; 300 problems of each type (100 of Set the steps) answered again.
- Playwright (Chromium) at 1440 and 390: the four steps with words and cause line compared in the middle of every pour; skip, undo, go back;
  each time dragged by mouse to both ends and read against the table; 50 quick random changes; keys alone; the right answer in three
  problems of every type, and wrong answers then "Show the answer" in one; reduced motion (a short fade). No console errors.
- By eye at 390, 768 and 1440 in light and dark, and at 320, 844 by 390, 1024 by 700 and 1280 by 720: no sideways scroll. Beside
  the Membrane Potential Lab, not beside the Water pollution flagship itself.
- Frames on the shared, busy build machine (no graphics chip): 17 ms at 390; at 1440 17 to 33 ms at rest and up to 50 while a bottle pours.

## Open
- On a phone the first question comes above the picture, as in every tool of this frame. On a phone on its side, and at some small
  sizes, the picture is taller than the screen. A fresh first visit on a phone shows the cause line just under the fold.
- The microscope field is far too tidy for a real smear. No real micrographs.
- No cover (`assets/covers/tools/microbiology/` does not exist yet). No real phone, screen reader program or students.

## Files
`microbiology/assets/tools/gram-stain-lab.js`, `.css`, `math/gram-stain-lab.js` (`MbiMath.gramStainLab`),
`microbiology/data/tools/gram-stain-lab.json`, `scripts/lib/microbiology-tool-checks/gram-stain-lab.mjs`,
`scripts/test/microbiology-tool-gram-stain-lab.test.mjs`.
