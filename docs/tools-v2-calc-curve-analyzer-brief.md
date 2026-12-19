# Tools v2: AP® Calculus AB Curve analyzer (brief and build notes)

Status file for the v2 rebuild of `calculus/tools/curve-analyzer.html` (Premium, rollout row 93, group G, wave 16, marked
rework). Standard: `docs/tools-v2-standard.md`; builder brief: `docs/tools-v2-builder-brief.md` (lean process); plan:
`docs/tools-v2-plans/calc-curve-analyzer.md`. Branch `claude/tools-v2-calc-lean1` (with Rule drills and Related rates).
NOT merged: the independent review comes first. Decisions made for the owner are also in `docs/tools-v2-owner-log.md`.

On the kit through `ApCalcTools.studioKit2` (`"kit2": true`), with `K.tabs`, `K.head`, `K.handle`, `K.player`,
`K.cause`, `K.cue`, `K.tour` as they are. No shared file changed. The model keeps its Explore API (`CURVES`, `analyze`,
`features`, `SCENES`); only its Test yourself generators are deeper (see Depth), and the validator
(`scripts/lib/apcalc-tool-checks/curve-analyzer.mjs`, owned by this tool) checks the new shapes.

## The one idea per tab

1. **Read f from f′:** where f′ is positive f rises, where f′ changes sign f turns, where f″ changes sign f bends the
   other way.
2. **Best size:** the best design is where the objective stops rising and starts falling (its derivative is 0), checked
   at the ends.

## Navigation map (written before the UI)

| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore, tab 1 "Read f from f′" (opens here) | purpose line, Curve picker, "Show me how"; the road over hills (f) with the hiker, the f′ strip and the f″ strip, x ticks; cause line, "Walk across" | the hiker (drag, or press anywhere on the road or strips): walks there; keys step and never pass a feature without stopping on it. "Walk across": walks from the left end, holding 0.9 s at each feature, ends with the takeaway, then reads "Walk again". Picker: the six curves | everything is free; Start over in the menu restores the first curve |
| Explore, tab 2 "Best size" | purpose line, Scene picker, "Show me how"; the scene (sheet and folded box, field by a river, soda can) and the objective's graph; cause line, "Try every size" | the knob on the scene (drag, or press on the scene): sets the size, stopping on the best size; "Try every size": sweeps the size, holding at the best, ends with the takeaway; picker: the three scenes | tab 1 by its tab |
| "?" sheet | tab 1: the formulas, each feature justified, sign charts, the candidates test table, how to read the picture, keys; tab 2: the objective, its derivative, the justification, the numbers now, how to read the picture, keys; "Show me how" | "Show me how" starts the tour (tab 1) | close button or Esc |
| Test yourself | unchanged: "What to practice" (six kinds), steps, Check, Hint, the figure with tries drawn, the finished card | the frame's map | "Explore" in the top bar |

## The design

- **Tab 1 picture:** sky, two soft far ridges, and the graph of f drawn as a dirt road (edge, surface, a crimson centre
  line that IS f on the panel's scale) over green ground. A hiker (cap, backpack, stick, leaning a little into the
  slope) stands on the road at x. Under it two paper strips on the same x: f′ (blue) and f″ (green), each with its zero
  line and its curve drawn faint everywhere; the signed region between the curve and the line is filled, and the curve
  inked, only over the stretch the hiker has walked. Words fill the walked stretches: "uphill +" / "downhill −" (above
  or below the f′ line), "bowl +" / "cap −". Reached features get marks on the road: a crimson flag at a relative
  maximum ("max", "max (cusp)" at the cusp), a blue flag at a minimum ("min"), a stone at a flat spot where f′ = 0
  without a sign change ("flat"), a green diamond at a point of inflection ("inflection"), and a tick on the strip where
  the sign changes. A thin line drops from the hiker through both strips.
