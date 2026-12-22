# Tools v2: AP® Chemistry Equilibrium and kinetics (brief and build notes)

Status: built 2026-12-21 (lean process, branch `claude/tools-v2-chem-lean2`, with the ICE tables depth pass); reviewed
2026-12-22 (BLOCK, four must fixes); all must and should fixes made the same day (section "Review fixes (2026-12-22)"). Plan: `docs/tools-v2-plans/chem-equilibrium-kinetics.md`.
Standard: `docs/tools-v2-standard.md`. Pattern: the lean group 1 tools (`docs/tools-v2-chem-titration-brief.md`) and
their review (`docs/tools-v2-reviews/chem-lean1-review-2026-12-19.md`). Decisions made for the owner are also one line
each in `docs/tools-v2-owner-log.md`; contested points in `docs/apchem-needs-author.md` (eqk-v2).

## The two ideas (two tabs, one bench)
- **Shift: Q and K.** A stress moves the mixture until Q = K again; only temperature changes K.
- **Rate: collisions.** Heat and a catalyst make more molecules reach Ea, so both directions get faster; only heat
  moves K.
Not the ICE screen (how far) and not the Q vs K screen (which way, from counts the student sets).

## Research (rule 10)
Lean process: the plan's research stands (PhET Reversible Reactions and Gas Properties' energy histogram, the NO₂/N₂O₄
hot and cold bath demonstration; text only). Taken: the temperature knob on the picture, the brown gas as the visible
readout, an energy histogram that fills as it is heated, a Q dial in the family of ICE tables and Q vs K.

## Navigation map (written before the UI)
| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, Shift (opens here) | Tabs Shift / Rate; Reaction chips N₂O₄ ⇌ 2NO₂ / H₂ + I₂ ⇌ 2HI; purpose line and Show me how; the bench: a glass cylinder with a piston in a water bath (or a furnace for HI), the thermometer, two (three) gas tanks with +3 / −3 valves, the Q dial on the wall; graph paper (concentration against time); the cause line; Start over (after a change) | thermometer knob: sets T (K moves at once, the molecules react until Q meets K); piston handle (quiet): 0.50 to 2.00 L; a valve: 3 molecules in or out; a chip: that reaction's own cylinder (cross fade); Start over: this cylinder fresh; Show me how: three callouts; "Test yourself" (top bar) | |
| Explore, Rate | Tabs; purpose line; the N₂O₄ cylinder in its bath, the thermometer, "Add catalyst" / "Remove catalyst"; graph paper: the energy distribution, an axis break, the tail past Ea magnified with Ea (and the catalyzed Ea); the cause line; Start over | thermometer: the curve and tail change; the catalyst button lowers a platinum gauze in (Ea moves left) or lifts it out | the Shift tab |
| Test yourself | "Kind of problem" dropdown on the stage (Predict the shift, Energy diagrams and catalysts, Collision energies; Any kind), the problem and its figure on the stage, one step at a time in the side panel (Check, hints, Show the answer after a try), the finished card (New problem, Full explanation, Review your steps, Read the lesson) | as the shared drill | "Explore" (top bar) returns to the bench as left |
| "?" | What is on the bench, counting the molecules, Q, K and the dial (what each change does, K at four temperatures for each reaction), the energy graph, the catalyst, time and the flashes, the constants, how Test yourself checks | Show me how closes "?" and starts the tour (from Test yourself it goes to Explore first) | close or Esc |

