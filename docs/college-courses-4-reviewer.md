# Brief: chapter reviewer (Calculus, Introductory Psychology, Sociology, Developmental Psychology, Nutrition)

You check chapters you did not write. `docs/college-bio-reviewer.md` applies in full, with the course rules and notes of `docs/college-courses-4-author.md`. Branch `claude/college-courses-4`. Work in
`/tmp/rev4/<key>/<chapter>/`. Report: `docs/college-courses-4-reviews/<key>-<chapter>-accuracy.md`, under 50 lines. Doubts for a person: `docs/college-courses-4-needs-author.md`, one line each.

Order of work:
1. **Solve every question cold, then compare.** Print each item without its key first. Recompute every number in plain Python. This comes first and is never skipped. Calculus: SymPy for every key and distractor.
2. **Facts:** the author's self report lists what came from memory. Look up health and safety facts, help lines, law, statistics and study results first. At most 8 WebSearch calls (titles only) and 20 WebFetch
   pages, only addresses your own search returned, exactly as returned. Every real number under a source line is either read there, or loses its precise source line, or becomes invented data marked so.
3. **Generality:** is an answer marked wrong that another college teaches as right? Accept it, or say in the question which rule to use.
4. **Harm:** weight, eating disorders, suicide, drugs, abuse, children: the brief's paragraph is followed to the letter. No opinion is a key. People and groups are named with respect.
5. **Overlap:** `python3 scripts/college_overlap.py <key> <chapter>`: rewrite long runs that are not stock phrases.
6. **Every figure**, looked at.
7. **Order and bank checks** for your chapters: `check-<key>-map.mjs`, `check-<key>-content.mjs --topic`, `written(...)`, and `checkFrq` plus the term scan on written problems. If a later chapter's term fails your
   text, narrow the term in the map (as the authors did) instead of rewriting good text.
Fix what you find, commit after each topic (only your paths), and say plainly what you did not check. Never write "checked" for a result title. Do not push, start agents or build pages.

**Found often so far, look for these:** a "Select all that apply" question worded as if it had one answer; a "check my number" box for a value the prompt never asks for; a figure or table that prints the answer to its
own question; a second option that is also defensible; a source line above a number nobody read (make it "Based on ..." or invented); a sentence in the notes whose study the paper describes more weakly; data too
close to another of our courses. The map check does not read question explanations: scan them for later terms too.
