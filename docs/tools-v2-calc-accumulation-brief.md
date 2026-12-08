# Tools v2: AP® Calculus AB Accumulation (brief and build notes)

Status file for the v2 rebuild of `calculus/tools/accumulation.html` (Premium, rollout row 63, group G, wave 16).
Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md`; plan:
`docs/tools-v2-plans/calc-accumulation.md`. Branch `claude/tools-v2-calc-accumulation`, cut from `claude/tools-v2-all`.
NOT merged: the independent review comes first. Decisions made for the owner are also one line each in
`docs/tools-v2-owner-log.md`.

The fourth calculus tool on the kit, through `ApCalcTools.studioKit2` and `K.tabs`, `K.handle`, `K.player`, `K.cause`,
`K.cue`, `K.tour` as they are. No shared file changed: the kit, the adapter, `calc-plot.js`, the model
`tools/math/accumulation.js` and the other calculus tools are untouched. AB's and BC's builds pass `--check` (BC reads
AB's tool page). Riemann sums (a sibling still in review, `wt-calc-riemann`) uses a water tank; this tool is a wooden
rain barrel by a fence with its own drawing code, so the two stay separate.

## The one main idea per screen

1. **Area so far:** g(x) is the signed area under f from a to x, so g grows where f is above the axis, falls where it
   is below, and its slope is f(x) (FTC part 1).
2. **Net change:** the area between two points is how much g changed between them (FTC part 2).

## Research (rule 10): what exists and what we took

WebFetch was not allowed and the Firecrawl account was out of credits; the proxy refused direct fetches. So every
source below was seen as search result text and from what is widely known of it, not run here.

| Source | Seen how | Works | Confuses or is missing | What we took |
|---|---|---|---|---|
| PhET Calculus Grapher (phet.colorado.edu/en/simulations/calculus-grapher) | search results and its teacher guide's title only (the PDF fetch was refused) | Linked graphs of f, its integral and derivative share one x; an area tool sweeps a cursor and shades as it goes | Several graphs and checkboxes at once; the integral graph is a bare line | One x for both sheets (aligned), the area tinted as it is swept, the integral drawn by a pen only where x has been |
| GeoGebra "The Accumulation Function and the FTC" (geogebra.org/m/ShKahxjq) and "Fundamental Theorem of Calculus" (geogebra.org/m/KMFmVnre) | titles and descriptions in search results | A point dragged along x fills the area and plots (x, g(x)) | Sliders beside the graph; no story for what g means | The point dragged on the axis itself; the plotted point as the pen's tip |
| Math Insight FTC applets (mathinsight.org) | known as text (the plan's link) | The accumulation function drawn as the point moves | Static colours, no quantity | The pen draws g only where x has been (as the Tangent tracer draws f′) |
| Desmos accumulation activities | known as text | Exact | The control is a slider in a list | Not taken: the knob is on the picture |

What ours does better: the area is a quantity you can see (water in a barrel), the barrel's level is the pen's height on
the same scale (so "g is the area so far" is seen twice at once), the tangent at the pen has slope f(x) with its number,
and the cause line reads every number from the drawn frame.

## The design

- **Picture:** a garden: sky, a board fence, grass with tufts, bushes and flowers where the sheets leave the fence
  open. Two sheets of graph paper are pinned to the fence, one above the other on the same x scale. The top sheet is
  the rate f (for graphs of segments and semicircles the scales are equal, so a semicircle is round); the region between
  f and the axis from a to x is water, blue where f > 0 ("flowing in") and amber where f < 0 ("draining"), with a white
  front at x. The bottom sheet holds g: a pen whose ink is g wherever x has been, its tangent of slope f(x)
  ("slope −1.1"), and a thin teal line to the barrel. At the right a wooden rain barrel (staves, hoops, a window cut
  in the front) sits on the grass; its level is g(x) on the same vertical scale as the pen. A downspout pours in while
  the level rises and a tap pours out while it falls (only while x moves). A mark on the barrel is "start" (g = 0 at a;
  the tank's 100 L).
- **Main control:** the x knob on the axis of the top sheet (`K.handle`); a press anywhere on either sheet brings it
  there and drags on. Arrows 0.1, Shift and an arrow 1, Home and End the ends; a key jump glides (the screen reader value
  is where it goes). The corners of f are stops when dragging (within 7 px).
- **Secondary:** a, the lower limit, is a quiet knob on the axis with stops at the corners of f (or whole numbers);
  changing it slides the a line, and g, the pen and the barrel shift by the same amount while the g sheet's scale eases
  to its new range (g is drawn as the area from the DRAWN a at every frame). "Sweep across" (small) runs x from a to the
  end in 4.5 s and ends with the takeaway.
- **Tab 2, Net change:** two knobs on the axis, "to" (main) and "from" (quiet). The whole graph of g is drawn; the water
  fills from "from" to "to" (0.7 s), then a bracket on g grows from g(from) to g(to) (0.4 s) with "+2.54". The barrel
  shows g(to) with its mark at g(from). The knobs never sit on each other (one steps past); reversed limits say "(right
  to left)" and the sign flips.
- **Unit 8 tank:** the top sheet has R (blue, "R in") and D (amber, "D out"), the water is between them; the bottom sheet
  is A(t) in liters from 100; units on every number (L, L/h).
- **Cause line:** "f(3.1) = −1.1 < 0 → draining → g falling, slope −1.1"; at a zero where f changes sign "f(2) = 0 → + to
  − → g has a maximum"; tank "R(5.4) = 34.6, D(5.4) = 30.8 → R > D: filling → A rising 3.8 L/h"; tab 2 "area from 0 to
  3.1 ≈ 2.54 → g(3.1) − g(0) ≈ 2.54". One height: one row at 1280 px and wider, two below (shorter forms when needed),
  the kit's on phones.
- **Takeaway** (after Sweep across): "g′(x) = f(x): the area grows at the rate f." (tank: "A′(t) = R(t) − D(t): the amount
  grows at the rate in minus the rate out."; tab 2: "g(b) − g(a) = ∫ f(t) dt from a to b: the change is the area between.")
- **Animates:** every change of x (drag, keys glide, sweep), a (slide and shift with the g scale easing), a new curve
  (the water drains back to a, the sheets cross fade, the new water fills to its start), tab 2's fill and bracket, the
  streams. Reduced motion: the result at once and a short cross fade.

## Explore against Test yourself

- **Explore:** the garden above. Nothing graded, no side panel.
- **Test yourself:** the questions, kinds, record ids and grading unchanged (`quiz()`, `markTry()`, `METHOD` are the
  old file's); only the figures changed on 2026-12-07 for phones (tick numbers every 1, 2 or 5 units over a 1 by 1 grid,
  the figure at least 170 px tall, its caption hidden on a phone where it repeats the problem, the tank clear of the
  Enlarge button). `ApCalcTools.drill` with six kinds (values, behavior, derivs, chain, netgraph, tank;
  contexts graph-values, graph-behavior, graph-derivs, variable-limit, net-change, tank-water, tank-park, tank-beach),
  each try drawn on the figure, first tries recorded as `accumulation:<context>:<step>`. `?seed=` and `#quiz` open it as
  before; without a pass the Premium card shows as before.

