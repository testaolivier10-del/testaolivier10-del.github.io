# Independent review: AP® Physics 1 lean group 2 (2026-12-22)

Branch `claude/tools-v2-phys-lean2` at a0be331d5. Three tools rebuilt to tools v2: Fluids tank, Collision lab and
Oscillator lab (briefs `docs/tools-v2-phys-{fluids-tank,collision-lab,oscillator-lab}-brief.md`). This was a lean
review. It covered physics accuracy, Explore's numbers against the picture, a new user test, depth, and 390 and 1440
in light and dark. I did not repeat the builder's ten width sweep. No code was changed.

## Verdict: BLOCK

The generators' keys are right: every numeric key I recomputed matched. Explore's numbers agree with the picture and
with each other. Five must fixes remain:

1. **Oscillator, Read an x–t graph.** When T = 1.25 s (a period added this round; 19 of 400 problems), the worked
   solution prints 1.3 s. Its arithmetic then does not hold.
2. **Collision, Momentum or energy?** Two of the new situations get an explanation that names the wrong energy source.
3. **Fluids, Buoyant force.** The step is labelled "on the cube" for the new rectangular blocks (61% of problems).
4. **Collision Explode takeaway.** It says "the lighter one moves faster" even when the masses are equal.
5. **Fluids Explore, moving cause line.** It treats the net force's direction as the direction of motion: a floating
   wood block "sinks", and "rises" is shown while the block is still moving down.

Must fix 1 touches numbers. Must fixes 2 to 5 touch content wording; none of them changes a number. 4 and 5 are in
Explore.

## How it was checked

- `node --test scripts/test/apphys-tool-{fluids-tank,collision-lab,oscillator-lab}.test.mjs`: 26 pass.
- **Generators.** I loaded each model through the validator's `runtime()`. I sampled 300 seeds of every kind (fluids:
  1500). Then I recomputed every numeric key with my own formulas. For Fluids the inputs were parsed from the printed
  stem, not from `values`.
  - Fluids, per kind: ρ = m/V and float or sink; P = P_atm + ρgh; F_b = ρVg (blocks and cubes) with the comparison
    choice; floating fraction and depth; F_g, F_b and the scale reading; Q and v₂; Bernoulli with height (P₂ is never
    ≥ P₁ and never negative); h, √(2gh) and the landing x = v√(2y/g).
  - Collision, per kind: v_cm; sticky p, v and ΔK; explode v_A, v_cm and E; one final v_B and its type choice;
    K before and after and the conserved choice; impulse J (rectangles, triangles and trapezoids), v_f and F_avg;
    bar charts (cells = p/u, conservation, p = mv, no kinetic energy gain, bounces separate).
  - Oscillator, per kind: T and f (spring and pendulum); the factor choice and new T and f; v_max and a_max;
    E, U, K and v; A, T, k and v_max from the graph.
  - **Result: 0 key mismatches.**
  - No distractor is within 2% of its key. No choice set has a second right answer.
  - The article scan over every stem, label, option, why and solution found no "a 8" and no "an" + consonant.
- **Worked solutions.** I read about 16 of each kind in full.
  - The "1/√(1/4) = 2.00" fix is in and correct, along with its siblings: 1/√(1/9) = 3.0, 1/√(1/16) = 4.0,
    1/√(4) = 0.50, and √(1/4) = 0.50 for a length.
  - The one similar slip I found is must fix 1. I scanned all 400 graph problems for the printed period against T.
- **Momentum or energy?** I read all 44 situations and their keys. All keys are right; must fix 2 is about the
  explanations.
