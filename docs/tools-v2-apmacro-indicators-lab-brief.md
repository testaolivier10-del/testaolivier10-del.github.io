# Tools v2: AP® Macroeconomics Indicators lab (brief and build notes)

Status file for the v2 rebuild of `macroeconomics/tools/indicators-lab.html` (free). Standard:
`docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/apmacro-indicators-lab.md`. Branch `claude/tools-v2-macro3` (with Graph studio). Waiting for the
independent review; not merged.

## The ideas, five tabs (each once its topic is published)
1. **GDP**: only new, final, domestic output counts, and it lands in C, I, G or net exports.
2. **Prices (CPI)**: the CPI prices the same basket every year; inflation is its percent change.
3. **Real GDP**: real GDP prices every year's output at the base year's prices; the deflator is nominal ÷ real × 100.
4. **Jobs**: the unemployment rate counts only people looking for work; leaving the labor force changes it.
5. **Interest rates** (new): real rate = nominal rate − inflation; a surprise in inflation decides who gains.

## Research (rule 10)
From the plan (lean process): BLS labor force definitions (as text: who is in and out), Khan Academy exercises (forgiving
number input and a hint ladder), the units and sig figs tool (a calculator tool with a real picture). Also the macro
reviews (numbers that agree with the picture, pattern guessers).

## Explore
- **GDP**: tags on a street (short name and $ amount); tap one and it flies into its jar (C, I, G, X; an import lands in
  C or I and its twin in −M) or into Not in GDP; tap again to take it back. One coin is $10 billion; each jar prints its
  total and the line under them is C + I + G + X − M from those totals. Cause line: the reason (a transfer, a used good,
  financial, intermediate, unpaid home work, made abroad). New economy, Start over.
- **Prices**: a counter with 10 pizzas, 4 tickets and 4 cans of 5 gallons; this year's price tags; two receipts (base
  year and this year) whose lines sum to their totals; the CPI on the receipt. Main control: the year on a calendar;
  the base year a quiet picker. Inflation from the year before in the cause line (it does not depend on the base).
- **Real GDP**: a yard with that year's output (crates of 100 loaves, bikes), two boards (this year's prices = nominal,
  2021's = real) and two bars on one scale with the gap "only prices"; the deflator and both growth rates (2024: nominal
  +5.4%, real −6.0%).
- **Jobs**: 100 figures at work, at the job center (frictional, structural, cyclical lines) or out of the labor force
  (retired, students, caring for family, discouraged); "What happens?" (8 events) walks them; the labor force bracket
  and the rates count people where they have arrived.
- **Interest rates**: a bank counter (lender, borrowers, the loan card with the nominal rate, expected inflation and the
  planned real rate), a percent ruler with the nominal arrow (knob), the inflation arrow down from its tip (knob) and the
  real rate that is left; expected inflation a quiet knob; who gains on the card and a coin over them.
- Outside the picture: tabs, the purpose line (6 to 9 words), Show me how, the cause line.

## Navigation map (new user test)
| Screen | What to do first | Each option | Way back |
| --- | --- | --- | --- |
| GDP (opens here) | The cue "Tap a tag" | Tags; New economy; Start over | Tabs; "Test yourself" and "Explore" in the top bar |
| Prices, Real GDP | "Drag the year" | Year knob; Base year (Prices) | Tabs |
| Jobs | "Pick what happens" | Events; Start over | Tabs |
| Interest rates | "Drag the rate" | Nominal and inflation knobs; Expected (quiet); Start over | Tabs |
| "?" | Read; Show me how | | Close or Esc |
| Test yourself | "Kind of problem" (8 kinds) | Check, Hint, Next question; the finished card | "Explore" in the top bar |

## Test yourself (ids kept: `indicators-lab:<context>:<step>`)
Kinds: what counts in GDP (rebuilt: 24 worded templates, every option names where it goes or why it is left out, two
counted and two not counted per step, an import never beside "made in another country" when either is the key), GDP by
expenditure, CPI and inflation, real vs nominal GDP, the labor force rates, who counts as unemployed (rebuilt: 11
templates with names, five answers including "employed"), the natural rate (new: natural, cyclical, the gap), real and
nominal interest rates (new context `rates`, topic `nominal-real-rates`: the expected real rate or the nominal rate to
charge, the real rate earned, who gains).

