# Independent review: AP® Environmental Science lean group 2 (Climate change, Soil texture, Dose and response)

Date: 2026-12-22. Branch `claude/tools-v2-apenv-lean2`, head a545af201. Reviewer: independent (did not build).
Inputs: the three briefs, `docs/tools-v2-standard.md`, the "Lean process" and "Depth, not just breadth" sections of
`docs/tools-v2-builder-brief.md`, `docs/apenv-authoring-guide.md`, the "lean group 2" section of
`docs/apenv-needs-author.md`, the lean group 1 review.

## Verdict: BLOCK

Four must fixes, all small: two drill content errors (Soil texture drainage comparisons, Dose and response
"which is more toxic"), two Explore numbers (Climate change thermometer at high CO₂, sea level cause line after the
sea ice tap). Everything else is sound: keys, numbers and explanations are right in every other kind sampled,
Explore numbers agree with the picture on a grid of states in all three tools, navigation works, and the pictures teach.

## Must fix

| # | Tool, where | Exact case | Shown | Right | Touches |
|---|---|---|---|---|---|
| M1 | Soil texture, Test yourself, Porosity and permeability, step p1 "Which soil lets water drain through it fastest?" | 267 of 1,015 drainage items (seeds 1 to 3,000) key a sample that does not have the most sand or the least clay. Example: Soil A 7% sand, 85% silt, 8% clay (silt); Soil B 54% sand, 6% silt, 40% clay (sandy clay); Soil C 21/26/53 (clay). Others: silt loam 18/70/12 against sandy clay 51/7/42; loam 48/40/12 against sandy clay 54/5/41 | keyed Silt (Soil A), "with the coarsest mix of the samples, water drains through it fastest". A student who uses the rule the course teaches (more sand, faster drainage) picks Soil B, the sandy clay: a second defensible answer | keyed only when the fastest sample also has the most sand and the least clay (or leave silt and sandy clay out of the drainage pools), and the why must be true for every keyed set. Silt's 0.5 cm/hr has no Rawls (1982) class mean, so it should not decide a key | content |
| M2 | Dose and response, Test yourself, Compare toxicity, step "which" | `genCompare`: the smaller LD50 `a` always goes to `c.chems[0]`, whichever name is printed first | "Pesticide P, the one with the lower LD50" in 1,200 of 1,200 seeds: the keyed name never changes, so the step can be answered without reading | the more toxic pesticide is P or Q at random (about half each) | content |
| M3 | Climate change, Explore, Greenhouse | ppm 1,120 to 1,200: the mercury is clamped at the top of the +6 scale and the pill and cause line read the drawn mercury | "+6.0 °C over time" at 1,150 and at 1,200 ppm (cause line "+7.6 W/m² trapped → about +6.0 °C" and "+7.8 W/m² → about +6.0 °C") | the brief's model, 3 °C per doubling: +6.1 at 1,150, +6.3 at 1,200 (3 × log₂(1200/280) = 6.30). Extend the scale to +7, or read the number from the model when the tube is full | numbers |
| M4 | Climate change, Explore, Sea level | warm the water first (dT 3), then tap the sea ice | ruler pill "Sea level +0.44 m", cause line "Floating sea ice melts → it was already floating → sea level +0 m" at the same moment | the two must agree: e.g. "adds +0 m" (or "sea level still +0.44 m") in the cause line | numbers |

## Should fix

1. Climate change, Sea level: after Greenland melts, the warming knob gives pill and cause line different roundings:
   pill "+7.5 m", cause "+7.47 m" (dT 0.5); "+7.8 m" against "+7.84 m" (dT 3). Use one rounding.
2. Climate change, Greenhouse and Ocean pH CO₂ tracks: at 420 and 560 ppm the knob's tag and ring cover the tick
   labels "Doubled" and "Today" (1440 and 390, light and dark; see the sweep shots `g-420`, `oc-560`, first visit). The
   sweep's 4 px text check misses it because the tag is HTML.
3. Climate change, Ozone layer: "Today" draws 150 DU over a beach with "UV-B at the beach ×2.3". The depth is the
   Antarctic spring hole (needs-author says so, and "?"), but nothing on screen says so; a student reads it as their
   beach. Put "Antarctic spring" (or "under the ozone hole") on the layer or the UV pill.
