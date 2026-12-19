# Tools v2: AP® Calculus AB Rule drills (brief and build notes)

Status file for the v2 rebuild of `calculus/tools/rule-drills.html` (free, rollout row 49, group C, wave 7, marked
rework). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/calc-rule-drills.md`. Branch `claude/tools-v2-calc-lean1`, cut from `claude/tools-v2-all`, built in
one session with Curve analyzer and Related rates. NOT merged: the independent review comes first. Decisions made for
the owner are also one line each in `docs/tools-v2-owner-log.md`.

On the kit through `ApCalcTools.studioKit2` (`"kit2": true` in `calculus/data/pages.json`), with `K.head`, `K.layer`,
`K.tap`, `K.cause`, `K.cue`, `K.tour` as they are. No shared file changed (kit, studio, adapter, `calc-plot.js`,
`calc-math.js`, `calc-expr.js` untouched). The model gained one hidden field (each node of `analyze()` keeps its subtree
as a non-enumerable `t`, so the picture can read a constant off a plate) and deeper Test yourself pools.

## The one idea

The rule you use first is the last thing done to x: open the function from the outside in.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore (opens here) | purpose line, Function picker, "Type your own f(x)", "Show me how"; the assembly line (x crates, belts, machines, the f(x) bin) and the ticket under it; the cause line and "Open all" | a machine: opens it (lid lifts, rule and piece shown, the ticket fills in) and, if it is further in, the machines outside it first; tapped again: closes it and everything inside it. "Open all": opens every machine outside in, then reads "Close all" (closes all). Picker: a new line slides in. Your own: Enter (or a pause in typing) builds the line; a function the parser cannot read gets a plain message under the row, the line stays. "Show me how": three callouts (a machine, Open all, the picker) | everything reverses (close, Close all, pick again); the menu's Start over restores the first function, all closed |
| "?" sheet | this function's rules in order with each derivative, f′ typed the way the answer boxes take it, how the picture works, the rules, f and f′ on one graph, what you can type, keys, "Show me how" | "Show me how" closes the sheet and starts the tour | its close button or Esc, back to the same state |
| Test yourself | unchanged: "What to practice" (13 kinds), one step at a time, Check, Hint, the figure building as you answer, the finished card | the frame's map (`docs/tools-v2-standard.md`, Test yourself navigation) | "Explore" in the top bar, back to the line as it was |

Nothing is a one way door: every opened machine closes again, a typed function is replaced by picking, and Explore
never grades.

## The design

- **Picture:** a factory wall with panel seams and a floor band. x arrives in wooden crates at the left (the top on a
  phone) on conveyor belts (a dark bed, a light tread). One steel machine per operation (gradient body, rivets, a cream
  name plate, a glass window, a rule strip, a lid with a lamp), innermost first, out to a bin marked f(x). The plate says
  what the machine does with its input slot □: "sin(□)", "□⁵", "e^□", "√□", "×3", "÷4", "×", "÷", "□ + □ + 7". A product
  or quotient takes two belts; a sum one belt per term; constants ride on the plate. Phones flow top to bottom (f(x)
  leaves to the side so the room under the last machine stays free); a line too long for the screen at a readable size
  makes the picture grow down (the page scrolls), never squeezes text under 11 px.
- **Main control:** tap a machine (`K.tap` over each one, real buttons: Tab, Enter or Space). The machine nearest f(x)
  is the last step; its lid lifts, the window shows its piece (chain: the outer derivative at the inside, e.g.
  cos(3x); product u′v + uv′; power 2x) and the strip names the rule ("chain rule"). The machines whose outside is open
  but which are still closed glow green and carry the tap badge: they are next. A machine further in opens the machines
  outside it first, 0.38 s apart (outside in, shown, never refused).
- **The ticket** (under the line, a paper slip): f′(x) assembled from what is open. Each closed inside is a green hole
  "(3x)′"; the piece just opened is purple; when all are open the simplified derivative follows "=". It keeps one
  height for a function (the tallest of four states), so the line never moves as machines open; long formulas wrap
  between terms, a single wide one gets a smaller size (not under 12 px) and scrolls inside the slip.
- **Cause line:** "sin(□) → chain rule → cos(3x) · (3x)′"; before anything is open "last step: × → product rule first";
  all open, the takeaway "Outside in: f′(x) = 2x sin(3x) + 3x² cos(3x)."
- **Animates:** a new function slides its machines in, innermost first (90 ms apart); a lid lifts with a small spring
  and the window lights; the belts into a machine run for 0.9 s when it opens; the ticket cross fades. Reduced motion:
  the result at once with a short fade, the lid lifts without the turn.
- **Colours:** purple for the piece just opened (ring, lamp, window text, ticket, cause pill), green for the insides
  still to open (ring, lamp, ticket holes, cause pill), as the old tree's u (purple) and v or inner (green).

## Explore against Test yourself

- **Explore:** the line above. Nothing graded, no side panel.
- **Test yourself:** the drill, its 13 kinds, steps, grading, figures, record ids `rule-drills:<context>:<step>`,
  `?seed=` and `#quiz` unchanged in code (only the pools behind the kinds are deeper; see Depth). The mode is now named
  Explore (was "Rule picker").

## What moved (nothing dropped silently)

