# Immunology, mucosal-immunity (chapter 13): review (2026-12-29)

68 questions and the two written problems solved without the key, then compared. Every numeric key recomputed in plain Python and read against the arithmetic in its
explanation. **Wrong keys: none.** No web tool was used tonight, so nothing was looked up.

## Changed
- `gut-microbiota-immunity` s3 was the same data set as Microbiology `human-microbiome` s1: the same 2013 trial, the same three arms and the same 13 of 16, 4 of 13,
  3 of 13, and three of its four items matched Microbiology's items (the percentage cured, what the third group is for, why the antibiotic is followed by a relapse).
  It is now an invented trial, labelled so: capsules of donor microbes (38 of 45 well at 8 weeks), empty capsules (18 of 44), a longer antibiotic course (17 of 43),
  with a fourth column for the kinds of bacteria at week 4. New keys: 84%; the empty capsules are the control for the capsule and the course before it; the conclusion
  that goes too far is still the jump to other gut illnesses, and one distractor now reads off the new column. Ids, item count and key positions are unchanged. The
  real trial stays in the notes, where it is cited and used for a different calculation (how many have to be treated for one more cure).
- `gut-microbiota-immunity` 15 was Microbiology `human-microbiome` 15 almost word for word (38 trillion bacteria, 30 trillion human cells, 38/30). It now asks for the
  rise in Th17 cells in a gut wall of 600,000 helper T cells, from 1% to 12%: 66,000 more cells. The 2016 estimate stays in the notes.
- Figure `oral-tolerance-route`: the word "Treg" sat inside the cell and ran under the arrowhead. It is now beside the cell, clear of both arrows.

## Figures
All eight looked at as PNGs. Correct, readable, matching caption and alt text after the one fix. `secretory-iga-three-jobs` and `mucosal-lymphoid-tissue-patch` are
drawings, not boxes of text, and the numbers in `gut-microbiota-immunity-resistance` (one intruder, then many, then held down) match the notes.

## Compared with our own courses
`python3 scripts/college_overlap.py immunology mucosal-immunity` after the rewrites leaves only stock question wording and mistake lines. Microbiology `human-microbiome`
is the course this chapter comes closest to; the germ-free table in s1 (patches, IgA plasma cells, Th17 cells, marrow B cells) is a different measurement set from
Microbiology's fiber and short-chain fatty acid table, and `secretory-iga` s2 (polio drops against the shot) has no counterpart on the site. A&P and General Biology have
no mucosal set at this depth.

## Generality
Named in a line where classes differ: the Peyer's patch count ("about 250 by a classic count from 1965"), the 30 square meters as a 2014 estimate, one intraepithelial
lymphocyte per 5 to 10 lining cells, 1 in 400 to 500 for selective IgA deficiency with the note that it differs by population, and the mouse findings (segmented
filamentous bacteria, B-1 cells) marked as mouse findings. No key marks as wrong a figure another college teaches.

## Needs a source (for the pass with web)
1. The celiac numbers in `oral-tolerance`: 95% DQ2 and nearly all the rest DQ8, roughly a third of people of European ancestry carrying one, about 1 in 100 affected.
   Three keys and the written problem lean on them.
2. IgA at 66 mg/kg a day, more than all other classes together (`secretory-iga` 16 is this calculation).
3. That the United States has used only the injected polio vaccine since 2000, and that the oral one gives intestinal immunity the injected one does not.
4. The 2013 trial numbers and the 2022 and 2023 approvals of donor-microbe products, now only in the notes.
5. About 70% of the body's antibody-secreting cells in the gut; the 30 square meters; the Peyer's patch count.
6. Oral tolerance described in guinea pigs in 1911; APRIL and BAFF in switching without T cells; butyrate and regulatory T cells.

## Lookalike search still to do
1. `oral-tolerance` s1 (drink first, inject later, with the mesenteric nodes removed) — the classic feeding design.
2. `gut-microbiota-immunity` s2 (one bacterium at a time into germ-free mice, Th17 against regulatory cells) — shaped like the 2009 work.
3. `secretory-iga` s2 (drops or a shot, then a test dose and shedding) — the pattern of published polio trials.
4. `mucosal-lymphoid-tissue` s1 (beads over a patch, mice without M cells) and s2 (marked cells by place and day).
5. `oral-tolerance` s2 (6,000 adults screened, HLA type and biopsy) and s3 (one peptide before and after the enzyme).
6. `frq-two-vaccines-one-virus` and `frq-a-boy-who-cannot-gain-weight`.

## Not checked
No fact was verified against a source tonight. `check-immunology-content.mjs --topic <id>` is clean for all four topics and `check-immunology-map.mjs` reports nothing
used before it is taught.
