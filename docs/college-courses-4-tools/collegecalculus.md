# Tools plan: Calculus (`collegecalculus`, prefix `ccl`)

Planned 2026-12-30. Eight picks in build order; the first is free, the rest Premium.

## Status (builder and reviewer write one line per tool)
| Tool | State | Brief |
|---|---|---|
| `epsilon-delta-lab` | Built and reviewed 2026-12-30: PASS | `docs/tools-v2-epsilon-delta-lab-brief.md` |
| `shells-washers-lab` | Built and reviewed 2026-12-30: PASS | `docs/tools-v2-shells-washers-lab-brief.md` |
| `mixing-tank-lab` | Built 2026-12-30, reviewed 2026-12-30: PASS (two small fixes) | `docs/tools-v2-mixing-tank-lab-brief.md` |
| `slice-force-lab` (shown as Slice and Add Lab) | Built 2026-12-30, reviewed 2026-12-30: PASS (four fixes) | `docs/tools-v2-slice-force-lab-brief.md` |
| `surface-slices-lab` | Built 2026-12-30; waiting for the independent review | `docs/tools-v2-surface-slices-lab-brief.md` |
| `partial-slopes-lab` | Built 2026-12-30; waiting for the independent review | `docs/tools-v2-partial-slopes-lab-brief.md` |
| `cross-product-lab` | Built 2026-12-30; waiting for the independent review | `docs/tools-v2-cross-product-lab-brief.md` |
| `implicit-curve-lab` | Dropped 2026-12-30 (reason in section 8) | none |

## For the next builder on this course (first builder's notes, 2026-12-30)
- The forked adapter `CclTools` works as it is: `T.mount`, `T.studioOf`, `T.record`, model `CclMath.<camelSlug>`. `CclCas` (typed answers) and `CclTex` are on every tool page. Fixed: the checks' `runtime(slug)` now
  returns `Cas`; `scripts/preview-collegecalculus.sh` built nothing because the course has no path yet, and its default chapter was from Genetics. It prints that build-paths stopped at another
  unpublished course: harmless, the tool, notes and lesson pages are built.
- **Shared files are listed per tool** in `pages.json`: `"libs": ["ccl-quiz"]` loads `assets/tools/ccl-quiz.js` and `.css` before the tool's script.
- **`ccl-quiz.js` is the whole Test yourself side** (typed answers with a live "Reads as", choices, lines to put in order, hints, answer, Next problem, records, `?seed=&type=`). A tool gives it its model
  (`TYPES`, `generate`, `check`, `field`) and draws the picture. Its header is the reference; `epsilon-delta-lab.js` is the example.
- **3D without WebGL is `ccl-solid.js`** (`"libs": ["ccl-quiz", "ccl-solid"]`): a camera that fits, blends and is turned by hand, lit faces, rings and tubes, a tube that unrolls, boxes, arrows, and
  `surface()` for z = f(x, y) (tools 5 and 6) with the course's axes (z up, y away from you). Read its header: faces are sorted by depth, and `layer` and `radial` are for where that is not enough.
  Paint what always lies behind (a table, a wheel) first, in its own `paint()`. `surface()` has a unit test and no tool yet: look at it closely the first time.
- The greek table of `CclCas` has no ε: `field()` in the Epsilon-Delta model turns ε, e and epsilon into a variable E first.
- Give the scene its own `window.__ccl` and two letters (ed, sw, mt, sf, ss, ps, cp; see the end of `epsilon-delta-lab.js`; one shared name fails `check-site`) and run `node scripts/tools-v2/ccl-tools-sweep.mjs <page url>`: overlaps, overflow and errors at 7 sizes in both themes.
- With motion off, `.tk2-cue`, `.tk2-tag` and `.tk2-knob` measure one frame late (a kit bug): copy the last rule of `epsilon-delta-lab.css`.
- Second builder (tools 3 and 4): add your cue key to the `localStorage` line of `ccl-tools-sweep.mjs`, or the cue hides labels. In the test, read every printed integral of Explore back from its TeX: that
  caught a wrong formula the picture did not show. Long formulas in a problem's title need a smaller `math` size (last rule of `slice-force-lab.css`).
