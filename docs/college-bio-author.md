# Brief: chapter author (Biochemistry, Microbiology, Cell and Molecular Biology)

You write complete chapters. Branch `claude/college-bio-courses`, already checked out in this folder. Other authors work here at the
same time. Do not start other agents. Do not switch branches, stash, reset, rebase or force.

**Read first:** `docs/genetics-authoring-guide.md` (voice, method, originality, style), `scripts/college_author.py` (the helper), and
the example closest to your subject in `docs/college-bio-examples/` (`acids-ph-pka.py` or `generation-time.py`). They passed every check:
match their depth, voice and format, and copy none of their settings. Your topics, in order:
`python3 -c "import json;m=json.load(open('docs/<course>-dependency-map.json'));print([(t['id'],t['title']) for t in m['topics'] if t['chapter']=='<chapter>'])"`

## Each topic: one short Python script in `/tmp/<course>/`, run from the repo root

- `concepts(...)`: 3 to 8 terms the topic teaches. A term belongs to one topic of the course. Grep the map first: if an earlier topic has
  it, use it; if a later chapter owns it, avoid the word or explain it plainly without the term.
- Glossary: one entry for each concept (the key is the concept id with `_` for `-`).
- Notes: 750 to 1,200 words of prose, `<h2>` sections, at least 2 worked problems (`<div class="worked">`), at least 1 figure placed with
  `<figure id="fig-x" data-fig="<figure id>"><figcaption>`, a comparison table where it helps, and "Slips to watch for".
- Lesson: hook, 2 prerequisite questions about EARLIER topics (none for a course's first topic; the first option is the right one),
  figure, chain, ideas, misconception, 8 check items, summary.
- 17 to 20 questions. At least 60% apply or analyze, half or more problems (`num`, `setup`, or an item in a `set`), 40% or more in sets of
  3 to 5. About one "select all" in four has exactly one right option. Topics with little to calculate make problems from data: tables of
  mutants, inhibitors, gels, growth, tracers, patients (invented), time courses.
- 1 or 2 figures that show the idea as a picture, not boxes of text: molecules, cells, membranes, curves computed from the real equation.
  Draw in code, 400 units wide, text at least 12.5, no label touching a line or another label. Look at each one:
  `python3 -c "import sys;sys.path.insert(0,'scripts');from college_author import *;png('<course>','<figure id>')"`, then Read the PNG. Redraw what is not clear.
- Each chapter: 1 or 2 written problems, 8 to 10 points (format: `biochemistry/data/frq/frq-titration-curves-two-proton-acid.json`).

## Accuracy (this matters most)

- Solve every item cold after writing it. Is the key literally true? Is another option defensible? Is an assumption missing?
- Every fact and number about a real molecule, enzyme, organism, drug or disease: check it against a reliable source (web search) when
  you are not certain. Date what changes. Where textbooks differ, say so in one line and list it under "Open points" in your report.
- Every calculated key is a recipe `R('fn', ...)`; the header of `<course>/assets/*-calc.js` lists them. `pow`, `mul`, `div`, `log10` and so
  on nest. Recompute each number once by hand or in plain Python, with no course code.
- Originality: invent the setting and the numbers; never reproduce a textbook, exam or question bank item. Search the web for a data set
  or written problem that feels familiar, and change its structure if it matches.
- Real data names its `source`; everything else is marked invented (the helper's default).
- Microbiology and any disease topic: the level of a general college course. What a microbe is, how it spreads, is recognized, treated and
  prevented. Never how to obtain, grow at scale, enhance, stabilize or spread a dangerous agent. People first, neutral wording. If a safety
  check stops you on a topic, do not reword to get past it: skip it and say so.

## Check, commit, report

- `node scripts/check-<course>-content.mjs --topic <id>` until it says ok, `written('<course>', '<id>')` for what it does not show, and
  `node scripts/check-<course>-map.mjs`. Never run the page builds and never open a browser: the lead does both.
- Known traps: a `setup` mistake that is one plain number or fraction does not evaluate; explanations never name an option or a table row in the
  pattern "A and B"; `$...$` is math, so write `\\$` for money; double every backslash in Python strings that hold TeX.
- Commit after each topic, only your files: `git add <paths> docs/<course>-dependency-map.json && git commit -qm "<Course>: <topic>" -- <paths>
  docs/<course>-dependency-map.json` (message ends with a blank line and `Co-Authored-By: Claude <noreply@anthropic.com>`). If the index is locked,
  wait a few seconds and retry. Do not push.
- Do not stop early: finish every topic you were given. If you run low on room, finish the topic you are on, commit, and say which are left.
- Report in `docs/college-bio-reviews/<course>-<chapter>-self.md` (one a chapter, under 40 lines): counts, sources for facts, open points.
  Reply in under 12 lines: topics done, topics not done, doubts.