## What moved (nothing dropped silently)

| From the old Explore | Where it is now |
|---|---|
| Drag x along the axis (cue "Drag x along the axis") | The x knob (`K.handle`), cue "Drag x along the axis" |
| Panel slider repeating x | Gone: keys on the knob, a press on the sheet |
| Two tone signed area (blue adds, vermillion dashed subtracts) | Water: blue where f > 0, amber where f < 0; no dashes |
| Graph of g drawing itself; tangent to g with slope f(x) | The pen's ink; the tangent at the pen with "slope …" |
| "Show the whole graph of g at once" checkbox | Net change draws the whole graph of g; Sweep across draws it in Area so far |
| View switch Build g(x) / Net change | The two tabs |
| Net change: two sliders, the rise as a bar | Two knobs on the axis; the rise as a bracket on g, and the barrel's mark |
| Lower limit a (select in More options) | A quiet knob on the axis with the same stops |
| Graph picker: 3 graphs, 2 formulas, the Unit 8 tank | The curve picker beside "Show me how", same six, same order |
| Your own f (More options) | "Type your own…" in the picker opens "?" with the box (forgiving: t or x, spaces); a function that is not defined or blows up on −4 ≤ t ≤ 4 gets a message |
| Sweep x across / Pause | "Sweep across" / "Pause" / "Sweep again" (`K.player`) |
| Tank drawing beside the graphs | The rain barrel (redrawn), with the downspout and the tap |
| Pills: g(x), g′ = f; ∫ f; A(t), A′ = R − D | The cause line and the barrel's number |
| Why (head line and paragraphs) and Details (values table, reading g from f, tank hour by hour) | "?": at this point (a, g(x) exact, g′, g″ and concavity), the integral, the shapes, why (FTC 1 and 2), the values table, reading g from f (maxima, minima, inflection points), the tank table, your own f, how it is drawn, the keys, the notes |
| Test yourself, record ids, `?seed=`, `#quiz` | Unchanged |

