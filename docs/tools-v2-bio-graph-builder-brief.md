# Tools v2: AP® Biology Graph builder (brief and build notes)

Status file for the v2 rebuild of `bio/tools/graph-builder.html` (rollout row 47, free, a skill tool, group B, wave 5).
Standard: `docs/tools-v2-standard.md`; process: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/bio-graph-builder.md`. Branch `claude/tools-v2-bio-lean3` (built with Hardy-Weinberg and the
forces of evolution), collecting on `claude/tools-v2-all`. NOT merged: waiting for the independent review, with an
accuracy check. Decisions made for the owner are also in `docs/tools-v2-owner-log.md`.

## The one idea
**The kind of variable on the x-axis decides the kind of graph** (science practice 4.A). A number scale the
investigators set (temperature) gets a line through the means; separate groups (fertilizers) get bars; two values
measured on each individual (seed mass and seedling height) stay as dots.

## Research (rule 10)
| Source | Seen how | What it does | What we took |
| --- | --- | --- | --- |
| Desmos graphing calculator, tables | known only | a typed table row appears as a point at once | a row becomes a point the moment it reaches the paper |
| Khan Academy "Create bar graphs / line plots" | known only | drag a bar top to its value, snapping | snapping and a forgiving target (Plot the data) |
| PhET Graphing Lines | known only | points dragged on graph paper with grid snapping | graph paper drawn as paper; the student's own axes in Test yourself |

No page was opened in this lean round (the plan's research was used as is). What ours does better: the same rows can
be redrawn as each kind of graph on the spot, and the cause line says what each wrong kind misleads.

## The design (Explore)
- **Picture:** an open lab notebook on a wooden desk, a spiral between the pages (stacked pages on a phone). Left
  page: the experiment's title, a small drawing of the setup (a test tube in a water bath with a thermometer; three
  bean pots; a seed on a balance beside a seedling and a ruler) and the table in ink on ruled paper, the x column in
  blue. Right page: graph paper (minor and major lines), the caption, the axes scaled with the data set's full-credit
  scale, the axis names with units (x in blue), "Error bars: ±2 SE" where the table has them.
- **Main control:** drag a row of the table onto the graph paper (a chip with the row's numbers follows the finger),
  or tap it, or Enter on it. It flies to its point, its error bar grows, and the graph takes its shape: the line draws
  through the points in x order, bars grow from the axis, dots stay apart. A row let go off the graph floats back.
  Plotted rows are ticked and greyed in the table; a row let go off the graph says "Drop the row on the graph paper" on
  the picture.
- **Quiet control:** "Draw as" Line / Bars / Dots on the graph page. The kind the data call for is the default; any
  other redraws the same points in red, and the cause line says what it misleads ("bars hide the trend", "a line
  invents in-between values", "joined seeds mean nothing"; a scatter of catalase means is "dots pass; a line shows
  more", amber, since many rubrics accept it).
- **Three tabs**, one per kind of x variable: Temperature (catalase, line), Fertilizer (bars), Seeds (scatter).
- **Under the picture:** the cause line, then Plot the rest and Clear the graph (shown only when they do something).
- **Cause line:** "Temperature on x → a scale they set → line graph → 3 of 6 plotted"; once every row is drawn the
  last pill is the trend read from the data ("peaks near 40 °C", "Fertilizer A highest", "heavier seeds, taller
  seedlings"), and when that happens the takeaway: "A number scale you set gets a line, separate groups get bars, and
  two values measured on each individual stay as dots."
- **Cue:** "Drag a row onto the graph", under the last row (in the room kept there for it).
- **Motion only while something happens:** a flight (0.3 to 0.5 s), a bar or error bar growing, the line drawing.
  Reduced motion: points land at once behind a short cross fade.

## Navigation map
| Screen | What is there | Leads to | Back |
| --- | --- | --- | --- |
| Explore, tabs 1 to 3 | tabs, purpose, Show me how, the notebook, Draw as, cause line, Plot the rest, Clear the graph | Test yourself; "?"; tour (row, Draw as, Plot the rest) | back arrow |
| Test yourself, Plot the data (opens first; `#plot`; an old `#<data set>` link becomes `#plot-<data set>`) | dropdown (Plot the data, Which graph?), the table and the student's graph paper on the stage; side panel: Data set (the six authored sets and "A new data set"), the steps one at a time (type, reason, axes, labels, scale, points with error bars), Check my graph | finished card: Next data set, Full explanation (each criterion met or what to fix), Fix your graph | Explore; the dropdown |
| Test yourself, Which graph? (`#practice`, `?seed=`) | the experiment in words; graph paper that names the axis and sketches the kind as you choose; three parts (x variable, kind, reason), Hint | finished card: New problem, Try this one again, Full explanation | Explore; the dropdown |
| "?" | Show me how; which graph for this data set (each kind's reason); the table; the scale used; what a full-credit graph needs | | close or Esc |

## Pool sizes (depth rule)
- **Plot the data:** the six authored sets (old ids and record ids kept: `graph-builder:<data set>:<criterion>`), then a
  new table every time from 23 experiment templates (9 line, 7 bar, 7 scatter; `graphData` in
  `bio-skill-problems.js`, record ids `graph-builder:gen-<template>:<criterion>`), each with a full-credit reference
  scale (`graphScale`) the validator checks with the page's own `checkScale`. 200 draws a template: distinct tables
  line 1,800, bar 1,400, scatter 1,400; distinct reference scales (the answers) line 177, bar 47, scatter 400.
  Floors in the validator: tables 1,000 / 800 / 800, scales 60 / 25 / 120.
- **Which graph?** (kind `gtype`, 31 contexts: 12 line, 10 bar, 9 scatter, with variants and counts): 300 draws a
  context give 455 line, 2,355 bar and 436 scatter distinct problems, and 12 / 10 / 9 distinct answer sets (the
  variable on x and the kind). Floors 250 / 300 / 200 and 10 / 9 / 9. Every key is recomputed by the validator from
  the context.

## What moved
| Old | Now |
| --- | --- |
| Plot the data steps, Check my graph, record ids, the data set picker | Test yourself, Plot the data, same steps and ids; the picker in its side panel with "A new data set" added |
| Free plot (sketch) | Explore (rows dragged onto the paper; Draw as); the free sketch on blank axes dropped |
| Data set picker in Explore | three tabs, one per kind of graph; all six sets in Test yourself |
| Type justifications | the cause line in Explore; the reasons in "?" and in Plot the data |
| "Read the lesson" | "Read the lesson: …" on Plot the data's finished card (when the lesson is built) |

## Decisions made for the owner
1. Explore plots the rows onto a fixed full-credit scale (the axes and labels are built in Test yourself); the free
   sketch on blank axes is dropped (Explore shows the idea, Plot the data does the building).
2. "Draw as" lets the student draw the same rows as a wrong kind of graph, drawn red, with the reason in the cause
   line; a scatter of means at set values is amber ("accepted"), as the authored sets accept it.
3. Plot the data generates new tables from templates (record ids `gen-<template>`) after the six authored sets.
4. A new practice part, Which graph?, for the one idea alone.
5. No shared `K.draw` in the kit: the drag from a row to the paper is the tool's own (small), so the kit is unchanged.

## Build notes
- Files: `bio/assets/tools/graph-builder.js` and `.css`; data: `explore`, `templates`, `practice` blocks
  (`bio/data/tools/graph-builder.json`); `"kit2": true` in `bio/data/pages.json`; generators `graphData`, `graphScale`,
  kind `gtype` in `bio/assets/tools/bio-skill-problems.js`. Validator: `scripts/lib/apbio-tool-checks/graph-builder.mjs`
  (templates, Which graph? keys, floors, Explore's words); tests: `scripts/test/apbio-tools-lean3.test.mjs`.
- Sweep (kept): `node scripts/tools-v2/bio-graph-builder-sweep.mjs <width> [--shots dir] [--perf]`: 18 states a theme
  (each tab empty, three rows, all rows, drawn as each kind), the first visit, three Test yourself hashes (`#plot`,
  an old `#catalase-temperature` link, `#practice`). Agree probe: the points, bars and error bars drawn are exactly the
  rows plotted, each where its numbers put it on the scale drawn; the ticks in the table are the same rows; the cause
  line counts the points drawn and names the trend only once all are drawn; the pressed Draw as is the kind drawn.
- Verified 2026-12-22: sweep 0 failures at all ten widths, light and dark (724 checks a width); perf (CPU × 4, other
  agents running) 390 and 1440: median 16.7 ms, p95 16.8 ms; apbio tests (153, with `apbio-tools-lean3.test.mjs`); content
  check; `build-apbio --check`; `check-site`; `check-weight`; `check-legibility` on both pages; `check-tool-use` with a
  local list (frame v2).
- Test hooks: `window.__gb`.

## Weak spots (for the reviewer)
- Plot the data's step form is the old one moved into the side panel (Previous / Next step); its picture is the
  student's own graph paper, not the notebook.
- On a phone with ten rows (Seeds) the table rows are 21 px and the y ticks label every other line.
- Which graph? sketches a generic shape of the chosen kind, not the experiment's data.

## Review fixes (2026-12-22)
Review: `docs/tools-v2-reviews/bio-lean3-review-2026-12-22.md` (BLOCK, five must fixes). Graph builder's share:
- Must fix 1: `gbErr` keeps every ±2 SE bar inside what the quantity can be (a template's `floor`, 0 for bars, 6 mm for
  the antibiotic discs; its `ceil`, 100%); a reading at its floor gets ±0, so yeast, substrate and broth tables at time
  or substrate 0 scale from 0, and a student's y-axis from 0 is full credit. The page takes "no bar drawn" as right
  where the table gives ±0. Validator: no bar past the floor or ceiling; a line's reference scale never starts below
  its floor. Test: 200 draws of every template, plus the review's three cases graded with an axis from 0.
- Must fixes 2 and 3: `gt-nests` keys the female's body mass on x; all 31 contexts scanned: every scatter context
  except seed mass (the seed is planted, so its mass comes first) now names its purpose ("to see whether arm span can
  be used to predict height"; trees, leaves, dogs, fish, finches, lizards too). Line and bar contexts were clear.
- Should fixes: the reasons in their own order (`whyOrder`; validator: each place used for each kind); each wrong pick
  in each part gets its reason (choice slips, read by `bio-tools.js`); a scatter pick in a line context: "Not the best"
  with "Accepted by many rubrics ... a line graph shows more" (keys stay "best graph", the reviewer's call); titles
  with `{rows}`; seed mass by seed and the amylase optimum by source (variants may carry `model`, `xr`, `dx`);
  `graphScale` may count in 0.005 (sunflower seeds).
- Checks: apbio tests (all pass, 14 in `apbio-tools-lean3.test.mjs`), content check, `build-apbio --check`,
  `check-site`, `check-weight`, `check-legibility` on both pages; sweep at 390 and 1440, light and dark, 0 failures.
