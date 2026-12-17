# Worked problems given their own data (2026-12-16)

The job: in several topics the notes' worked problem used the same data as a practice item in the same topic, so the
item was partly solved on the notes page. Same approach as the "Follow-up" section of `docs/genetics-reviews/ch11-accuracy.md`:
change the notes, keep the method and the teaching point, recompute every number with a script that shares no code
with `GenCalc` (`/tmp/notesdata/verify.mjs`, kept out of the repo), and leave the practice sets alone unless changing
one item is clearly easier.

Branch `claude/genetics-notes-data`. Eight topics changed; the questions were left untouched except one chi-square item.

## Confirmed and changed

| Topic | The overlap | Now |
|---|---|---|
| `chi-square-crosses` | the notes' opening and its "why so careful" line used 290 and 110 against an expected 300 and 100, which is `chi-square-crosses-s1` exactly; `gen-chi-square-crosses-1` asks for that expected count and `-4` for that conclusion | 185 and 55 against an expected 180 and 60, and 160 and 80 as the poor fit; the "they also fit" line now reads 3.4 : 1. The lesson hook carried the same two counts and follows |
| `chi-square-crosses` (one item) | the notes' Mendel table prints (O − E)²/E for all four classes, and `gen-chi-square-crosses-18` asked for the wrinkled green one, 0.22 | the item now gives its own class, 48 observed where 55.5 were expected, 1.01. Mendel's counts stay in the notes, which the brief allows; changing the one item was far cheaper than rewriting the course's anchor worked problem |
| `two-gene-crosses` | worked problem 1 grew 160 offspring of <i>Aa Dd</i> × <i>aa Dd</i> and answered 60 tall with green stems; `gen-two-gene-crosses-13` asks for tall with green stems from a different cross and the answer is also 60 | 360 offspring, so 3/8 × 360 = 135 |
| `three-point-crosses` | worked problem 3 predicted eight classes from a map of 10 and 20 cM with 1,000 offspring and printed "<i>A B C</i> 10, <i>a b c</i> 10"; `gen-three-point-crosses-14` uses the same map and total and its answer is 10 | 12 and 25 cM with 1,200 offspring: 0.66, 0.09, 0.22, 0.03, so 396, 54, 132 and 18 a class. The slip bullet that quoted 0.10 × 0.80 follows |
| `interference` | worked problem 2 used the same 10 and 20 cM map with 1,000 offspring and said the doubles with no interference are 20, which hands over the same item | 5 and 25 cM, interference 0.5, 1,600 offspring: 10 doubles, singles 70 and 390, parentals 1,130. The "compare with zero interference" line (20, 60, 380, 1,140) and the outer-genes paragraph (460 of 1,600, 28.75%, against 27.5% and the full 30%) follow |
| `epistasis` | the running example was 320 F<sub>2</sub> poppies at 181 / 59 / 80, and `epistasis-s1` is 320 F<sub>2</sub> snails at 183 / 57 / 80 with the same pathway; worked problem 1 was 259 green and 61 purple of 320 against `gen-epistasis-15`'s 261 white and 59 blue of 320, same 13 : 3, same blocker, same white F<sub>1</sub> clue | running example 240 plants at 136 / 43 / 61 (one part 15); worked problem 1 is 400 F<sub>2</sub> at 322 green and 78 purple (one part 25, and 3 : 1 would be 300 to 100) |
| `dosage-compensation` | worked problem 1 read 1.0 / 1.0 / 1.0, 1.0 / 1.4 / 1.8 and 1.0 / 2.0 / 3.0, which is `dosage-compensation-s2`'s genes K, L and M with 0.4 in place of 0.3; `gen-dosage-compensation-5`, `-6` and `-8` are read off it | genes <i>P</i>, <i>Q</i> and <i>R</i> on a percent scale: 100 / 100 / 100, 100 / 160 / 220 and 100 / 200 / 300, so the partial escape is 60% |
| `binomial-probability` | worked problem 2 was "at least two of four" at p = 1/4 and worked 81/256, then 108/256, then 67/256; `gen-binomial-probability-6` asks exactly that and `-4` asks for the 108/256 step. The bar chart showed the same four-children distribution, so it gave `-4` (42.2%) and `-6` (26.2%) as well | a pod of six seeds: 729/4096, 1458/4096, then 1909/4096, about 0.47. The chart is now families of six (17.8, 35.6, 29.7, 13.2, 3.3, 0.4 and 0.0 percent), redrawn with my own script, and the paragraph under it was reworded (a 3 : 1 split of six would be 1.5 affected, which no family can have) |
| `interrupted-mating` | worked problem 1 read <i>dap</i> 6, <i>mot</i> 17, <i>rib</i> 24, <i>sul</i> 41 and subtracted to 11, 7 and 17; `gen-interrupted-mating-1`'s answer is 11 minutes | <i>dap</i> 5, <i>mot</i> 20, <i>rib</i> 27, <i>sul</i> 44, so 15, 7 and 17, with levels 78, 54, 35 and 13 percent. The entry-curve figure and its alt follow |

## Checked and left alone

- `testcrosses`. The guinea-pig worked problem is (1/2)<sup>6</sup> = 1/64 and the cat one (3/4)<sup>14</sup> = 0.018; the items use
  (1/2)<sup>4</sup>, (1/2)<sup>5</sup>, (3/4)<sup>10</sup> and (3/4)<sup>6</sup>. Same organisms and gene symbols, no shared data and no item answer on the page. 1/64 appears
  in one option's explanation for `gen-testcrosses-3`, not as its key.