- **Tab 1 control:** the hiker's knob (`K.handle` on the road) with its tag "x = 1.6" (π forms on the trig curve). Stops
  at features within 7 px; a key or a far tap walks there (0.12 to 0.6 s), filling the strips on the way.
- **Tab 1 cause line:** on a stretch "f′(−0.2) = −7.68 → downhill: f decreasing → f″ < 0: concave down"; on a feature
  "f′ changes + to − at x = −1 → f has a relative maximum at −1", "f′(0) = 0 → f′ is − on both sides → no max or min:
  flat", "f″ changes − to + at x = π → cap to bowl: inflection point". Takeaway after Walk across: "Where f′ > 0 f
  rises, where f′ changes sign f turns, and where f″ changes sign f bends the other way."
- **Tab 2 pictures (one scale each, honest proportions):** an open box: the cream card sheet with four cut corner
  squares (outlined in purple) and the folded box beside it (oblique view, five faces; it folds up from flat over 0.9 s
  when the scene opens); a field by a river: water with ripples, a meadow, the fenced rectangle (rails and posts) whose
  sides are x and 240 − 2x on one scale (on phones the scene takes only the height the shallow field needs); a soda can
  (metal gradient, red band, rim and tab) whose height is 355/(πr²) on one fixed scale (the radius runs 2.2 to 8 cm, so
  the tallest can still fits and every can keeps its true shape). The objective's graph beside or under the scene: the
  curve, the point at this size, a short tangent (blue while the derivative is not 0, green at 0) and a drop line.
- **Tab 2 control:** the knob on the corner of a cut square (moves along the diagonal), on the far side of the fence,
  on the can's rim; its tag "x = 2 in"; it stops on the best size (within 7 px or a step and a half) and keys stop there
  before passing it.
- **Tab 2 cause line:** "x = 1.5 in → V′(1.5) = 27 > 0 → bigger cut, more volume"; at the best size "x = 2 in → V′ = 0
  → largest volume, 128 in³" (the can: "least surface area, 278 cm²", and "h = 2r" on the scene). Takeaway after Try
  every size: "The best size is where the objective stops rising and starts falling: its derivative is 0." (the can:
  "stops falling and starts rising").
- **Animates:** the hiker walks (drag, key glide, Walk across), the fills and marks follow; the box folds; every size
  change moves the scene, the graph point and the tangent together; a new curve or scene cross fades. Reduced motion:
  results at once, Walk across and Try every size step from stop to stop.

## What moved (nothing dropped silently)

| Old Explore | Now |
|---|---|
| f, f′, f″ stacked graphs with one cursor (drag, slider, keys) | the road (f) and the two strips (f′, f″) on one x, the hiker as the cursor; the slider is gone (keys on the knob) |
| Sign charts building left to right | the strips fill where the hiker has walked; sign charts as text in "?" |
| Critical points and inflection points marked on f with their sentences | marks on the road as they are reached; the sentence in the cause line; every sentence in "?" |
| Candidates test (Formulas & numbers) | "?" |
| Six curves | the Curve picker, same six |
| Optimize: box, fence, can with a slider each; objective and derivative graphed | tab 2: the same three scenes drawn, the size dragged on the scene, the objective graphed with its tangent; formulas and the justification in "?" |
| Test yourself, record ids `curve-analyzer:<context>:<step>`, `?seed=`, `#quiz` | unchanged in code |

## What is on screen in Explore (counted, opening state at 1440)

Outside the picture: two tabs, the purpose line (11 words), the Curve picker, "Show me how", the cause line (3 pills,
about 10 words), "Walk across": 2 controls besides the tabs and the link. On the picture: the road, ground and ridges,
the hiker and its knob with its tag, two strips with names (f′, f″), their faint curves, the walked fill with its words,
marks reached, x ticks. First visit: the cue "Drag the hiker along the road".

## Depth (Test yourself pools, owner 2026-12-16)

