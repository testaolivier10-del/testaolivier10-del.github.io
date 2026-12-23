# Independent review: AP® Physics 1 lean group 3 (2026-12-23)

Branch `claude/tools-v2-phys3` at d8cde27cb. Three tools rebuilt to tools v2: Lab design, Rotation lab and Scaling
drills (briefs `docs/tools-v2-phys-{lab-design,rotation-lab,scaling-drills}-brief.md`). This was a lean review. It
covered physics accuracy with my own numeric code, Explore's numbers against the picture, a new user test, depth per
kind, and 390 and 1440 in light and dark. I did not repeat the builder's ten width sweep. No code was changed.

## Verdict: BLOCK

Every generated key I recomputed matched, with one exception: a slip's direction in Lab design. Explore's printed
numbers agree with what is drawn. Three must fixes remain:

1. **Lab design, Test yourself, Cart and hanging mass, slip "The track tilted slightly downhill toward the pulley".**
   - Shown: "It is unchanged". The explanation says "The tilt adds the same push along the track at every m".
   - Right: in this experiment the student moves slotted masses from the cart to the hanger. So the cart's mass is
     M_total − m, and the downhill pull (M_total − m)g sin θ gets smaller as m grows. That gives
     a = [mg(1 − sin θ) + M_total g sin θ]/M_total, and the slope g(1 − sin θ)/M_total is smaller. So M_total comes
     out too large: by 1.8% at a 1° tilt, as I simulated it.
   - This gives a careful student a second defensible answer, and the explanation is wrong physics.
   - The validator (`scripts/lib/apphys-tool-checks/lab-design.mjs` line 68, `atwood:tilt`) models the tilt as a
     constant +0.1 m/s², so it hides the problem.
   - Fix: replace the slip with one that really is a constant offset, or key it "too large" and rewrite the
     explanation. Correct the validator case to match.
   - It comes up in 1 of 6 Atwood problems: 8 of my 40 samples.
2. **Lab design, Explore, Spring bench, T against √m.**
   - Shown: "the points curve" (on the graph paper, in the cause line and in the screen reader title), with no line.
     The six readings sit on a straight line: the largest deviation from the best fit is 1.3 ms, smaller than the
     bench's own 2 ms scatter. Screenshot checked at 390.
   - Right: T against √m is the standard linearization of T = 2π√(m/k), and here it is straight to within the scatter.
     Telling a student it curves teaches that a correct method is wrong. The pendulum and the ramp both accept their √
     pair. The spring's own mass (m_s/3 = 10 g) is the only reason the model leaves it out.
   - Fix (needs one decision for the owner): add `sqrtm|T` to `BENCH.spring.lines`. That gives k = (2π/slope)², about
     20.9 N/m against the true 20, because the line absorbs the spring's mass. Or keep it out but label it honestly,
     for example "nearly straight: the spring's own mass bends it a little, so use T² against m".
3. **Scaling drills, Explore, Two changes, Gravity (the default scene) at 390.**
   - The second control (m₁) is a small solid white dot on a starry sky. It looks like a star or a third moon. Its
     label "m₁ ×1" is dropped at 390, the cause line reads "r ×1 + m₁ ×1 → 1 × 1", and no cue points to it.
   - A new user cannot tell that the second change exists, and that change is the whole point of the tab.
   - On my verdict on the second knob in the other scenes, see the should fixes.

**Content and numbers:** must fixes 1 and 2 touch content or numbers. Fix 1 changes a slip's key or its text, and the
validator. Fix 2 changes the spring bench's lines table, the printed result on that pair, and the wording. Fix 3 is
interface only. Per the lean process, the recheck covers fixes 1 and 2 and anything they change.

## How it was checked

- `node --test` on the three tools' tests (`scripts/test/apphys-tool-{lab-design,rotation-lab,scaling-drills}.test.mjs`):
  29 pass.