- `interference` worked problem 1 (the buckwheat cross) and worked problem 3 (Haldane and Kosambi at 32% recombinants). The buckwheat
  cross is deliberately carried over from `three-point-crosses`, which is the topic's hook, and its coincidence of 0.60 and interference
  of 0.40 are a different calculation from `gen-interference-3` (region B, 0.08 and 0.25 of 1,500, 12 seen). The mapping-function problem
  uses 32% against the items' 35%, 40 cM and 30%.
- `two-point-mapping`. Worked problem 2 places a gene at 18 − 4 = 14 cM and `gen-two-point-mapping-6`'s answer is also 14 cM, from
  19 − 5 with its own data. A shared arithmetic result, not shared data.
- `lethal-alleles`, `linkage-recombination`, `rna-processing`, `linkage-tests-lod`, `cloning-pcr-sequencing`, `eukaryotic-regulation`:
  the sweep flagged shared round numbers (400, 300, 200, 100) in each; every one is a different calculation on different data. The last
  two were already given their own data in the Chapter 11 follow-up.
- `interrupted-mating` worked problem 2, `epistasis`'s running mechanism and the `binomial-probability` opening example: judgment calls,
  written up as three open points in `docs/genetics-needs-author.md` (`notes-data-interrupted-mating-strains`,
  `notes-data-epistasis-running-example`, `notes-data-binomial-coincidence`) rather than guessed at here.

## How the sweep was done

Every topic's worked problems (`<div class="worked">`) were stripped of tags and their numbers compared with the whole question file,
then with each item on its own, ignoring the stimulus, so that a number shared only through a stimulus did not hide a shared key. Topics
with two or more distinctive numbers in common were read in full, item by item; so were all seven topics the brief named. The eight above
are what survived reading. Mendel's counts, the critical-value table and standard constants were ignored, as the brief says.

## Checked afterwards

- Every new number recomputed by my own script, which shares no code with `GenCalc`: the chi-square fits (0.56 and 8.89 against 3.841),
  the 3/8 count, both eight-class predictions and their two checks, the interference split and its three outer-gene percentages, both
  epistasis part counts, the dosage arithmetic, the binomial terms and the full six-child distribution (it sums to 1), and the three
  entry-time gaps.
- Every practice item in the eight topics re-solved against the new notes. None of them is worked through on its notes page now, and no
  new notes sentence makes a second option defensible. Only `gen-chi-square-crosses-18` changed: its key is 1.01 and its three
  distractors are 1.17, 0.135 and 56.25, so one answer stands.
- `node scripts/check-genetics-content.mjs --check`: 65 topics, 1,295 items, 0 failing. `node scripts/check-genetics-map.mjs`: clean,
  130 pages and 1,475 questions. `node --test scripts/test/genetics-*.test.mjs`: 147 pass, 0 fail.
- The eight notes pages previewed at 390 and 1,280 px in light and dark (`PREVIEW_DIR=/tmp/prev-notes scripts/preview-genetics.sh ... 8261`):
  no sideways scroll, no console error, and every figure loads once it is scrolled into view (the first pass's "not loaded" lines were
  lazy loading). The two redrawn figures were looked at by eye at 1,280 light and 390 dark: labels fit, nothing overlaps, both read right.
- Word counts: 1,223, 1,172, 1,143, 934, 1,077, 1,122, 994 and 852, against 1,223, 1,172, 1,143, 932, 1,077, 1,097, 975 and 852 before.
  The two rises are the percent-scale sentence in `dosage-compensation` and the 1.5-affected sentence in `binomial-probability`; nothing
  needed cutting.

## Originality

Searched by organism, numbers and task, each as its own search; the tool returns titles and snippets, so "no match" means nothing close
surfaced.

| New data | What came back | Action |
|---|---|---|
| pepper 13 : 3, 322 green and 78 purple of 400 | nothing | kept |
| three-point prediction from a 12 and 25 cM map, 1,200 offspring | only centimeter (not centimorgan) results | kept |
| poppy 9 : 3 : 4, 136 / 43 / 61 of 240 | textbook explanations of the 9 : 3 : 4 ratio, no problem with these counts | kept; the ratio itself is standard |
| "at least two" of six seeds at p = 1/4, 1909/4096 | a Springer problem book computes (3/4)<sup>6</sup> = 17.8% in passing | kept: that is one generic term, not a problem with our setup, and the guide allows generic forms. The figure shows the same 17.8% for the same reason |
| three X-linked genes at 100 / 160 / 220 and 100 / 200 / 300 | research papers on escape from X inactivation only | kept |
| interrupted mating, <i>dap</i> 5, <i>mot</i> 20, <i>rib</i> 27, <i>sul</i> 44 | nothing | kept (the gene names are the published set's; only the times changed) |
| interference from a 5 and 25 cM map at 0.5, 1,600 offspring | nothing | kept |
| tomato <i>Aa Dd</i> × <i>aa Dd</i>, 360 offspring | nothing | kept |
| 185 purple and 55 white of 240 against 3 : 1 | not searched: a bare 3 : 1 count is a generic form | kept |

## Could not be checked

- Printed problem sets. The searches reach what is on the web; a problem that exists only inside a textbook would not have surfaced.
- The map check ran against the repository, not a built preview, so it scanned the authored notes rather than the rendered prose. The
  content check and the build both ran clean on the same files, and the preview pages were read by eye.
- Playwright's own Chromium build could not be downloaded here (the host is outside this session's network settings), so the preview
  screenshots were taken with the Chromium already installed on the machine. Nothing was retried against the blocked host.

## Note on the working tree

While this pass ran, another worker briefly checked out a different branch in the same working tree, so the first commit landed off
`claude/genetics-notes-data`. It was recovered by path, rebuilt, committed and pushed, and the branch was then merged with what had
already been pushed; `git diff` between the two is empty, so nothing was lost or duplicated in the tree.
