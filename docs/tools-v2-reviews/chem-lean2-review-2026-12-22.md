# Independent review: AP® Chemistry lean group 2 (2026-12-22)

Branch `claude/tools-v2-chem-lean2` at 3147eff0c. Two pieces of work: Equilibrium and kinetics (rebuilt to tools v2)
and the ICE tables depth pass. This was a lean review: chemistry accuracy, numbers against the picture, a new user
test, depth, 390 and 1440 in light and dark, and CPU ×4 timing at 1440. I did not repeat the builder's ten width sweep.
No code was changed.

## Verdict: BLOCK

The chemistry in the generators is right. The Explore numbers agree with the picture. Four must fixes remain:
- Test yourself's live beaker states a Q that its own particle counts contradict (up to 1000×).
- Explore's cause line names the wrong direction for about 0.2 s at the end of most shifts.
- Two problems are physically wrong data. The ICE N₂O₄ small K range only exists below N₂O₄'s freezing point. The
  named temperature problems show "Q = K" and then "Q is still" with a different number.

Must fixes 1, 3 and 4 touch numbers. Must fix 2 touches the cause line's direction words.

## How it was checked

- `node --test scripts/test/apchem-tool*.test.mjs`: 29 pass.
- **Generators.** I loaded `chem-tool-math.js` in a vm through the validator's `runtime()`.
- **Predict the shift: 5,400 problems** (600 seeds × 9 contexts; every reaction × stress pair that exists, 89 of them).
  Each was checked against my own logic:
  - Q before and after, worked out from the stated concentrations.
  - Which changes: Q, K or neither (Δn(gas) = 0 cancels; argon at constant volume; solids; catalyst).
  - The direction two ways: Q against K, and Le Chatelier (added or removed side; fewer moles of gas when squeezed;
    the sign of ΔH° for heat).
  - K₂ against my van 't Hoff for the named temperature contexts.
  - The rates right after a change, by collision reasoning. CaCO₃ squeezed or expanded changes only the reverse rate.
    A solid added or removed has no rate step.
  - Q of the new equilibrium equals K, and it moves in the keyed direction.

  0 disagreements. I read about 20 full problems: option sets, every per-option "why", and the solutions. None has a
  second right answer.
- **Energy diagrams: 4,000 problems** (one step and two step). Every key was recomputed from the drawn levels:
  - Ea forward and reverse, ΔH, and the catalyzed Ea in the asked direction.
  - The rate-determining step: larger Ea, which is always also the higher peak.
  - The catalyzed peak is above both plateaus, and I is a valley.
  - Distractors equal to the key (for example when I = R) are dropped by `cell()`, so no wrong feedback fires.

  0 disagreements.
- **Collision energies: 4,000 problems.** Each bar was checked against my own numerical integral of the
  Maxwell-Boltzmann distribution (every bar within one molecule). The counts past Ea were checked against the bars,
  the ratio against the counts, and the true share against the count (within 2 molecules). 0 disagreements.
- **ICE tables: 2,000 small K and perfect square problems, plus find K.** The C row is the coefficients and E = I + C.
  Find K was checked from the E row, including with the E row rounded to three figures (within 4%). The 5% check was
  recomputed, and the Yes/No key matches it. For exact problems, Q of the E row equals the stated K to 10⁻⁶. I also
  solved by hand one of each: N₂O₄ small x, NOCl cube, PCl₅ quadratic, HI and WGS square, HI and NH₃ find K.
  0 disagreements.
- **Explore in the browser.** Chromium at 1440 × 900, `premium.js` routed to `has() → true` for the run only, nothing
  committed. I set states through `window.__ek2`. While each change ran I polled the cause line every 120 ms. I
  compared every printed Q and K with Q from the drawn counts and drawn volume, and with my own van 't Hoff K. I
  also checked the < / > / ≈ sign against those values.
  - N₂O₄ at 280 to 370 K in 10 K steps.
  - Piston at 0.50, 0.75, 1.5 and 2.0 L.
  - ±3 at each tank.
  - Heat then squeeze.
  - HI at 660, 700, 740 and 780 K, at 0.5 and 2.0 L, and at five valve presses.

  Every printed number matched the drawn state within its rounding, and the graph end labels matched the drawn
  counts. A frame-by-frame recorder timed the cause line flashes (must fix 2).

  On the Rate tab I checked 280, 300, 360 and 370 K, catalyst in, catalyst plus 360 K, and catalyst out. Every share
  and factor matched my own numerical integral of the tail (2.9 × 10⁻¹⁰ at 330 K; ÷63.5, ÷10.2, ×6.9, ×12.3; catalyst
  ×8.5, ×5.8, ÷7.1). The printed lens factor matched, and the gauze was in only with the catalyst.
- **New user walk.** First visit cue, "?" (opens, Esc closes), Show me how (3 callouts), and Test yourself with each of
  the three kinds through to the finished card, at 1440 light and 390 dark. Then back to Explore (stage shown).
  Screens at 390 and 1440, light and dark: no sideways scroll and no console errors.