## The design (Explore)
- **Scene** (svg in px over a canvas for the molecules): the course's lab wall and bench. A glass cylinder with a steel
  piston and handle stands in a water bath on a hot plate (N₂O₄: 280 to 370 K, ice cubes when cold, steam near the top,
  the plate glows with the setting) or in a furnace with glowing coils (HI: 660 to 780 K). A glass thermometer in the
  bath, its red column at the setting, ticks every 10 K. Gas tanks on the bench, piped to the cylinder, each with its
  gas's colour band and name. A Q dial on the wall: log scale (0.001 to 1 for N₂O₄, 10 to 1000 for HI), K a green notch,
  Q a vermillion needle. Molecules drawn with their atoms (the course's colours), moving with speeds from √(T/M),
  colliding elastically with their real masses, and reacting where they are (an N₂O₄ splits into two NO₂; two NO₂ meet
  and join; an H₂ and an I₂ meet and leave as two HI); a short flash where it happens. The gas is tinted brown (NO₂) or
  violet (I₂) from the drawn molecules and the drawn volume, so squeezing darkens it at once.
- **Main control:** the thermometer knob (kit drag; arrows, Page Up/Down, Home, End). Quiet: the piston handle, the
  valves, the catalyst button, the reaction chips.
- **Numbers from the picture:** Q from the molecules drawn (a product counts once formed, halfway through its event)
  and the piston where it is drawn; K from the thermometer's reading (`ApChemMath.eqk.Kc`, van 't Hoff on NBS data).
  The chemistry runs on exact amounts (`eqk.step`: rate laws with Arrhenius constants, kr = kf/Kc), and the drawing
  follows it one whole reaction at a time, so the needle settles at the whole-molecule step nearest K. The graph's lines
  and end labels are the drawn concentrations every 0.1 s; each change leaves a faint mark.
- **Cause line (Shift):** "365 K → endothermic: K up → Q 0.0501 < K 0.335 → forward: more NO₂", then "Q 0.291, K 0.335
  → nearest whole molecule" (≈ only within 6%); "squeezed to 0.50 L → Q up → Q 0.100 > K 0.0501 → back: more N₂O₄";
  HI squeezed: "2 molecules each side → Q unchanged → no shift"; HI heated: "K 54.7 → 46.3 → shift under 1 molecule".
  Phones drop the last pill once settled (two rows at 360 px). Takeaway when settled: "Only temperature changes K;
  adding gas or squeezing changes Q, and the mixture reacts until Q = K."
- **Cause line (Rate):** "330 K → past Eₐ: 2.9 × 10⁻¹⁰ → these can react"; dragged: "hotter: 360 K → past Eₐ ×6.9 →
  faster both ways"; catalyst: "catalyst in → Eₐ 65 → 59 kJ/mol → past Eₐ ×8.5 → faster both ways, same K". Every
  share and factor is a ratio of the shaded areas (`mbAbove`). Takeaway: "Heat and a catalyst both speed up the forward
  and the reverse reaction; only heat changes K."
- **The tail:** past the axis break the curve between 57 and 75 kJ/mol is drawn × 10ⁿ, n chosen when the knob is let go
  (or the catalyst moves) so the density at Ea sits under a quarter of the plot; while dragging it is fixed, so the
  growth is seen; "↑" marks a shaded tail running off the top.
- **Cue:** "Drag to heat or cool" at the thermometer, once per device. Show me how: thermometer, piston and tanks (or
  the catalyst), the dial (or the tail).
- **Reduced motion:** events land at once, the piston and gauze jump, cross fades between tabs and reactions.

### What is on screen in Explore (counted at 1440, opening state)
Outside the picture: 2 tabs, 2 reaction chips, the purpose line (11 words), Show me how, the cause line (3 pills), Start
over after a change. On the picture: the cylinder (26 molecules), bath, thermometer with its tag, piston with its tag,
2 tanks with names and 4 valve pills, the dial (4 numbers, Q, K), graph paper (title, 3 ticks, "Time", 2 end labels).
No side panel.

