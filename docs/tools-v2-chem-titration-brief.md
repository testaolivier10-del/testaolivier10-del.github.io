# Tools v2: AP® Chemistry Titration curve reader (brief and build notes)

Status: built 2026-12-18 (lean process, branch `claude/tools-v2-chem-lean1`, with Particle diagrams and Periodic trends
and PES); waiting for the independent review. Plan: `docs/tools-v2-plans/chem-titration-curve-reader.md`. Standard:
`docs/tools-v2-standard.md`. Pattern: Buffers (`docs/tools-v2-chem-buffers-brief.md`). Decisions made for the owner are
also one line each in `docs/tools-v2-owner-log.md`.

## The one idea
**The pH jumps at the equivalence point, and halfway there the pH equals pKa.** One screen, one main control (the
stopcock). Not Buffers (one drop against water) and not ICE tables.

## Research (rule 10)
Lean process: the plan's research stands (ChemCollective's virtual titration with a real burette and drop by drop near
the endpoint; PhET's particle magnifier; Purdue's indicator color and swirl, all as text only in the plan). Taken: the
burette's stopcock as the control, drop by drop as an option, a magnifier circle on the flask with drawn particles, the
flask color from the indicator, the momentary flash where a drop lands near the endpoint.

## Navigation map (written before the UI)
| Screen | What is on it | Each control: where it leads | Way back |
|---|---|---|---|
| Explore (opens here) | Tabs HCl / Acetic acid / Ammonia; quiet Indicator dropdown; purpose line and Show me how; the bench: burette with its reading, the stopcock knob (Closed, Drip, Flow, Fast), "+1 drop" at the tip, the flask on a stir plate, pH meter, magnifier with its key, graph paper with the curve; the cause line; Watch it; Start over (once titrant went in) | a tab: a fresh flask of that analyte (cross fade); Indicator: the flask color and the strip on the pH axis change; the knob: titrant flows at that speed until closed (or the burette is empty); "+1 drop": one drop; Watch it: pours the whole titration, holds 1.6 s at the half-equivalence and equivalence points, Pause stops; Start over: full burette, fresh flask; Show me how: three callouts (knob, magnifier, curve); "Test yourself" (top bar) | |
| Test yourself | The reader drill (unchanged): "Kind of titration" dropdown, Problem steps, the curve with its marker, finished card (New curve, the frame's links) | as before | "Explore" (top bar) returns to the bench as left (a pour in progress is finished and stopped) |
| "?" | What is on the bench, the magnifier, reading the curve, endpoint vs equivalence point, indicator table, this titration point by point, how Test yourself checks, notes link, Show me how | Show me how closes "?" and starts the tour (from Test yourself it goes to Explore first) | close or Esc |

## The design (Explore)
- Scene (one svg in px): the course's lab wall and bench. A 50 mL burette on a clamp stand, graduations every 1 mL and
  numbered every 10, the titrant named on a label above it ("0.100 M NaOH" blue, "0.100 M HCl" vermillion), the meniscus
  reading on a tag beside the tube ("12.50 mL"); a glass stopcock whose handle turns as it opens; the tip inside the
  flask's neck. The flask (25.00 mL of 0.100 M analyte) on a stir plate with a spinning stir bar (only while titrant
  flows and a second after). A pH probe through the neck, cabled to a meter. A magnifier lens on the flask (ray lines to
  the flask): ten analyte particles (atoms drawn, as in Buffers; ions carry a charge sign) and up to ten titrant
  particles past equivalence; its key beside or under it ("CH₃COOH 5", "CH₃COO⁻ 5", "OH⁻ 0", "1 particle = 0.25 mmol").
  Graph paper beside the bench (wide) or under it (narrower): pH 0 to 14 against titrant added 0 to 50 mL; the curve
  draws as titrant lands, a dot at its end; once passed, "½ equivalence, pH 4.75 ≈ pKa" and "Equivalence, pH 8.72"
  with a drop line; the chosen indicator's range as a colored strip on the pH axis.
