# Calculus chapter 16, Sequences and series: author's self report (2026-12-30)

| Topic | Items | In sets | Figures | Concepts |
|---|---|---|---|---|
| sequences | 19 | 8 | 2 | 7 |
| monotone-bounded | 18 | 8 | 2 | 5 |
| series-partial-sums | 18 | 8 | 2 | 6 |
| geometric-series | 18 | 8 | 2 | 4 |
| telescoping-harmonic | 19 | 8 | 2 | 4 |
| divergence-test | 18 | 8 | 2 | 4 |

Written problems: `frq-sequences-series-lending-cups` (9 points), `frq-sequences-series-two-banners` (9 points).

- Checks: each topic passes the content check and the term order scan; both written problems pass `checkFrq` and the scan. `check(...)` compared every typed and numeric key with a second value: none disagree.
- Engine: `ccl-cas.js` did not read `n!`. Typed answers and recipes now accept it (gamma function between whole numbers, so `(n+1)!/n!` equals `n+1`); `2n!` is read as 2 times n!. The content check of all
  topics gave the same result before and after. Not tried in a browser.
- Outline followed: squeeze theorem, L'Hôpital and recursive sequences in 16.1; induction and "monotone from some place on" in 16.2.
- Order kept: comparison, integral, ratio and root tests are not named. "Power series" is not used; 16.4 has a ratio with x in it. The banner problem gives its inequality for 1/n² in the question.
- Terms later chapters may use: factorial, recursive sequence, monotone and bounded sequence, mathematical induction, partial sum, tail of a series, common ratio, harmonic number, doubling blocks, silent test, contrapositive.
- Conventions, each with a line for the reader: monotone or monotonic, strict or not; test for divergence or nth term test; "silent" for inconclusive; 0! = 1; an infinite limit counts as divergence.
- Facts: Oresme first proved the divergence of the harmonic series, 1350 (Wikipedia, "Harmonic series", stored copy). From general knowledge: Euler's constant 0.577; in independent years with the same distribution, year n
  sets a record with the chance 1/n. 12,367 terms for a sum of 10 and 83 for a sum of 5 were computed.
- Not proved, and said so: a set of numbers with a ceiling has a lowest one; the size ln n + 0.577 of the harmonic numbers.
- Originality: `college_overlap.py` found one example written out as in AP® Calculus BC and one shared formula for partial sums; both were replaced. One search for the banner problem returned titles only (squares with the
  sides 1/n are a known theme). Generic forms any course has: roots as recursive rules, repeating decimals, partial sums to terms.
- The inbox, door, town, records, cups and banner numbers are invented. No page was opened in a browser, as the brief says.