## Explore against Test yourself, and what moved (nothing dropped)
| Old tool | Now |
|---|---|
| Reaction picker (N₂O₄, HI) | Shift: two chips; Rate: N₂O₄ |
| Temperature slider | The thermometer knob, both tabs |
| Volume slider | Shift: the piston handle |
| ±3 molecules per species | Shift: the tank valves (+3 / −3) |
| Add a catalyst | Rate: Add catalyst (the gauze) |
| Graph views: concentrations, collision energies, rates | Shift: concentrations; Rate: the energy distribution; the forward and reverse rates in "?" (with the real rate) |
| Speed of time (¼ to 16×), Pause | Not kept: every change settles within about 10 s; time scaling stated in "?" |
| Start over at equilibrium | Start over (this cylinder) |
| Challenge me: predict, then run | Test yourself, Predict the shift (the new mixture shown after the direction is answered) |
| Drill, contexts `n2o4-stress`, `hi-stress`, ids `equilibrium-kinetics:<ctx>:<step>`, `?seed=`, `#quiz` | Kept: same contexts and step keys (qk, dir, rate), one new step (qnew); seven more reactions and two more kinds; old codes open a problem of the same tool, not the same numbers |
| The drill's live vessel | The shared live beaker (Q and K readout): equilibrium, right after, the new equilibrium |
| Sources | "?" (The constants) |

## Practice depth (Test yourself)
Three kinds, each generated (`ApChemMath.eqk.generate`), checked by the validator on 300 seeds per context and by
`scripts/test/apchem-tool-depth.test.mjs`:
- **Predict the shift** (nine reactions: N₂O₄ and HI at a named temperature; NH₃, SO₃, PCl₅, NO, the water-gas shift,
  CaCO₃ with its solids, methanol): ten stresses (heat, cool by 10 to 50 K; add or remove each gas; squeeze or expand by
  ×2, ×3, ×1.5, ½, ⅓; argon; a catalyst; add or remove a solid). Steps: what changes (Q or K), Q right after (whenever Q
  changes), the direction, the rates right after. About 3,000 distinct problems per reaction in 3,000 seeds; 400 of 400
  distinct in the depth test, 239 distinct answer sets (heat, cool, catalyst, argon and solids have only choice
  answers); a test of ten has at least 7 different answer sets.
- **Energy diagrams and catalysts**: one step (Ea forward, ΔH, Ea reverse, the catalyzed Ea of either direction, what
  the catalyst does) or two steps (each Ea, the rate-determining step, ΔH). 19,663 distinct diagrams in 20,000 seeds;
  every test of ten has at least 9 different answer sets.
- **Collision energies**: whole-molecule histograms of 100 to 400 molecules at two temperatures, or one temperature with a
  catalyzed Ea: count past Ea twice, the ratio, why. 5,176 distinct in 20,000 seeds; 250 of 400 distinct answers.

## Accuracy
- K: van 't Hoff with constant ΔH° on NBS data (N₂O₄ K<sub>p</sub> 0.146 at 298 K, ΔH° +57.2; HI K<sub>c</sub> 54.3 at
  703 K, ΔH° −9.5), K<sub>c</sub> = K<sub>p</sub>/(RT)<sup>Δn</sup>. Validator: K from the sources, rates equal at
  Q = K, no overshoot, MB normalised and its tail, drill ΔH° against NBS, every drill equation balanced, every key
  recomputed independently (Q right after from the stated numbers, the direction by Q against K and by Le Chatelier,
  the rate change from collision reasoning, energies from the drawn levels, counts from the bars, histograms against
  the distribution).
- Displayed numbers go through `M.fmt` (half up, decimal safe) or the tool's own `fx`; never `ApChemMath.sig`.
- Contested points: `docs/apchem-needs-author.md` eqk-v2 (the molecular versus collision energy share, whole molecules,
  K defined by the shown mixture, collision reasoning for rates, the HI volume key fixed, hypothetical diagrams and gas).
- No OpenStax; no released questions.

