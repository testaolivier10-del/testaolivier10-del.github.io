# Tools for Calculus, Introductory Psychology, Sociology, Developmental Psychology, Nutrition

Owner, 2026-12-30: "Build everything" (about eight tools a course were offered). Building only: hidden and unpaid until he says so. Branch `claude/college-courses-4`.
Rules: all 15 of `docs/tools-v2-standard.md` with its Test yourself map; "Builder" and "Reviewer" in `docs/college-bio-tools.md` (read `bch` as `ccl`, `ips`, `sgy`, `dvp`,
`ntr`); motion and scene art `docs/scene-fx.md`. Worked examples on this engine: `evolution/assets/tools/beak-selection-lab.js`, `collegephysics/assets/tools/circuit-lab.js`.

## Planner (one per course, before any building)
Write `docs/college-courses-4-tools/<key>.md`: up to eight picks, in build order, first one free. A pick must pass both checks: (1) a source you **opened** (not a search title) shows
students struggle with it; (2) moving or working with it teaches more than notes and questions. Fewer than eight good ones is fine; never force one. For each pick:
- slug (`<name>-lab`), exact topic id(s) from the map, the one idea in a sentence, the evidence with link and what it says, honestly graded (strong, thin);
- rule 10 a to d: the best 2 or 3 existing tools **used in the cloud browser** (`mcp__remote-browser__*`), what is smart, what to fix, what ours does better. Take ideas, never art, text or code;
- the picture (a drawn scene, not a bare chart), the one main control, what moves, 3 to 5 presets, the Test yourself problem kinds (random, deep in every kind);
- the model: equations, real parameters and their sources, what is simplified; the nearest LevlPrep tool (open it) and what this one does that it does not.
Also list what you considered and dropped, with the reason. Web: 25 searches or fewer. Commit only your file.

## Course cautions
- Nutrition: no tool takes a reader's own weight, height, age or intake, sets a target or ranks bodies. Invented people only. No calorie counting game. Eating disorders are never a tool.
- Both psychology courses: no self test or diagnosis, nothing on suicide, self-harm or abuse as a tool. Classic experiments shown honestly, with failed replications named.
- Sociology: invented towns and people, or sourced real figures with dates; no side taken; no group drawn as a stereotype.
- Calculus: the AP® Calculus tools (`calculus/tools/`, `calculusbc/`) are the nearest. Do not write in those folders and do not repeat a tool that is already as good there; go where college
  students struggle and those tools do not go, or say plainly why a new version is needed.

## Build order and settled points (lead, 2026-12-30)
One builder per course at a time, two tools each, then an independent reviewer. The plan for each course: `docs/college-courses-4-tools/<key>.md`; its evidence and tool research stand, the
builder finishes whatever the plan says is still owed (rule 10, sources of numbers). Scratch, previews and shots in `/tmp/prev-<slug>/`, own server port 82xx, one browser at a time, stopped by its
own process id. The status table of a course is at the top of its plan file: builder and reviewer write one line per tool (Built, PASS, BLOCK).
- Growth charts live in Developmental Psychology only; Nutrition links to it.
- Confounding: Introductory Psychology's `third-variable-lab` is built first. Sociology's `third-variable-lab` and Nutrition's `confounder-lab` adapt its model and code with their own
  scene, cases and problem kinds from their plans (each course's students only see their own tools).
- `base-rate-lab` (Introductory Psychology) is dropped: Developmental Psychology's `positive-screen-lab` covers it. Introductory Psychology gets an adapted `twin-lab` once that is built.
- Sociology `neighborhood-moves-lab` is built, with history's part (redlining, covenants) shown on the picture, not only behind "?".
- `implicit-curve-lab` is dropped if its paper does not show the struggle when read in full.
- Count: Calculus 8, Introductory Psychology 7, Sociology 6, Developmental Psychology 7, Nutrition 7: 35.
- For Olivier to decide, not done: offering the AP® tools (conditioning, neuron, sensation; limits, related rates, Taylor) inside the college courses too.
- `milestone-window-lab` is dropped if the notes' bar chart does the job.
- The line under the picture: never the row of arrow pills (`K.cause().set`). The owner did not get what the pills add (2026-12-28); that spot says in one or two plain sentences what the student
  did and what it caused, or nothing where the picture says it all: `K.cause().say('You made Noor lighter, so [[less|41 of 100]] babies her age now weigh less than her.')`.
- Every reader and builder works in a folder of their own; labels must not touch at any of the three widths (seen once: the 3rd and 15th lines of the growth chart).
- Research uses only WebSearch, WebFetch and the cloud browser (`mcp__remote-browser__*`). Never use the owner's connectors (Firecrawl, Composio, ElevenLabs, Figma and the others): they spend his credits.
  Firecrawl ran out of its daily credits on 2026-12-30 this way.