Distinct problems over 4,000 seeds per kind (before → now); the validator recomputes every key and passed at 3,000
seeds per kind; `scripts/test/apcalc-tool-curve-analyzer.test.mjs` asserts a floor per kind and that optimization
reaches all six situations.

| Kind | Before | Now | How |
|---|---|---|---|
| Increasing and decreasing | 120 | 2,274 | f′ = k · two or three zeros (−4 to 4), one sometimes squared (no sign change), times a positive factor (none, eˣ, x² + 1, e⁻ˣ); "smallest critical point" |
| Relative extrema | 135 | 2,817 | the same shapes, kept only where exactly one zero gives the asked kind; the other zero judged |
| Absolute extrema (candidates) | 1,167 | 1,167 | unchanged |
| Concavity and inflection | 1,124 | 1,124 | unchanged |
| Reading f from f′ | 3,684 | 3,684 | unchanged |
| Optimization | 17 | 143 | square sheets of every even side 6 to 40 in; rectangular sheets (calculator answer); a fence of 100 to 600 m by a river; two pens with a divider; a closed can or an open cup of 200 to 1,000 cm³ |

Old `?seed=` links still open a problem of the same kind; for the deepened kinds it is a different problem.

## Decisions made for the owner (also in `docs/tools-v2-owner-log.md`)

- Tab 1 is a road with a hiker (plan); the strips' signs fill only where the hiker has walked, but their faint curves are
  drawn everywhere (so the shape of f′ is never hidden, only its reading).
- A flat spot (f′ = 0, no sign change) gets its own mark, a stone, and the word "flat".
- Keys and Walk across never pass a feature without stopping on it.
- The can's radius starts at 2.2 cm in Explore (the model's scene starts at 1.5 cm, where the can is 50 cm tall), so one
  fixed scale shows every can's true shape at a readable size; the graph uses the same range.
- On phones the fence scene takes only the height the field needs (240 m across sets the scale), and the graph gets the
  rest.
- The objective's tangent is drawn on the graph (not the derivative's own graph): its slope is the derivative's sign.
- Test yourself pools deepened (table above).

## Checks run (2026-12-17)

- Sweep `scripts/tools-v2/calc-curve-analyzer-sweep.mjs`: all ten widths, light and dark, 68 states a width (every
  curve at its start, ends, every feature and between features, before and after the road is walked; every scene at
  its start, ends, best size and both sides): 0 problems. `--fit` (390x844, 1024x768, 1280x800 pass; 375x667 needs an
  11 px scroll to the cause line on tab 1). `--frames` at 390 and 1440 (Walk across, a far tap, Try every size on the
  box and the can, leaving mid walk for Test yourself): 0 problems.
- Unit tests: `scripts/test/apcalc-tool-curve-analyzer.test.mjs` (6 pass, depth included); validator at 3,000 seeds per
  kind: OK.

## Review (2026-12-18, `docs/tools-v2-reviews/calc-lean1-review-2026-12-18.md`)

Verdict BLOCK, fixed the same day. Must fix 1: in Increasing and decreasing a run of one sign across a squared zero of
f′ is one interval and is the key ("(−∞, 3)" when f′ = 0 only at x = −2), as AP® scoring accepts; the split form is
never offered as a wrong option, the solution says it is also accepted, and the "why" lines name the single point.
The validator recomputes the joined intervals; a 4,000 seed test checks the key, distinct options and the note.
Must fix 3: Best size keys stop on the best size once and the next key passes it (the can's 3.84 cm no longer traps
the keyboard). Must fix 4: Walk across starts at the domain's left end (a paused walk resumes). Must fix 5: the box's
cause line reads V′ at the size as shown, and at x = 6 says V′(6) = 0, the end with no box left.
Should fixes done: tied absolute extrema list every x; the square box answers 16/3 and 65536/27 exactly; the can
and cup take S(r) in r; concavity options all read "x = …" and the solution says "there" for one point; strip
words and the "x (in)" axis name keep off the curves; the knobs' ARIA range is the real range.
