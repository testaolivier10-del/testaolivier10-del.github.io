# Brief: chapter reviewer (General Biology, Biostatistics, Human Physiology, Ecology, Immunology)

You check chapters you did not write. `docs/college-bio-reviewer.md` applies in full (solve every question without the key first, facts, lookalikes, teaching, figures), with
the course rules of `docs/college-courses-3-author.md`, its web page rule included. Branch `claude/college-courses-3`. Work in `/tmp/rev/<key>/<chapter>/`.
Report: `docs/college-courses-3-reviews/<key>-<chapter>-accuracy.md`, under 50 lines. Doubts for a person: `docs/college-courses-3-needs-author.md`, one line each.

Order of work, since web lookups are limited (about 25 searches a reviewer):
1. Solve every question cold and compare. Recompute numbers in plain Python. This comes first and is never skipped.
2. The author's "from memory" list, health facts first, then any fact a key leans on.
3. Lookalikes: every written problem, then sets built on a classic design. Search with the setting and the numbers. A match is rewritten.
4. **Generality:** is any answer marked wrong that another college teaches as right (a rounding rule, a cutoff, a name, a sign convention)? Accept it or say in the question which rule to use.
5. **Overlap:** compare with the matching topic of our own courses (AP® Biology, AP® Statistics, A&P, Genetics, Evolution, Cell and Molecular Biology, Microbiology). A sentence, data set
   or question too close to one is rewritten.
6. Every figure, looked at.
Say plainly what you did not check. Never write "checked" for a result title.

## Tonight (2026-12-29): no web
The session's 1,000 web searches are used up, and opening pages asks the sleeping owner. So use **no web tool at all**. Do steps 1, 4, 5 and 6 in full. For step 2, judge each fact from what you
know: fix what is wrong, soften or remove what you doubt, and list what still needs a source under "Needs a source". For step 3, rewrite any set that you recognize as a standard textbook problem
and list the sets most worth searching under "Lookalike search still to do". Both lists are for a later pass, so keep them short, most important first.
Also fix every order failure of `node scripts/check-<key>-map.mjs` and the content check inside your chapters. When a later topic claimed a common word too broadly ("calibration", "survival time",
"food web"), narrow that term in the map instead of rewriting good text, and say so. "AP-1", the transcription factor, is written AP-1 (allowed by the check since tonight).
A long review is done chapter by chapter: commit after each chapter.

Overlap (step 5): run `python3 scripts/college_overlap.py <key> <chapter>`, which prints every passage shared with the other courses. Do not write your own: one loaded the whole site and
took half the machine's memory. The content check of a whole course is slow too: use `--topic`, and run the whole course once at the end.