## Must fix

1. **Test yourself, Predict the shift: the live beaker's counts contradict the Q it prints.**
   - Where: `equilibrium-kinetics.js`, lines 824 to 845.
   - The cause: counts are `max(1, round(c / per))` with `per = max conc / 9` (the maximum taken over c₀, c₂ and the
     new equilibrium). The readout and caption then say "the beaker holds n … Q = K" and "One particle ≈ per M".
   - Seen in the browser:

     | Problem | Beaker counts | Shown | Q from the counts |
     |---|---|---|---|
     | HI at 680 K | 1 H₂, 1 I₂, 9 HI | "Q 57 = K 57" | 81 |
     | HI at 730 K (finished) | 1, 1, 6 | "Q 51 = K 51" | 36 |
     | N₂ + O₂ ⇌ 2NO | 9 N₂, 6 O₂, 1 NO | "Q 0.0018 = K 0.0018" | 0.019 |

   - Over 400 seeds per context, the counts are more than 25% off the shown Q in 93% of HI problems and 96% of NO
     problems, and in 20 to 40% of NH₃, SO₃, PCl₅, WGS and methanol problems. The worst cases are off ×62 (SO₃,
     compress) and ×1000 (NO, compress).
   - This course teaches students to count particles to get Q (Particle diagrams). The picture must not be able to
     give a second answer.
   - Fix: choose `per` (and the counts) so that Q of the counts is within about 10% of the shown Q at each state shown
     (start, right after, new equilibrium). Otherwise drop "One particle ≈ x M" and the "the beaker holds n …" sentence,
     and caption it "not to scale".
2. **Explore, Shift: the cause line shows the opposite direction for about 0.2 s at the end of a shift.**
   - When the last whole-molecule event lands past K, the line flips before it settles.
   - Recorded frame by frame:

     | Change | What the line shows, in order |
     |---|---|
     | HI, +3 H₂ | "forward: more HI" (27 ms), then "Q 56.9 > K 54.7 → back: more H₂, I₂" (835 to 1050 ms), then "≈ K → at equilibrium" |
     | N₂O₄ to 350 K | "forward: more NO₂", then "back: more N₂O₄" (908 to 1132 ms), then "≈ K" |
     | N₂O₄ to 300 K | "back: more N₂O₄", then "forward: more NO₂" (4504 to 4704 ms), then "≈ K" |
     | Expand to 2.00 L | "forward", then "back: more N₂O₄" (2638 to 2846 ms), then "nearest whole molecule" |

   - The mixture never moves back, so the words contradict the picture (builder brief: no flashes; result words only
     when the picture shows them).
   - Cause: `verdict(s).at` (line 568) needs `!EV.length`, so the line evaluates Q vs K while the last event finishes.
   - Fix: once the drawn extent equals the nearest step, go straight to "≈ K" / "nearest whole molecule" and never print
     a direction for that state. Add the sweep check "the direction never reverses within one change".
3. **ICE tables, `dinitrogen-tetroxide` small K (needs-author `ice-drill-n2o4-small-k`): yes, physically wrong.**
   - The numbers: Kc 10⁻⁶·⁵ to 10⁻⁴·² needs about 210 to 250 K (−64 to −24 °C) with ΔH° = +57.2 kJ/mol. N₂O₄
     freezes at −11 °C, so "N₂O₄(g) ⇌ 2NO₂(g), Kc = 5.3 × 10⁻⁵" at 0.05 to 0.5 M cannot be a gas equilibrium.
   - It also contradicts this course's own Equilibrium and kinetics tool. On the same site its "?" table gives N₂O₄
     Kc 0.00143 at 280 K, the smallest it shows.
   - Exact change: in `chem/data/tools/ice-table-drills.json`, `dinitrogen-tetroxide`, set `"Ksmall": [-6.5, -4.2]` to
     `"Ksmall": [-2.85, -2.45]`. That is Kc 0.0014 to 0.0035, the model's 280 to about 290 K.
     - With c₀ up to 0.5 M the 5% check still passes (it needs c₀ ≥ about 0.17 to 0.42 M; the generator retries the
       rest).
     - `Kfail` [−2.6, −1.9] (Kc 0.0025 to 0.0126, about 285 to 310 K) is already real.
     - Item ids and the kind stay. Rerun the depth test, because its small K floor may move.
   - Optional: name the temperature in the text, as the HI context does.
4. **Predict the shift, named temperature (N₂O₄, HI): "Q = K" and then "Q is still" a different number.**
   - Examples:
     - HI at 710 K, heated: "Before: Q = Kc = 53.5 at 710 K. Right after: Q is still 53.3; K falls to 52.3".
     - N₂O₄ at 325 K: "Q = Kc = 0.0369 … Q is still 0.0368".
   - Cause: the problem prints the model K, but the stated three-figure mixture gives Q up to 0.8% different (the
     `named` branch of `genShift`, line 1930).
   - A student who works Q from the given concentrations gets a number that is not the K printed beside it.
   - Fix: state Kc as Q of the printed mixture in named problems, or print "Q is still 53.5". The new K stays the
     model's; the direction keys are unaffected, because the smallest K change (2%) is larger than the 0.8% gap.

