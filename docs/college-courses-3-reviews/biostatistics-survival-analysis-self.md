# Biostatistics Chapter 17, survival-analysis: author's own check (2026-12-29)

| Topic | Items | In sets | Figures |
|---|---|---|---|
| censoring-life-tables | 17 | 13 | 1 |
| kaplan-meier | 17 | 13 | 2 |
| log-rank | 17 | 13 | 2 |
| hazard-ratio-cox | 17 | 12 | 2 |

Written problem: `frq-survival-elbow-strap` (10 points). Every topic passes the content check and the map check. Every figure was looked at.

## Where the output comes from
Kaplan-Meier, Greenwood and log-rank numbers were computed in Python outside the course code and agree with the recipes. The Cox tables (inhaler,
elk, elbow strap) were fitted with statsmodels PHReg to invented data sets. The two pairs of curves used as pictures (knee injections, surgery or
drug) are drawn by hand and called simplified. The seizure output and the hazard ratios by period are made up, with no data set behind them (the overall ratio is the weighted mean of the periods);
the seizure numbers were checked against the shortcut sum (7.83, below the printed 7.9, as it should be).

## Conventions chosen (the other one is named in the notes)
- Actuarial life table: units censored in an interval count as half.
- A tie of an event and a censored time: the event comes first.
- Median: first time with the curve at or below 0.5.
- Log-rank with the variance; the shortcut sum of (O − E)²/E is shown too.
- Greenwood interval on the plain scale; log scale limits named.

## Sources
- Kaplan and Meier 1958, and Cox 1972: titles and years confirmed in search results; the papers were not opened.
- Everything else is standard method or invented data.

## Open points
- "Number at risk" is taught in `censoring-life-tables`, since the life table needs it.
- Competing events and restricted mean survival are named in one line each. No other topic of the map has them.
- `software-output` and `choosing-a-test` (chapter 18) use terms of this chapter; the order check is clean.
- Originality: web searches covered the kidney stone and migraine sets, with no match among the results. The other sets were not searched.