- **Generators.** I loaded each model through `runtime()` and checked 40 seeds per experiment or kind, every context,
  with my own code.
  - **Lab design**, per experiment:
    - The least squares slope, from the data table, on my own linearization: x against t², T² against L, x against m,
      a against m, 1/a against 1/m, F against d.
    - The target: a = 2·slope; g = 4π²/slope; k = g/slope; M_total = g/slope; I = slope·g·r²;
      ρ = −slope/(g·πD²/4).
    - The target is within 12% of the hidden truth.
    - Each slip's direction, from my own reading of its text, simulated on noise-free data with a refit: 36 slips.
      All agree except Atwood "tilt" (must fix 1). I separately confirmed the pendulum ones: 45° makes each period
      about 4% longer; 9 swings divided by 10 makes g too large; 11 swings makes it too small; a stretched tape reads
      short, so g comes out too small.
  - **Rotation lab**:
    - race: the first and last finishers by β; v = √(2gh/(1+β)); β/(1+β); K_rot.
    - speed: h = d sin θ, v, ω = v/r, ½βmv².
    - stool: I with the arms out and in, ω_f by L kept, ΔK. The final distance was parsed from the stem.
    - orbit: R + h, √(GM/r), −GMm/2r, and the scaling key "1/√k".
    - ellipse: v_a = v_p r_p/r_a, ΔK. I also checked that the printed r_p, v_p and r_a conserve energy (within 0.2%).
    - All match.
  - **Scaling drills**:
    - My own power table for all 31 relations and base unit table for all 44 expressions; all match the model.
    - Factor and combo keys from k^p; unit check keys and the quantity names (no two quantities share base units, and
      the options are unique); conversion factors.
    - All match.
    - `M.cell` drops any listed mistake that equals the key. For example, k·|p| = k^p when p = 2 and k = 2, or p = ½
      and k = 4. So no listed mistake shadows a right answer.
  - **Keys by position or length:** choices are shuffled (`fixed: false`) except the three way slip question. No key
    was the only longest option in more than 40% of samples, in any choice step.
  - **Significant figures:** Explore prints slopes and results to 3 significant figures, and the stems keep their
    printed precision. The ellipse prints r_a from the printed v_p, so the numbers a student reads are consistent.
- **Explore against the picture**, in a browser on a local server, with outside requests blocked and Premium routed in
  the browser only:
  - **Lab design.** I ran Take 6 on each bench and refit the readings myself. Pendulum: slope 4.04, g 9.77 m/s². Ramp:
    2.41, a 0.830 m/s². Spring: 1.97, k 20.0 N/m with intercept 0.022 s², the spring mass's 0.020. These are the
    paper's numbers. I cycled every axis pair: only the straight pairs draw a line. Mistakes: each slip's printed result
    has the right direction and size (Big swing g 9.10 for 9.81, which is 1/1.039²; Tape 5% long 10.3; Timer 3% slow
    0.884 for 0.832; Tape 5% short 0.790; Balance 10% high 21.9; Two bounces 4.99, a quarter), and the offset slips
    give the same slope. The timer shows the last reading. The run is played back with the measured time (`run.T = Tm`).
  - **Rotation lab.**
    - Spin it up: τ 0.300, I 0.0350, α 8.57, and ω 8.57 and L 0.300 after the 1.0 s push. These hold during and after
      Watch it, and L = τt.
    - Skater: hands 0.80 m to 0.20 m gives I 5.04 to 1.44, ω 2.98 to 10.4, and K 22.3 to 78.1 J, with the L arrow
      unchanged.
    - Race: β 0.857, 46% spinning, 1.48 s against 1.33 s, the disk first. The finish times print at the end, and the
      tubes match the shares (54/46 and 67/33).
  - **Scaling drills.** I stepped every handle in all six scenes, in both tabs, from ×½ to the maximum. The pill, the
    cause line and the takeaway are always the right product (Gravity r×½ with m₁×½ gives 4 × ½ = 2; Round track v×3
    with r×3 gives 9 × ⅓ = 3; Kinetic energy v×3 with m×3 gives 27). The now bar is exactly factor × the before bar.
    The pendulum's mass handle gives ×1.
- **Navigation, at 390 and 1440, light and dark** (12 runs): every tab, the "?" sheet (it opens, and Esc closes it),
  Test yourself, and back to Explore. No page errors, no sideways scroll, and the dark runs are dark.

## Should fix (no recheck)

Lab design
- **Ramp, Mistakes, "From the front".** The text and data shift d by 5 cm, but the red bar drawn on the cart runs
  8 cm, from the flag to the front of the 16 cm cart. Make the drawing and the number agree.
- **The takeaway on the √ pairs.** On T against √L (and t against √d), the takeaway says "Square the period, plot it
  against length…" while the paper shows T against √L. Word it per pair.
- **Spring bench at 0.40 to 0.45 kg.** The hanger base and the photogate sit on the bench top, and the "measure T"
  label lands on the table edge (390 and 1440). The ramp slip's "From the front" label also sits on the table edge.
