# Biostatistics Chapter 11, categorical-tests: accuracy review (2026-12-29, no web)

All 136 items were solved without the key first, then compared. No wrong key. Every number in the questions, notes, lessons, figures and both written
problems was worked out again in SciPy and plain Python, outside the course code.

## Changed
- `chi-square-goodness-of-fit-17`: the question gave chi-square = 23.2. The data give 3.6 + 0 + 21.6 = 25.2. Corrected (the key was not affected).
- `simpson-mantel-haenszel-17`: two hospitals, "A is better in each group but worse overall", is the standard textbook example. Rewritten with two bird
  rescue centers. The question now says which birds are released less often. The old one left that for the student to assume.
- `chi-square-goodness-of-fit` notes: "leans to the right" is now "has a long right tail" (it could be read as left skew). One slip shared a sentence
  word for word with General Biology `probability-chi-square`: reworded.
- `contingency-chi-square` glossary, test of independence: close to our AP® Statistics entry, reworded.
- Notes of `two-proportions` and `contingency-chi-square`: "lots decided" reads as "many decided". Now "chance decided". One awkward sentence rewritten.
- Figure `contingency-expected-counts`: a shaded box ran into the right edge, narrowed. Figure `fisher-exact-dogs`: missing period in the alt text and `<desc>`.
- Two terms of the logistic regression chapter were used early ("log odds ratio" in a table, "adjusted odds ratio" in an explanation): replaced. The map check
  let them pass. A separate script over notes, lessons, questions and glossary found no others.

## Generality: nothing correct in another class is marked wrong
Checked: pooled or unpooled standard error, 5 or 10 as the smallest count, Yates's correction, independence or homogeneity, the two ways of a two-sided
Fisher p, plain, corrected or exact McNemar, Mantel-Haenszel with or without 0.5. Each is named in the notes, and each question that depends on it says which one to use.

## Overlap with our own courses
Sentences of all eight topics were compared by script with the notes, lessons, glossaries, questions and written problems of every course, and settings by word search.
Beyond formulas, only the two sentences above matched. No shared data set was found.

## Figures
All 11 looked at at phone width. Labels, numbers, captions and alt texts agree.

## Needs a source (from memory, believed right)
1. Berkeley admissions 1973: a higher share of men admitted overall, most of the gap gone by department, women applied more to selective departments
   (Bickel, Hammel, O'Connell, Science 1975).
2. Cochran's rule (at most 20% below 5, none below 1), and the exact McNemar test below about 25 discordant pairs.
3. "Most programs" add up the tables no more likely than the observed one for a two-sided Fisher p.

## Lookalike search still to do (nothing was searched tonight)
1. Both written problems: beetles by color and forest (42/18, 30/50, 28/32); pond water and a gut parasite in dogs (12/48, 14/126, 63/77, 18/42).
2. `simpson-mantel-haenszel` notes: fenced saplings, ridge and valley; set 1, rose cuttings.
3. `fitting-count-models` notes: 100 leaves with galls (41, 27, 16, 9, 4, 2, 1); set 1, guppies 168, 74, 55, 23.
4. `contingency-chi-square` notes: three painkillers and nausea (48/22/10, 36/28/16, 30/26/24).
5. `mcnemar-paired-counts` notes: two skin tapes (14, 6, 17, 53).
6. `fisher-small-counts` set 1: frogs in a bacterial bath (1 of 9, 6 of 8).

## Not checked
No page was opened and nothing was searched. The pages were not looked at in a browser.
