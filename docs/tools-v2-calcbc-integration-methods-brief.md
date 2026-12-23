# Tools v2: AP® Calculus BC Integration methods (brief and build notes)

Status file for the v2 rebuild of `calculus-bc/tools/integration-methods.html` (Premium, rollout row 109, group G,
wave 18, marked rework). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md`
(lean); plan: `docs/tools-v2-plans/calcbc-integration-methods.md`. Branch `claude/tools-v2-calcbc1`. NOT merged:
waiting for the independent review. On AB's adapter; no shared file changed.

## The one idea per tab

1. **Parts:** ∫u dv and ∫v du are two areas that together fill the rectangle uv, so one gives the other.
2. **Partial fractions:** a fraction with two linear factors below is the sum of two simple pieces.
3. **Improper:** an area out to infinity (or up to a wall) can be finite; its running total levels off or keeps
   climbing.

## Navigation map

| Screen | What is on it | Each control | Way back |
|---|---|---|---|
| Explore, tab 1 Parts (opens here) | 3 tabs; purpose line, Integral picker (5), "Show me how"; the garden (fence v(b) by u(b), a gravel path along (v(x), u(x)), the gold bed ∫u dv and the blue bed ∫v du, "u = x", "v = eˣ", u(b), v(b)); the integrand's graph with its area from a to b in the bed's gold; cause line; "Grow" | the plot's far corner (drag along the path, keys, press on the garden): b; press on the graph: b; Grow: b from end to end, then the takeaway | tabs free; Start over |
| Explore, tab 2 Partial fractions | graph paper with the two walls (asymptotes); f, and its two pieces peeling out of it (on arrival); two stacked blocks at x; the x ruler | x knob (stops on quarters, skips the walls); Fraction picker (4); "Put back together" / "Split into pieces" (animated; the takeaway after a split you asked for) | tabs |
| Explore, tab 3 Improper | the region under the curve as fence boards, painted from a to b (or b to a near the wall at 0), "b = 400 →" when b is past the window; the running total against b on a powers-of-ten axis with "levels off at 1" or "keeps climbing" | b knob (arrows a twentieth of a power of ten, Page Up and Down ×10); Integral picker (6); "Paint": b out to 10,000 (or down to 0.0001), then the takeaway in limit notation | tabs |
| "?" | per tab: u, dv, du, v and the identity with bounds, the numbers now, picking u and dv (what goes wrong swapped), the tabular table for x²eˣ; the cover-up for this fraction and its integral; the limit setup, the antiderivative, the verdict and the p-integral rule; keys | "Show me how" | close or Esc |
| Test yourself | unchanged frame (five kinds) | | "Explore" |

## Design and numbers

- Parts cause line: "b = 1.00 → plot uv = 2.72 → ∫v du = 1.72 → ∫u dv = 2.72 − 1.72 = 1.00" (∫u dv is the difference of
  the printed values; b stops on twentieths). Every gallery integrand has u(a) = 0, so [uv] from a to b is the whole
  plot, and u and v increase on the range, so the picture holds (plan's science note).
- Partial fractions: x stops on quarters, so the pieces and f(x) print as exact fractions ("1/(x − 1) = 1/2 +
  −1/(x + 2) = −1/5 → f(3) = 3/10"); the blocks are drawn from 0 and from the first block's top, ending at f(x).
- Improper: b stops on two significant figures; the area prints to two places, or to as many (up to five) as it takes
  not to print as the limit it has not reached (0.998, 0.9999). Takeaways keep limit notation: "lim (b → ∞) of 1 − 1/b
  = 1: the area is finite, so the integral converges to 1."
- The plan flagged tab 2 as graph only; it stays graph paper, made tangible with the walls, the peel and the blocks.

## What moved

| Old | Now |
|---|---|
| Scene buttons Parts / Partial fractions / Improper | three tabs |
| Parts: drag b on the integrand's axis; the uv picture beside | the garden's corner is the main control; the graph scrubs b too |
| u, dv, du, v card | "u = …" and "v = …" on the garden's axes, u(b) and v(b) on the fence; the full card in "?" |
| Tabular table (Details); u and dv swapped (More options) | "?" |
| Partial fractions: slider for x, readout | x knob on a ruler, exact pieces in the cause line, the blocks |
| Improper: b on a log scale with the area-against-b graph | kept, with the painted fence and the limit line named |
| Chips per scene | one picker per tab |
| Test yourself, records `integration-methods:<context>:<step>`, `?seed=`, `#quiz` | unchanged code (the tabular figure names the general polynomial); deeper generators |

New remembered pick: `apcalcbc_integration-methods_pick` ({pid, fid, iid}).

## Depth (2,000 seeds; floors in `scripts/test/apcalcbc-tool-integration-methods.test.mjs`)

