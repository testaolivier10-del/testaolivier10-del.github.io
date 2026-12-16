# Genetics course: architecture

How the engine works, for content authors, tool builders and the next session. It is a fork of AP® Environmental
Science, so **`docs/apenv-architecture.md` still describes every shared format** (names changed: `env-*` to `gen-*`,
`ApEnv*` to `Gen*`, `apenv_` to `genetics_`). This file says only what differs, plus the exact formats an author needs.
Status and decisions: `docs/genetics-spec.md`. Writing rules: `docs/genetics-authoring-guide.md`.

## Commands

```
node scripts/check-genetics-content.mjs --topic <id>   one topic (authors run this)
node scripts/check-genetics-content.mjs                everything written so far
node scripts/check-genetics-map.mjs                    nothing used before it is taught
scripts/preview-genetics.sh                            see Chapter 2 at http://localhost:8123/genetics/
scripts/preview-genetics.sh mendel-probability,pedigrees 8200   several chapters, another port
node --test scripts/test/genetics-*.test.mjs
```

The preview copies the site to a temp folder and builds it there with `GENETICS_PUBLISHED`, so the repo stays clean.
`genetics/data/published.json` is the real list. Nothing is published, so the committed pages are the empty shells, all
`noindex`. After publishing a chapter run, in this order: `build-genetics`, `build-paths`, `build-genetics`,
`build-videos` (the book's band counts the path's chapters).

## Layout

```
genetics/assets/gen-*.js            core, nav, questions, lesson, book, toc, home; math, expr, calc, grade
genetics/assets/pages/*.js          exams, exam-pick, practice, flashcards, frq, frq-kit, dashboard, search, tools
genetics/assets/tools/              gen-tools, gen-tool-math, gen-plot, gen-pedigree; <slug>.js and math/<slug>.js
genetics/data/                      lessons, notes, questions, glossary, figures, frq, tools, pages.json,
                                    published.json, descriptions.json
genetics/{chapters,chapter-sheets,lessons,notes,frq,tools}/   generated
scripts/build-genetics.mjs, scripts/lib/genetics-{build,map,mathlib}.mjs, scripts/lib/genetics-tool-checks/
scripts/test/fixtures/genetics-data/   a placeholder Chapter 3 topic for the tests, never shown
```

Chapters, not units: every page, folder and label says chapter. Inside the data and the code a chapter is still `unit`
(`"unit": "mendel-probability"` on every question, `units: [...]` on a written problem, `?unit=` in links).

Left out of the fork: the AP® mark and disclaimer, exam date, score band, practice exam forms, cram page, justify page,
formula sheet, teachers page, unit tests, environmental units and recipes.

## Questions: `data/questions/<topic>.json`

`{ "stimuli": { "<topic>-s1": {...} }, "items": [...] }`. An item: `id` (`gen-<topic>-<n>`), `unit` (the chapter id),
`topic`, `type` (`single`, `multi`, `numeric`, `setup`, `specific`, `order`), `practice` (a skill id, `"1"` to `"6"`),
`level`, `diff` (1 to 3), `q`, `options`, `correct`, `why: { correct, options: [...] }`, `stimulus?`. Four options on a
`single`. Option text is compared with its case, so `AA`, `Aa` and `aa` are three answers.

A **problem** is a `numeric`, a `setup`, or any item with a `stimulus` (`GenExamPick.isProblem`). At least half of a
topic's items are problems; the check counts them.

### numeric

`"numeric": { "from": <recipe>, "unit"?, "tol"?, "rel"?, "places"?, "prob"?, "mistakes"?: [{ "from" | "value", "why" }] }`

- The key is a recipe, recomputed by the build. Never type a computed key without one.
- **Probabilities.** A key from 0 to 1 with no unit and no `places` is a probability: `1/8`, `2/16`, `0.125`, `.125`,
  `12.5%` and `1 in 8` are the same answer, reduced or not. A correct rounding to two digits also passes (3/16 as
  0.19). The box says "a fraction, a decimal or a percent".
- A number below 1 that is **not** a probability (a chi-square value) needs `"prob": false` or `"places": 2`.
- If the question asks for a percent, use `"unit": "%"` with the key in percent (25); `25`, `25%` and `1/4` pass.
- Tolerance: 1% of the key unless `tol` (absolute) or `rel` is set. Give counts `"tol": 0` or a small value.
- The complement (3/4 for 1/4) and a percent without its sign are recognized without writing a `mistake`.

### setup

`"setup": { "answer": "3/4 * 1/2", "then": { "from": <recipe> }, "mistakes"?: [{ "expr", "why" }], "mustUse"?, "mustNotUse"?, "units"?: ["pods"] }`

- Graded by value, so any correct setup passes, in any order. `then` is the second box (a numeric) and is required.
- An answer alone (`3/8`, `0.375`, `37.5%`, `24 plants`) is **not graded** when the key has an operation: the question
  stays open and asks for the setup. When the key itself is one value (`1/4`), one value is accepted.
