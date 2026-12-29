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
