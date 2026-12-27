# Tools for Biochemistry, Microbiology, Cell and Molecular Biology

The plan, and the brief for each builder and reviewer. Standard: `docs/tools-v2-standard.md` (all 15 rules and the Test yourself map).
How a tool plugs into a course: "Tools" in `docs/genetics-architecture.md` (same engine; read `gen` as `bch`, `mbi` or `cel`). Worked
examples on this engine: `genetics/assets/tools/chi-square-lab.js` and `lac-operon.js`. Motion and scene art: `docs/scene-fx.md`.

| Course | Slug | Chapter and topic | The one idea | Status |
| --- | --- | --- | --- | --- |
| Biochemistry | `enzyme-kinetics-lab` | 7, inhibition | Km and Vmax are read from how rate climbs with substrate; each inhibitor type moves them its own way | Built and reviewed 2026-12-27: PASS |
| Biochemistry | `buffer-lab` | 1, buffers and titration | A buffer holds pH while both forms are there, and gives way when one runs out | Built and reviewed 2026-12-27: PASS |
| Biochemistry | `oxygen-binding-lab` | 5, hemoglobin | Cooperativity lets hemoglobin load in the lungs and unload in tissue; pH, CO2 and BPG shift the curve | Built and reviewed 2026-12-27: PASS |
| Microbiology | `growth-curve-lab` | 6, growth | Doubling makes a straight line on a log scale; the curve bends when food runs out or a drug acts | Built and reviewed 2026-12-27: PASS |
| Microbiology | `gram-stain-lab` | 1 and 2, staining and cell walls | Each step acts on the wall, so a skipped or mistimed step gives a wrong color | Built and reviewed 2026-12-27: PASS |
| Microbiology | `mic-lab` | 8, susceptibility testing | A zone or a clear tube means growth stopped; size alone does not rank drugs | Built and reviewed 2026-12-27: PASS |
| Cell Biology | `membrane-potential-lab` | 9, membrane potential | The voltage sits near the equilibrium potential of whichever ion can cross | Built and reviewed 2026-12-27: PASS |
| Cell Biology | `gel-lab` | 8, restriction maps and gels | Cut sites set the fragment lengths, and small fragments run farther | Built and reviewed 2026-12-27: PASS |
| Cell Biology | `cell-cycle-lab` | 15, checkpoints | Cyclin builds up until it throws a switch, and checkpoints can hold the switch | Built and reviewed 2026-12-27: PASS |

## Builder
You own only your slug: `assets/tools/<slug>.js/.css`, `assets/tools/math/<slug>.js`, `data/tools/<slug>.json`, the check in
`scripts/lib/<course>-tool-checks/`, the test `scripts/test/<course>-tool-<slug>.test.mjs`, a short brief `docs/tools-v2-<slug>-brief.md`,
and one entry in the course's `data/pages.json` (`"premium"`: leave free or paid as Genetics does it, free for the first tool of a course).
Shared `<px>-tools.js`, `tool-kit2` and `course/*` stay as they are; if one has a bug, report it.
- Use the exact topic id from the map. Numbers come from a tested model with real, sourced parameters; say on "?" what is simplified.
- Research the best existing versions by web search first. Take ideas, never art, text or data.
- Preview with the course's own preview script in your own folder: `BUILD_ONLY=1 PREVIEW_DIR=/tmp/prev-<slug> scripts/preview-<course>.sh <chapter id>`.
  Never commit generated pages or publish a chapter.
- Screenshots at 390, 768 and 1440, light and dark, beside the flagship's. Drive it: drag to both ends, run every mode, reduced motion,
  keyboard, no console errors, nothing overflowing. The machine has two cores: one browser at a time, close it when done.
- One line per decision made for the owner in `docs/tools-v2-owner-log.md`. Commit your paths only; do not push; start no other agents.
- The Genetics adapter works unchanged in Biochemistry (checked 2026-12-27 with `enzyme-kinetics-lab`): `BchTools.mount`, `BchMath.<camelSlug>`,
  `BchCalc` recipes (`pick` for an object result), page keys and records. Copy from the worked examples also: the CSS rule for a phone on its
  side, and `transition: none` on the scene and its SVG (with reduced motion the site shortens every transition, so a new height lags a frame).
  At 1024 the Test yourself stage is only about 550 px wide. The cover goes in `assets/covers/tools/<course>/` with its `index.json`; the home
  page's tool line is `tools` in `scripts/lib/course-homes.json` (still empty for Biochemistry; left to the lead).
- Reply in under 12 lines: what works, what is weak, what is not done.

## Reviewer
You did not build it. Check every rule, the science (recompute the model yourself against a source), the picture at all three widths and both
themes, and Test yourself's flow. Fix what is small; list what blocks. Write PASS or BLOCK with reasons in the tool's brief and the table above.
