# Calculus chapter 17, Convergence tests: second reader's report (2026-12-30)

All 130 questions were solved without the keys, by hand, with each condition of each test checked (positive, decreasing, absolute or conditional); the numeric keys were then compared with values summed or solved in plain
JavaScript. **No wrong keys, two that could be disputed** (alternating-series 4 and 16). Both written problems and every worked example were recomputed: correct.

| Where | Change | Why |
|---|---|---|
| alternating-series 4 | limit 0.07 m, key 84, "use the first step that is left out" | with 0.05 the next step is exactly 0.05 after 118 steps, and the error is then already less: 118 and 119 could both be defended |
| alternating-series 16 | limit 0.002, key 7, "by the first missing term" | the same with 0.001 and 9 or 10 terms |
| alternating-series 13 | sizes 1/√k and 1/k | the notes print the old series and say that it diverges |
| integral-test-p-series 18 | p = 1.2, bound 0.05, key 10^10 | the notes print 10^20 for p = 1.1 |
| integral-test-p-series 19, choosing-convergence-test 18 | "Which statements ... are right?" | "Select all that apply" on a question worded for one answer |
| integral-test-p-series, notes | "often the only practical way" | "the only way" is too strong |
| comparison-tests, notes | three new examples in place of (n + 4)/√(n³ + 2), 4ⁿ/(7ⁿ − 2ⁿ), (5 + cos n)/n³ | these were three of the five series in the second set |
| comparison-tests 13 | ln n/n³ with 1/n² | the notes work ln n/n² with the same benchmark |
| comparison-tests, quotient | heading, label and caption without the 3 | they printed the answer to question 2 |
| ratio-test 1 to 4 | new set: n²(0.6)ⁿ with a table, no figure; factors with ⁿ left in the ratio are sent back | notes and figure print the ratio, its limit, "from term 8 on" and 0.9 for n(0.8)ⁿ |
| ratio-test 15 | xⁿ/(√n · 7ⁿ) | the notes work xⁿ/(n · 3ⁿ) |
| root-test 1 to 4 | new set: 5/3ⁿ and 1/3ⁿ with a table, no figure | the figure printed 4.5, 1/18 and 1/2 |
| root-test, notes | new numbers in three of the slips | they were the answers to questions 7, 8 and 14 |
| root-test 7 | "and simplify"; an answer that still holds 6^n is sent back | the starting form was marked right |
| choosing-convergence-test 3 | "from n = 2 on" | the sizes are 0.167, 0.308, 0.281: they fall from 2 on |
| choosing-convergence-test, caption | "has only reached about 4.3" | the blue curve passes 4 near 5 · 10^10, long before the end |
| problem "What five terms can tell you", a, c, d | a asks for the integral; the boxes know T₅ and 1112 | a box for a number that was not asked for, or not the only one |

**Typed answers:** forms of all 16 `expr` items here (374 forms with chapter 16). Equal forms are accepted, wrong ones refused, each authored mistake gets its own hint. Left as they are: 0.2618 is accepted for π/12, since it
agrees to six decimals by chance; `(-1)^n` is never equal to itself in the grader, since it samples between whole numbers (no item uses it).

**Order:** notes, lessons, glossary, figure texts, explanations and written problems were scanned for later terms: none. **Overlap:** only the longest runs were read. All 14 figures were looked at, the changed one again.

**Facts read** (Wikipedia, stored copies): "Harmonic series (mathematics)": first proof of divergence by Nicole Oresme, 1350, and the name from music. "Riemann series theorem": Riemann, work of 1868; a conditionally convergent
series can be put in an order with any real sum or with none; the page's block rule gives (3/2) ln 2 for two positive terms and one negative. π²/6 and ln 2 as sums are standard, from general knowledge.

**Not checked:** no page was built and no item was tried in a browser. New data sets were not searched on the web.
