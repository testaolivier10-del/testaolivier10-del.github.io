# Calculus chapter 5, Derivative rules: second reading (2026-12-30)

How: each item answered from a printout without its key, then compared. Numbers in SymPy or plain Python. Typed answers through `CclCas.grade`, chapters 3 to 5 in one run: 226 equal forms,
235 wrong forms, 6 unsimplified forms that must be sent back, and all 292 mistakes the authors wrote. Every figure looked at. Content check, map check, `checkFrq` and a scan of the explanations for later terms are clean.

**Wrong keys: none** (128 items, 2 written problems).

Changed:
- `exponential-derivative` 6 and 7: the figure printed a − 1 and the base 1, the answers to both. The set has its own figure without them (`exponential-derivative-tangent-triangle`); the notes keep the old one.
- `higher-derivatives` 1, 2 and 4: the figure showed the velocity and acceleration graphs the questions ask for. The set now shows the position only (`higher-derivatives-train-position`).
- `higher-derivatives` 15: "For which function" with "Select all that apply" now reads "For which of these".
- `power-sum-rules` 1: two written mistakes were the same expression, so the second note never showed. The first is now x² − 2x, with its own note.
- `power-sum-rules` 10 and `product-rule` 10 spoke of a picture that is not beside the question. Each now describes it.
- `product-rule` 12: `√x e^x` is read as the root of the whole product and marked wrong. A note now tells the student to close the root.
- `trig-derivatives` hook: a swing is fastest at its lowest point, not at half its height. Now a weight on a spring.
- `quotient-rule-average-cost`: the label C(q) covered the end of the heading. Moved.
- `frq-derivative-rules-one-family`: "discriminant", a term of 13.6, replaced in the accepted answers.

Open: in every chapter `√x e^x` and `sqrt x e^x` mean √(x·e^x) to the parser (`√x cos(x)` is read as meant). The preview shows it. See `docs/college-courses-4-needs-author.md`.

Not checked: originality (no search for this chapter). Pages were not built or opened in a browser.
