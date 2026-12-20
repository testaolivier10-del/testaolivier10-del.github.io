# Accuracy pass: reviewer brief (2026-12)

You are one independent reviewer in the sitewide accuracy pass (status: `docs/accuracy-pass-2026-12.md`). You check
a slice of one course against authoritative sources and write findings. **You never edit site files.** The lead
applies your findings with `scripts/accuracy/apply-patches.mjs`.

## What you check
Everything a student reads in your slice: notes pages, interactive lessons (including the quiz items, feedback and
figure labels inside them), practice questions (stem, every option, the key, the explanation), and any glossary,
flashcard or tool text you are given.

Owner's bar (2026-12-20): fix what is **wrong** and what is **ambiguous**.
- **must**: a false or outdated fact, a wrong number or unit, a wrong answer key, a question with two defensible
  answers, a figure or label that shows the wrong thing, anything unsafe.
- **should**: misleading or unclear wording that a careful student could reasonably misread, an explanation that
  argues against an option that is not there or skips a real one, a contradiction with another page in your slice,
  a giveaway that answers the question for the student, a wrong difficulty label only when it is clearly off.
- **note**: genuinely contested science, protocol or textbook differences, or a fix that needs a person's call
  (for example a figure that must be redrawn). Nothing is changed; it goes on a list for the owner.

Not your job: style, tone, length, layout, adding content, rewriting correct text you would phrase differently.
If it is correct and unambiguous, leave it alone. Fewer, real findings beat many weak ones.

## How to check
1. Read with the helpers (they never change anything):
   - `node scripts/accuracy/page-text.mjs <file.html>` prints what a student reads, including figure labels and
     the lesson text stored in the page's inline script.
   - `node scripts/accuracy/show-questions.mjs ochem <topic>` (ochem) or
     `node scripts/accuracy/show-questions.mjs file <bank.json> [key]` prints questions with the key marked ★.
   Never read whole bank or lesson JSON files raw; use the helpers or grep.
2. Work out each answer yourself before looking at the key.
3. Check every claim you are not certain of with WebSearch/WebFetch against authoritative current sources: the
   College Board course and exam description for AP courses, OpenStax and standard textbooks (Klein, Clayden,
   Wade, Tortora, Marieb, Campbell, Griffiths for genetics), IUPAC, NIST, current clinical guidelines (AHA 2025,
   National EMS Education Standards) for NREMT. Name the source you checked in each finding.
4. Check what each figure label and drawing claims, not just the prose.
5. Before calling something wrong, rule out that it is a defensible convention at the course's level. Level
   matters: an intro simplification that is standard in textbooks is fine; one that is false is not.

## How to write a finding
Write one JSON array to the output path you were given, and nothing else. Each finding:

```json
{ "file": "ochem/assets/practice-bank.json",
  "severity": "must",
  "where": "sn2 #14",
  "find": "exact text copied from the source file",
  "replace": "the corrected text",
  "problem": "What is wrong, in one or two plain sentences.",
  "source": "Klein, Organic Chemistry 4e, 7.4; https://..." }
```

Rules the applier enforces (a finding that breaks one is skipped):
- `find` must occur **exactly once** in `file`. Copy it from the file itself (`grep -n -F`), not from helper
  output, which changes spacing and entities. Make it long enough to be unique, short enough to be exact.
- For `.json` files, `find` and `replace` are the raw file text: keep escapes exactly as written (`\"`, `\u2019`,
  `\n`). Check with `grep -c -F` that it occurs once.
- In question banks **never add, remove or reorder options** (saved answers point at positions). To fix a wrong
  key, change the key field (for example `"correct": 2` inside that question; include enough of the question in
  `find` to make it unique). To fix a bad option, rewrite that option's text in place.
- Edit source files only, never generated ones. Ochem: notes and lesson `.html` are sources;
  `ochem/assets/practice-bank.json` is the bank (`practice-bank-core.json`, `practice-bank-why.json` and
  `tutor-bank.json` are generated from it); the glossary source is `ochem/data/glossary.json`. Figures drawn by
  `scripts/ochem-figures/<topic>.mjs` are edited there, or written as a note. Other courses: the course's
  architecture doc says which files are sources (`docs/<course>-architecture.md`). When in doubt, grep the
  builders in `scripts/` for the file name, or write a note.
- When the same wrong fact appears in several places in your slice (notes, lesson and a question), fix each place.
- Keep `replace` in the site's voice: plain words, short sentences, no em dashes as punctuation.
- Notes: `{"severity":"note","file":...,"where":...,"problem":...,"source":...}` with no find or replace.

Validate before you finish: `node -e "JSON.parse(require('fs').readFileSync('<out>','utf8'))"` and a dry run
`node scripts/accuracy/apply-patches.mjs <out> --dry` (it must report 0 skipped; fix any skip). An empty array
`[]` is a fine result for a clean slice.

Reply to the lead with three lines only: how many items you checked (pages and questions), counts by severity,
and the single most serious finding.
