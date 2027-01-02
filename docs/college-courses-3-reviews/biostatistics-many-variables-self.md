# Biostatistics Chapter 16, many-variables: author's own check (2026-12-29)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| multiple-regression | 17 | 12 | 1 |
| categories-ancova | 17 | 12 | 2 |
| adjusting-confounders | 17 | 13 | 2 |
| maximum-likelihood | 17 | 12 | 1 |
| choosing-a-model | 17 | 12 | 1 |
| logistic-regression-idea | 17 | 12 | 2 |
| logistic-odds-ratios | 17 | 11 | 1 |

Written problems: `frq-many-variables-urchins-protected-reefs` (10 points), `frq-logistic-frogs-skin-fungus` (10 points). Every topic passes the
content check and the map check. Every figure was looked at. Every key was printed beside the arithmetic in its explanation.

## Where the output comes from
Main regression, ANCOVA, logistic and Poisson tables were fitted with statsmodels 0.15 to invented data sets with a fixed seed, then rounded.
Worked out by hand with matching numbers instead: pulse and sport (balanced ANOVA), ear infections, insoles, corals, seals, and every G-test.
Made up as a table, with no data set behind them: the prediction error table (hospital stay) and the plant growth log-likelihoods
(−94.2 and −90.0) in the notes of `maximum-likelihood` and `choosing-a-model`.

## Conventions chosen (the other one is named in the notes)
- AIC counts the slopes and the intercept. R also counts the residual variance, so its values are 2 higher; the notes say to use one program.
- VIF warning: 5 or 10, both named. Events per variable: 10 as a rough guide.
- "Collinearity" with "multicollinearity"; "indicator" with "dummy"; "effect modification" with "interaction"; "log odds" with "logit".
- G-test beside the usual chi-square, with both values shown.

## Terms
"Mediator" is taught in `confounding-cause`; here it is used, not claimed. "Interaction" and "R squared" are left to chapters 13 and 15.

## Open points
- Chapters 13 to 15 were being written at the same time. These pages lean on them for interaction, residuals and R squared.
- No outside fact needs a source, apart from the general one that nest temperature decides sex in many turtles (from general knowledge).
- Originality: web searches covered the wounds, geckos, urchins, hikers and a honeybee dose set. The honeybee set had the layout of a published
  toxicity data set (six doses, equal groups), so it was replaced by trout in a sleep bath. The other sets were not searched.