- Third builder (tools 5 and 6): `surface()` works; draw lines on it with `lift` about 0.1. A surface that must be cut exactly at a plane is cut face by face (`clip` in `surface-slices-lab.js`), with a `layer` on each side. For a knob
  that moves two ways, code both letters into one value (`enc`, `dec` in `partial-slopes-lab.js`). Letters x, y, z have the same colors in both tools' pictures only where the brief says so: 5 uses red, green, blue; 6 uses orange, blue.
- Fourth builder (tool 7): long arrows in `ccl-solid.js` are cut into pieces so that a surface can cover a part of them; the dark edge of a piece needs `cap: 'butt'`, or it shows as beads (`shaft` in `cross-product-lab.js`). Three typed
  parts of a vector: three `fields`, side by side by the last rule of `cross-product-lab.css`. The drawn right hand (`handPane`) can serve any tool with a turn or a thumb.
The AP® Calculus tools already do limits by closing in, slope, rules, Riemann sums, accumulation, discs and washers, optimization, series, Taylor and polar well. These eight go where those stop.

| # | Slug | Topic (also) | The one idea | Evidence |
|---|---|---|---|---|
| 1, free | `epsilon-delta-lab` | `epsilon-delta` | The allowed error comes first; then you answer with a distance that keeps the curve inside it | Good |
| 2 | `shells-washers-lab` | `choosing-volume-method` (`cylindrical-shells`, `disk-washer`) | The direction of the strip decides: across the axis it sweeps a washer, along it a shell, and both give one volume | Good, small samples |
| 3 | `mixing-tank-lab` | `mixing-cooling` (`linear-first-order`) | The amount changes at rate in minus rate out, and only the rate out depends on what is in the tank | Strong for rate against amount, none on tanks |
| 4 | `slice-force-lab` | `work-pumping` (`hydrostatic-force`) | Cut where one factor is constant, build the product for one slice, then add | Good, partly second hand |
| 5 | `surface-slices-lab` | `quadric-surfaces` (`space-vectors`) | Fix one variable and the surface becomes a curve you know | Good, nine interviews |
| 6 | `partial-slopes-lab` | `first-partial-derivatives` | At one point a surface has a slope for each direction; a partial derivative holds the other input still | Good |
| 7 | `cross-product-lab` | `cross-product` (`lines-planes`) | The product stands at a right angle to both, its length is an area, and the order picks the side | Fair |
| 8 | `implicit-curve-lab` | `implicit-differentiation` | On the curve the changes of the terms must cancel, and that fixes dy/dx | Thin: build last, drop if a better idea turns up |

## How the checks were done
- "Read" means opened through WebFetch, which returns a summary and not the full text. Numbers below come from those summaries. **Builder: open the source again before quoting a number on a page.**
- 25 web searches used (the limit).
- **The cloud browser has no WebGL.** Three.js pages and GeoGebra 3D stay blank there. Each entry says what was driven, what only opened, and what failed. A builder with a normal browser should drive the ones marked "not driven".
- So ours must draw 3D on a 2D canvas or SVG, as `calculus/assets/tools/area-volume.js` (`Solid2`) and CalcPlot3D both do. Tools 2, 5, 6 and 7 need the same small renderer: the builder of 2 writes it so the others can copy it.
- Nearest LevlPrep tools: Limit explorer was opened live. Area and volume and Vectors and matrices show the Premium card, so those and the rest were read in the code (header, model, problem kinds), not played.
- Worked numbers marked (checked) were computed here twice or by two methods.

