# Tools v2: Biochemistry Enzyme Kinetics Lab (brief and build notes)

Status file for `biochemistry/tools/enzyme-kinetics-lab.html` (Chapter 7, topic `reversible-inhibition`, free: the
course's first tool). Standard: `docs/tools-v2-standard.md`; plan: `docs/college-bio-tools.md`. Built 2026-12-27. Independent review 2026-12-27: PASS. Not published (the course is hidden).

## The one main idea
**K<sub>m</sub> and V<sub>max</sub> are read from how the rate climbs with substrate, and each kind of inhibitor moves
them its own way.** Symbols are those of the notes: α = 1 + [I]/K<sub>i</sub> for free enzyme, α′ = 1 + [I]/K<sub>i</sub>′ for ES.

## Research (rule 10): pages read as text, none seen running
| Source | How it works | What we took | What we do better |
|---|---|---|---|
| [LearnChemE, Enzyme Inhibition Kinetics](https://learncheme.github.io/demos/EnzymeInhibitionKinetics/index.html) | Inhibitor slider, four mechanisms, a switch between the curve and the Lineweaver-Burk plot | The switch: one state, two plots | Molecules beside the graph; the constants written on it; no wall of equations |
| [dmccreary, Enzyme Kinetics Explorer](https://dmccreary.github.io/biology/sims/enzyme-kinetics-explorer) | A probe dragged along the curve, overlays per inhibitor | The probe on the curve | The probe moves real enzymes; both curves stay; no Km and Vmax sliders, which hide where they come from |
| [miniSidewinder in LibreTexts](https://pmc.ncbi.nlm.nih.gov/articles/PMC11245375) (the paper) | Rate constant sliders, progress curves | Nothing | It has no picture of binding |

## The numbers
Cyboron and Wuthier, [J Biol Chem 1981, 256, 7262](https://pubmed.ncbi.nlm.nih.gov/7251597/) (full text read): alkaline
phosphatase of chicken cartilage, p-nitrophenyl phosphate, pH 10.3, 37 °C. V<sub>max</sub> 220 μmol/min per mg, K<sub>m</sub>
0.7 mM; phosphate competitive, K<sub>i</sub> 1.88 mM; levamisole uncompetitive, K<sub>i</sub>′ 0.32 mM (from 1/V<sub>max</sub>
against [levamisole]). L-phenylalanine is mixed there, but only one constant is given (15.8 mM), so **the mixed inhibitor is
invented**: 1 and 4 mM, 2 and 2, or 4 and 1. All of this is behind "?". Test yourself uses invented data and says so.

## The design
- **Picture:** a cuvette with twenty enzymes, each 5% of the enzyme, beside a sheet of graph paper. Substrate (amber S) fills the
  active site, product leaves yellow at a pace that follows the rate, and the liquid turns yellower. Shapes and the blue and
  red are those of the notes' figures. For an uncompetitive inhibitor the second pocket opens only when S is bound.
- **Controls:** the point on the curve is [S] (main on tab 1, quiet after); a knob under the cuvette is [I]; the mixed tab adds
  "It prefers E, neither, ES". Curve or Lineweaver-Burk is a switch on the paper. None moves another; each tab keeps its own.
- **Graph:** blue without inhibitor, red with it; dashed V<sub>max</sub>, dotted from half of it to K<sub>m</sub>, each with its
  value. The point says its rate and what share of blue is left; on a phone that is a line over the graph.
- **Cause line:** "phosphate blocks E → α = 2.6 → Vmax the same + Km up to 1.82 mM"; after the point is let go at high
  [S], a sentence on whether more substrate helped.
- Everything is drawn from one set of values, so tab changes glide and the labels agree on the way. The number of enzymes in each
  form is the model's share rounded (largest remainder). A working enzyme that has just let go shows an empty site for a moment.

## Test yourself (seeded, no limit)
Default "One inhibitor, start to finish": read V<sub>max</sub> and K<sub>m</sub>, read the apparent ones, name the kind, find α and
α′, find K<sub>i</sub> or K<sub>i</sub>′. Each alone too, plus "Predict a rate" and "Add more substrate". The point reads any spot
of the curve. The cuvette is hidden until the answer, then shows where the inhibitor sits. Wrong answers name the slip.
`?seed=4242&type=kind` opens one problem. Records: `enzyme-kinetics-lab:<type>-<kind>:answer`.

## Left out, and why
- The amount of enzyme (V<sub>max</sub> alone moves), k<sub>cat</sub>, IC50, irreversible inhibition, substrate inhibition: other ideas.
- Error bars and scatter: said behind "?".

## Checks run (2026-12-27)
- Model against a separate mass balance and `BchCalc`, and the notes' worked problems; 300 seeded problems of each of the 7 types
  and 300 whole runs, every key and known slip graded.
- Playwright, real drags to both ends of both knobs on every tab and in both graphs, and keys: 108 states a run at 360, 390, 768, 844 (on
  its side), 1024, 1440 and 1920 light, 1440 dark. Enzymes drawn, tally, tag and labels equal the model; no overlap or sideways scroll.
- Test yourself, 144 states a run at 360, 768, 1024 and 1440 light and 390 dark, with wrong and right answers.
- By eye 390, 768 and 1440; light everywhere, dark at 390 and 1440. Reduced motion: still picture at 768 and 1440.

## Independent review (2026-12-27): PASS
- **Science:** apparent K<sub>m</sub> and V<sub>max</sub> worked out by hand formula for all kinds and all three mixed preferences; the drawn curves match
  within 0.25 units, and the drawn Lineweaver-Burk lines have slope ratio α, upright crossing ratio α′ and flat crossing ratio α′/α, all with the
  right signs. Symbols are those of the Chapter 7 notes. The PubMed abstract confirms V<sub>max</sub> 220, pH 10.3, phosphate 1.88 mM
  and levamisole 0.32 mM; **K<sub>m</sub> 0.7 mM and 37 °C are not in the abstract** and rest on the builder's reading of the paper.
- **Fixed:** the takeaway sentence broke "Vmax" apart; the question head showed raw `<sub>` tags; a mixed inhibitor that prefers ES said that the
  lines meet left of the axis, where nothing meets on the picture (they would meet below the flat axis); on the Lineweaver-Burk view a point
  with little substrate sat at the edge with a rate that did not belong there (it now says "lies farther right"); a drag that missed the
  point selected the labels; "?" now says which invented constant goes with which form, and that Test yourself's data are invented.
- **Swept again after the fixes:** 324 Explore states (390, 1024, 1440) and 288 Test yourself states (390 dark, 1440 light), none bad.
- **Left:** on a phone and in the cause line the red K<sub>m</sub> is not called "apparent" (no room).

## Open
- **Not compared with the flagship's picture:** Water pollution is behind Premium in the preview, so the Genetics Chi-Square Lab was used.
- **Not measured well:** frame rate. Script time was about 2 ms a frame, but the machine was overloaded (median 50 to 67 ms a frame).
- **Never searched or opened:** the running outside tools, PhET, any paid simulation. The searches were few and the web limit ran out.
- One paper gives the constants; no second source was checked. Its text came through a PDF reader, not from the page images.
- No real phone, screen reader or students. On a phone in Test yourself the graph sits below the question (the shared frame).

## Files
`biochemistry/assets/tools/enzyme-kinetics-lab.js`, `.css`, `math/enzyme-kinetics-lab.js` (`BchMath.enzymeKineticsLab`),
`biochemistry/data/tools/enzyme-kinetics-lab.json`, `scripts/lib/biochemistry-tool-checks/enzyme-kinetics-lab.mjs`,
`scripts/test/biochemistry-tool-enzyme-kinetics-lab.test.mjs`, `assets/covers/tools/biochemistry/`.