| Kind | Distinct problems before → now | Distinct final answers now | Floors |
|---|---|---|---|
| Integration by parts | 20 → 188 | 173 | 160 / 150 |
| Tabular method | 10 → 377 | 377 | 330 / 330 |
| Partial fractions | 800 → 779 | 446 | 680 / 390 |
| Improper integrals | 115 → 297 | 176 | 260 / 150 |
| Which method? | 30 → 184 | 184 | 155 / 155 |

How: parts u = x + m (m −3 to 3) with e^(ax) (a ±1 to ±3), sin(ax), cos(ax), or u = ln(kx) with xⁿ (n 0 to 4, k 1 to
3); definite values printed exactly ("\frac{2}{9}e^{3} + \frac{1}{9}", "\pi - 2"), checked against Simpson in the
test. Tabular p(x) = x² + bx + c (b −2 to 2, c −3 to 3). Improper: k 1 to 6, p 2, 3, 4, 3/2 (and 1, 1/2 diverging),
more starting points, e^(−cx) with seven rates, near-0 powers 1/2, 1/3, 2/3; the limit printed as an exact fraction
(was "0.667"). Which method: wider parameters plus six templates (x²(x³ + c)⁴, kx√(x² + c), x cos(Kx), xⁿ ln x, a
general partial fraction, (x³ + c)/x²). The validator (`scripts/lib/apcalcbc-tool-checks/integration-methods.mjs`,
owned by this tool) learned the general u, p(x) and slower-converging integrals.

## Decisions made for the owner

- Tab 1's main control is the garden's far corner (dragged along the path), not b on the integrand's axis: the
  garden is the biggest thing on screen; the graph still scrubs b.
- Tab 2 splits on arrival (the peel plays once) and keeps a "Put back together" / "Split into pieces" button in the
  player's place; the takeaway appears only after a split the student asked for.
- Partial fractions x on quarters (exact fractions); parts b on twentieths; improper b to two significant figures.
- Test yourself pools widened; old `?seed=` links of the deepened kinds open other problems of the same kind.

## Weak spots

- Tab 2's picture is a graph made tangible, not an everyday scene (plan's flagged risk).
- The beds' labels can sit over the path on narrow beds (b near its low end).

## Review fixes (2026-12-23)

Review: `docs/tools-v2-reviews/calcbc1-review-2026-12-23.md` (BLOCK, 4 must fixes; all fixed, with a node test each in
`scripts/test/apcalcbc-tool-integration-methods.test.mjs`).

1. Parts, ∫ ln(kx) dx: the option "u = ln x, dv = 1" (the key with a notation slip) is offered only when n ≥ 1, where u
   really would be the whole integrand. For n = 0 the fourth option is "u = x, dv = (ln x)/x dx" (it works, but
   ∫ v du = ∫ ½(ln x)² dx is harder). The key and the v step print "dv = dx" (no stray thin space). Test: 3,000 seeds,
   no two options differ only in notation.
2. Improper, e^(−x) out to ∞: the axis stops at b = 12, the last b where five places still show the gap
   (1 − e^(−12) prints 0.99999); the ticks read 0, 3, 6, 9, 12. Every other item keeps b out to 10,000 or down to 0.0001.
   Test: no stop of any converging item prints its limit.
3. Improper, down to 0: b itself is a two-figure number (b = a·two(10^(−s))), so the printed b is the b the area is
   worked at: b = 0.0091 gives 108.89. The axis, the area's places and the printed b now live in the model
   (`IM.sMax`, `IM.bAt`, `IM.sAt`, `IM.areaAt`, `IM.bText`), so the test checks every reachable stop: the printed b
   read back gives the printed area.
4. Improper solutions: F(b) is built by hand (`fbTex`): sign-aware joins, no 1 coefficients, negative powers as
   fractions and fractional powers as roots, a positive term first ("4 − 4e^{−b}", "5/b − 5/2", "ln b − ln 5",
   "6 − 12/√b", "24 − 8√b"). Test: a TeX scan of every string (text, labels, hints, options, explanations, solutions)
   over 2,500 seeds of every kind for doubled signs, 1 coefficients, e^{−1 b}, ^{1}, stray thin spaces, numbers in
   parentheses, stars, zero terms and "= ≈"; and the printed F(b) evaluated equals the key. The scan also caught
   "e^{1}" in the definite parts values (now "e").

Should fix: "which method" for ∫ ln x dx now says "A lone logarithm: let u = ln x and dv = dx…" (not "a product").

Checks: as in the Polar lab brief's review fixes; the sweep at 390 and 1440 light and dark, 142 states each, 0 problems;
in a browser at End: e^(−x) "b = 12, area 0.99999", 1/x² down to 0 "b = 0.0001, 9999.00", one step back "b = 0.00011,
9089.91".