- Main control: the stopcock knob (a kit drag on the handle, four stops). Drip: four 0.05 mL drops a second, each
  drawn falling; Flow 1 mL/s and Fast 3 mL/s: a thin stream. "+1 drop" adds one drop (quiet). Keyboard: arrows on the
  knob, Enter on "+1 drop".
- Numbers from the picture: the burette reads the drops that left the tip (its drawn meniscus); everything else (meter,
  flask color, curve, marks, cause line) reads the drops that have landed (a drop counts when it reaches the surface,
  230 ms after it leaves). The magnifier counts the particles drawn in it: an incoming OH⁻ (or H₃O⁺) flies to its partner
  and the proton crosses (counted then); the water formed fades. Analyte particles change at whole particles (floor);
  any titrant left over shows as at least one particle (ceiling), so the cause line "OH⁻ left over" always has a drawn
  OH⁻.
- Cause line by stage: "0 mL → only CH₃COOH, a weak acid → pH 2.88"; "8.00 mL → more CH₃COOH than CH₃COO⁻ → pH 4.42 <
  pKa"; "12.50 mL → [CH₃COOH] = [CH₃COO⁻] → pH 4.75 ≈ pKa 4.74"; "25.00 mL equivalence → all CH₃COOH → CH₃COO⁻ → pH
  8.72"; "26.00 mL → OH⁻ left over → pH 11.29". HCl: "HCl fully ionized", "OH⁻ uses up H₃O⁺", "all H₃O⁺ used". Settled at
  equivalence the takeaway: "The steep rise (drop) is the equivalence point; its pH depends on what is left in the
  flask."
- Reduced motion: drops land at once, particles change at once, cross fades on a tab, indicator or Start over.
- Under 35 words outside the picture: 3 tabs, Indicator, the purpose line (11 words), Show me how, the cause line,
  Watch it, Start over.

## Explore against Test yourself, and what moved (nothing dropped)
| Old tool | Now |
|---|---|
| Volume slider, +1 mL, +1 drop | The stopcock (Drip, Flow, Fast) and "+1 drop"; +1 mL is a Flow of one second |
| ▶ Run | Watch it (kit player, holds at both points) |
| Four kinds over six analytes, New numbers | Explore: HCl, acetic acid, ammonia at fixed, round amounts (eq at 25.00 mL); formic, hypochlorous, the diprotic acid and new numbers in Test yourself |
| Indicator choice (5) | The quiet Indicator dropdown (all five); defaults to the one that fits the flask |
| Live beaker with species counts | The magnifier with its key |
| The "meaning" box per region | The cause line; the full explanation per region in "?" |
| Tap on the graph to jump | Not in Explore: a titration only goes forward (Start over); marking points by tap stays in Test yourself |
| The reader drill, ids `titration-curve-reader:<ctx>:<step>`, `?seed=`, `#quiz` | Unchanged |

## Practice depth (Test yourself)
The drill draws a fresh curve each time: Ca and Ct continuous over their ranges (three significant figures), Va from the
context's list, and a random point for the species question; the diprotic acid also draws pKa₁ and the gap. Distinct
problems in 200 seeds (`apchem-tool-depth.test.mjs`): at least 150 per context, all six contexts (strong acid, three
weak acids, the weak base, the diprotic acid), so every kind has hundreds.

## Accuracy
- pH everywhere: `ApChemMath.titration.pH` (the exact charge balance, volume included), K_a(CH₃COOH) 1.8 × 10⁻⁵ and
  K_b(NH₃) 1.8 × 10⁻⁵ from the drill's contexts, K_w 1.0 × 10⁻¹⁴ at 25 °C. Indicator ranges are the drill's table.
- At half-equivalence the exact pH is 4.75 (acetic) and 9.25 (ammonia) while pKa is 4.74 and 9.26: the cause line and
  the mark say "≈ pKa" and show both numbers; "?" explains. Open point `titration-explore` in
  `docs/apchem-needs-author.md`.
