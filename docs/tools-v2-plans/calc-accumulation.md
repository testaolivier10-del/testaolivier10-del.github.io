# Plan: AP® Calculus AB, Accumulation

## Tool and page
`calculus/tools/accumulation.html`; scripts `calculus/assets/tools/accumulation.js` (with its tank SVG),
`calculus/assets/tools/math/accumulation.js` (`ApCalcMath.accumulation`), `accumulation.css`; data
`calculus/assets/tool-data/accumulation.json`. **Premium.** Rollout row 63, group G, wave 16, marked restyle (control
on the picture; a panel slider repeats it; 91 words on the stage; two sub modes).

## The one idea (two tabs)
1. **Area so far:** g(x) is the signed area under f from a to x, so g grows where f is above the axis and its slope
   is f(x).
2. **Net change:** the area between a and b equals how much g rose from a to b.

## Research
- PhET Calculus Grapher (https://phet.colorado.edu/en/simulations/calculus-grapher): draw f, see its integral grow
  with a moving cursor. Take: one cursor across linked graphs, area tinted as it is swept.
- Math Insight "The fundamental theorem of calculus" applets (https://mathinsight.org): a point dragged along x fills
  the area and draws the accumulation function. Take: the pen that draws g only where x has been (as the Tangent
  tracer draws f′).
- Desmos accumulation activities (https://www.desmos.com/calculator, "accumulation function"): leave the slider.

## Old tool inventory (origin/main) and where each goes
| Old | v2 |
|---|---|
| Drag x along the axis of f (cue "Drag x along the axis") | main control, tab 1 (`K.handle` on the x axis) |
| Panel slider repeating x | gone (keys on the knob) |
| Two tone signed area | kept: water above the axis fills, below drains (two colours) |
| Graph of g drawing itself; tangent to g with slope f(x) | the pen on the lower graph paper; the tangent tick at the pen |
| View switch Build g(x) / Net change | the two tabs |
| Net change: two limits, area = rise of g, shown as a bar | tab 2: two knobs a and b; the rise drawn on g as a vertical bracket |
| Lower limit a | quiet knob in tab 1 |
| Graph picker: 3 graphs (segments and a semicircle, a semicircle below the axis, line segments only), 2 formulas (cosine, a parabola), your own formula | curve picker beside "Show me how"; your own formula behind "Type your own…" in the picker (opens "?", forgiving input) |
| Unit 8 tank: rate in R(t), rate out D(t), A(0) + ∫(R − D) | picker item "Water tank" (shown when Unit 8 is published), same two tabs |
| Why, Details (exact areas, values of g) | "?" |
| Test yourself: drill, kinds values, behavior, derivs, chain, netgraph, tank; record ids `accumulation:<context>:<step>`; `?seed=`, `#quiz` | unchanged |

## Design
- **Picture:** a rain barrel story. f is the flow rate of a pipe drawn as the graph's ink line; the region swept
  between the axis and f fills with water (blue above the axis: flowing in; brown tinted below: draining out). Beside
  it, a drawn barrel whose water level is g(x), and under the rate graph the graph paper where a pen draws g. The
  barrel, the pen height and the swept area agree on every frame.
- **Main control:** x's knob on the axis; arrows step by 0.1, Shift by 1; a corner of f is a stop.
- **Animates:** the water front follows the knob; the barrel level rises or falls; the pen draws; changing the curve
  drains and refills (cross fade under reduced motion). Tab 2: the area between a and b fills, then a bracket on g
  grows from g(a) to g(b).
- **Cause line:** "f(3) = 2 > 0 → filling → g rising, slope 2"; "f(5) = −1 < 0 → draining → g falling"; tab 2
  "area from 1 to 4 = 3.5 → g(4) − g(1) = 3.5".
- **Takeaway** (after the secondary "Sweep across"): "g′(x) = f(x): the area grows at the rate of f."
- **Outside:** 2 tabs, purpose line, curve picker, Show me how, cause line, Sweep across: 4 controls, about 22 words.

## Science to verify
FTC part 1: g′(x) = f(x) for continuous f; g″ = f′; g has a maximum where f changes from positive to negative;
FTC part 2: ∫ₐᵇ f = F(b) − F(a); exact areas of segments and semicircles (πr²/2) on equal axis scales; the variable
upper limit d/dx ∫ₐ^{h(x)} f(t) dt = f(h(x)) h′(x) (drill only); the tank A(t) = A(0) + ∫₀ᵗ (R − D) dt with its
units (CED 6.4 to 6.7 and 8.3; OpenStax Calculus Volume 1 §5.3). Every integral keeps its dt.

## Reuse
`ApCalcTools.studioKit2`, `K.handle` (x, a, b), `K.tabs`, `K.cause`; the Tangent tracer's pen and graph paper
pattern; the tool's own tank SVG (redrawn as a barrel). AB build byte-identical.

## Risks reviewers will likely block on
- The water front must stop exactly at the knob and never spill above f or below the axis (particles inside).
- Barrel level, pen height and the swept area derived from the drawn frame, including fast drags back past a.
- Two knobs a and b crossing in tab 2: the area turns negative and says so; the knobs never swap silently.
- Equal axis scales make some windows tall; on a phone keep the semicircle round without labels under 11 px.

## Range (builder, 2026-12-07)
Explore needs a few well chosen cases, not an endless supply: the idea (g is the signed area so far, its slope is f,
the area between two points is the change in g) shows fully on any one curve, so each case is picked to show a part
of it. Segments and a semicircle (exact areas, a peak of g, a corner of f), a semicircle below the axis (g falling
with a curve), line segments only (straight and quadratic pieces of g), two formulas (a cosine, a parabola: the
same idea without geometry), the Unit 8 tank (the context and its units) and "Type your own…" for any other f.
Both knobs are continuous on the curve's whole domain, a has the stops of the old select. Test yourself is where
range must not run out: `ApCalcMath.accumulation.generate` makes every problem from a seed (new graphs, limits,
upper limit functions and tank rates each time) across the six kinds, so practice never repeats a fixed list.

## Navigation map (builder, 2026-12-07; written before the last UI pass)
Every screen, every button, where it leads and how you get back. Nothing is a one way door.

| Screen | Control | Leads to | Back |
|---|---|---|---|
| Top bar (all screens) | Back arrow | All tools | browser back |
| | Explore / Test yourself | the other mode; each keeps its state (curve, tab, x; the current problem) | the same toggle |
| | "?" (Help and reference) | the panel beside or over the stage: in Explore the numbers at this point, the integral, shapes, why, values table, reading g from f, tank table, Your own f, how it is drawn, keys, notes; in Test yourself This problem (code, link), More options, About this drill | X, Esc, or "?" again |
| | "…" | Start over (first curve, a = 0, x = 3.1, Area so far), Copy link, About this tool (opens "?" there), Report a problem, Ask the tutor, Course home, All tools | Esc or a click outside |
| Explore, Area so far (opens here) | x knob on the rate sheet (drag, arrows, Home/End, or press anywhere on either sheet) | the water, pen, barrel and cause line follow | drag back; Start over |
| | a knob (white ring on the axis) | g, the pen and the barrel shift by a constant | drag back |
| | Curve picker | the water drains and the new curve fills | pick the old curve again |
| | "Type your own…" | "?" opens at Your own f with the box focused; Use it closes "?" and draws "Your function" | closing "?" without Use it leaves the curve as it was |
| | Show me how | three steps (drag x, Sweep across, the picker), each pointing at its control; Next and Close | Close, Esc; it ends on the same screen |
| | Sweep across | x runs from a to the end (Pause, Sweep again), then the takeaway | Pause; drag x |
| Explore, Net change | from and to knobs | the water between them, the bracket on g, the barrel's mark | drag back; the Area so far tab |
| | Sweep across | "to" runs from "from" to the end, then the takeaway | Pause |
| | Show me how | switches to Area so far, then the tour | the Net change tab |
| Test yourself | Kind of problem (Any kind and the six kinds) | a new problem of that kind | pick Any kind |
| | Check, Hint, Show the answer, Back (to the step before) | feedback drawn on the figure; at the end New problem and Keep going | Back; New problem |
| | Enlarge the picture | the figure full screen | X or Esc |
| Locked (no Premium) | the Premium card, as before | Premium | Back arrow |

## New user test (builder, 2026-12-07)
Opened cold at 390, 768 and 1440, light and dark. What to do first: the cue "Drag x along the axis" points at the
knob, and dragging it fills the water at once. Each option says what it does on the screen it changes (the purpose
line changes with the tab; the picker names each curve; Sweep across moves the knob you would drag). Found and
fixed: on a phone the Test yourself figure was squeezed under long problem text (tick numbers ran together, the
tank's graph shrank to a strip and its caption was cut); the help panel showed raw TeX ("$g(x) = \int…$") in
About this drill; "a = 0" was missing under the a knob on phones, so the white ring had no name; "how much g rose"
and "the barrel and the pen rise" were wrong where f < 0 (now "changed", "rise or fall"). Open, shared frame (not
this tool's to change): "Copy link to this setup" copies the bare page in Explore while its message says it reopens
exactly this.
