# Tools for General Biology, Biostatistics, Human Physiology, Ecology, Immunology

Owner, 2026-12-30: "Okay then do that" (about eight tools a course). Building only: hidden and unpaid until he says so. Branch `claude/college-courses-3`, checked out in `/home/claude/courses3`.
Rules: all 15 of `docs/tools-v2-standard.md` with its Test yourself map; "Builder" and "Reviewer" in `docs/college-bio-tools.md` (read `bch` as `gbi`, `bst`, `hph`, `eco`,
`imm`; see each `scripts/register`); motion and scene art `docs/scene-fx.md`. Worked examples on this engine: `evolution/assets/tools/beak-selection-lab.js`, `collegephysics/assets/tools/circuit-lab.js`.

## Planner (one per course, before any building)
Write `docs/college-courses-3-tools/<key>.md`: up to eight picks, in build order, first one free. A pick must pass both checks: (1) a source you **opened** (not a search title) shows
students struggle with it; (2) moving or working with it teaches more than notes and questions. Fewer than eight good ones is fine; never force one. For each pick:
- slug (`<name>-lab`), exact topic id(s) from the map, the one idea in a sentence, the evidence with link and what it says, honestly graded (strong, thin);
- rule 10 a to d: the best 2 or 3 existing tools **used in the cloud browser** (`mcp__remote-browser__*`), what is smart, what to fix, what ours does better. Take ideas, never art, text or code;
- the picture (a drawn scene, not a bare chart), the one main control, what moves, 3 to 5 presets, the Test yourself problem kinds (random, deep in every kind);
- the model: equations, real parameters and their sources, what is simplified; the nearest LevlPrep tool (open it) and what this one does that it does not.
Also list what you considered and dropped, with the reason. Web: 25 searches or fewer. Commit only your file.

## Cautions and lessons from the last 34 tools
- No tool repeats a good one we have. Nearest: AP® Biology, A&P, Environmental Science, Statistics, Genetics, Evolution, Microbiology, Biochemistry and Cell Biology tools: open them. A concept those
  cover well is dropped, and named in the plan as one this course could link to.
- Immunology and Human Physiology: invented patients, no self diagnosis, no dosing, "?" says what is simplified. Vaccines: facts, dated, no lecture.
- Under the picture: one or two plain sentences on what the student did and what it caused (`K.cause().say`), never arrow pills.
- Known faults to avoid: a drag that dies when that sentence grows by a line (keep room for it at every width, 1280 and 1440 too); Check hidden in the scroll box under 1000 px (override the 62% limit
  of `tool-studio.css` in the tool's own CSS); a first cue that covers a button or is cut off with motion off; a figure or preset that shows the answer to its own problem; British spellings;
  a key from a shortcut while the picture runs the full model.
- Labels readable at 390 and 1440, the scene filling the stage, no touching labels.
- Research: WebSearch, WebFetch and the cloud browser only (open only addresses a search returned or a page linked: one typed from memory can hang at a permission prompt), never the owner's connectors. Commit with explicit paths, never `git reset` or push. Own scratch folder and port, one browser at a time.
- `scripts/preview-<key>.sh` may stop because the course has no path file yet: the fixed versions are in the other checkout (`scripts/preview-sociology.sh`).