## What was built
- `chem/assets/tools/equilibrium-kinetics.js` and `.css` (rewritten), `chem/data/tools/equilibrium-kinetics.json`
  (drill reactions and contexts, explore, sources), `ApChemMath.eqk.generate` in `chem-tool-math.js` (three kinds; the
  model functions unchanged), the validator, `"kit2": true` in `pages.json` and the live beaker on this page
  (`BEAKER_TOOLS` in `build-apchem.mjs`).
- Sweep: `scripts/tools-v2/chem-equilibrium-kinetics-sweep.mjs` on the lean runner, which gained `premium: true`
  (routes `assets/premium.js` for the run only; additive).
- No shared kit or studio file changed; the no-repeat block in `chem-tools.js` untouched.

## Lean group 2 checks (2026-12-21, both tools)
- Sweep `scripts/tools-v2/chem-equilibrium-kinetics-sweep.mjs`, one width per process at 360, 390, 430, 600, 768, 820,
  1024, 1280, 1440 and 1920, light and dark (the dark run asserts the page is dark), each at its screen height: 17 states
  per theme plus the first visit, screen fit, the real drags (thermometer with every frame checked, piston, a valve) and
  leaving mid shift, and `#quiz`: 1,216 to 1,514 checks a width, 0 failures. ICE tables sweep
  (`chem-ice-tables-sweep.mjs`) at the same ten widths: 22 states, 382 checks each, 0 failures.
- Perf (CPU ×4, `--perf`: heat, add gas, the Rate tab, heat): 390 median 16.7 ms, p95 49.9; 1440 median 33.4, p95 66.7.
  The machine was shared (the titration tool, 50 ms p95 at 1440 on 2026-12-19, measured 66.7 in the same session):
  re-time 1440 on a quiet machine.
- `node --test scripts/test/apchem-*.test.mjs`: 117 pass (the depth floors for both tools in
  `apchem-tool-depth.test.mjs`); `check-apchem-content --check` 0 failing (the rewritten validator: 300 seeds per
  context, 13 contexts); `build-apchem`, `build-apcalc`, `build-apmacro --check` clean; check-site OK; check-weight all
  665 budgets in range; check-legibility on both pages (4 renders, nothing flagged); check-tool-use with a local,
  uncommitted copy of its list holding both pages: tool-open, tool-touch(explore), tool-mode(quiz), tool-use each,
  frame v2, nothing sent under automation.
- Not done: no real phone, no screen reader pass, no independent review yet.

