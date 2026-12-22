# Genetics course: spec and status

The source of truth for LevlPrep's sixteenth course, the first college course since A&P. A fresh session reads this
file and `CLAUDE.md`, not the chat history. When the plan changes, update this file in the same commit. Open points
for a person: `docs/genetics-needs-author.md`.

Course key `genetics`. Folder and URL `/genetics/`. Storage prefix `genetics_`. Browser globals `Gen*` (`GenCore`,
`GenQuestions`, `GenCalc` ...). Files `gen-*.js`, CSS classes `gen-`, question ids `gen-<topic>-<n>`. Passes
`genetics-semester` and `genetics-year`. Template: AP® Environmental Science (`environmental-science/`,
`docs/apenv-architecture.md`), for its `numeric`, `setup` and `specific` items and its calculation recipes.

## 1. Owner brief (2026-12-15)

- "can you make a genetics course"; plan approved the same day ("the plan is good you can begin building"), helpers
  included. Nothing goes live until he says so. First deliverable: this spec, the engine and ONE finished chapter
  (Chapter 2) for him to look at.
- A full college genetics course beside Organic Chemistry and A&P, not an AP® course.
- Approved: 12 chapters, about 60 topics, about 20 questions a topic, about 8 tools at the tools v2 standard; price
  as Orgo and A&P ($29 a semester, $49 a year); all notes free, lessons of Chapters 1 and 2 free; out of the
  sitemap at launch (`scripts/sitemap-hold.json`); all text original.
- Tests: the three Organic Chemistry kinds, drawn from the bank each time, never premade (owner rule 2026-12-13):
  **chapter test** (20 or 25, one chapter), **midterm** (30 or 40, a range of chapters the student picks, weighted
  by topics), **cumulative final** (50, every chapter). One difference from Orgo, approved: every test holds enough
  worked problems (crosses, pedigrees, mapping), not only definitions. Rule: at least half of a test's items are
  problem items (`numeric`, `setup`, or any item in a data set) wherever the chosen chapters' bank allows.
- Standing rules: every course works and looks the same (course home is the path, five tabs, textbook with
  Read / Interactive, shared score card, lesson end as Orgo); no Review page; no clutter; no Beta label; select then
  Check; a path stop runs itself; no cram plan page; no claim of expert review, and no footer line saying there was
  none (the About and Sources pages say it).

## 2. Scope and sources