- Displayed numbers round half up decimal safely (`fx`), never through `ApChemMath.sig`.

## Checks run (2026-12-18 and 19, the lean group: Titration curve reader, Periodic trends and PES, Particle diagrams)
- Sweeps on the group's runner (`scripts/tools-v2/chem-lean-sweep-lib.mjs`, after the Buffers sweep): one width per
  process at 360, 390, 430, 600, 768, 820, 1024, 1280, 1440 and 1920, light and dark (the dark run asserts the page is
  dark), each at its screen height: 0 failures for all three tools. Titration 27 states per theme (three flasks at 0 mL,
  5 mL, half-equivalence, 21 mL, equivalence, 26 mL, 50 mL; another indicator; the takeaway), about 1,420 checks a width;
  Periodic trends 20 states (828 checks); Particle diagrams 23 states (952 checks). Each state checks clipping, 4 px
  between texts, no text under 11 px, tap targets acting on what is drawn under them, the phone cause line at most two
  rows and one height, no sideways scroll, no console errors, the screen fit and the first visit cue, plus each tool's
  own agreement probe (numbers, counts, labels and the cause line against what is drawn; see each sweep's header). After
  the states each sweep makes real taps and drags (the stopcock dragged to Drip with every frame checked, "+1 drop",
  Start over, leaving mid pour; a table cell, the ion button, a peak; a dish tap, a drag into Before, a molecule tapped
  out, the crystal, a bottle, leaving mid pour) and opens `#quiz`.
- Perf (CPU x4, `--perf`): titration Fast pour 390 px median 16.7 ms, p95 33 to 50; 1440 px median 16.7 to 33, p95 50
  (two svg layers: the wall, bench and graph paper painted once behind). Periodic trends eight picks: median 16.7, p95
  33.3 at both. Particle diagrams twelve molecules added: median 16.7, p95 16.8 at both. The flagship in the same session
  (Buffers sweep `--perf`): median 33.4, p95 100.1 at 1440; this machine is loaded, re-time on a quiet one.
- `node --test scripts/test/apchem-*.test.mjs`: 107 pass (new `apchem-tool-depth.test.mjs`: pool floors per kind for all
  three tools, the Explore flasks against their drill contexts, the rank form, the salts ratio); `check-apchem-content
  --check` 0 failing; `build-apchem --check`, `build-apcalc --check`, `build-apmacro --check` clean; check-site OK (after
  American spellings); check-weight: all 665 budgets in range.
- check-tool-use with a local, uncommitted copy of its list holding the three pages: tool-open, tool-touch(explore),
  tool-mode(quiz), tool-use for each; nothing sent under automation.
- Not done: no real phone, no screen reader pass, no independent review yet.

## Review fixes (2026-12-19)
Review: `docs/tools-v2-reviews/chem-lean1-review-2026-12-19.md` (the titration curve reader passed; should fixes only).
- The HCl flask starts with bromothymol blue (6.0 to 7.6, brackets pH 7.00), the indicator Test yourself keys for a
  strong acid with a strong base; it started with phenolphthalein. "?" (What is on the bench) says why each flask has
  its indicator: bromothymol blue for HCl, phenolphthalein for acetic acid (pH 8.72), methyl red for ammonia (5.28).
- The example in this brief, "8.00 mL → pH 4.39", is corrected to 4.42 (what the tool shows and the review checked).
- "?" sheet tab: "How it works & data" (was "Numbers & setup").
- Checks (2026-12-19, after these fixes): `node --test scripts/test/apchem-*.test.mjs` 115 pass (new
  `apchem-tool-review-fixes.test.mjs`, 8 tests); content check 0 failing; `build-apchem`, `build-apcalc`, `build-apmacro
  --check` clean; check-site OK; check-weight all 665 budgets in range; the three sweeps at 390 and 1440, light and dark,
  0 failures (trends 828 checks, particles 952, titration 1425 and 1426 per width). Not done: the other eight widths.