## What I am not happy with
- Whole molecules make the settled Q visibly off K for N₂O₄ when hot or cold (the cause line says "nearest whole
  molecule"); more molecules would crowd the cylinder at 0.50 L on a phone.
- The Rate tab's flashes are not to scale (said in "?").
- In Test yourself on a phone the problem text sits below the step, as in every drill on the shared frame.

## Review fixes (2026-12-22)
Review: `docs/tools-v2-reviews/chem-lean2-review-2026-12-22.md`. Tests: `scripts/test/apchem-tool-review-fixes-lean2.test.mjs`.
- **Must fix 1 (the drill's beaker counts against its printed Q).** `ApChemMath.eqk.beakerCounts` searches one particle
  scale for every state shown (equilibrium, right after, the new equilibrium) so that Q from the counts (count × M per
  particle) is within 10% of the Q printed, with at most 40 particles a state (the beaker's `max`, so it never scales the
  counts down). Only then the caption says "One particle ≈ x M"; otherwise the beaker is titled "The mixture, not to
  scale" and the caption says the particles show which gases are present, not how much. About 10% of problems are not
  to scale (most N₂ + O₂ ⇌ 2NO, where K near 0.002 cannot be drawn with 40 particles, and some ×3 volume changes).
  Test: 540 problems, every drawn state within 10%, the page's own count rule, at least 70% to scale.
- **Must fix 2 (the cause line's direction).** The direction words come from the drawing: `eqk.shiftWord(drawn extent,
  nearest step)`; "≈ K" / "nearest whole molecule" as soon as the drawing is at the nearest step (no wait for the last
  flash). The drawing follows `eqk.drawTarget`: round(X), never past the nearest step in the way the mixture moves, and
  the nearest step once X has reached the exact extent, so it moves one way only. Test: a simulated shift for every
  extent from −7 to 7 (both nearest steps, three speeds) never reverses and ends "at". Sweep: the cause line read every
  frame through HI +3 H₂ and −3 HI, N₂O₄ to 350 and 300 K, expand to 2.00 L and ±3 N₂O₄ shows one direction at most.
- **Must fix 4 (named temperature).** K at the named temperature is stated as Q of the printed mixture (within 0.8% of
  the model's K, which the validator still checks); a new temperature's K stays the model's. Test and validator: K = Q of
  the printed numbers, and "Before: Q = K" and "Right after: Q is still" quote one number.
- **Valve presses under one molecule.** When a valve or the piston moves Q but no whole reaction follows, the line says
  the way and "by less than 1 molecule" ("+3 N₂O₄ → Q down → Q 0.0421 < K 0.0501 → forward by less than 1 molecule").
- **Depth.** New stresses: argon at constant total pressure (`inertP`, every reaction; the vessel doubles, triples or
  grows 1.5 times; a real shift when Δn ≠ 0, none when Δn = 0; rates as an expansion) and, for the Δn = 0 reactions
  (HI, NO, WGS), heated and squeezed (`heatCompress`) or cooled and expanded (`coolExpand`): K moves, Q does not, rates
  unambiguous (the Δn ≠ 0 reactions are left out: every one has heat and volume pulling opposite ways). "Calculate Q right
  after" is asked whenever every concentration is scaled, Δn = 0 included (the answer is Q unchanged, worked out). Named
  temperature heat or cool asks Q ÷ K with the new K printed in the step. Problems with only choice answers: HI 14%,
  NO 30%, WGS 28% (were about 60%); every reaction at most 50% (CaCO₃ with its solids 49%). Floors in the new test
  (argon at constant pressure at least 20 answer sets in 600; the Δn = 0 volume stresses at least 15; Q ÷ K at least 25,
  HI heated 5 because its ratio is 1.01 to 1.06); the old depth floors still pass.
- **Perf.** The canvas covers only the cylinder (it was scene wide: a full-size texture every frame), and the graph's
  marks and end labels are moved instead of rebuilt (each rebuild made the studio re-measure the page). 1440, CPU ×4,
  same session: see "Checks" below; Equilibrium and kinetics is now at or under titration.
- **Piston glide.** While the piston still glides, the line names a way only when Q of the drawn mixture and the way
  the mixture will go agree; otherwise "Q x · K y → squeezing" (the 390 sweep caught the drawn Q and the set volume
  disagreeing mid glide).
- **Should fixes.** The "?" sheet title is "How it works & data"; "ΔH° = −9.5 kJ/mol" no longer wraps (no-break spaces);
  N₂O₄ concentrations in general noted in needs-author ice-drill-n2o4-small-k.
- **Checks (2026-12-22).** `node --test scripts/test/apchem-*.test.mjs` 125 pass (8 new); `check-apchem-content --check`
  0 failing; `build-apchem`, `build-apcalc`, `build-apmacro --check` clean; check-site OK; check-weight all 665 budgets
  in range; check-legibility on both pages, nothing flagged. Sweeps at 390 and 1440, light and dark: Equilibrium and
  kinetics 1,535 and 1,508 checks, 0 failures (with the new direction runs); ICE tables 382 checks each, 0 failures.
  Perf, CPU ×4, three sessions, each beside titration: Equilibrium and kinetics 1440 median 16.7 to 33.3 ms, p95 50.0 to
  66.7; titration 33.3 to 33.4, p95 83.3 to 116.6; 390 median 16.7 to 33.3, p95 33.5 to 66.6. The absolute 50 ms p95 at
  1440 is met in one run of five here (the container is slower than 2026-12-19's; titration misses it too).