- **Test yourself depth, Pendulum.** The hidden g is always 9.8, and the settings are fixed apart from n. So every
  problem's answer is about 9.8: only 69 distinct values at 3 significant figures in 3000 seeds. Every other
  experiment varies its hidden value. Vary g (a lab on the Moon or Mars) or the length range.
- **Test yourself, Atwood figure** (unchanged legacy): it shows "m = 52 g", which matches no row of the table.

Rotation lab
- **Race at 390.** The "spinning" tube label is dropped, so only "moving" is shown under four tubes.
- **Race lanes.** The two lanes are drawn as two stacked translucent wedges. The disk looks sunk inside the wheel's
  ramp, and the upper wedge runs past the finish line. Separate the lanes more clearly.
- **Spin it up at 390.** The stand's legs run behind the graph card, and "ω 0 rad/s" and "L = Iω = …" sit on the
  card's top edge.
- **Skater.** The figure has no legs (one column down to the skate), and the rink's edge crosses at shoulder height.
  This is polish.

Scaling drills
- **The Two changes second knob, my verdict.** In Spring, Round track, Pendulum and Wrench it is a plain hollow circle
  with its label nearby. You can find it, but nothing says it is a control: there is no cue, and its tag is not
  attached to it. The pendulum's m knob floats in the air to the right of the bob, not on it. Give the second knob
  its own tag at the knob and a one time cue ("now change m₁ too").
- **Kinetic energy, m ×½** draws the same empty pickup as m ×1 (nb = 1, so no crates). The picture does not show the
  halving.
- **Wrench.** The handle's accessible label says "The distance from the hinge". That is the door relation's variable
  name, and a wrench on a bolt has no hinge.
- **"?" text.** "The old Bars view is this strip." means nothing to a new user.
- **1440 composition.** Each situation sits in the left third of a wide stage, and the rest is empty.
- **Unit check depth per context.** Each topic offers 2 to 6 expressions (impulse 3, circular motion 2), so a student
  sees repeats after a few problems. Also offer the expressions of topics already published.

## Contested points (phys-lean3-v2): my judgement

- **8° release, g about 0.24% low.** Keep it. The bias is honest and hides inside the scatter.
- **The spring's own mass and the intercept.** Keep it: it is real and worth seeing. But it creates must fix 2 for
  T against √m.
- **The slips.** They are the ones teachers see: offsets, a scale reading long or short, miscounted swings or bounces,
  a big swing. Every direction checks out, except Atwood tilt (must fix 1).
- **The skater's arms as 3.0 kg at each hand.** Fine for AP. It matches the stool's point dumbbells.
- **A steady tangential push on the rim for 1.0 s.** It is clear, and τ = RF holds while the force stays tangent. A
  string on the hub is not needed.
- **The race with massless spokes.** Fine. "?" says so.
- **The wrench at 90°.** "?" says so, and the arrow is drawn perpendicular. A small "90°" mark on the picture would
  help, but it is not required.
- **½Iω² with the radian unitless, and J/Δt as a force.** Both are standard at AP level.

## Depth per kind (3000 seeds; problems / distinct final answers)

- **Rotation lab:**
  - race 2148 / 91
  - speed 1098 / 166
  - stool 2008 / 991
  - orbit 644 / 205
  - ellipse 343 / 199
- **Scaling drills:**
  - factor 506 / 29
  - combo 1881 / 158
  - conversions 1848 / 49
  - unit check 44 expressions in all, 2 to 6 per context (see the should fixes)
- **Lab design:** every problem has a fresh data table. Distinct target values at 3 significant figures:
  - pulley 574
  - Atwood 339
  - spring 221
  - buoyancy 156
  - ramp 122
  - pendulum 69 (see the should fixes)

  Each experiment has six slips covering all three effects.

## Recheck (2026-12-23)

Branch at bfe8c849e. I used my own numeric code (my own force sums, least squares and base unit table), not the
builder's tests, plus a browser on a local server (outside requests blocked, Premium routed in the browser only). No
code was changed. `node --test` on the three tools' tests: 32 pass.

**Verdict: PASS on all three must fixes.** Two new small problems are listed below. Neither blocks.