- Syntax: `+ - * / ^`, brackets, `x` or `×` between numbers, `÷`, `5!`, `C(5, 2)` or `5C2`, `25%` (is 0.25), count nouns
  after a number (offspring, plants, seeds, flies, children, people, gametes, families, cM, bp, kb; more through
  `units`). A noun binds to the number before it: write `1200 plants * 9/16`, not `9/16 plants * 1200`.

### specific

As in Environmental Science: `frame` with `___` blanks and `slots: { name: { label, options, correct, why: { "<index>": ... } } }`.

## Sets (stimuli)

`{ "kind", "title", "text"?, "invented": true | "source": "Mendel 1866", ... }`. Kinds: `quantitative` (a `table`,
`plot` or `chart`), `visual` (a `figure`, `plot` or inline SVG), `text` (a `passage`), and **`pedigree`**. 3 to 5 items
a set, together in the file. Data is `invented` or has a `source`, not both.

### Pedigree

```json
"pedigree-probability-s1": { "kind": "pedigree", "title": "A family with cystic fibrosis", "invented": true,
  "pedigree": { "trait": "cystic fibrosis", "mode": "AR", "people": [
    { "id": "I-1", "sex": "m" }, { "id": "I-2", "sex": "f" },
    { "id": "II-1", "sex": "f", "affected": true, "parents": ["I-1", "I-2"] },
    { "id": "II-2", "sex": "m", "parents": ["I-1", "I-2"], "proband": true } ] } }
```

- `sex`: `m`, `f` or `u` (not given). Flags: `affected`, `carrier`, `deceased`, `proband`. `parents`: both ids, or leave
  it out for a founder or someone who joined the family. `partners: [id]` only for a couple with no children drawn.
  `label`: a short text under the number. `carrierMark`: `"half"` (default) or `"dot"`.
- Generations and numbers are worked out, left to right in the order written. Name people by position (`II-3`) and the
  check fails if the drawing numbers them differently. That keeps the question text right.
- `mode` (`AR`, `AD`, `XR`, `XD`, `Y`, `MT`) is never sent to the page. The check uses it: it fails when no genotypes
  fit the family. Always give it.
- The drawing, its key and "The family in words" are generated at build time, work without scripts, and follow the
  theme. Do not write a description by hand. A couple of related people gets the double line by itself.

## Calculations: `GenCalc` recipes

`{ "fn", "args": [...], "pick"? }`. An argument may be a recipe, and a fraction may be text (`"3/4"`). An unknown name
stops the build.

| Recipe | Arguments |
|---|---|
| `product`, `sum` | `p1, p2, ...` (a `sum` above 1 is an error) |
| `complement` | `p` |
| `atLeastOne` | `p, n` |
| `conditional` | `part, whole` (2/3 = 1/2 over 3/4) |
| `choose`, `factorial` | `n, k`; `n` |
| `binomial` | `n, k, p` |
| `binomialRange` | `n, from, to, p` (both ends count) |
| `multinomial` | `counts[], probs[]` (a ratio works too) |
| `gameteTypes`, `genotypeCount`, `phenotypeCount` | number of heterozygous genes, or a genotype |
| `crossProb` | `parent1, parent2, target`: `"Aa Bb", "Aa Bb", "A_ bb"`; long alleles `"C1/C2"`; unlinked genes |
| `offspring` | `parent1, parent2, "phenotype"` or `"genotype"`, with `pick: "A_ bb"` |
| `ratioExpected` | `total, ratio[], index` (0 is the first class): an expected count |
| `chiTerm`, `chiSquare` | `observed, expected`; `observed[], ratio[]` |
| `df`, `criticalValue`, `pValue` | `classes, estimated = 0`; `df, alpha` (3 decimals); `chi, df` |
| `add sub mul div pow round min max` | arithmetic |