## Pool sizes (`scripts/test/apmacro-tool-macro3-depth.test.mjs`, 1,500 seeds a kind)
| Kind | Problems | Answers | Floors |
| --- | --- | --- | --- |
| What counts in GDP | 1,500 | 759 | 1,200 / 600 |
| GDP by expenditure | 1,499 | 217 | 1,200 / 170 |
| CPI and inflation | 1,500 | 1,500 | 1,200 / 1,200 |
| Real vs nominal GDP | 1,093 | 539 | 870 / 430 |
| Labor force rates | 942 | 596 | 750 / 470 |
| Who counts as unemployed | 1,500 | 20 | 1,200 / 20 |
| The natural rate (new) | 728 | 80 | 580 / 64 |
| Real and nominal interest rates (new) | 717 | 402 | 570 / 320 |
Was 1,251 problems and 60 answer sets (what counts) and 90 problems, 12 answer sets (types of unemployment). The 20
answer sets of "who counts" are the five categories in two steps (the concept's answers); the people and situations
are the range. Worst pattern guesser: 37% (stem echo on what counts); the fixed steps (the gap, who gains) keep the key in
each place about a third of the time.

## What moved (nothing dropped silently)
| Old | Now |
| --- | --- |
| View switch GDP, Prices, Real, Jobs | Five tabs (Interest rates new) |
| GDP: Next transaction, tokens sized by dollars | Tap any tag in any order; coins of $10 billion |
| Prices: CPI-by-year and inflation charts, wage in base-year dollars | The receipts and the cause line give the year's CPI and inflation; the real wage is described in "?" (the model's `prices()` still computes it) |
| Real: fixed nominal GDP and deflator table with lines | A goods economy priced twice (the table stays in the model, used by the validator) |
| Jobs: 100 adults, events | Kept, drawn as people who walk |
| Drill kinds | Kept, two deepened, two added |

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)
1. Interest rates tab and two new kinds (the owner's list); context `rates`.
2. The CPI and real GDP charts and the wage line left Explore (numbers on the picture instead).
3. Real = nominal − inflation used exactly everywhere; no dollar amounts on the Interest tab (needs-author `macro-lean3-v2`).

## Build notes
- `macroeconomics/assets/tools/indicators-lab.js`: `explore()` (`window.__ilx`), `quiz()` (T.drill). Model:
  `CT`, `optsFor`, `genCount`, `US`, `genUtype`, `genNatural`, `genIrate`, `GOODS2`, `realEcon`, `realRate`.
- Validator: answer sheets by template words (`GDPSHEET`, `UNEMP`), natural and irate recomputed from the problem text.
- Sweep `scripts/tools-v2/macro-indicators-lab-sweep.mjs` (24 states; then a real drag of the year and a tap on a tag):
  390 and 1440, light and dark, 0 failures; legibility clean.

## Review fixes (2026-12-23)
Review `docs/tools-v2-reviews/macro3-review-2026-12-23.md`. Fixed:
- M1: every transaction is a whole number of $10 billion coins (`AMT`: X 20/30/40, imports in C 10/20/30, in I 10/20);
  the validator rejects any other amount, and the sweep counts coins against the jar totals.
- M2: a transfer is never offered beside "a financial transaction", nor the reverse (`optsFor`; validator).
- Stem echo: the home-work stem reads "… for the family, and no one is paid for it" and the used-good stem "You buy a car
  that your neighbor bought new three years ago"; the problem's intro no longer shares a word with any option (stem echo
  by kind 23 to 25%, was 100% and 62%).
- The interest-rate number steps all carry the formula hint (the "set" nominal step had none).
Worst guessers after the fixes: what counts 39% (last-word rate), the rest 34% or less.

## Not done, and what I am not happy with
- The scenes are plain (a street of tags, a counter, a yard); the people are simple figures.
- Full ten-width sweep not run (lean round instruction).