1. **Must fix 1, Atwood tilt: PASS.**
   - I simulated the experiment from forces: the hanger is m, the cart is M_total − m on a 2° slope toward the pulley,
     and the settings run from 10 to 80 g. Fitting a against m gives M_total too large by 3.62% for every M_total from
     0.50 to 1.2 kg. So the key "too large" and "about 4%" are both right, and the explanation's formula matches.
   - The validator case now simulates the same physics.
   - Every other Atwood slip, simulated the same way, matches its key. Friction constant: unchanged. Detector 3% low:
     +3.1%. Hanger left out: unchanged. Balance 2% high: +2.0%. Detector 4% high: −3.8%.
   - "Constant friction" is stated in the slip's own words, so friction that grows with the cart's load cannot be
     argued.
   - I read every other slip in all six experiments (pendulum, spring, ramp, pulley, buoyancy). None leaves a second
     defensible answer.
2. **Must fix 2, spring bench T against √m: PASS.**
   - In the browser at 390, Take 6 gave readings 0.10 to 0.45 kg. The graph shows "k = 20.9 N/m, a little high" and
     "T² against m gives 20.0". The title, the live text and the cause line give the same numbers.
   - My refit of those same plotted readings: slope 1.37 s/√kg, so k = 20.9 N/m; slope of T² against m 1.97, so
     k = 20.0 N/m. Without noise the values are 20.91 and 20.00.
   - In 5000 noisy Take 6 runs, the √m value was always above the T² value (5th to 95th percentile: 20.5 to 21.3).
     So "a little high" is right for Take 6.
3. **Must fix 3, Two changes second knob: PASS.**
   - On a first visit at 390, Gravity shows the second knob as a full knob with arrows, 32 px across. It sits on its
     own purple four stop track, with the tag "m₁ ×1" at the knob. The cause line reads "r ×1 + m₁ ×1 → 1 × 1 → Fg ×1".
   - After the first knob's drag, the cue "Now change m₁ too" points at the second knob.
   - I dragged the second knob with the mouse to every stop, in the order ×3, ×½, ×2, ×1, in Gravity, Spring, Kinetic
     energy and Pendulum. Each time it landed on the stop dragged to: the state, the tag and the product all matched.
     Examples: Gravity r ×½, m₁ ×3 gives 4 × 3 = 12; Spring k ×½ gives ½; Kinetic energy m ×3 gives 3; Pendulum m ×3
     gives T ×1.
   - During a drag, the cause line names both changes. On release, the takeaway gives both factors and their product.
   - No page errors.

**New content.**
- **Pendulum, 200 problems: all correct.**
  - I refit T² against L from each table myself. The slope and g keys match to 1e-15. g from the fit is within 3.9% of
    the hidden g.
  - The plot key is T² against L. Each slip's key matches my own simulation, done at that problem's g.
  - The planet values are right: Moon 1.62, Mars 3.71, Titan 1.35, Earth 9.8, and a probe from 2.0 to 14.0.
  - No text states g or 9.8. No solution for a lab off Earth cites 9.8 or Earth.
  - L is printed to 0.01 m and T to 0.001 s. The solution gives 3 significant figures. There are 118 distinct answers.
  - One note, not a fix: about half the problems name Earth, the Moon, Mars or Titan. A student who knows that g can
    type it in, and it is graded within 6% without the data. That is acceptable, because the unexplored planet (about
    half) can only be done from the data.
- **Unit check, 100 problems: all correct.**
  - They cover 38 expressions across all 16 contexts. On my own base unit table, every key's units are right.
  - Exactly one base unit option matches, and the quantity key is the only option with those units. No options repeat.
  - Every expression in a context's pool comes from that topic or an earlier one.

**New problems (small, no recheck needed):**
- **Lab design, spring bench, T against √m, when a student chooses readings bunched at the heavy end.**
  - Case: real readings in the browser at 0.35, 0.40 and 0.45 kg (0.841, 0.897, 0.954 s).
  - Shown: "k = 19.4 N/m, a little high" beside "T² against m gives 19.5".
  - Right: in this case 19.4 is lower than 19.5, so "a little high" contradicts the number next to it. It happens in
    about 20 to 30% of three point sets near 0.35 to 0.45 kg, and never with Take 6.
  - Fix, `physics/assets/tools/lab-design.js` `hiNote`:
    `return A && A.fit && A.ref && A.ref.fit && A.q > A.ref.q ? A.ref : null;`
- **Rotation lab, Skater, dark theme.**
  - The new legs use `.rl2-leg{fill:#26323C}` with no dark override. On the dark rink (about rgb(22, 36, 59)) the
    contrast is 1.19:1, so the legs almost vanish (checked at 390 and 1440). In light they are clear (11:1).
  - Fix, `rotation-lab.css`: `:root[data-theme="dark"] .rl2-leg{fill:#8FA3B5;}`