4. Climate change, Greenhouse, while the knob eases: the pill "CO₂ n ppm" shows the drawn value to 1 ppm, the cause line
   rounds to 10 (e.g. 437 against 440). Use the same value.
5. Climate change, drill "Greenhouse effect vs ozone": the problem text states "greenhouse gases absorb infrared ...
   the ozone layer absorbs the Sun's ultraviolet", then g1/g2 often ask exactly that ("What do greenhouse gases
   absorb?", "What does the stratospheric ozone layer absorb?"). Drop the giveaway sentence or those two items.
6. Dose and response, drill Biomagnification, `mercury-bay`: the eutrophication option's why says "Fat-soluble toxins
   rising up a food chain is biomagnification"; methylmercury binds to muscle protein (the solution already says so).
   Say "persistent toxins".
7. Climate change, drill Ocean acidification: `p2` strips zeros, so a prompt reads "falls from 8.08 to 8. Each 1.0 drop
   ..." Show "8.00" or "8.0".
8. Climate change, Ozone at peak chlorine: 10 whole molecules read back as 115 DU, under the model's stated floor of
   120 DU ("?", needs-author). Harmless physically (real Antarctic minima were near 100), but make the text and the
   floor agree.
9. Soil texture, Horizons: at 5.9 cm the cause line says "6 cm down → O horizon" and at 6 cm "6 cm down → A horizon"
   (rounding at the boundary). Trivial.
