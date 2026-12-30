# Calculus chapter 2, Limits: second reader's report (2026-12-30)

All 153 questions and the two written problems were solved by hand before the keys were opened. **No wrong key.** One mistake hint had the wrong sign, and one option could be read two ways. The 18 figures were looked at.

## Changed
- `frq-limits-hole-and-two-lines` (a): the hint on dividing the constants waited for 2; −6/3 is −2.
- `tangent-velocity-problems` 15: "It may not cross the curve" can mean "must not" or "perhaps does not", and the second reading is true. Now "It is not allowed to cross".
- Answers printed next to their question: the drone figure had "slope 3" and "slope 2.4" (now "tangent" and "secant"); the figure of `limits-at-infinity` had "y = 2" and "y = −2" (now marks on the axis); `tangent-velocity-problems` 8
  showed the answer of 7; `one-sided-limits` 12 that of 11; `limits-at-infinity` 9 that of 6.
- Questions that the notes had solved with the same numbers. New numbers in the question: the sled (now 2t² at t = 3), the locker (now at 1 hour), (x² − 16)/|x − 4|, two jumps (now the product), x⁴ sin(2/x), (x² − 9)/(x − 3),
  √x with ε = 0.3. New numbers in the notes: the tram (now a bus), √(4 − x), cos(πeˣ), (x + 3)/(x + 3)², 1/x − 1/x², three quotients, √(x² + 6x) − x, 8eˣ/(eˣ + 3), the pump.
- `limit-idea`: the worked problem read the very graph the questions ask about. It has its own graph now (`limit-idea-two-fingers`).
- `one-sided-limits` 15: arctan of a huge number passed as the exact value; now sent back. `algebraic-limits` 7: the starting form typed as −4 + t passed; now sent back.
- `limits-at-infinity` (notes): "every power outgrows ln x" is now "every positive power".
- `epsilon-delta` (notes): Weierstrass "above all" is now "gave it the form used today" (Wikipedia, Limit of a function, read as a page summary: Bolzano 1817, Cauchy 1821, Weierstrass 1861).
- "Select all that apply" worded for one answer: `tangent-velocity-problems` 15, `limit-idea` 15, `limit-laws` 16, `infinite-limits` 17, `limits-at-infinity` 17.
- Labels that touched a line: `one-sided-limits-two-sides`, `limit-laws-sum`, `algebraic-limits-canceling`, `limit-idea-hole-and-jump`.

## Typed answers
See the report of chapter 1: all `expr` items of both chapters were run, with a fix in `ccl-cas.js`.

## Not done, or left as it is
- The three areas in `squeeze-trig-limits` 6 to 8 are also worked out in the notes: the questions follow the proof step by step.
- `limits-at-infinity` 7 still shows the 60 that question 6 asks for, when a whole set is printed on one page (exams).
- One search for the curling stone, titles only, no close title. "A hole and two lines" is a standard form and was not searched.
- "Two hundred years" of limits without a clear answer: the time from the 1660s to the 1860s, from general knowledge.
- Not checked: the pages in a browser.

## Checks
Every new or changed key was worked out again in SymPy or plain Python. Content check, map check, `checkFrq` and the term scan are clean. `college_overlap.py`: file fields and stock phrases.