| Old Explore | Now |
|---|---|
| Type any function of x (cue "Type any function of x") | "Type your own f(x)" in the head row, forgiving (x^2, x², spaces, implied ×); Enter or a pause builds the line; "Reads as" with the rendered function under the row |
| 8 example chips | the Function picker, same eight, same order |
| Structure tree (outer rule on top, pieces, u purple, v green, each piece's rule and derivative, f′ assembled) | the assembly line itself: one machine per node, the rule and piece in each opened machine, f′ assembled on the ticket |
| Graphs of f and f′ | "?" ("Check it on the graph") |
| Why: the steps list | "?" ("This function") |
| Details: f′ typed for the answer boxes, what you can type | "?" |
| Mode names "Rule picker" / "Test yourself" | Explore / Test yourself |
| Test yourself, record ids, `?seed=`, `#quiz` | unchanged |

## What is on screen in Explore (counted, opening state at 1440)

Outside the picture: the purpose line ("Open f from the outside in: the last step comes first.", 10 words), the
Function picker, "Type your own f(x)", "Show me how", the cause line (2 pills, 6 words) and "Open all": 3 controls
besides the link, about 20 words. On the picture: 2 crates (x), 4 machines with their plates, belts, the bin (f(x)), the
ticket. First visit: the cue "Tap the last machine" and the pulse on that machine.

## Depth (Test yourself pools, owner 2026-12-16)

Distinct problems a student meets, counted over 4,000 seeds per kind (before → now). Every key is recomputed by the
validator (`scripts/lib/apcalc-tool-checks/rule-drills.mjs`) without the model's algebra; it passed at 4,000 seeds per
kind (the shipped check runs 300). `scripts/test/apcalc-tool-rule-drills.test.mjs` asserts a floor per kind.

| Kind | Before | Now | How |
|---|---|---|---|
| Rewrite as a power | 40 | 355 | eight written forms (power in the bottom, a number and a power in the bottom, √x, 1/√x, xᵏ√x, ∛(xʲ), 1/∛(xʲ), √(xʲ)) × c from 1 to 9 × varied powers |
| Power rule | 40 | 355 | the same forms |
| Sum and constant multiple | 3,942 | 3,942 | unchanged |
| sin, cos, eˣ, ln x | 2,831 | 2,831 | unchanged |
| Product rule | 72 | 1,120 | a polynomial piece (axⁿ, ax + b, x² + b, x³ + bx, c√x, ax) times sin, cos, eˣ, ln, tan or sec, either order |
| Quotient rule | 87 | 2,356 | polynomial or transcendental top over a bottom positive on the compared interval (ax + b, x² + b, x³ + b, ax² + b, eˣ, cos, sin, eˣ + b) |
| tan, sec, csc, cot | 957 | 957 | unchanged |
| Chain rule | 51 | 1,175 | outer uⁿ (n from −3 to 6), √u, ∛u, sin, cos, tan, sec, eᵘ, ln, aᵘ; inner ax + b, ax² + b, x³ + bx, ax² + bx, sin, cos, eˣ, ln, √x, kx, kept only where the outer is defined |
| Implicit | 574 | 574 | unchanged |
| Inverse function | 168 | 168 | unchanged |
| Inverse trig | 13 | 365 | arctan of any inside; arcsin and arccos of an inside that stays in (−1, 1) on its interval; a constant multiple half the time |
| Choosing the rules | 25 | 186 | fourteen shapes × n and k; the piece that needs the second rule is read off the function's own tree |
| Second derivatives | 23 | 195 | twelve shapes × a and k |

Old `?seed=` links still open a problem of the same kind; for the deepened kinds it is a different function.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- The picture is an assembly line of drawn machines (plan), not the old tree of cards; the plate shows the operation
  on an input slot □.
- Explore opens with every machine closed and the cause line naming the last step and its rule; the student's first tap
  opens it (no machine opens on its own).
- A machine further in is never refused: the machines outside it open first, one after another (outside in, shown).
- "Open all" / "Close all" added (small, beside the cause line), so the whole outside in order can be watched.
- The derivative is assembled on a ticket under the line with green holes for the insides still closed; the simplified
  form appears only when all are open.
- Phones flow top to bottom; a line too long to fit at 11 px text grows the picture down instead of shrinking it.
- Test yourself pools deepened (table above); seeds of the deepened kinds now give new functions.

## Checks run (2026-12-17)

- Sweep `scripts/tools-v2/calc-rule-drills-sweep.mjs`: all ten widths, light and dark, 51 states a width (the eight
  examples and two typed functions, each closed, last step open, outer layer open, an inner machine tapped first, all
  open, plus the first visit): 0 problems at every width but 1920, where one two machine line (ln(cos x)) spans 58% of
  the picture (the check asks 60%; widened since by a larger scale cap at 1600 px and wider, rerun clean at 1920).
  `--fit`: 390x844, 1024x768, 1280x800 and 360x740 pass; 375x667 needs a short scroll to the cause line (the head row
  wraps to three lines there). `--frames` at 390 and 1440 (Open all and an inner tap, every frame): 0 problems.
- Unit tests: `scripts/test/apcalc-tool-rule-drills.test.mjs` (8 pass, depth and the Explore subtree included);
  validator at 4,000 seeds per kind: OK.

## Review (2026-12-18, `docs/tools-v2-reviews/calc-lean1-review-2026-12-18.md`)

Verdict BLOCK, fixed the same day. Must fix 2: under "Any kind" the Test yourself title (and the side panel's) read the
rule above "Which rule do you use first?"; it now reads "Differentiate f(x)" until step 1 is answered, then the kind's
label (a kind picked from the list keeps its label). Node test in `scripts/test/apcalc-tool-rule-drills.test.mjs`.
Should fixes done: the chain pool's "0.5x + 0.2" is "x/2 + 1/5"; a negative factor after the first is bracketed on
the ticket ("1/cos(x) · (−sin(x))"); no double brackets under a root; "x²", "sec²(x)" and "−sin(x)/cos(x)" in the
cause line; the rule strip is a dark plate (white words read on the light steel); f(x) sits above the bin; the
machines are measured again once the web fonts are in, so "constant multiple" stays inside its machine.