10. Performance, Soil texture at 1440, CPU x4 (builder's `--perf`, quiet machine, no other process): p95 100.0, 99.9 and
    150.0 ms, median 50 to 67 ms. Same minute, same machine: Dose and response p95 83 to 100, Climate change p95 83,
    Soil texture at 390 p95 66.6 (builder: 33). This machine runs about twice the builder's quiet numbers, so Soil
    texture is roughly 1.2 to 1.5 times the other two, not an outlier; still over the sweep's 50 ms line everywhere here.

## Contested points (needs-author, lean group 2): judgment

| Point | Judgment |
|---|---|
| Ozone column 300 to 120 DU, Today at 0.85, drawn over a beach | Acceptable teaching model for the mechanism; the "Today" magnitude over a beach misleads without an on-screen label (should fix 3) |
| Greenhouse thermometer shows equilibrium warming (+1.8 °C at 425 ppm, "over time") | Acceptable: "over time" and "?" say why; numbers check (5.35 ln(C/280), 3 °C per doubling) |
| Infrared rays sent back 4 to 8 of 10 | Acceptable picture of the idea; counts agree with the molecules and the pill on every state checked |
| Ocean pH fit 8.2 − 0.6 log₁₀(C/280); carbonate ∝ 10^(pH − 8.2) | Acceptable (8.09 at 420 ppm, NOAA about 0.1 drop); carbonate falls a little too steeply, harmless |
| GWP at AR5 (CH₄ 28, N₂O 265) | Acceptable: the values AP materials use; AR6 noted |
| Soil comparisons from Rawls, Brakensiek and Saxton (1982) class means | Values check against the table (porosity and −33 kPa water held). Acceptable, except that silt's drainage value is invented and it decides some drainage keys (must fix M1) |
| Same pour (30% of the column), sped-up soaking | Acceptable; rate named |
| Horizon depths of one forest soil; E often missing | Acceptable |
| Invented chemicals, curves to 240 mg/kg; trout 0.5 × (1 − 0.7^age) | Acceptable (the fish pill reads the dots, so it can differ from the curve by 0.01 ppm: age 1 shows 0.16 for 0.15; fine) |
| Food chain factors 2, 3, 5, 10, exact place value dots | Acceptable; dots and pills agree at every level and factor checked |

## 1. Science accuracy (drills sampled independently)

At least 15 generated problems per kind, read in full (text, options, keys, whys, numbers), plus whole-pool scans
where a pattern was suspected. Recomputed by hand: CO₂ percent change (NOAA annual means for every year in the table
check against GML rounded values), times more H⁺ 10^Δ and (times − 1) × 100 with the grading tolerance, thermal
expansion 0.00021 × depth × ΔT and m to cm, CO₂ equivalents (tonnes × 28 or 265), USDA classes for every sampled point
(boundary rules and polygon corners checked against the Soil Survey Manual), missing percent, Rawls porosity and water
held, percolation rates (cm in minutes to cm/hr), erosion years (cm to mm ÷ mm/yr), LD50 and threshold off the curve,
whole-body dose and mg/kg back, biomagnification top concentration and the factor from level 1, LD50 ratios including
1.5, 2.5, 7.5, 12.5.

- Greenhouse vs ozone: all 22 pool items read; no second right answer (CO₂ "does not deplete ozone" set has no N₂O
  distractor; largest GWP set has no N₂O). Giveaway in the stem (should fix 5).
- Percent change in CO₂, Ocean acidification, Sea level, CO₂ equivalent: keys, mistakes and solutions right. Ice
  questions: all four forms right, floating ice "barely changes" is the right hedge.
- Read the triangle, Missing percent: about 30 points classified by hand, all right; drainage step right (loam reference).
- Porosity: water held and pore space keys right with the stated margins (0 odd keys in 1,985); drainage: must fix M1.
- Horizons, Erosion, Percolation: right; e3 graded at 1% (253.33 years accepts 253).
- Read LD50, Dose: right, including "at least the LD50 ... death is not certain".
- Biomagnification: right; mercury why (should fix 6).
- Compare toxicity: numbers right, keyed name constant (must fix M2).

Explore, every number on screen at the same moment, on a grid (script with the page's own API):
Greenhouse 280 to 1,200 ppm (12 states: molecules = round(ppm/28), forcing, warming, pill and cause line; M3 at the
top), Ozone chlorine 0 to 1 (7 states: whole molecules give the DU, rays reaching the beach = round(2 × UV-B), pill and
cause agree), Ocean 280 to 1,200 (7 states: pH, H⁺ factor, carbonate and H⁺ counts, carbonate word), Sea level 8 states
(M4 and should fix 1), Soil texture 17 points including the three corners and two boundaries (class, three pills,
held and drained pills against Rawls, cause words) and 15 corer depths, Dose 19 dose states over the three chemicals
(mice down = the curve's percent, LD50 mark only at or past it), Food chain 9 factor and level states, One fish 7 ages.

## 2. New user test

Each tool opens on its first tab with the purpose line, a cue on the one control and Show me how. Every tab reached and
left; "?" opens the reference sheet with content and closes with Esc; Test yourself shows the drill, every kind in
"Kind of problem" renders a problem (5, 6 and 4 kinds); Explore returns to the tab left (checked at 390 and 1440, dark).
No console errors. Options are named in words on the picture (sample cards, bottles, ticks). Climate change's
Greenhouse sky is busy at 390 (the builder's weak spot), still readable.

## 3. Depth

`node --test` on the three tool tests and `scripts/test/apenv-tool-depth.test.mjs`: 25 pass. Pools and distinct final
answers meet the brief's floors, but "Compare toxicity" has one distinct answer to its first step (M2): the floor
counts the ratio only.

## 4. The picture teaches

Yes in all three: two lights drawn differently and caught by the molecules; ozone molecules breaking and UV reaching
the beach; H⁺ rising and carbonate thinning with paler corals; the sea ice tap leaving the ruler still while Greenland
floods the harbor; the triangle with its three reading lines, the same pour soaking at the class's speed and the
magnifier's grains; mice that respond to the dose, prey swimming into the predator with place value dots, one fish
growing its mercury. Label collision on the CO₂ tracks (should fix 2).

## 5. Browser

Builder's sweeps rerun at 390 and 1440, light and dark (screenshots kept locally): Soil texture 96 states, 1,488 checks;
Dose and response 104, 1,456; Climate change 96, 1,328; 0 failures. Screenshots read for every tab at both widths.
Soil texture frame time: should fix 10.

## Which must fixes touch content or numbers

M1 and M2 touch drill content (keys, a why). M3 and M4 touch Explore numbers. All four need a recheck of the drill
samples (M1, M2) and the Explore grid (M3, M4).
