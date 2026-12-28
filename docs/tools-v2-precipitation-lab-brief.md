# Tools v2: General Chemistry Precipitation Lab (brief and build notes)

Status file for `generalchemistry/tools/precipitation-lab.html` (Chapter `aqueous-reactions`, topic `precipitation-net-ionic`; Premium).
Standard: `docs/tools-v2-standard.md`. Built 2026-12-28. Independent review 2026-12-28: **PASS** (see Review).

## The one main idea
**Dissolved ions move apart; only the pair that sticks leaves the water, and the rest watch.**

## Why students struggle (read by the builder)
Kelly and others 2021, Chemistry Education Research and Practice 22, 886 (doi 10.1039/D0RP00071J), interviews with 20 general chemistry
students in the US. Asked for the best picture of dissolved silver nitrate, 9 chose ions in pairs, 4 a clump, and 7 the separate ions. Its
review of earlier work names the same ideas: whole units before mixing, a solid made of separate pairs, and dissolved products in pairs.
The NC State thesis in the plan was not opened. The four wrong pictures in "Pick the picture" come from these ideas.

## Research (rule 10)
| | Javalab, Precipitation Reaction | Physics Classroom, Precipitation Reactions Concept Builder |
|---|---|---|
| (a) Opened and used? | Yes: AgNO₃, then NaCl, then KI | Yes, as a guest: opened its net ionic equation activity and one question, not finished |
| (b) Smart | Ions drift freely, any salts can be added in any order, spectators keep moving | Pick the two ions that stick before writing; common wrong equations as choices; help for each question |
| (c) To fix | Each click adds one formula unit (BaCl₂ gives one Ba²⁺ and two Cl⁻; corrected in review); the solid is one ball marked AgCl, not ions in a crystal; no chromate; no task and no link to an equation | No picture of the water at all; 48 fixed questions |

The Animated Teacher's virtual lab was opened, but its simulation sits behind a consent button that was not pressed, so it was not used.
(d) Ours: a crystal grows ion by ion while every other ion keeps moving, and the net ionic equation is what is left when those are taken out.

## The design
- **Picture:** a window into the water. Every ion carries its charge; many atom ions stay whole. Beside it the same beaker "by eye".
- **Dissolve a salt:** drag how much falls in. Water takes the ions off one by one, or the crystal stays. A bulb lights only with free ions.
- **Mix two solutions:** pick two bottles, drag how much of each. The pair that sticks builds one crystal; the others drift on.
- **Write the equation:** whole formulas, all ions, net ionic. In the last one the spectators are struck out and fade in the water too.
- "Show water" turns the water molecules around each ion on or off (oxygen toward a positive ion, hydrogen toward a negative one).
- Behind "?": the solubility rules of the notes, how to read the picture, the steps, what is simplified, and a safety line.

## Navigation
Explore (three tabs) <-> Test yourself (top bar). In Test yourself: "What to practice", Check, Hint, Show the answer, then Next problem. "?" and its
close button return to the same screen. `?seed=4242&type=picture` opens one problem.

## Test yourself (seeded, no limit; different problems found in 2,000 draws of each kind)
Does a solid form? 1,324, Pick the picture 780, Which ions watch? 593, Net ionic equation 1,386, How much solid? 2,000, Choose the bottle 310,
Use it all up 153 (set on the picture). Each wrong choice gets its own reply.

## Model and accuracy
- 15 positive and 10 negative ions. What dissolves follows the table in the notes. Pairs that dissolve a little or do something else are
  never used (Ag₂SO₄, PbCl₂, CaSO₄, Ca(OH)₂, AgOH, CuI, most carbonates of small ions, and others; `MURKY` in the model).
- Formulas and equations come from the charges. A solid takes whole units; ions too few for one more unit stay in the water ("?" says so).
- The crystal is flat and its pattern is not the real one for each salt; ion sizes follow the real order, drawn closer together.
- Colors of the colored solids were checked in review (below). Colors of the solutions are still from general knowledge.

## Checks run (2026-12-28)
- `scripts/test/generalchemistry-tool-precipitation-lab.test.mjs`: the table against the notes' rules typed apart; every Explore setting against
  taking solids out one at a time; 968 pairs of bottles, every equation counted atom by atom and by charge; the notes' worked problems;
  300 problems of each kind answered again.
- `scripts/tools-v2/precipitation-lab-sweep.mjs`: eleven widths, light and dark, 6,708 checks, none failed. It counts the ions drawn while they move,
  and that no free ion rests inside the crystal. Also mouse, keys, reduced motion, wrong and right answers in every kind.
  Frames at 1440 with the most ions and water on: median 17 ms, 95% within 17 ms.
- Found and fixed on the way: a crash that left three kinds of problems without a Check button; a free ion drawn inside the crystal; one unit
  of solid that looked like a loose one; the equation cut off at 1024 by 768.

## Review (2026-12-28, independent)
**PASS.** Nothing blocks.
- Chemistry: 3,000 "How much solid?" problems worked again from their printed text with separate atomic masses, none wrong. What dissolves was read against the notes' table.
- Colors, against Wikipedia's compound pages and its qualitative analysis page, with Javalab's table: agree for the silver, lead, chromate, sulfide,
  hydroxide, nickel, cobalt and copper solids. The white solids not named there (such as zinc and magnesium phosphate) were not looked up one by one.
  Iron(III) phosphate was drawn white; it is a yellowish white precipitate (ASM handbook, search excerpt), now pale yellow. Cobalt(II) hydroxide often comes out blue first: said behind "?".
- Rule 10: Javalab used again with BaCl₂ and AgNO₃. One line in (c) was wrong and is corrected. The Physics Classroom activity and the Kelly study were not opened again. (d) holds: the
  crystal grows ion by ion, the rest keep moving, and the spectators leave the line and fade in the water.
- Fixed: after "How much solid?" the picture had no ion left over although the words named one; tiny ions in Test yourself at 1024; small beakers under an empty wall.
- Looked at 390, 768, 1024 and 1440, light and dark, with the flagship beside them in one theme per width; a wrong answer, then the shown answer, in all seven kinds in that theme. The sweep ran again at those widths: 3,378 checks, none failed (its frame reading was slow while the machine was busy; read again: median 17 ms, 95% within 33 ms).

## Open
- **Premium does nothing yet:** `assets/premium.js` does not know General Chemistry (the course is hidden), so the tool opens for everyone in a preview.
- No touch drag on a real phone, no screen reader program, no students. Set beside the flagship in review.

## Files
`generalchemistry/assets/tools/precipitation-lab.js`, `.css`, `math/precipitation-lab.js` (`GchMath.precipitationLab`),
`generalchemistry/data/tools/precipitation-lab.json`, `scripts/lib/generalchemistry-tool-checks/precipitation-lab.mjs`, the test and the sweep.
