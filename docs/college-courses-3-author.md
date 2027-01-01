# Brief: chapter author (General Biology, Biostatistics, Human Physiology, Ecology, Immunology)

Everything in `docs/college-bio-author.md` applies (format, counts, checks, commits, traps, report), and "Learned from the first chapters" in
`docs/college-science-author.md`, with these changes. Branch `claude/college-courses-3`. Self reports: `docs/college-courses-3-reviews/<key>-<chapter>-self.md`.
Doubts for a person: `docs/college-courses-3-needs-author.md`. Scripts live in `/tmp/<key>/`. Never use another course's ids.

| Course | Topic(...) | Recipes: header of | Reader |
|---|---|---|---|
| General Biology | `Topic('generalbiology','gbi',chapter,id)` | `generalbiology/assets/gbi-calc.js` | a first year student; no college biology or chemistry is assumed |
| Biostatistics | `Topic('biostatistics','bst',chapter,id)` | `biostatistics/assets/bst-calc.js` | a biology or pre-health student with algebra; no statistics, no calculus |
| Human Physiology | `Topic('humanphysiology','hph',chapter,id)` | `humanphysiology/assets/hph-calc.js` | intro biology, some chemistry |
| Ecology | `Topic('ecology','eco',chapter,id)` | `ecology/assets/eco-calc.js` | intro biology, algebra |
| Immunology | `Topic('immunology','imm',chapter,id)` | `immunology/assets/imm-calc.js` | intro biology, some genetics and cell biology |

**General, not one college's course** (owner, 2026-12-28). Where classes differ in a definition, symbol, cutoff or method, teach the most common one and
name the other in one line, so no student is marked wrong for what their own class teaches. Never say "your exam" or "in this course you must".
Write in order, building up: a topic uses only earlier ones, and a needed earlier topic is named ("from Diffusion") once, so a student who starts there can go back.

**Not a copy of what the site has.** AP® Biology, AP® Statistics, A&P, Genetics, Evolution, Cell and Molecular Biology, Microbiology and
Biochemistry overlap with these. You may read them for facts and notation. Never copy or lightly reword a sentence, question, data set, figure or
worked problem: Google and students see both. Different settings, organisms, numbers and examples.

By course:
- General Biology: a concrete living thing first. Name kingdoms and groups by current classification and say what changed where books differ.
- Biostatistics: real sounding biology and health data, marked invented unless sourced. Every test: question, design, conditions, statistic, p, conclusion in the
  words of the study, and what it does not show. Never "accept the null", never p as the chance the null is true. Software output is shown as a plain
  table, any program. Say which formula (Welch or pooled, quartile rule) and accept both answers where a class could use either.
- Human Physiology: every mechanism as a chain of cause and effect, with a graph where one exists. Normal values are typical adult values, with units.
  Patients are invented. No medical, diet, training or drug advice.
- Ecology: field studies named with source and date. Define each symbol with its unit. Climate and extinction figures dated and sourced. Policy neutral.
- Immunology: cell, receptor, ligand, signal, result, place, time. Current names (CD numbers, cytokines). Vaccine facts from CDC or WHO, dated. Pathogens at
  the level of a general college course: how immunity meets them, never how a microbe could be changed to escape it.

Notes added while building: `R('t1', ..., pick='p.two')` picks one result. Biostatistics chapter 8 owns "critical value", "test statistic", "null distribution" and "one-sided
confidence bound"; the z-test for a mean with a known σ is in significance-critical-values. A written unit such as "bpm" that the grader refuses is a one line fix in `normUnit`.

**Web pages:** the owner allows reading any page the five courses need (2026-12-29). Some addresses still make the app ask him, and he is asleep, so open with WebFetch only an address that came
out of your own WebSearch, exactly as returned; never one you recall or build. If a page is refused, use another source or list the fact as not confirmed. Use no other web tool.
**Own folder:** work in `/tmp/<key>/<chapter>/`; the course folder is shared and scripts there were overwritten.
**Terms:** before `concepts(...)`, read the map's concepts of the whole course: a term already claimed is used, never claimed twice, and a term a later topic owns gets plain words instead.
A common word the reader knows from daily life (hormone names used as examples, "patient") may go in `everydayWords`; say so in the report. Superscripts in centered SVG text: place them as separate text.
