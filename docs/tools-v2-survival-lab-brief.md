# Tools v2: Biostatistics Survival Curve Lab (brief and build notes)

Status file for `biostatistics/tools/survival-lab.html` (Chapter 17, topic kaplan-meier, also censoring-life-tables and log-rank; free). Standard: `docs/tools-v2-standard.md`.
Plan and evidence: `docs/college-courses-3-tools/biostatistics.md`, pick 1. Built 2026-12-30. **Independent review 2026-12-31: PASS**, no fixes needed (below).

## The one main idea
**An event cuts a step. Whoever leaves cuts none, but makes every later step bigger.**

## Research (rule 10)
Opened by the planner, not again by the builder: Kaplan-Meier Explorer (McCreary) was driven, Survival Curve Builder (CTTIR) only seen. Smart: medians dropped to the axis, ticks for leavers, words on
the next denominator. To fix: each slider move draws new random people, so luck hides the effect, and no single patient is ever seen. Ours keeps the same ten people and lets the student change one of them.
Evidence that students struggle (Windish 2007, 10.5% right on a Kaplan-Meier item) is in the plan; the builder did not reopen it.

## The design
- **Picture:** ten rendered people on ten paths along a river. An event is a stone they sit down on; leaving is a gate into the mist; still free at the end stands at the post. Above, on the same
  months, a stone wall is the curve. Each event cuts it down, with chips "6 of 8 get past".
- **Main control:** drag a person's last month (press anywhere on a path). Beside it, quiet: New stone or Leaves for that person. The curve of before stays as a thin dashed line until the next move.
- Quiet: the month knob and "Walk the months" (people walk, the wall is cut as they get there), "Compare two shortcuts", four examples.
- **Two groups** (own idea, own tab): six against six. Every event is shared out by who is still at risk; got and fair share grow side by side; the line says how often luck gives such a gap.
- Under the picture one or two plain sentences (`K.cause().say`) on what the change did, with the counts before and after.

## Test yourself (seeded, no limit)
Who is at risk, Cut the next step, Read the curve, Find the median (30% not reached), Someone leaves (what it does to the steps), Which shortcut, Find their curve (four small curves), Share out an event.
Eight settings for one group, four for two. After an answer the picture runs on to it. `?seed=4242&type=change` opens one.

## Model
`BstMath.survivalLab`. S(t) = product of (1 − d/n), events before leavers on a tie, median at the first S ≤ 0.5; log-rank with the hypergeometric variance, p from `BstCalc.chi2Sf`. The notes' two worked tables are
test cases (0.900, 0.675, 0.540, 0.405, median 13; O 3, E 5.42, V 1.55, chi-square 3.76, p 0.05). All people invented. "?" says: whole months, ten are far too few, the p-value is rough with so few,
and leaving must have nothing to do with the outcome.

## Changed from the plan
A wall instead of a staircase (the same shape, and it can be cut). "Drop the leavers" is a button on any data, not an example, and also shows the other shortcut. No tap to switch an ending: a labeled switch, so nothing
changes by accident. The mark for "still free" at the end counts as a plus sign, as in the notes.

## Checks run (2026-12-30 and 31)
- `scripts/test/biostatistics-tool-survival-lab.test.mjs` (11 tests: 400 random groups recounted month by month and against BstCalc) and the validator (200 problems of each of the 8 kinds solved again).
- `scripts/tools-v2/survival-lab-sweep.mjs`: 320, 390, 768, 1024, 1440, a phone on its side (844, 667), dark, reduced motion: real drags, keys, a press on a path, all examples, the walk; the wall drawn equals the curve
  of the people drawn. No page errors, no sideways scroll.
- Looked at: 390, 768, 1024, 1440, light and dark.

## Open
- No real phone, screen reader or student. On a phone "Nobody leaves" has ten steps close together: chips shorten to "7/8", a few stand off their step, and one is left out.
- At 1024 by 768 the people are small (about 33 px).

## Independent review, 2026-12-31 (reviewer did not build it): PASS, no fixes needed
Driven as a new student at 320, 390, 768, 1024, 1440 and a phone on its side: the four examples, both tabs, a person dragged along a path, New stone and Leaves, the walk, the two shortcuts, and all eight question kinds. No page or console error, nothing scrolls sideways, the first cue touches no control at any width, and Check sits on the first screen in every kind at 1440. The tool's own sweep (748 checks at 390, 768, 1024 and 1440) and its 11 tests pass.

**Model redone.** Kaplan-Meier, the median, the three shortcuts and the expected share were re-implemented from scratch by the reviewer and run against the problems: 500 problems of each of five kinds plus every `median` and `shortcut` that could be read from its words (about 2,200 in all) were re-solved independently, with **0 disagreements** — at-risk counts, the step as S × (n − d)/n, reading the curve both ways round, the median including "it is not reached", which shortcut a reported figure came from, and the expected share d × nₐ/n with two events as well as one. The opening example was also checked by hand against the picture: 0.900, 0.675, 0.540, 0.405 with the median at month 13, and the chips on the wall ("9 of 10", "6 of 8", "4 of 5", "3 of 4") are the right denominators at the right months. The picture is at the flagship's level: ten drawn people on their paths, the curve as a wall that is cut, every number on it from the same model.

**Sources to open.** None opened by the reviewer tonight (no page reads were available). Windish 2007 and the two existing tools are taken on the planner's word; nothing in the tool depends on a number from them.

**Not blocking, for a later round.** `median` and `match` have eight different wordings each (their options and data change), the thinnest of the eight kinds. On a 320 px phone and on a phone on its side the first cue is below the fold, because the picture starts below it.

## Files
`biostatistics/assets/tools/survival-lab.js`, `.css`, `math/survival-lab.js`, `biostatistics/data/tools/survival-lab.json`, `scripts/lib/biostatistics-tool-checks/survival-lab.mjs`,
`scripts/test/biostatistics-tool-survival-lab.test.mjs`, `scripts/tools-v2/survival-lab-sweep.mjs` (shared: `bst-sweep-lib.mjs`), `assets/covers/tools/biostatistics/survival-lab.svg`.