## What is on screen in Explore (counted, opening state at 1440)

Outside the picture: two tabs, the purpose line ("g(x) is the signed area under f so far.", 9 words), the curve picker,
"Show me how", the cause line (3 pills, about 8 words), "Sweep across". That is 3 controls besides the tabs (picker,
Show me how, Sweep across) and about 25 words. No side panel, no table, no readout cards.
On the picture: the two sheets (grids, axes, tick numbers), f, the water with "flowing in" / "draining", the x knob (1
main control) and the quiet a knob, the stick and dot at f(x) with "f(3.1) = −1.1", "x = 3.1" and "a = 0" in the tick
band, "f", "g(x)", the pen, its ink and tangent with "slope −1.1", the barrel with its number and "start", the
downspout and the tap. First visit: the cue and the "Drag" chip.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- The picture is a garden: two pinned sheets of graph paper on one x scale and a wooden rain barrel whose level is g on
  the g sheet's vertical scale. (The plan said the barrel beside the rate graph; it sits beside the g sheet so the level
  and the pen share one scale.)
- The water's colour follows the sign of f (blue in, amber out), also left of a, where it counts with the opposite
  sign; "?" says so (needs-author `accumulation-water-left-of-a`).
- The lower limit a is a quiet knob with the old select's stops (corners of f, or whole numbers), not continuous.
- Sweep across starts at a (not at the left end, as the old one did), and drains back first when x is at the end.
- In Net change the knobs are called "from" and "to" (not a and b, which would clash with g's lower limit a); the old
  "Show the whole graph of g" checkbox is gone (Net change and Sweep across show it).
- Opening state: the first graph with a = 0 and x = 3.1, filled from a on the first visit (as the old opening).
- The panel slider and the More options panel are gone; your own f is in "?" behind "Type your own…" in the picker.
- Your own f is refused if it is undefined or larger than 10,000 anywhere on −4 ≤ t ≤ 4 (the old tool allowed two bad
  points, so 1/t drew a wrong area).
- The tank keeps a = 0 (A(0) = 100 L) and gets both tabs (the old Net change was hidden for the tank).
- The tool's About text, page description, blurb and lede were reworded for the new Explore (in
  `calculus/data/tools/accumulation.json` and `calculus/data/pages.json`); title and URL unchanged.

## What was built

- `calculus/assets/tools/accumulation.js`: Explore (`explore()`) and the mount rewritten on the kit; the quiz code and
  the helpers it uses kept byte for byte. `calculus/assets/tools/accumulation.css`: the v2 styles appended (`.ac2*`;
  the old ones stay for the quiz figures). `calculus/data/pages.json`: `"kit2": true`, desc, blurb, lede.
  `calculus/data/tools/accumulation.json`: intro and how it works (contexts unchanged).
- `scripts/tools-v2/calc-accumulation-sweep.mjs` (layout and agreement; `--dark`, `--fit`, `--frames`, `--shots`),
  `calc-accumulation-interact.mjs` (browser checks), `calc-accumulation-perf.mjs` (frame times beside the flagship).

## Math checked

- g(x) = ∫ₐˣ f(t) dt: exact geometry for segments and semicircles (`ApCalcMath.accumulation.area`), adaptive Simpson
  for formulas; the drawn ink uses a 900 cell cumulative table that agrees with the exact value to under a pixel (the
  sweep reads the barrel's number back from its drawn level and compares it with the exact g to a pixel's worth).
- x < a: g(x) = −∫ₓᵃ f(t) dt (checked: g(−4) is the signed area from 0 to −4 on the first graph).
- Changing a moves every value of g by the same constant: g(2) = 0 and g(7) drops by π (the quarter circles) when a goes
  from 0 to 2 on the first graph (interact).
- FTC 1: g′(x) = f(x) for continuous f (the slope at the pen is f(x); "?" says "if f is continuous"); g″ = f′, so g is
  concave up where f increases; at a corner of f, g″ does not exist. g has a relative maximum where f changes from
  positive to negative (the cause line only says so at a zero with that sign change), a relative minimum for negative to
  positive, an inflection point where f changes between increasing and decreasing (the list in "?" from the model).
- FTC 2: ∫ from p to q of f = g(q) − g(p), the same for any a; reversed limits flip the sign (the sweep checks the
  number in the cause line against g(to) − g(from) at every state and frame).
