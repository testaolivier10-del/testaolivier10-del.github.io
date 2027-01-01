# Calculus, all 21 chapters: source check (2027-01-01)

421 of the 2,468 questions (one in six of every chapter, half of them the hardest it has) were solved before the keys were opened, then compared by computer algebra (SymPy). **No wrong keys.**
All 41 written problems were solved again: no wrong keys. Their 84 number boxes agree with a second calculation. Content check, map check and `checkFrq`: clean.

## Changed
- **Seven questions leaned on the one before them**, but practice shows a question without a shared panel alone. Each now says what it needs: `epsilon-delta` 11, `related-rates` 15, `initial-value-motion` 15,
  `optimization-business-science` 15, `optimization-geometry` 13, `functions-as-power-series` 15, `choosing-volume-method` 10. `logistic-growth` 14 was worded more clearly.
- `net-change` 1 to 3: the formula of the mower's velocity stood only in the picture. It is now in the text. (Solved from the words alone, the curve could be taken for straight lines, with other answers.)
- Written problem `more-derivatives-inverse-without-formula`: $\ln x + \arctan x$ with $(f^{-1})'(\pi/4)$ is a published question, word for word (https://www.wyzant.com/resources/answers/86521/if_f_x_ln_x_arctan_x_find_f_1_39_pi_4).
  New function $2x + \arctan(\ln x)$, new keys 1/3 and 2, new mistakes; solved again.

## Typed answers (real graders, `CclCas.grade` and `CclGrade.numeric`)
Every key of the 650 typed expressions and 789 numbers went in again in up to 24 spellings (no spaces, ×, ², √, π, −, arcsin as sin^-1 or asin, log for ln, exp, bars, square brackets, phone capitals, fractions, units).
Fixed in `ccl-cas.js` and `ccl-grade.js`:
- `Cos(x)` from a phone was refused in answers with + C (read as C times "os").
- `e^2x` and `x^1/3`, when right with brackets, are sent back with a request for brackets, not marked wrong.
- Brackets around the whole answer no longer count as "not simplified".
- A number box read `54π` as 54 and `2√3` as 2, marked it wrong and sometimes named a mistake. It now asks for the decimal.
- A rounded right answer (0.944 for 0.9436) no longer gets the words for a nearby mistake (0.94). `32/5 m/s^2` in one box is read.

After the fixes all 2,938 authored mistakes are still refused, and each number mistake still gets its own words. What still fails: `tan x^3` for (tan x)^3 and `ln x^2` for (ln x)^2. That is right.

## Confirmed
- Halley: seen 1682, published 1705, return predicted for 1758, seen on December 25, 1758 (https://www.ebsco.com/research-starters/history/halley-predicts-return-comet, https://en.wikipedia.org/wiki/1P/Halley). Both read through the fetch tool's summary.

## Lookalike searches
15 searches: one for Halley, 14 for the written problems that look most like a textbook: `area-volume-one-region`, `definite-integral-area-function`, `derivative-rules-one-family`, `differential-equations-four-views`,
`graph-behavior-log-squared`, `more-derivatives-tilted-curve`, `more-derivatives-inverse-without-formula`, `numerical-improper-spike-and-tail`, `integration-techniques-three-roads`, `power-taylor-series-one-series`,
`tangent-line-triangle`, `derivative-applications-scissor-lift`, `sequences-series-two-banners`, `limits-hole-and-two-lines`. One match, replaced (above).
Six result pages were opened, one each for the area function, log squared, tilted curve, spike and tail, one series and the match. For the other eight only titles and addresses were seen, and no title matched.

## Still open
- The other 27 written problems were not searched: most have an invented setting of their own. The questions of the bank were not searched.
- The other five in six questions were not solved again here; the second readers solved them in December.
- The grader changes were tried in node, not in a browser.
- The three lines on typed answers and the one on Halley in `college-courses-4-needs-author.md` are marked settled.