## Should fix (no recheck)

- **Perf (rule: p95 ≤ 50 ms at CPU ×4, 1440).** Timed on a quiet machine (load 0.02), three runs each in one browser,
  using the builder's perf actions:
  - Equilibrium and kinetics: median 33.3 / 49.9 / 33.4 ms, p95 66.6 / 83.3 / 83.3.
  - Titration in the same runs: median 33.3, p95 66.7 every run.

  This container is slower than the 2026-12-19 one (titration was 50 then). Equilibrium and kinetics is level with
  titration to one frame worse at p95, and one run in three had median 50. Both miss the absolute bar here. Look at
  the Rate tab's heat step (the largest frames) before merge.
- **Valve presses that show no reaction.** +3 N₂O₄, −3 N₂O₄, +3 HI and −3 HI change Q by 16 to 24%, but nothing
  reacts. The cause line jumps to "Q 0.0421, K 0.0501 → nearest whole molecule". These are the classic Le Chatelier
  demonstrations. Say the direction with "less than one molecule" (as HI heating says "shift under 1 molecule"), or
  make the valve step size give at least one event.
- **Depth.**
  - For every reaction, heat, cool, catalyst and argon have exactly one answer set each, and so do the Δn = 0 volume
    changes (HI, NO, WGS) and the CaCO₃ solids. For HI, NO and WGS that is about 60% of their problems, with the same
    three choices every time.
  - Inert gas at constant pressure (a real shift when Δn ≠ 0) is not offered anywhere. The "?" covers only constant
    volume.
  - Adding a constant pressure argon variant, or a numeric step to named temperature heat and cool (Q against the new
    K), would give these stresses real range.
  - Other kinds are deep. Over 400 seeds: 398 to 400 distinct problems per shift context, 154 to 240 answer sets;
    energy 393 and 394 answer sets; collision 326 and 275.
- **N₂O₄ concentrations in general.** Explore at 280 K holds 0.15 M N₂O₄ (about 3.5 atm), well above N₂O₄'s vapor
  pressure there, and the drill's 300 K mixtures at 0.1 M are similar. This is textbook practice, so I am not blocking
  on it. Note it in needs-author next to must fix 3.
- **The "?" sheet title is "Numbers & reaction"**: the adapter label that lean1 already flagged (`chem-tools.js`).
- **At 390 the equation line wraps as "ΔH° =" / "−9.5 kJ/mol".** Keep ΔH° and its value together (nbsp).

## needs-author items judged

- **eqk-v2 1 (molecular kinetic energy and the area past Ea):** accept. The tool quotes shares and ratios only, as the
  CED frames them.
- **eqk-v2 2 (whole molecules):** accept the model. Must fix 2 and the valve item above are what it costs on screen.
- **eqk-v2 3 (K = Q of the shown mixture; no temperature named):** accept.
- **eqk-v2 4 (collision reasoning for rates right after; CaCO₃):** accept. All keys were checked.
- **eqk-v2 5 (HI volume keyed "Neither Q nor K changes"):** correct.
- **eqk-v2 6 (energy diagrams):** accept. The larger Ea is always the higher peak, verified on 2,000 problems.
- **eqk-v2 7 (collision energies with Ea 4 to 30 kJ/mol):** accept for a stated hypothetical gas.
- **eqk-v2 8:** accept.
- **ice-drill-n2o4-small-k:** must fix 3.

## What passed

- **Shift, Rate and drill content.** Every key, option and explanation sampled was right:
  - Q vs K after each stress, the direction, rates right after, and Δn = 0.
  - Argon at constant volume and solids.
  - Temperature with the sign of ΔH° ("the endothermic direction more" for the rates).
  - Catalysts, Ea forward and reverse, intermediates, and the rate-determining step.
- **Constants.** Kc(330 K) = 0.0501 for N₂O₄ and 54.7 at 700 K for HI, from NBS Kp 0.146 at 298 K and ΔH° +57.2, and
  54.3 at 703 K with ΔH° −9.5. The "?" K table matches my van 't Hoff.
- **Explore agreement.** Explore's Q, K, needle and notch (the sweep's hooks), the graph end labels, the cause line
  numbers and its </>/≈, and the Rate shares and factors all agree at every state in the grid.
- **New user test.**
  - "Drag to heat or cool" cue on first visit.
  - Every tab and both reactions reachable.
  - Show me how runs 3 steps.
  - "?" opens and closes with Esc.
  - All three kinds reach the finished card (New problem, Full explanation, Review your steps, Read the lesson).
  - Explore returns to the stage.
- **ICE tables depth pass.** The keys are exact, and the one convention (C from the coefficients, E = I + C, the 5%
  check on the reactant with the largest percent) holds in every sample.