- Units: the tank's rates in liters per hour, the amount (an integral of a rate over hours) in liters; A(t) = 100 +
  ∫₀ᵗ (R(s) − D(s)) ds; every integral keeps its differential. Contested points are in `docs/apcalc-needs-author.md`.

## Checks run (2026-11-30, again 2026-12-07 after merging `claude/tools-v2-all`)

`node --test scripts/test/apcalc-*.test.mjs scripts/test/apcalcbc-*.test.mjs` (227 pass), `check-apcalc-content --check`
(0 failing), `build-apcalc --check` (333), `build-apcalcbc --check` (420), `build-apmacro --check` (203), `check-site`
OK, `check-weight --check` within budget; `check-tool-use` with a local copy of the list (never the committed file):
this page sends tool-open, tool-touch, tool-mode and tool-use as frame v2, nothing under automation.

2026-12-07: the sweep at all ten widths, light and dark, 56 checks each, 0 failures; `--fit` light and dark (35 checks,
0 failures); `--frames` at 390 and 1440 light and 390 dark (thousands of frame checks, 0 failures); interact 78 passing,
0 failing; `node --test` apcalc and apcalcbc (228 pass); `check-apcalc-content --check` 0 failing; `build-apcalc --check`
(333), `build-apcalcbc --check` (420), `build-apmacro --check` (203); `check-site` OK; `check-weight` within budget.
Perf (CPU x4; the machine was shared, load 5 to 9 on 2 cores, so frame times are not a fair test): main thread work a
frame 5.6 to 7.5 ms at 390 (under the 8 ms gate), 8.5 to 11.9 ms at 1440, against the flagship's 15.1 ms measured in
the same run. Two forced layouts a frame were removed (the cause line is measured only when its words grow; knob boxes
come from their style); what is left a frame is the shared frame's own reads (`tool-studio.js` hasPic, the kit's
scale).

## New user test and navigation map (2026-12-07)

In `docs/tools-v2-plans/calc-accumulation.md` (Range, Navigation map, New user test). Fixed from it: the phone Test
yourself figures, raw TeX in About this drill (the about text is plain now), "a = 0" beside the a knob on phones,
"rose" and "rise" where g can fall (now "changed", "rise or fall"), and the page's lede and blurb ("follow it").

## Not done, and what I am not happy with

- Frame times could not be measured fairly on this shared machine (see Checks run); the independent review should run
  `calc-accumulation-perf.mjs` on a quiet machine.
- Shared frame, not this tool's to change: "Copy link to this setup" copies the bare page in Explore while its message
  says it reopens exactly this; the Tangent tracer's About text shows raw TeX the same way this tool's did.
- The tank's Test yourself figure on a phone is small (170 px); Enlarge shows it full size.

## Review round 1 (2026-12-07): BLOCK, fixed

Review: `/home/claude/review-calc-accum/REVIEW.md`. Must fixes:
1. Reduced motion: changing a jumped `rm` to 1 without remapping the g sheet, so g ran off it and the barrel read a
   clipped number (a = 4, x = 7 showed −4.7 for −5). `tween()` now remaps and redraws the g sheet when `rm` lands at
   once. The sweep asserts g(x) is on its sheet whenever no change is running; interact repeats the reviewer's keys.
2. Your own f with an asymptote inside −4 ≤ t ≤ 4 (tan t, 1/(t − 1.01)) drew a finite area. `goOwn()` now samples
   20,001 points and refuses a value that is undefined, above 10,000, or a sign change between neighbours 0.0004 apart
   with both sides beyond 10 (a pole; a continuous f cannot do that). Interact refuses tan(t), 1/(t − 1.01),
   1/(t − 0.3)², tan(2t).
3. The tank's "D out" (and "R − D = …") did not land on phones. Names get spots all along the curve at eight offsets;
   the value gets spots up to 62 px above and below and 36 px to either side (never so far it reads as another
   point's). Labels now render at the size they were measured at (some were measured at 12 px and drawn at 13). The
   sweep asserts "R in", "D out" and "R − D =" on the tank and "f" on every curve.

Should fixes, all done: the cue never returns after the student has acted (it was shown late, off the edge, after an
early pick); the picker says "Unit 8: water tank"; "2t" works (t is read as the variable next to a number); the quiz
tank sits 64 px above the bottom on phones, clear of Enlarge; the Net change takeaway says g(to) − g(from) and names
the knobs; numbers round half away from zero (−0.125 shows −0.13); the barrel's start mark has more spots. "flowing
in" and "draining" may still give way on a phone (the reviewer accepted it; the cause line says it).