## 1. `epsilon-delta-lab` (free)
**Evidence.** Adiredja 2016 ([PDF](https://web.math.arizona.edu/files/grad/courses/rtg/2016_Adiredja.pdf)), 18 students interviewed: many had the known trouble with which comes first, putting x and δ before ε, though most got the order right in at least one context.
His 2014 thesis ([Berkeley](https://escholarship.org/uc/item/0jk8m1fd)) reports earlier research calling the definition a roadblock for most students. Beynon and Zollman 2015 ([ERIC](https://files.eric.ed.gov/fulltext/EJ1082071.pdf)): 6 of 22 engineering students, already past calculus, chose the right statement of a limit. Small samples, one direction.
**Rule 10**
- a. [GeoGebra mj2bXA5y](https://www.geogebra.org/m/mj2bXA5y), driven (ε 0.5, δ 0.3); [GeoGebra bxcbn6vz](https://www.geogebra.org/m/bxcbn6vz), opened, not driven.
- b. Smart: two crossing bands, and a line that says at once whether this δ works. The second lets you pick a function, a point and L, so you can test a wrong L.
- c. Fix: both sliders sit side by side, so nothing says ε comes first. "This δ does not work" never shows where the curve escapes. The second opens on a wrong L with no word about it.
- d. Ours makes it a two player exchange: a demand arrives, you answer, and the exact piece of curve that breaks the promise lights up.

**Picture.** The pump from the notes: a dial, a flow gauge with a green allowed zone, and the graph as a cable through a green channel. The orange gate on the floor is δ.
**Main control.** One gate handle; both sides move together, because δ is one number. ε is not a slider beside it: a quiet button "Ask for less error" sends the next demand, and the student then has to answer again.
**Moves.** The channel narrows on a new demand; the cable inside the gate glows, and any part outside the channel turns red and sparks; a point runs through the gate. The point at x = a itself is left out, since the definition ignores it.
**Presets.** The pump 5r − 4 at 5; √x at 4 (two unequal sides); x² at 3; a hole; a jump, where a small demand has no answer.
**Test yourself.** Largest δ from a graph; largest δ by algebra; which of three δ works; does a jump or a wrong L fail, and for which ε; put the lines of a proof for a line in order; δ = min(1, ε/7) type bounds.
**Model.** Largest δ = the smaller distance from a to where f leaves (L − ε, L + ε), found exactly for lines, roots and squares. Checked: √x at 4 with ε = 0.5 gives 1.75 (the other side 2.25); x² at 3 with ε = 1 gives √10 − 3 ≈ 0.162. Any smaller δ also counts as right. "?" says one picture is not a proof.
**Nearest.** Limit explorer closes in on a point with two cars. It has no ε, no δ and no order between them.

## 2. `shells-washers-lab`
**Evidence.** Connon 1996 ([NIU thesis](https://huskiecommons.lib.niu.edu/allgraduate-thesesdissertations/6663)), five Calculus 2 students with average or better spatial skill: they chose a method from the image of the whole solid instead of the slice, and often could not set up the integral. Physical models helped.
Bresock 2022 ([WVU thesis](https://researchrepository.wvu.edu/etd/11491)), ten students: correct setups from memorized formulas without knowing why. Mofolo-Mbokane 2012 ([Pretoria thesis](https://repository.up.ac.za/items/e9d39f1b-3af7-445f-ab05-afec85944462/full)): weak on three dimensional thinking, better on procedure (technical college students). Only small or non-US samples, but they agree.
**Rule 10**
- a. [CalcPlot3D, Volumes of Revolution](https://c3d.libretexts.org/CalcPlot3D/index.html?exploration=volrev1), driven: axis changed from y = 0 to x = 0, four shells shown, region turned to 80%. [GeoGebra km3mt2sx](https://www.geogebra.org/m/km3mt2sx), opened, not driven (asks for WebGL); its page says a slider unrolls the shell.
- b. Smart: the region turns slowly into the solid; the same strips become washers or shells when the axis changes; the running volume (13.769 with four shells). GeoGebra: one shell cut and laid flat, which is the reason for 2πrh.
- c. Fix: the instruction box covers the solid; the axis is typed as "x=0"; nothing says why it is now shells; ten steps of reading.
- d. Ours lets you turn the strip itself and see the same solid built both ways, with the same volume.

**Picture.** A potter's wheel or lathe: the region is a thin blade on graph paper, and the strip sweeps clay. Washers stack like rings, shells nest like pipes.
**Main control.** The strip: drag it through the region. A quiet switch turns it upright or level. The axis picks from a short list.
**Moves.** The strip sweeps its ring or pipe; one shell is cut and unrolls to a slab labelled 2πr, h and Δx; "Build it" fills the solid while the total climbs.
**Presets.** √x and x/2 about the y axis (13.404 both ways, checked); the same about the x axis (8.378 both ways, checked); y = 4x² − x³ about the y axis, where washers would need a cubic solved (321.7, checked); x and x² about x = 2 (π/2, checked); one where only washers are easy.
**Test yourself.** Washer or shell for this strip; radius and height for an axis that is not a coordinate axis; which method needs one integral; pick the right integral; find the mistake in a setup; compute a volume.
**Model.** V = ∫2πrh or ∫π(R² − r²), each problem worked both ways when both are possible, and the two must agree. Simplified: thin strips are shown thick.
**Nearest.** Area and volume (AP®) has discs, washers and known cross sections, and tells the student that shells are not in the course. This one is about shells and the choice. It must not rebuild its three tabs.

## 3. `mixing-tank-lab`
**Evidence.** Rowland and Jovanoski 2004 ([paper](https://core.ac.uk/download/15008161.pdf)), 59 first year science students, a drug running in at a constant rate: 10 of 59 read the constant term as a rate, while 31 read it as a starting or final amount. In a quiz, 20 of 44 used amount thinking on both questions.
Rate and Accumulation Concept Inventory ([ASEE](https://peer.asee.org/23853.pdf)), one class of 75 engineering sophomores: 28% got a pair of tank questions right before, 23% after. Gonzalez and Wong 2011 ([PDF](https://www.cmu.edu/dietrich/sds/ddmlab/papers/GonzalezWong2011.pdf)): 37 to 46% of student volunteers misread an amount from in and out flows. No study of salt tank problems was found; say so in the brief.
**Rule 10**
- a. [GeoGebra U78qs7Xx](https://www.geogebra.org/m/U78qs7Xx) (bathtub and bank), opened, Play not driven; [GeoGebra jg4ju9cd](https://www.geogebra.org/m/jg4ju9cd) (mixing project), read only, the student types everything. [Wolfram, Mixing Salt in One Tank](https://demonstrations.wolfram.com/MixingSaltInWaterInOneTank/) was down for maintenance: try it again.
- b. Smart: rate in and rate out as two controls with the equation beside them; many starts traced on one graph; one model, two stories.
- c. Fix: sliders say "low" and "high" without units; no tank is drawn; amount, flow and concentration are never told apart, which is the whole difficulty.
- d. Ours shows a tank you can see through where salt in and salt out are two streams you can measure, each with its units.

**Picture.** A stirred brine tank with inlet, outlet, paddle and a color that deepens with concentration. Two meters: salt in and salt out, in kg per minute. A graph of the amount grows under it.
**Main control.** The starting amount of salt, dragged on the tank's scale. Run lets time pass. Flow and inlet strength are quiet.
**Moves.** Water streams, the paddle, the color; the salt out meter rises until it equals salt in, and the curve goes flat there.
**Presets.** The notes' tank (1,000 L, 20 L per minute, 0.05 kg per L, 10 kg at first); too salty at first, so it falls; pure water in; outflow slower, so the volume grows; outflow faster, so it runs dry.
**Test yourself.** What does this term mean, with units; write rate in; write rate out; pick the equation; the steady amount; the amount at a time; the volume at a time when flows differ.
**Model.** dA/dt = c·r_in − A·r_out/V(t), V = V₀ + (r_in − r_out)t; exact solutions, checked by a numerical solver. Checked: notes' tank A = 50 − 40e^(−0.02t), 35.3 kg at 50 minutes, steady 50 kg. Simplified: mixing is instant, and salt adds no volume.
**Nearest.** Accumulation (AP®) has a tank with given in and out rates; Euler and logistic has a tank only as a word problem. In neither does the outflow depend on the amount in the picture.

## 4. `slice-force-lab`
**Evidence.** Sealey's work with force on a dam, as reported in an [ASEE paper](https://peer.asee.org/designing-instruction-to-promote-a-riemann-sum-based-understanding-of-the-definite-integral.pdf): the hardest layer was the product, deciding what is added up. That paper gives no counts, and Sealey 2014 itself was not opened: **the builder should**.
Wagner 2018 ([abstract](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_journals_2099072224)): physics students, some upper level, resist reading an integral as a sum. Hood ([WVU thesis](https://researchrepository.wvu.edu/etd/8260)), seven students: all began with rote integrals, and work with units helped.
**Rule 10**
- a. No interactive tool for pumping or hydrostatic force was found in the searches made. [Active Calculus 6.4](https://runestone.academy/ns/books/published/ac-single/sec-6-4-physics.html) was read: still figures and written tasks only. GeoGebra's "Volume of a dam" (j4Yra8SX) is about volume. The builder looks once more.
- b. Smart (Active Calculus): one slice drawn and labelled before any integral.
- c. Fix: the slice does not move, so its width, depth and distance never change in front of you.
- d. Ours lets you carry one slice of water or press on one strip of a gate, and watch the factors change.

**Picture.** Tab 1, Pump: a cut open tank with a hoist; the layer you hold is lifted to the rim. Tab 2, Gate: a dam gate from the front with the lake behind it, arrows longer with depth.
**Main control.** One level slice, dragged up and down. The outlet height (tab 1) or water level (tab 2) is quiet.
**Moves.** The layer changes width with the tank and rises to the outlet; its bar (work or force) drops onto a graph, and "Add them all" fills the area.
**Presets.** Pump: rain barrel (3,448 J), trough (16,333 J), cone tip down with radius 2 m and height 3 m (92,363 J). Gate: rectangle 5 m by 2 m, 1 m under water (196,000 N); a triangle 4 m wide and 3 m tall with its top at the surface, tip down 58,800 N, tip up 117,600 N: same area, double the force. All checked.
**Test yourself.** Width of the slice; its distance or depth; which factor is constant on a slice; pick the integral; limits when the tank is part full or the outlet is higher; move the zero; compute.
**Model.** W = ∫w·A(y)·D(y)dy, F = ∫w·z·L(z)dz, w = 9,800 N/m³ or 62.4 lb/ft³ as in the notes. Simplified: water moves slowly with no losses, and air pressure cancels.
**Nearest.** Riemann sums and Area and volume add strips and slabs, but every slice there is only a size. Here each slice carries a second factor.

## 5. `surface-slices-lab`
**Evidence.** Trigueros and Martínez-Planell 2010 ([PDF](https://scispace.com/pdf/geometrical-representations-in-the-learning-of-two-variable-3axerwf27d.pdf)), nine students after multivariable calculus: one could flexibly intersect a plane such as x = c with a surface; even the best group had trouble. Their review ([2022](https://epidemes.episciences.org/9780/pdf)) repeats it over later studies. One research group, small samples.
**Rule 10**
- a. [Interactive Gallery of Quadric Surfaces](https://sites.math.northwestern.edu/~aaron/quadrics/hyper1.html), opened and read; its pictures stayed blank (WebGL), so not driven. [CalcPlot3D](https://c3d.libretexts.org/CalcPlot3D/index.html), driven: a surface with its trace plane panel at (0.5, 1).
- b. Smart: three slice sliders, and the cutting plane appears only while you drag; good questions, such as what happens at x = A.
- c. Fix: the slice is never shown flat with its equation, so the student cannot match it to a known curve; one page per surface; CalcPlot3D's panel gave a point and a height, not the curve of the cut.
- d. Ours puts the cut face beside the solid, flat, with the equation it has there.

**Picture.** A block of soft stone in the shape of the surface and a wire that cuts it; the cut face lifts out and lies flat on graph paper.
**Main control.** The wire's position. A quiet choice of three directions.
**Moves.** The wire passes through, the outline changes live (hyperbola, two lines, hyperbola the other way); kept slices stay as rings, so the surface can be rebuilt from them.
**Presets.** Bowl x² + 2y²; saddle; one sheet; two sheets, with a gap where the wire meets nothing; x² + y² = 4 in space, a tube and not a circle.
**Test yourself.** Which curve is this slice; its equation; which surface has these three slices; where is the slice empty or a point; which variable is missing.
**Model.** Exact conics from putting in the constant; degenerate cases handled by name (point, two lines, nothing). Simplified: surfaces are cut off at a box, and the picture says so.
**Nearest.** None. Area and volume's cross sections build a solid from given slices; this reads an unknown one.

## 6. `partial-slopes-lab`
**Evidence.** Trigueros, Martínez-Planell and McGee ([paper](https://pegasus.uprm.edu/rmplanell/articulo27)), 26 students interviewed: many could read a partial as a slope on the graph, but 19 took the total differential for a kind of slope, and seeing the tangent plane as a local stand in for the surface was hard.
The study behind [this abstract](https://link.springer.com/doi/10.1007/s10763-014-9542-0) says the step from slope in 2D to 3D may be hard, and tests teaching slope in 3D first. The basic reading of a partial is therefore not the hardest part: aim at fixed input, signs and the two slopes together.
**Rule 10**
- a. [Purdue, Understanding Partial Derivatives](https://www.math.purdue.edu/~msunkula/MA261/Sp26/pd.html), opened; the surface stayed blank (WebGL) and moving its sliders changed no number, so not judged on that. CalcPlot3D, driven as above.
- b. Smart: two colored curves through one point, each named by the input held still.
- c. Fix: paragraphs of explanation under the picture; two sliders far from the point; no way to meet the idea that y stays put while you walk.
- d. Ours is a hike: you walk east or north from where you stand, and the ground under your feet has that slope.

**Picture.** A drawn hill with contour lines, a hiker, and two paths through the hiker: east in one color, north in the other. Each path is also shown as a side view with its tangent.
**Main control.** The hiker, dragged on the map. A quiet switch adds the tangent plane as a board on the hill.
**Moves.** The hiker walks and the board tips; the side views redraw. Contours that are close together mean a steep path.
**Presets.** The notes' hill 4 − x² − y²/2; a saddle (up one way, down the other); a plane (slopes never change); a ridge with one slope zero; soil temperature by depth and time, with units.
**Test yourself.** Sign of each partial from the hill or the contours; estimate from a table; compute one; meaning with units; the height after a small step from the two slopes; the tangent plane.
**Model.** Exact partials, checked by central differences. Only what the topic teaches: no gradient and no directional derivative.
**Nearest.** Tangent tracer does slope on a curve in the plane. Build after 5, with its renderer and colors.

## 7. `cross-product-lab`
**Evidence.** Barniol and Zavala 2013 ([PERC paper](https://www.per-central.org/items/PERCFile.cfm?ID=3633)), 423 students at the end of electricity and magnetism at one Mexican university: 57% right on the cross product as a perpendicular vector and 57% on its size, but 77% on computing it. So they can compute it better than they can picture it.
Right hand rule study ([arXiv 1507.02364](https://arxiv.org/pdf/1507.02364)), 27 physics students: swapping the order was the most common uncorrected mistake. Physics students, not calculus students, hence "fair".
**Rule 10**
- a. [CalcPlot3D, Vector Explorations, Cross Product](https://c3d.libretexts.org/CalcPlot3D/index.html), opened to that exploration and read at its starting vectors. [Math Insight](https://mathinsight.org/cross_product) did not load: try again.
- b. Smart: a switch between red × blue and blue × red; angle and length always printed.
- c. Fix: the shaded patch is the plane, not the parallelogram: with two vectors of length 2 at a right angle it covers 16 square units beside a printed length of 4. No hand is shown.
- d. Ours shades exactly the parallelogram, gives it the same number as the arrow, and shows a hand that curls the short way.

**Picture.** The tarp from the notes: two poles from one corner, the cloth between them, and a mast standing on it. A drawn right hand curls from the first pole to the second.
**Main control.** The tip of b, dragged around a. Lifting b out of the floor and the order switch are quiet.
**Moves.** The cloth stretches, the mast grows with its area, shrinks to nothing when the poles line up, and flips through the cloth as b passes a.
**Presets.** i and j; almost parallel; b × a; two edges of a triangle in space (half the area); a plane from three points.
**Test yourself.** Up or down; larger or smaller; zero or not; compute with the check a · (a × b) = 0; area of a triangle; normal vector and equation of a plane.
**Model.** Components as in the notes; checked: ⟨2, 1, −1⟩ × ⟨3, 4, 2⟩ = ⟨6, −7, 5⟩. The arrow uses its own scale, since a length and an area have different units: say so.
**Nearest.** Vectors and matrices (AP® Precalculus) has the dot product as a shadow and a 2D determinant as an area. No third dimension, no direction.

## 8. `implicit-curve-lab` (last)
**Dropped 2026-12-30.** The rule was: read the study in full or drop the tool. Its full text is behind a paywall (Springer; no open copy found), so it was not read. The open abstract says that students "can be expected to have
difficulty" without special activities, but gives no counts and does not say where they fail. Other sources opened: a teaching experiment with four students (Jeppson 2019, BYU; read in part) says research on this topic is largely
missing; an Indonesian study of 46 future teachers names obstacles without numbers. None shows that students miss the reason behind the extra dy/dx, which was this tool's whole idea, and Rule drills (AP®) already drills the skill.
It can come back if someone reads the paper and it shows that. The entry below is kept for that case.

**Evidence.** Borji and Martínez-Planell 2020 ([abstract](https://link.springer.com/article/10.1007/s10649-020-09991-y)), 25 students just past calculus: without special activities they will likely struggle, and need the chain rule and the idea of an implicit function to connect. No rates in the part read, and one study only. **Builder: read the paper or drop the tool.**
**Rule 10**
- a. [GeoGebra hubgngby](https://www.geogebra.org/material/show/id/hubgngby), driven (the slider from 3.5 to −2.3); [GeoGebra ggyqsxqe](https://www.geogebra.org/m/ggyqsxqe), opened, not driven.
- b. Smart: the first shows both points over one x with opposite slopes. The second takes any equation and shows formula, point and tangent together.
- c. Fix: six lines and twenty rows of algebra for one circle. In both the derivative simply appears; nothing shows why y² brings a dy/dx.
- d. Ours shows the terms on a balance: move along the curve and what one term gains the others lose.

**Picture.** A track in the shape of the curve with a cart on it, and a scale whose pans hold the terms. The scale stays level only on the track.
**Main control.** The cart. "Take a small step" shows Δx and Δy.
**Moves.** The pans fill and empty; the slope board turns; at a vertical tangent it stands upright and the cause line says the bottom is zero.
**Presets.** x² + y² = 25 at (3, 4), slope −3/4; x² + xy + y² = 7 at (1, 2), slope −4/5; the notes' x³ + y³ = 3xy + 3 at (1, 2), slope 1/3; a curve with a vertical tangent.
**Test yourself.** The derivative of one term; which term needs the product rule; solve for dy/dx; slope at a point; horizontal or vertical tangent; one x, several slopes.
**Model.** dy/dx = −F_x/F_y, shown only as the collected terms (partials come much later in the course); checked against a small step along the curve.
**Nearest.** Rule drills (AP®) already drills implicit problems and draws the curve and the tangent. This is worth building only for the reason behind the extra dy/dx, not as another drill.

## Considered and dropped
| Candidate | Why |
|---|---|
| Chain rule, composition | Rule drills opens a function as a line of machines, outside in. As good there |
| Related rates | Related rates has five live scenes, among them ladder, cone and shadow |
| Integration as accumulation against antiderivative | Accumulation draws the area and its function together, with Net change |
| Sequence against series | Series lab's staircase shows each sum with the new term on top. A study was opened ([28 students](https://www.scitepress.org/PublishedPapers/2018/85208/85208.pdf)); its percentages have an unclear base |
| Taylor polynomials and error | Taylor lab has the terms, the error and the bound |
| Polar area | Polar lab sweeps it, including between two curves |
| Optimization | Curve analyzer, tab 2, has box, fence and can |
| Improper integrals, parts, partial fractions | Integration methods has a tab for each |
| Arc length, curvature | No evidence searched for or found; Parametric motion covers distance along a path. The notes and questions do the rest |
| Dot product alone | Good evidence (33% saw it as a projection in the 423 student study; 47% on one item in [another](https://www.ejmste.com/download/a-tutorial-worksheet-to-help-students-develop-the-ability-to-interpret-the-dot-product-as-a-4607.pdf)), but Vectors and matrices shows the shadow already. First in line if one of the eight falls |
| Lines and planes alone | One search, no study found. The normal vector sits in tool 7 |
| Mean value theorem | One search, no study found |

## For the lead
- Tools 1 to 4 have the best mix of evidence and gap. If fewer are wanted, cut from the bottom: 8 first, then 7.
- Decide whether college students should also be linked to the AP® tools for the dropped topics; the course has no tool for them otherwise.
