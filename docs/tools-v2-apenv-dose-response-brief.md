# Tools v2: AP® Environmental Science Dose and response (brief and build notes)

Status: built 2026-12-21 (lean process, branch `claude/tools-v2-apenv-lean2`); waiting for the independent review.
Plan: `docs/tools-v2-plans/apenv-dose-response.md`. Premium, unchanged. Decisions are also in
`docs/tools-v2-owner-log.md`; contested points in `docs/apenv-needs-author.md`.

## The one idea
How much of a chemical reaches a body decides its harm. Three tabs, kept apart on purpose (the exam trap:
bioaccumulation and biomagnification): Dose (LD50, lower is more toxic), Food chain (biomagnification), One fish
(bioaccumulation).

## Research (rule 10)
Lean process: the plan's research stands (dmccreary dose response explorer: LD50 where the curve crosses 50%; Idaho
toxicology lecture: compare curves by where they cross 50%; Woodwell 1967 DDT figure: numbers per level). Improved:
100 drawn mice that respond to the dose, a food chain whose predators eat the prey on screen.

## Navigation map
| Screen | What is on it | Each control: where it leads | Way back |
| --- | --- | --- | --- |
| Explore, Dose (opens here; `?ch=dose`) | Tabs, purpose line, Show me how; a shelf with three bottles (Insecticide X, Herbicide Y, Solvent Z, invented), a cage of 100 mice, the clipboard with the chosen curve bold and the other two faint; "n of 100 died"; the LD50 mark and pill once the dose reaches it | the dose knob on the curve (0 to 240 mg/kg, steps of 5); a bottle: its curve becomes the bold one, the mice follow; let go at or past the LD50: the takeaway | |
| Explore, Food chain (`?ch=chain`) | A lake: water sample, zooplankton, small fish, trout, osprey up a diagonal, each with its name and "×n · ppm" once reached (ahead: faint and "?"); dots in each body (place value key at the lower right); the quiet factor knob | the climb knob (Water to Osprey): each step up, the prey swim into the predator, then its dots appear; the factor knob: ×2, ×3, ×5, ×10 | |
| Explore, One fish (`?ch=fish`) | One trout that grows with age, mercury dots in its body (1 dot = 0.02 ppm), "In the fish" and "Water: 0.00002 ppm, every year" pills, the title "One fish, over time" | the age knob (0 to 12 years): minnows swim into its mouth as it ages | |
| Test yourself | the drill, unchanged in kind (4 kinds), the try card that draws a wrong reading on the curve | as before | "Explore" (top bar) |
| "?" | Show me how; LD50 and threshold, the chemical table, biomagnification and bioaccumulation with the models | | close or Esc |

## The design (Explore)
- Mice: the count lying still is round(the curve's percent at the dose), chosen by a fixed sensitivity order; the
  pill and the cause line count the drawn mice. Down mice go grey and lie flat (no gore).
- Food chain: level k holds factor^k times the water's level; its dots are that number in place value (small dot = 1,
  then 10, 100, 1,000, 10,000), so the dots always add up exactly; the cause line gives the drawn total.
- One fish: 0.5 × (1 − 0.7^age) ppm (the drill model's accumulate), dots = round(level / 0.02).

## Pool sizes (`scripts/test/apenv-tool-depth.test.mjs`)
| Kind | Distinct problems | Floor | Distinct final answers | Floor |
| --- | --- | --- | --- | --- |
| Read LD50 off a curve | 243 | 200 | 33 LD50 values | 25 |
| Dose from mg/kg | 2,111 | 1,500 | 442 | 400 |
| Biomagnification | 204 | 160 | 95 top concentrations | 80 |
| Compare toxicity | 873 | 600 | 21 ratios | 20 |
Context ids, step keys and record ids unchanged. LD50 ratios may now be decimals (1.5, 2.5, 7.5, 12.5): graded to one
decimal.

## Moved out of Explore (nothing dropped)
- The dose slider: the knob on the curve. "Compare all three": the two faint curves always behind the chosen one.
- The log scale concentration bars: the place value dots and the ppm pills.

## Decisions made for the owner
1. Place value dots in the food chain. 2. Curves to 240 mg/kg. 3. Factors 2, 3, 5, 10. 4. Wider drill ranges.

## Weak spots
- 100 mice are small on a phone (about 30 px each); the count pill carries the reading.
- The osprey's body is small for 13 place value dots at ×5.

## Checks (builder, 2026-12-21)
See the shared checks paragraph in `docs/tools-v2-apenv-soil-texture-brief.md`.

## Review fixes (2026-12-22)
Review: `docs/tools-v2-reviews/apenv-lean2-review-2026-12-22.md`.
- M2: in Compare toxicity, which pesticide has the smaller LD50 is drawn on its own (P 616, Q 584 of 1,200 seeds); the
  printed order is still random. The new test checks both are keyed in a large sample.
- Should fix 6: the eutrophication option's why says "Persistent toxins rising up a food chain is biomagnification".
