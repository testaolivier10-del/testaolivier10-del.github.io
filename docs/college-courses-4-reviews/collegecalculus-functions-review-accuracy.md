# Calculus chapter 1, Functions you need: second reader's report (2026-12-30)

All 124 questions and the two written problems were solved by hand before the keys were opened. **No wrong key.** One mistake hint was wrong. The 14 figures were looked at.

## Changed
- `frq-functions-review-one-log-two-domains` (c): the hint about the bracket hung on the answer 1. That slip (2x − 1) gives 4, so the hint now waits for 4.
- Answers printed next to their question: the triangle figure showed √(1 − x²), which question 2 asks for (now "?"); `function-families` 9 showed 68.5, the answer of 7; `inverse-functions` 8 showed the formula of 7.
- Notes that solved a question with the same numbers now use other numbers: the sign, |x − 2|, the snow (now a candle), 7x² − 3x⁵ + 4, x² − 6x + 11, the factors of the cubic, the diving bell (now a camera in a lake),
  √(4 − x), √(x − 3), sin(5π/4), B = 16 + 1.6t, x² − 1, the lake light, arcsin(−√3/2), sin x = 1/4. The lesson of `function-families` too (hole or no hole).
- Typed answers that only repeated the question were marked right: sin(5π/4), tan(arcsec(−3)), arcsin(−√3/2), arccos(−1/2), arcsin(sin(6π/7)). They are now sent back (`forbid`).
- `transform-combine` 14: its three hints could never appear, since the wrong forms have no value on the question's domain. Each hint now has its own domain.
- `inverse-trig-functions`: ramps of 1 to 6 were called wheelchair ramps, which is far too steep. Now ramps for carts and scenery.
- "Select all that apply" worded for one answer: `function-basics` 18, `inverse-trig-functions` 17. `trig-review` 16 named only x, but one option has a y as well.

## Changed in `collegecalculus/assets/ccl-cas.js` (whole course)
- A typed h² (raised 2) is stored as h^(2), so a question with `forbid=['(']` sent a right answer back "with brackets". Those brackets no longer count.
- A mistake may have its own `domain`: `{ expr, why, domain }`.

## Typed answers
Every `expr` item of chapters 1 and 2 was run through `CclCas`: 373 typed forms (equal forms, unfinished forms, common wrong forms), all graded as they should be. Every numeric key, fraction form and hint was run through `CclGrade`.

## Not done, or left as it is
- Some questions still ask what the notes say in words (for example `function-basics` 2 and 16). They check reading.
- `function-basics` 11 accepts (1/x)/(1/x + 1), an equal form that is not a single fraction. No sign can be forbidden without refusing the key.
- One search for "One logarithm, two domains", titles only. One result was opened through a page summary: Pearson, ln((x + 1)/(x − 1)) in two forms, graphs compared. Same idea, other numbers and tasks, so ours stays. The pedal problem
  and the data sets were not searched again.
- Not checked: the pages in a browser. The 0.1 mm of the paper fold is an assumption; with it 42 folds give about 440,000 km.

## Checks
Content check, map check, `checkFrq` and the term scan (questions with explanations, lessons, glossary, figures, written problems) are clean. `college_overlap.py`: the table of exact sines and stock phrases.
