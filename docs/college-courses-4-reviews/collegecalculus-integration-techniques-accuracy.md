# Calculus chapter 13, Techniques of integration: second reader's report (2026-12-30)

All 154 questions were solved from the prompts before the keys were opened. **No wrong keys.** 83 integrals were then checked by script (mpmath): 60 antiderivatives differentiated and compared with
integrands typed from the prompts, 23 definite integrals computed as numbers. Both written problems, all worked examples of the notes and the midpoint sums were recomputed: correct.

## Typed answers
813 forms for the 72 typed questions went through `CclCas.grade`: other constants, no + C, ln with and without bars, log for ln, joined and split logarithms, arccos, arctan, arcsec, inverse hyperbolic forms, half-angle
forms, the integrand itself, rounded decimals, common slips. No wrong form is accepted, and every equal form is, except one that is sent back and not marked:
- **For `ccl-cas.js` (not touched):** a function directly after a function without brackets is not read: `sin √x`, `sin √(x)`, `ln cos x`, `ln sec x`, `ln √(x^2+4)`, `arctan √x`. The student sees "A function needs
  something to act on". Reading them as sin(√x) and ln(cos x) would help in this chapter. With a bracket or bars, `ln|cos x|`, it works.
- Two planned hints never came: `trig-substitution` 14 (the mistake had no real value on most of the domain; it has its own domain now) and `partial-fractions-linear` 16 (it equaled the hint before it; replaced).

## Changed: answers that were given away
| Where | Change |
|---|---|
| integration-by-parts, notes | the caption gave 11, the answer to question 1 |
| repeated-parts, notes | the caption gave 0.72 = e − 2 (question 5); the example integral was question 12, now with x³ |
| trig-integrals, filter figure and alt text | "average" and 120 were drawn, the answer to question 6; removed |
| trig-substitution, notes | the caption gave the height of the strips (question 2); 25 − x² and x√(9 − x²) were questions 1 and 17 |
| partial-fractions-quadratic, notes and 4 | the caption and an option gave the split asked for in questions 1 and 2 |
| integration-strategy, notes | √x with ∛x was question 16; now √x with the fifth root |
| tables-software | figure title "jumps at π" and set title "A formula with a jump" gave question 10; the lesson's warm-up completed the square of question 15 |

## Changed: other
- `tables-software` caption and lesson, `trig-integrals` notes: equal gaps at a few points were called proof that "both are right", against the key of `tables-software` 8. Reworded.
- `partial-fractions-linear` 18 and `tables-software` 18: "Select all that apply" with one right option. Each has two now (one option rewritten, key updated).
- `trig-integrals` 8: "three filters in a row" did not say how they stand. Now a second, fixed filter that is dark at θ = 0, which gives the formula.
- `repeated-parts-table`, alt text: "three arrows from each entry" was wrong; it is one from each of the first three.

## Checks
Content check for all eight topics, `checkFrq` for both written problems and the map check: clean. A scan of questions, explanations, notes, lessons, glossary, alt texts and written problems for later terms: none.
All 16 figures were looked at, the three changed ones again.

## Read in a source this session (through a summary by the fetch tool)
- Wikipedia, Isaac Barrow: gave up his chair in 1669 in favor of Newton; first closed form of the integral of the secant.
- Wikipedia, Nonelementary integral: Liouville 1835; error function, Fresnel, sine and exponential integral among the examples (the formulas themselves did not come through).
- R. Israel, University of British Columbia, "Errors in symbolic integration": Maple 6 gave a wrong definite integral because its antiderivative jumps (13.8, "even good programs").

## Not confirmed
- Wright, Bond, Gregory and Risch: read by the author, not opened again. Barrow's use of partial fractions in 1670 too. Brightness as the squared cosine: general knowledge.
- Originality: no web search for the questions or written problems. `college_overlap.py`: of the output, the first 30 runs were read, all stock phrases and file keys.
- Left as it is: the notes list e^(−x²) and e^x/x as not elementary, and `integration-strategy` 17 asks for just that (recall).
- No page was built and nothing was tried in a browser.
