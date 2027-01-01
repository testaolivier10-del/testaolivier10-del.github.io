# Calculus chapter 18, power series and Taylor series: second reader (2026-12-30)

All 161 questions and both written problems were solved before looking at the keys. **No wrong keys; one key rounded the unsafe way** (`taylor-remainder` 10). Interval endpoints and error bounds were worked out again.
All 18 figures were looked at. Content check, map check, `checkFrq` and a scan of explanations, lessons, glossary and written problems for later terms: clean.

## Tunnel problem: replaced
The University of Washington worksheet came up in our own search too. Its address redirects to another one that no search returned, so it was not opened and a match could not be ruled out. New problem
`frq-power-taylor-series-clogging-filter` (10 points): flow 20e^(−t²/100) L/min through a filter. Keys: 92.29 L, error at most 0.037 L (true value 92.256, true error 0.0355), 3.16 min. One search for it: no title looked like it.

## Typed answers
308 forms of the 34 `expr` items went through `CclCas.grade`: every equal form is accepted, no wrong one is.
- `taylor-maclaurin-series` 15 and `using-taylor-series` 18 accepted cos(π/3) and arctan(1/√3) as the "sum". Now `forbid`, and the question asks for a fraction or a multiple of π.
- 14 items: typing the function instead of its polynomial was marked wrong without any hint. Each now has one.
- `ccl-cas.js` (not touched): a wrong answer that matches no planned mistake, sign, factor or constant comes back with no note. One general line would help.

## Questions changed
- `taylor-remainder` 10: the bound holds up to 0.7953 h, but the key said 0.80, where it is 0.01024. Now "round down", 0.79.
- Solved in the notes or shown by a figure, so new: `power-series` 5, 9, 16; `radius-interval` 17; `functions-as-power-series` 2, 9; `differentiate-integrate-series` 5, 7; `taylor-polynomials` 8, 18;
  `taylor-maclaurin-series` 12; `binomial-series` 8, 13.
- "Select all" worded as if one answer were right: `power-series` 14, `functions-as-power-series` 17, `binomial-series` 18, `using-taylor-series` 15.
- `frq-...-one-series` a: its number box wants the radius, which the prompt did not ask for. It does now.

## Notes changed
- Length: the content check counts formulas as words, the brief does not. Without formulas, seven of the nine pages had 580 to 683 words (`radius-interval` 707, `taylor-remainder` 746). All nine now have 700 or more, with new points, not filler:
  why divide and not subtract, a Taylor polynomial from a differential equation, how the six series are related, how far off a binomial partial sum is, √10.
- Worked examples that answered a question were changed: x/(9 + x²); Σ x²ⁿ/(16ⁿ√n), (−4, 4); ∫ sin(x²) from 0 to 0.6 = 0.07133; y' = 1 + x²y; a ramp of 8 m in place of the rope; ∛7 from 8 for the wrong M.
- Taylor's theorem now names its condition on the n-th derivative. The hook of `taylor-remainder` gave two answers (2.648 and 0.0039). The lesson of `taylor-polynomials` pointed at a T₈ that its picture does not show.

## Figures changed
`taylor-remainder-where` printed "largest value: at x = 7", the answer to question 2; its alt text and the alt text of `taylor-maclaurin-series-factorial` ("from n = 12 on") did the same. Labels lay on curves or an axis in `power-series-partial`,
`functions-as-power-series-bell`, `radius-interval-ratio`. The open dots of the last one are now explained, since open means "diverges" in the next figure.

## Not confirmed
- Newton and the 1660s (`binomial-series` hook): from memory, for author and reader.
- Originality of the questions: only `college_overlap.py`; it shows the Taylor series formula shared with AP® Calculus BC and stock phrases. The rope problem is a known theme.
- `taylor-remainder` 17 (the mean value theorem as the case n = 0) still asks what the notes say. Nothing was tried in a browser.