- **Explore, with real mouse drags and keys** (not the tools' test hooks). After every step I read the visible labels
  and the cause line, then recomputed them:
  - **Buoyancy.** I lowered each object through every liquid I tried (wood, ice and the hollow ball in water and salt
    water; aluminum in oil). Checked: the scale reading equals F_g − F_b with the printed numbers, F_b equals ρVg, the
    water rise equals V_under / 0.10 m², the slack point is at F_b = F_g, and the floating share is ρ_o/ρ_f (ball in
    salt water 98%).
  - **Pressure.** Gauge ρgh at 0.35 to 1.50 m in all three liquids. Jet speed and landing at four hole depths (for
    example 0.95 m: 4.32 m/s, 1.57 m), checked against the drawn landing point.
  - **Flow.** 3.0 and 2.0 cm: 25% and 11% of the area, 4.00 and 9.00 m/s, 192.5 and 160.0 kPa.
  - **Collide.** Velcro, Rubber (e = 0.5: K after 0.227 J) and Spring, with ledger K agreeing with the cause line.
    Watch it ends with 0.25 m/s each. Back to the start restores the cause line and the knobs.
  - **Explode.** ½kx² at 3.0 and 4.0 cm; momenta ±0.424, ±0.566 and ±0.520 kg·m/s.
  - **Impulse.** Contact π√(m/k) and peak v√(mk) at 50 to 400 N/m and both masses; area 2mv.
  - **Oscillator.** Spring 0.99, 0.50 and 0.61 s. The tape crests are 2 lines (1 s) apart at 0.99 s and 207 px per
    0.61 s against 170 px per 0.5 s. Pendulum 2.01 s, Moon 4.94 s. The stopwatch times in real time and then shows
    the period.
  - **Stale cause lines.** A change during a swing updates the line at once ("period 0.99 → 0.50 s"). Start over,
    Back to the start and Hang it on the scale each put the right line back.
  - Hidden duplicate label text exists only off screen (the measuring clone), so it is not a finding.
- **New user test.**
  - Every tab, "?" (closes with Esc), Test yourself and Explore in the top bar work in each tool.
  - I focused every knob on every tab and pressed each arrow key. None got stuck and focus never left the knob.
  - Console: no errors.
- **390 and 1440, light and dark.** I took screenshots of every tab. No sideways scroll. The dark theme is right.

## Must fixes

1. **Oscillator lab, Read an x–t graph: T = 1.25 s printed as 1.3 s** (`math/oscillator-lab.js` line 244, `f(T, 2)`).
   Case: m = 0.60 kg, A = 0.030 m, T = 1.25 s.
   - Shown: "Period: one full repeat, 1.3 s." and "k = 4π² × 0.60 / 1.3² = 15.2 N/m". With 1.3 s that arithmetic
     gives 14.0.
   - Right: "1.25 s" and "/ 1.25² = 15.2 N/m".
   - Print T to 3 figures, or drop 1.25 from the new period list.
   - The key, the step's answer and the graph are right; only the solution's text is wrong.
2. **Collision lab, Momentum or energy?: wrong energy source in `WM.push`.** Two new situations get the "push"
   explanation, which ends "The energy they used came from their muscles, which you are not given."
   - "Two carts at rest on a track are pushed apart by a spring released between them." Right: the spring's stored
     energy is not given.
   - "A cannon on frictionless wheels fires a cannonball." Right: the gunpowder's chemical energy is not given.
   - Fix: give these two their own explanation, for example "the energy released (spring / gunpowder) is not given",
     or use `split`.
   - The keys are right.
3. **Fluids tank, Buoyant force: "Buoyant force on the cube" on block problems** (`math/fluids-tank.js` line 192).
   912 of 1500 problems describe "A solid block of titanium, 4 cm × 5 cm × 3 cm". The step label still says "cube".
   - Right: "on the block" (or say "cube" only when the object is a cube).
   - The same stem has a stray comma: "4 cm × 5 cm × 3 cm, (ρ = 4500 kg/m³)".
4. **Collision lab, Explode takeaway with equal masses** (`collision-lab.js` line 483). Case: Explode at 1.00 kg and
   1.00 kg (or 0.50 and 0.50), Watch it.
   - Shown: "… equal and opposite momenta; the lighter one moves faster." The gliders show v −0.52 and v 0.52 m/s.
   - Right: when the masses are equal, "they leave at the same speed".
5. **Fluids tank, Buoyancy: the moving cause line names motion from the force** (`fluids-tank.js` line 789). Case:
   wood block in water, Let go from above the water, or hand keys that release it above its float line.
   - Shown: "Moving: weight more than buoyant force → sinks", for a block that then floats. During the bob it shows
     "buoyant force more than weight → rises" while the block is still moving down.
   - Right: the net force sets the acceleration, not the direction of motion. Say "net force down" or "net force up"
     (or "speeds up downward" / "slows down"), and keep "sinks" for an object that ends on the floor.

## Should fixes

- **Fluids, liquid and object words.**
  - With light oil or salt water the picture still says "water level" and "water rose 0.1 cm", and the purpose says
    "Lower the block into the water".
  - "block" is also used for the ice cube and the hollow ball.
- **Fluids, the hook goes too low for dense objects.**
  - With aluminum in oil at the lowest hook, the spring scale and the knob sit under the oil surface. A submerged scale
    is not a scale in air; it would feel its own buoyant force.
  - The F_g arrow then runs through the tank floor into the bench, with its label on the bench.
  - Stop the hook (or lengthen the string) so the scale stays above the surface.
- **Fluids, hook knob's screen reader text.** In the air it stays "0 percent under; scale reads 4.90 newtons" while the
  arrow keys lower it (5 presses and more with no change). Add the height above the water.
- **Fluids, Hole in a tank stem.** It asks only "How fast does the water leave the hole?", but the new third step asks
  where the jet lands. Add "and where does the jet land?".
- **Collision, ledger.** The thin total arrow is not named on the picture; only "?" explains it. A new user at
  1440 or 390 cannot tell what the black arrow is. Add a small "total" tag, or A / B / total at the row ends.
- **Collision, Impulse stiffness label.**
  - "stiffer: 200 N/m" reads like a comparison.
  - At 50 N/m the "softer" end label is hidden, leaving "stiffer: 50 N/m" on the softest spring.
  - Label the value "k 200 N/m" and keep the end words.
- **Collision, impulse speeds (pre-existing, generator unchanged).** 63 of 300 problems end above 10 m/s, up to 40 m/s.
  Example: 0.40 kg, 80 N for 0.12 s → 24 m/s from a bumper. Cap Fm·dt/m.
- **Collision, Is KE conserved? (pre-existing).** The rounded given velocities make the solution say "Momentum: 5.00
  kg·m/s before, 5.01 kg·m/s after: conserved" (2.0 kg at 2.5 m/s; after 1.360 and 2.860 m/s). Pick after-velocities
  whose momenta match to the printed figures.
- **Oscillator, What changes the period wording.**
  - "the spring's amplitude is made one ninth as large" should be "the amplitude of the oscillation".
  - "the gravitational field (another planet) is made one ninth as large" is awkward.
  - Pendulum periods of 0.30 and 0.35 s mean a 2 to 3 cm string. Keep pendulum T₀ ≥ 0.6 s.
- **Phone first visit.**
  - The "Drag and let go" cue on the Oscillator spring covers the Spring and Set up choices (Soft, Stiff, Track).
  - The "Drag the arrow" cue on Collide covers glider A.
  - Place the cues clear of the choice pills.
- **Oscillator, Hanging at 1440.**
  - The stopwatch sits alone at the bottom left, far from the tape and the mass.
  - "rest position" is missing until the mass is pulled.
- **Fluids, Pressure.** The depth ruler has ticks but no numbers. Label 0.5, 1.0 and 1.5 m.

## Depth (my count, 3000 seeds; different problems / different final answers)

| Tool | Kind | Problems | Final answers |
|---|---|---|---|
| Fluids | density | 2955 | 1291 |
| Fluids | pressure | 324 | 178 |
| Fluids | buoyant | 1732 | 125 |
| Fluids | float | 378 | 264 |
| Fluids | apparent weight | 378 | 358 |
| Fluids | continuity | 438 | 201 |
| Fluids | Bernoulli | 1088 | 561 |
| Fluids | hole | 554 | 195 |
| Collision | cm | 2668 | 1617 |
| Collision | sticky | 2603 | 1606 |
| Collision | explode | 1965 | 1562 |
| Collision | one final | 2864 | 1383 |
| Collision | KE | 2816 | 2366 |
| Collision | impulse | 949 (stems) | 549 |
| Collision | bars | 852 problems | 86 different charts |
| Collision | choose | 44 situations, 1515 ordered pairs | |
| Oscillator | period | 2195 | 133 |
| Oscillator | change | 961 | 115 |
| Oscillator | points | 924 | 132 |
| Oscillator | energy | 736 | 346 |
| Oscillator | graph | 370 stems | 108 (with graph variety on top) |

This agrees with the briefs. Every kind has practice that does not run out. Points' two "where" choices are fixed
every time, and only the numbers vary. That is acceptable: the idea being tested is fixed.

## Things removed from Explore (teaching loss)

- **Fluids.**
  - The rising pipe goes to Test yourself and "?". Fine: the effect is small at drawn scale.
  - The F against depth, P against depth and energy graphs go. Fine: the scale and the gauge show the same numbers
    live.
- **Collision.**
  - The e slider becomes three bumpers. Fine: the three cases are the AP's.
  - The K bars give way to K printed on the ledger. Fine.
  - The time slider becomes the time bar. Fine.
- **Oscillator.**
  - The large angle pendulum goes. Fine.
  - Jupiter stays in Test yourself. Fine.
  - The x, v and a graphs and the K/U bars go. This is the one real loss. Explore no longer shows where the speed is
    largest or energy moving between K and U. Those ideas now live only in "?" text and Test yourself (Where speed and
    acceleration peak, Energy at a point). The tool's one idea is the period, so this does not block.
  - Suggestion: a speed arrow on the cart, or a two-bar K/U meter, would bring the idea back at little cost.

## Contested points (`docs/apphys-needs-author.md`, the three "-v2" sections)

**fluids-tank-v2**

- Light oil at 800 kg/m³: fine. Light oils run about 800 to 900; keep it, since the drill's keys use it.
- Tank kept full by a tap in Explore, a wide tank in the drill: both are correct Torricelli setups.
- Jet landing (a horizontal launch): in scope. It combines Unit 8's v = √(2gh) with Unit 1's projectile, a common AP
  pairing.
- Bobbing drag not to scale and said so: fine.

**collision-lab-v2**

- Rubber e = 0.5: fine as an illustrative value. "?" says it.
- The Impulse graph plots the size of the force with "to the left" in its title, and Δp goes +p to −p: clear. Plotting
  below the axis is optional.
- "heat and sound": acceptable. Test yourself says "thermal energy and deformation". Use one phrase in both, preferably
  "thermal energy (and sound)".

**oscillator-lab-v2**

- Small angle model capped at 15°: acceptable. I checked the 0.4% figure: 1 + θ²/16 at 15° gives 0.43%.
- The tape runs down with "earlier ↓": clear enough with the label. The hanging tape runs sideways with "← earlier",
  which is the usual x–t orientation mirrored. Fine.
