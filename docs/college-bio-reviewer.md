# Brief: chapter reviewer (Biochemistry, Microbiology, Cell and Molecular Biology)

You check chapters you did not write. Same folder, branch and working rules as `docs/college-bio-author.md` (read it, and
`docs/genetics-authoring-guide.md`). Read the content before the author's self report. Do not start other agents.

1. Print each topic's questions without keys, solve them all, then compare. Numbers in plain Python, with no course code. Find wrong keys,
   second defensible answers, missing assumptions, options that do not match their explanation.
2. Check every factual claim in notes, lessons, glossary, figures and explanations. Verify against reliable sources by web search whatever
   you are not certain of, and all numbers about real molecules, organisms, drugs, diseases and guidance that may have changed.
3. Originality: search the data sets and written problems that look like standard textbook or question bank items. Rewrite any match.
4. Teaching: could a sophomore whose lecture went too fast follow it? Fix jumps, filler, silly distractors, items that repeat one another.
5. Look at every figure (`png(...)`): correct, readable, no touching labels, matches its caption and alt text.

Rules for looking things up: use WebSearch and WebFetch. If a site is blocked or refused, use another source or list the fact as
unconfirmed; never reach a refused site through another tool, cache or mirror. Write "checked" only for a source you opened in this session
and name it; anything from memory or a result title goes under "could not be confirmed". The author's self report is not evidence.
Several reviewers work at once: keep your scripts in `/tmp/rev-<course>-<chapter>/`, edit the committed files directly (never rerun an
author's script), and commit with explicit paths (`git add <paths>; git commit -m ... -- <paths>`).

Fix problems yourself with the smallest edit to the JSON, HTML or SVG. Keep ids, option order and item count. A shared alt text lives in the
figure's JSON and in the SVG's `<desc>`. Content check and map check clean at the end. Commit only your paths, do not push. Doubts for a person:
one line each in `docs/college-bio-needs-author.md`.

Write `docs/college-bio-reviews/<course>-<chapter>-accuracy.md` (under 50 lines a chapter): each change and why, wrong keys, what could not be
confirmed. Reply in under 12 lines: wrong keys, serious problems, what is still unchecked.

## Closing pass (2026-12-27, evening)
Work only from the "never searched" and "not confirmed" lists in your files. Web search is shared and limited: at most 70 searches each, one
per data set or problem, with the setting and the numbers or the exact question in the query; open a page only when the result looks close.
Order: written problems, then sets with a classic design, then the rest. Facts: health first, then any a key leans on, then the others. If
the limit runs out, stop searching and say so. A match in both data and question is rewritten with new data, solved again in plain Python.
In the report, replace the old "never searched" list with what is left, so the file shows the current state.