There is no shared national genetics syllabus, so scope is the union of: UCSD BICD 100 (public Spring 2023 syllabus,
https://courses.ucsd.edu/syllabi/SP23/148707.pdf: three midterms and a final; Mendel and chi-square, pedigrees,
epistasis and complementation, sex linkage, penetrance, maternal effect and mitochondrial, chromosome changes,
three-point crosses, bacterial and phage genetics, DNA, mutation and repair, gene regulation and lac, cancer,
genomics and editing, quantitative traits, forward and reverse genetics) and the Genetics Society of America
learning framework (https://qubeshub.org/about/uncategorised/cs_course), used only as a coverage checklist.

Persistent errors to target (Smith and Knight 2012, https://pmc.ncbi.nlm.nih.gov/articles/PMC3338261, our words):
cells of one body carry different genes; only changes that alter a protein are mutations; a stop codon stops
transcription; a frameshift cannot cause an early stop; nondisjunction happens only in meiosis I; odds are not
updated after learning a child is unaffected (2/3, not 1/2); a disease seen only in women must be X-linked.
Never reproduce or adapt an item of the Genetics Concept Assessment or of any textbook.

Licenses: OpenStax Biology 2e (CC BY 4.0) may supply figures with credit. The open genetics textbooks (Online Open
Genetics CC BY-SA; Introduction to Genetics and Chromosomes, Genes, and Traits CC BY-NC-SA) are NOT used for text,
figures or questions: share-alike and non-commercial terms do not fit a paid site. Figures are ours by default.

## 3. Chapters and topics

`docs/genetics-dependency-map.json` is the list (66 topics, course order). Concepts are filled chapter by chapter by
that chapter's author; Chapter 1 and 2 start with a full set.

1. Genes, chromosomes and cell division (5). 2. Mendel, probability and chi-square (6). 3. Pedigrees (4).
4. Beyond Mendel (6). 5. Sex linkage and other non-Mendelian inheritance (7). 6. Linkage and mapping (5).
7. Chromosome changes (4). 8. Bacterial and phage genetics (5). 9. DNA to protein (6). 10. Mutation, repair and
cancer (5). 11. Gene regulation and genetic tools (7). 12. Population and quantitative genetics (6).

Skills (the engine's `practices`): 1 Explain a concept; 2 Predict a cross; 3 Work backward from data; 4 Calculate;
5 Test a hypothesis; 6 Reason about molecules.

## 4. Formats

As `docs/apenv-architecture.md`, renamed; differences in `docs/genetics-architecture.md`. Item types: `single`,
`multi`, `numeric`, `setup` (a typed expression such as `3/4 * 1/2`), `specific`, `order`. Added for genetics:
- a fraction, decimal or percent is accepted for any probability (`1/8`, `0.125`, `12.5%`);
- `pedigree` stimulus kind, drawn at build time from data (people, parents, sex, affected, carrier), with a text
  description; standard symbols;
- genotype text: italic gene symbols, superscript alleles, `A/a ; B/b` notation helpers, × for crosses.
Written problems (`frq/`): the engine's free response, called "Written problems" here: multi-part problems of 6 to 10
points, self-checked against a rubric.

## 5. Tools (tools v2 standard, `docs/tools-v2-standard.md`)

| Slug | Chapter | Idea |
|---|---|---|
| `cross-builder` | 2 | Set two parents, see gametes pair and offspring ratios build up, 1 to 3 genes |
| `chi-square-lab` | 2 | Sample offspring from a hypothesis and see when a deviation is surprising (adapt Bio's) |
| `pedigree-solver` | 3, 5 | Rule modes of inheritance in or out person by person |
| `epistasis-lab` | 4 | A two-step pathway; break a gene, see 9:3:3:1 become 9:3:4, 9:7, 12:3:1 |
| `three-point-mapper` | 6 | Sort progeny classes, find the order, the distances, the interference |
| `chromosome-lab` | 1, 7 | Meiosis with nondisjunction, inversions and translocations (adapt Bio's) |
| `lac-operon` | 11 | Wild type, mutants and partial diploids (adapt Bio's) |
| `allele-frequencies` | 12 | Hardy-Weinberg, selection and drift (adapt Bio's) |

A complementation tester is a tab of `epistasis-lab` if it fits one idea a screen, else its own tool.
Free: `cross-builder`, `chi-square-lab`.

## 6. Build plan

| Phase | What | Status |
|---|---|---|
| 0 | Spec, map, writing rules; engine fork, registered `hidden`; checks and tests | **Done 2026-12-15** on `claude/genetics`, not merged: every page type, the three tests with save and resume, GenCalc, typed probabilities and setups, pedigree sets, written problems, the path, hidden registration everywhere `check-courses.mjs` asks, migration written and NOT applied. Open: no tool pages until their builders add them; a pedigree-heavy chapter has only been seen with the test fixture. Launch list: `docs/genetics-architecture.md`, "At launch" |
| P | Pilot: Chapter 2 complete (lessons, notes, figures, about 120 questions, written problems, `cross-builder`), independent accuracy check, **STOP: Olivier looks** | **built 2026-12-15, approved**: 6 topics, 117 questions, 3 written problems, 11 figures, `cross-builder`. Accuracy review and originality sweep done (`docs/genetics-reviews/ch2-accuracy.md`). Clickable private preview: https://claude.ai/artifact/HkPYPvAqfyKjXS5Ldi1xet (remade with `scripts/preview-genetics.sh`, then `scripts/genetics-preview/need.py` and `pack.py`). |
| 1 | Chapters 1 and 3 to 12, one author a chapter group | started 2026-12-15 (owner: "build the entire course"). Briefs: `docs/genetics-briefs/`. Groups: A = 1, 3; B = 4; C = 5; D = 6, 7; E = 8; F = 9; G = 10; H = 11; I = 12. A chapter is written when `self-<chapter>.md` exists and reviewed when `<chapter>-accuracy.md` exists |
| 2 | The other tools | |
| 3 | Independent accuracy check per chapter group | |
| L | Launch on his word: registry live, migration, Polar products, Worker setting, sitemap hold, PR | **2026-12-16** (owner: "Make it live"): published, registered live, migration applied, merged. Premium not on sale: section 8 |

## 8. Launch (2026-12-16)

Done on the owner's word ("Make it live so do all the steps necessary"):

- `genetics/data/published.json` lists all 12 chapters; `status: 'live'` in `assets/courses.js` (order 16); every
  generator rerun twice.
- Hand-written lists: hub card (between `hub-genetics` markers in `index.html`, written by `build-pricing.mjs`),
  404 card, `search.html` colors and noscript link, `llms.txt`, `sources.html` ("The Genetics course"),
  `changelog.html` (16 December 2026), `ORDER` in `assets/class/class-model.js` so teachers can make a class,
  `check-a11y.mjs` and `check-console.mjs` pages, `sw.js` v132, counts ("sixteen courses").
- Migration `2026-12e-genetics.sql` applied to the live database 2026-12-16 as Supabase migration
  `2026_12e_genetics`; every course check and the nine functions now accept `genetics` (verified). The file's header
  still reads NOT APPLIED, as every applied migration's does (`sql-migration.test.mjs` asserts it).
- Out of the sitemap (`scripts/sitemap-hold.json`) until the pages have depth, and out of the ChatGPT app
  (`APP_COURSE_KEYS` and a filter in `build-chatgpt-app.mjs`) until the listing is reviewed again.

**Premium on sale since 2026-12-16** (the owner asked for these steps and watched the last one):

1. Polar products created: "Genetics Premium, semester" $29 (`4d95268e-e61d-4876-8998-d6ed4f751ef4`) and
   "Genetics Premium, full year" $49 (`85d29433-ccad-48cd-88a1-0ec044080ca7`), both one-time and public. The
   Founding member discount (30%, no code, no product list) covers them, as it does every product.
2. Both ids added to `POLAR_PRODUCTS` in the `levlprep-ask` Worker's settings and the Worker deployed from the
   Cloudflare dashboard. `keep_vars = true` keeps them on later deploys.
3. `onSale: false` removed from `COURSES.genetics` in `assets/premium.js`; its assertion in
   `scripts/test/genetics-build.test.mjs` now checks the opposite; `sw.js` v133.

## 7. Decisions

1. (2026-12-15) Fork Environmental Science, not A&P: only the AP® family has calculation recipes, typed setups and
   stimulus sets, which a problem-solving course needs. Everything AP® (mark, disclaimer, exam date, score band,
   practice exam forms, cram page, justify page) is left out.
2. (2026-12-15) Chapter 2 is the pilot, not Chapter 1: it is the first problem-solving chapter, so it shows what makes
   the course good. Chapter 1 terms it needs are in the map and shown with glossary hovers until Chapter 1 exists.
3. (2026-12-15) Every calculated key comes from a `GenCalc` recipe, recomputed by the build.
4. (2026-12-15, Phase 0) Folders are `chapters/` and `chapter-sheets/` and every student reads "chapter"; inside the
   engine a chapter is still `unit` (`item.unit`, `?unit=`), as in every course of its family, so the shared shell,
   classes and progress readers work unchanged.
5. (2026-12-15, Phase 0, provisional until Olivier sees it) Identity: slate mauve `#574A5E` on `#F0EBF2`, the only
   low-chroma accent of the sixteen; cover ground `#463A52` with peach `#FFD0A1`; cover art a pea pod with a 3 to 1
   row of peas and two chromosome pairs; first rank "Pea Counter".
6. (2026-12-15, Phase 0) One kind of written problem (`type: "problem"`), listed by chapter.
7. (2026-12-15, Phase 0) In a `setup` item, an answer typed in place of the setup is not graded: the question stays
   open and asks for the work.
8. (2026-12-15, Phase 0) Figures keep their true colors in dark mode, on a light card, because trait colors are the
   content. They are never inverted.
9. (2026-12-22, owner accuracy points, docs/accuracy-pass-2026-12-owner.md) Figure `point-mutations-types` shows a
   sixth normal codon, TGG (Trp), so the frameshift row's AGT comes from bases the student can see (redrawn by hand;
   no generator). Milk yield heritability is "0.20 to 0.25", the US national evaluation figure (CDCB; VanRaden 2004),
   against 0.04 for fertility. In `frq-point-mutations-yeast-mutants` part b, Check my number checks the codon that
   became the stop (6), and the prompt asks for it.
