# Calculus chapter 10, The definite integral: second reader's report (2026-12-30)

All 171 questions were solved without the keys, by hand; the 101 numeric and typed keys were then compared by script with a SymPy or plain Python value. **No wrong keys, one wrong mistake value.** Both written problems and
the worked examples were recomputed: correct.

| Where | Change | Why |
|---|---|---|
| sigma-notation 6 | mistake value 25, not 17 | both products taken as positive give 6 + 5 + 8 + 0 + 6 = 25 |
| sigma-notation 16, net-change 16, u-substitution 16 | one wrong option is now a second right one | "Select all that apply" with one right answer |
| sigma-notation, notes | other numbers for counting terms and for a late start | "4 to 10 has seven terms" and "begins at 11" answered questions 4 and 12 |
| area-riemann-sums 3 | options in words, without 7.5, 9.5 and 11.5 | they printed the answers to questions 1 and 2 of the set |
| area-riemann-sums 13 | y = x³ from 0 to 3, area 20.25 | the question printed the formula that question 12 asks for |
| integral-properties 5, 6, 8 | 5 asks for the lower bound from two small boxes, 1 + √2; 6 and 8 reworded | figure label, lesson caption, notes caption and question 8 all gave the old answer 2 |
| integral-properties, notes | caption without 3.24, 2 and 6; other numbers in the first lines | gave the answer to question 8 and the data of question 10 |
| ftc-part-two, Cleo's work and 7 | 1/(x − 2)² from 1 to 4 | notes and lesson work 1/x² from −1 to 1 in full, reason included |
| u-substitution 10 | tan 3x on (−π/6, π/6) | the integral of tan x is printed in the table, the text and the glossary |
| substitution-definite-limits, figure | "both areas are the same" | it printed 4.91, the answer to question 1 of its own set |
| substitution-definite 4 | last option in words | it printed 4.91 too |

**Typed answers:** 36 `expr` items, 281 forms through `CclCas`: equal forms accepted, wrong forms refused, unfinished forms sent back where `forbid` asks for it, and each authored mistake gets its own hint. "+ C" is
needed where asked. Exceptions, all in `ccl-cas.js` (not changed):
- `cos √x`, `sin √x` and `ln √x` without brackets are sent back with "A function needs something to act on" (u-substitution 13 prints sin √x itself). `cos(√x)` works.
- 3.14159 is accepted as the exact value π (ftc-part-two 11): the tolerance is relative, 1e-6. 3.14 is refused.
- −arctan(3/x)/3 is refused in u-substitution 12. It jumps at 0, so on the whole line it is not an antiderivative.

**Checks after the edits:** content check of the seven topics with changed questions, map check, `checkFrq`, and the term scan of notes, lessons, glossary, figures, every explanation and the written problems: clean.

**Figures:** all 19 were looked at, and the changed one again. The level in the water tank was measured from its path: right.

**Facts read:** area computations by Eudoxus and Archimedes, and the link with tangents seen by Torricelli, Barrow and Newton (MacTutor, "A history of the calculus"). **Not confirmed, from memory:** the long S from Latin summa;
Riemann's name on the sums.

**Originality:** one search for the buoy problem. One result was opened (University of Kentucky, "Sunshine Power and Energy"): no battery, lamp or average power. The other results were not opened, and the area function problem and the
data sets were not searched again. **Overlap:** the list was read as far as its 20 longest runs: file keys, stock wording and one theorem sentence.

**Not checked:** no page was built and no `expr` item was tried in a browser. Left as they are: in the mower set, question 4 states the −32 that is one leg of question 2; six single items have the right option as the longest,
within the limit of the check.