Linkage (Chapter 6): `mapDistance(recombinants, total)` in cM; `linkedClass(total, r, "parental"|"recombinant")`, one of the
two classes; `threePoint([["A B C", n], ...])` with `pick` `middle` (0, 1 or 2), `d1`, `d2`, `length`, `outer` (cM), `r1`, `r2`,
`parental`, `dco`, `expectedDco`, `coincidence`, `interference`; `expectedDco(n, r1, r2)`; `coincidence` and
`interference(seen, n, r1, r2)`; `haldane(r)`, `haldaneR(cM)`, `kosambi(r)`; `lod(recombinants, nonrecombinants, theta)`,
`lodPhaseUnknown`. Bacteria, phage, molecules (8, 11): `titer(count, dilution, mL)`, `cotransduction(both, all)`,
`phageRf(wildOnSelective, allOnPermissive)`, `poisson(k, mean)`, `pcrCopies(start, cycles)`. Populations (12):
`alleleFreq(AA, Aa, aa)`, `hw(p)` with `pick`, `hwQ(aa)`, `hwCarrier(aa)`, `hwCarrierUnaffected(aa)`, `hwChiSquare([AA, Aa,
aa])` (df 1), `inbredHet(p, F)`, `inbredHom(q, F)`, `inbreedingF([people in each loop])`, `fFromHet(seen, expected)`,
`selfingHet(h0, generations)`, `migrate(p, pMigrants, m)`, `driftHet(h0, N, generations)`, `effectiveN(males, females)`,
`meanFitness(p, [wAA, wAa, waa])`, `selectNext(p, [w...])`, `hetAdvantage(s, t)`, `balanceRecessive(mu, s)`,
`balanceDominant(mu, s)`. Quantitative: `mean`, `variance` (n - 1), `sd` of a list, `broadH(VG, VE)`, `narrowH(VA, VP)`,
`response(h2, S)`, `realizedH(R, S)`, `extremeFraction(genes)`, `ldD(pAB, pA, pB)`. Need another: ask the lead.

## Written problems: `data/frq/<id>.json`

`{ id, type: "problem", title, points: 6 to 10, units: [chapter ids], topics, practices: ["4"], stimulus?, parts: [{ label,
points, prompt, rubric: [{ point, accept: [...] }], sample, check? }] }`. One rubric line a point. `check` is
`{ "type": "numeric", "numeric": {...} }` or `{ "type": "setup", "setup": {...} }`, as above. A problem is listed under the
last chapter it needs and stays hidden until every chapter it names is published. Students score themselves.

## Tests (`exams.html`)

Organic Chemistry's three, drawn from the bank each time (`pages/exam-pick.js`): chapter test 20 or 25, midterm 30 or 40
over a chapter range weighted by topic count, cumulative final 50. At least half problems wherever the bank allows, sets
whole, 108 seconds a question. Links: `?go=1&kind=chapter&chapter=<id>&len=20`, `kind=midterm&from=1&to=6&len=30`,
`kind=final`, with `timing=std|x15|x2|off`. An unfinished test is kept and offered again (`assets/course/exam-save.js`).
History kinds stay the ones every reader knows: `unit`, `midterm`, `full`.

Shared shell flags this course added, off for every other course: `x3` and `wp` in `assets/path/genetics.json`, `ex3` in
the Practice panel's config, `unitWord: 'chapter'` in `dash-ap.js`, `tools_live` in `course-homes.json` (the home lists
only tools that are built).

## Figures

`data/figures/<topic>.json` registers each: our SVG in `genetics/figures/<id>.svg` (`"source": "levlprep"`,
`"license": "LevlPrep original"`, `"ext": "svg"`), or a public domain or CC BY 4.0 picture with `credit` and `url`. Figures
are drawn on white and keep their true colors in dark mode (a light card, no inverting), so a white flower stays white.

## Tools

Pre-registered in `data/pages.json`; free or Premium is set only there. `also` (`[{ topic, query }]`) lists a tool on another chapter's page as well, opened in that mode (Pedigree Solver on Chapter 5). A tool page is built once
`data/tools/<slug>.json` exists and its topic's chapter is published. A builder owns: `assets/tools/<slug>.js` (and
`.css`), `assets/tools/math/<slug>.js` (`GenMath.<camelSlug>`), the data file,
`scripts/lib/genetics-tool-checks/<slug>.mjs` (exports `check(data, map)`), and
`scripts/test/genetics-tool-<slug>.test.mjs`. `_shared.mjs` gives a validator the browser's own code (`runtime(slug)`:
`M`, `Calc`, `Expr`, `Grade`, `Plot`, `Pedigree`, `model`).

## At launch (only on the owner's word)

Done 2026-12-16, except the Polar and Worker steps in `docs/genetics-spec.md` section 8.

1. `published.json`, then the builds above; `status: 'live'` in `assets/courses.js` (and its `order`), `build-courses`.
2. Owner or lead: run `scripts/sql/migrations/2026-12e-genetics.sql`, create two Polar products, add
   `genetics-semester` and `genetics-year` to `POLAR_PRODUCTS`, deploy the Worker. Then remove `onSale: false` in
   `assets/premium.js` and its assertion in `genetics-build.test.mjs`.
3. Left out on purpose while hidden: the hub card and its cover CSS in `index.html`, the 404 card, `search.html` colors
   and noscript link, `llms.txt`, `sources.html`, `ORDER` in `assets/class/class-model.js`, `APP_COURSE_KEYS` in
   `worker/src/chatgpt-app.js`, pages in `check-a11y.mjs` and `check-console.mjs`, and markers in `build-pricing.mjs`.
4. `genetics` is already in `scripts/sitemap-hold.json` (out of the sitemap until its pages have depth).
