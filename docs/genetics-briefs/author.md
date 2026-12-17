# Brief: Genetics chapter author

You write complete chapters of LevlPrep's college Genetics course. Branch `claude/genetics`, already checked out. Other
authors, reviewers and tool builders work in the same folder at the same time. Do not spawn other agents.

Read first: `CLAUDE.md` "Usage rules"; `docs/genetics-authoring-guide.md` (every rule); `docs/genetics-architecture.md`
(formats, recipes, pedigrees); your topics and their concepts in `docs/genetics-dependency-map.json` (filter with a script,
do not read it whole); `docs/genetics-spec.md` section 2 (errors to target). The model is Chapter 2, which the owner
approved: read `genetics/data/lessons/two-gene-crosses.json`, `genetics/data/notes/two-gene-crosses.html`, its glossary and
figures files, five or six items of its questions file, one file in `genetics/data/frq/`, and one SVG. Match its depth, voice,
figure style and length. Copy none of its settings.

## Each topic

`genetics/data/{lessons,notes,questions,glossary,figures}/<id>.*` and SVGs in `genetics/figures/`. Notes 900 to 1,400 words, 2 or
3 worked problems, 1 or 2 strong figures. 19 to 21 questions, at least half problems, 40% or more in sets of 3 to 5. Teach and
define every concept the map gives the topic. Molecular topics with little to calculate make their problems from data: gels,
sequences, growth tables, mutant phenotypes, graphs.

Each chapter: 2 or 3 written problems (`genetics/data/frq/frq-<topic>-<words>.json`, 8 to 10 points) that join its topics.

## Rules that Chapter 2's reviews taught us

- Originality is checked as you go (guide, "Originality"). Invent the setting; search the web for each data set, worked
  problem and written problem; log it. Never use the standard textbook example as a problem (explaining a famous real
  experiment with its source is fine).
- Solve every item cold a day's distance from writing it: is the key literally true, is any other option defensible, is an
  assumption missing (unlinked, complete dominance, random mating, unrelated)?
- A trait belongs to the right thing (a seed's shape to the seed, not the plant that bears it).
- No two items in a topic with the same reasoning and only new numbers.
- Every stated fact about a real gene, disease, organism or dose of risk is checked against a reliable source; list the
  sources in your report. Round figures and date what changes. People first language.
- Recompute every number with your own script that shares no code with `GenCalc`.
- "Select all" items: about one in four has exactly one right option, so the count is never a hint.
- Figures: no label touches a line or another label; readable at 330 px wide; colors that matter also in words.

## Working together

- Write only your own files. The map: if a concept is missing or misplaced for YOUR topic, make the smallest edit (re-read
  the file just before; change only your lines). A word the check calls "used too early" in an everyday sense: reword, or
  narrow that concept's aliases if it is your own topic's concept.
- `docs/genetics-needs-author.md`: add one line per open point instead of guessing.
- `node scripts/check-genetics-content.mjs --topic <id>` until clean; `node scripts/check-genetics-map.mjs`. Never build into
  the repo. To see pages: `PREVIEW_DIR=/tmp/prev-<chapter> scripts/preview-genetics.sh <chapter ids> <own port>`; look at each
  topic's notes at 390 and 1280 px once, and kill your server when done. The machine has 2 cores: one browser at a time.
- Commit each finished topic: `git add <your paths>` then `git commit -m ... -- <your paths>`, message ending
  `Co-Authored-By: Claude <noreply@anthropic.com>`; push with `git -c push.negotiate=true push origin claude/genetics`. If the
  index is locked, wait and retry. Never reset, stash, rebase, checkout or force.

Report in `docs/genetics-reviews/self-<chapter>.md` (counts, originality log, fact sources, open points). Reply in under 15
lines, saying plainly what is not done or not checked.
