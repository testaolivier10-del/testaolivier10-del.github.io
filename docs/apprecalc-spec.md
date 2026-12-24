# AP® Precalculus course: spec and status

The source of truth for LevlPrep's eleventh course. A fresh session reads this file, `CLAUDE.md`,
`docs/apprecalc-research/framework.md` and `market.md`, not the chat history. When the plan changes, update this
file in the same commit. Open points for a person go in `docs/apprecalc-needs-author.md`.

Course key `apprecalc` (storage, analytics, registry, SQL). URL path `/precalculus/`. Pass `pcalc-2027`. Every new
browser global starts with `ApPrecalc`; question ids `pcalc-`; CSS classes `pcalc-`; files `pcalc-*.js`. Template:
the AP® Calculus AB course as it stands on main (math rendered to MathML at build time, `expr` items graded by
evaluation, the three-decimal calculator rule, `ApCalcPlot`-style plots), carrying every newer shared page type
(light channel redesign, course covers, dashboards design F, video lessons, quick answers, "Make it specific"
prompts, the AI FRQ grader hook, the tools upgrade). Where AP® Psychology (the newest fork) has a shared page type
Calculus AB lacks, carry it over.

## 1. Owner brief (2026-10-30), condensed

- Olivier asked to "plan out the next 2 courses and build them" and picked AP® Precalculus plus AP® Calculus BC
  (recommended: Precalculus was the close runner-up to AP® Psychology, about 254,000 takers in 2025, and with BC
  makes a full math path Precalc → Calc AB → Calc BC; every answer can be checked by code, so low risk while
  courses are unreviewed).
- Build it the same way as the other courses: research, build everything, independent accuracy reviews, one PR the
  owner reviews before merging. Only stop him for what genuinely needs him (Polar, Worker setting, merge).
- Tools at the bar of the NREMT body map: interactive, visual where useful, professional illustration quality, simple
  on landing with detail revealed progressively, each tool full screen, easy to read on a phone.
- Every course feels the same (glossary, textbook with the plain/interactive toggle, practice, review with flagged
  questions only in Review, exams, flashcards tab, dashboard design F); own identity and cover art. **No score
  calculator, no readiness band, no Beta label**; the "not yet reviewed by an AP® Precalculus teacher" note stays.
- Premium pass one-time through 30 June 2027 at the AP® price ($25), founding discount as the other passes.

## 2. What the research says (details and URLs in `docs/apprecalc-research/`, done 2026-10-31)

**Content.** Unchanged for 2026-27 apart from about 40 reworded essential knowledge statements and one new
exclusion (open vs closed endpoints on increasing/decreasing intervals). 4 units, 58 topics: Unit 1 Polynomial and
Rational Functions (14), Unit 2 Exponential and Logarithmic Functions (15), Unit 3 Trigonometric and Polar
Functions (15) are on the exam (MCQ weights 30-40%, 25-40%, 30-35%); Unit 4 Functions Involving Parameters,
Vectors, and Matrices (14) is not assessed.

**Exam (Tue 11 May 2027, morning), new timing for 2027.** 2 h 55 min, hybrid digital (MCQ in Bluebook, FRQs shown
in Bluebook and handwritten). Section I: 42 MCQ, 62.5%: Part A 29 without calculator in 65 min, Part B 13 with a
graphing calculator in 40 min. Section II: 4 FRQs of 6 points, 37.5%: Part A (calculator, radian mode, 35 min) Q1
Function Concepts and Q2 Modeling a Non-Periodic Context; Part B (no calculator, 35 min) Q3 Modeling a Periodic
Context and Q4 Symbolic Manipulations. Decimals accurate to three places, no rounding partway. Required calculator
skills include regressions (linear through sinusoidal) and residual plots.

**Scores.** 2024: 184,394 takers, 75.6% 3+. 2025: 253,596 takers, 80.8% 3+. 2026: 82% 3+, 29% fives. FRQ means
(of 6), 2025: Q1 3.51, Q2 2.16, Q3 3.13, Q4 1.93 (Q4 weakest both years).

**Where students lose points.** Decimals not to three places or rounded midway; wrong limit notation; reasoning not
tied to the given function or values; Q2 not linking average rate of change to the secant and the estimate to
concavity, and domain-from-context reasoning (almost nobody earns it); Q4 inverse trig, rewriting to a single log
or single tangent, equations quadratic in eˣ, missed solutions; Q3 phase shift and b from the period. Full list in
`framework.md` section 7.

**Market.** UWorld has no AP® Precalculus product; Fiveable is the only competitor with a full exam in the 2027
format. Free: Khan Academy, AP Classroom videos. Gap: function modeling with feedback, rates of change and
concavity reasoning, the Q4 manipulations drilled step by step, calculator regression tasks.

## 3. Positioning and what makes it better

Free forever: notes and textbook pages, glossary, flashcards, unit sheets, formula page, unit practice tests.
Premium: unlimited practice, exams, every lesson, analytics, every trainer.

1. **Function Lab (flagship).** Every function type the course teaches on one stage: drag the parameters, watch the
   graph, table, formula and words change together; transformations, end behaviour, asymptotes, zeros.
2. **Rates of change you can see.** Average rate of change as secant slopes over equal intervals, how they change
   (concavity), the reasoning the Q2 rubric asks for, graded.
3. **Q4 made drillable.** Rewriting to a single log or a single tangent, equations quadratic in eˣ, inverse trig
   with the right range: step by step, each step graded by evaluation.
4. **Modeling with real data.** Build linear, quadratic, exponential, logarithmic and sinusoidal models; regressions
   and residual plots the way the calculator part asks; the three-decimal rule enforced.
5. **Built for May 2027**: 29/13 MCQ split, the four FRQ types at 6 points with rubrics and full-credit samples,
   two full timed practice exams.
6. **In CED order, nothing used before it is taught**, with an "Algebra you need" chapter (the prerequisites the CED
   assumes) placed before the topic that first needs each skill. Unit 4 included as "beyond the exam" (not in
   exams or unit weights), because many classes teach it.

## 4. Continuity with the other courses

Built like AP® Calculus AB, so every shared page type matches. Same shared layer (`assets/`, Tool Studio, flagging,
XP, tutor, dashboard, covers), item formats, the "not yet reviewed" note, trademark rules. Every shared-layer fix
goes into the shared file, never a precalculus-only copy. Identity: own accent, icon, headline, cover art, ranks.

## 5. Build plan

One branch, `claude/apprecalc`, one PR at the end.

| Phase | What | Status |
|---|---|---|
| R | Research: `docs/apprecalc-research/framework.md`, `market.md`; this spec | **done 2026-10-31** |
| 0 | Fork Calculus AB: runtime `precalculus/assets/` (`pcalc-*`), generator, checks, tests, fixture, CED and dependency maps, registration hidden, tool scaffolding, architecture, authoring guide, briefs, needs-author | **done 2026-10-31** (section 5b) |
| 1 | Content: lessons, notes, banks (with stimulus sets), FRQs of all four types, glossary, figures | **done 2026-10-31**: 69 topics (authors A-F, self-reports in `docs/apprecalc-reviews/self-*.md`), ~1,270 items, 19 FRQs, figures; content check 0 failing |
| 2 | Trainers (section 6) | **done 2026-10-31**: all ten trainers (T1-T4), validators at 300 seeds per context, Playwright at 1280/360 px |
| 3 | Two practice exams, unit tests, "Make it specific" prompts, formula page, cram kit | **built 2026-10-31** (decision 19): two forms in the May 2027 format (Part A 29 bank no-calculator items in course order, Part B 13 calculator items: 11 exam-only + one bank set each; U1 15, U2 13, U3 14; FRQs one of each type, both Q1s on composition and inverses), 22 exam-only keys in `EXAM_NUMBERS`; 30 "Make it specific" prompts (10 per exam unit, every skill, a builder on each, numbers in `JUSTIFY_NUMBERS`); formula page (39 rows, 8 easy-to-forget); unit tests and cram kit tested on the real forms and FRQs; open points under "Phase 3" in needs-author |
| 4 | Independent accuracy checks per unit, tools, exams | **done 2026-10-31**: five independent reviews (`docs/apprecalc-reviews/unit-1..4.md`, `tools-exams.md`); no wrong keys; about 90 smaller fixes |
| Launch | Publish, generators, continuity pass, "eleven courses" wording, full CI with browser checks, PR | **done 2026-10-31** (decision 20, `docs/apprecalc-reviews/launch.md`); Premium waits for the owner checklist (section 9) |

### 5a. Authors and builders (Phase 1 and 2)

Briefs in `docs/apprecalc-briefs/` (`content-common.md`, `tools-common.md`, `review-common.md` and one file per
author or builder, generated from the map). Topics in course order; FRQ themes from the map's `frqThemes`.

| Author | Topics | FRQs |
|---|---|---|
| A | 1.1-1.10 and `alg-functions`, `alg-intervals`, `alg-lines`, `alg-quadratics`, `alg-polynomial-algebra`, `alg-complex-numbers`, `alg-rational-expressions` (17) | q1-rational-graph, q2-cubic-volume (2) |
| B | 1.11-1.14, 2.1-2.6, `alg-systems`, `alg-exponents` (12) | q2-quadratic-attendance, q2-exponential-depreciation, q1-exponential-justify, q2-cooling-residuals (4) |
| C | 2.7-2.15 (9) | q1-table-composition-inverse, q1-log-function, q2-logarithmic-sales, q4-exp-log-equations, q4-quadratic-in-ex (5) |
| D | 3.1-3.7, `alg-right-triangle`, `alg-circles` (9) | q3-ferris-wheel, q3-tide, q3-spring, q3-waterwheel (4) |
| E | 3.8-3.15 (8) | q1-trig-composition, q4-trig-equation-interval, q4-single-tangent, q4-single-sine (4) |
| F | 4.1-4.14, beyond the exam (14) | none |

19 FRQs: 5 Q1, 6 Q2, 4 Q3, 4 Q4 (two exams need two of each). Builders: T1 `function-lab`, `rate-of-change`,
`regression-lab`; T2 `poly-rational`, `exp-log-lab`, `symbolic-steps`; T3 `unit-circle`, `sinusoid-builder`; T4
`polar-graphs`, `vectors-matrices`. Phase 3 (the lead): two exams, unit tests, "Make it specific" prompts, the
formula page, cram kit.

### 5b. Phase 0 as built (2026-10-31)

- Runtime `precalculus/assets/` forked from AP® Calculus AB in one rename pass, then changed as listed in
  `docs/apprecalc-architecture.md` ("Runtime differences"): domain-aware `expr` notes, exam config for May 2027
  (29/13 MCQ in 65/40 min; Q1+Q2 calculator and Q3+Q4 no calculator, 35 min each, 6 points), no score calculator,
  composite or band, the "Make it specific" builder from AP® Psychology, Unit 4 kept out of exams and cram plans.
- Map: `docs/apprecalc-ced-map.json`, `docs/apprecalc-dependency-map.json` (58 CED topics, 11 algebra topics, 124
  concepts, 13 with notation), explained in `docs/apprecalc-phase0.md`.
- Generator `scripts/build-apprecalc.mjs`, checks `check-apprecalc-map.mjs`, `check-apprecalc-content.mjs`
  (with the calculus-wording check), tests `scripts/test/apprecalc-*.test.mjs`, fixture
  `scripts/test/fixtures/apprecalc-data/` (every item format, one FRQ of each type).
- Ten trainer stubs (four files each), registered in `precalculus/data/pages.json`.
- Registration hidden, twinning every AB point (`docs/apprecalc-architecture.md`, "Registration"); SQL migration
  `scripts/sql/migrations/2026-10n-apprecalc.sql` written, not applied.
- Docs: architecture, authoring guide, phase0, needs-author, briefs.

## 6. Trainers (proposed)

Each has Explore and Test yourself (seeded drills, feedback naming the slip), as the other courses.

| Slug | Unit | What |
|---|---|---|
| `function-lab` | 1-3 | Flagship. Parameters, transformations and every representation linked (graph, table, formula, words) |
| `rate-of-change` | 1-2 | Average rates as secants over equal intervals, rate of change of the rate, concavity, the Q2 reasoning |
| `poly-rational` | 1 | Zeros and multiplicity, end behaviour, holes, vertical and horizontal asymptotes, sign charts |
| `exp-log-lab` | 2 | Exponential vs linear growth (ratios vs differences), logs as inverses, semi-log plots, log rules |
| `regression-lab` | 1-3 | Fit linear to sinusoidal models to data, residual plots, choosing a model, three-decimal answers |
| `unit-circle` | 3 | Radians, sine and cosine from the circle, tangent as slope, the graphs unrolling from the circle |
| `sinusoid-builder` | 3 | Periodic modeling: amplitude, period (b), phase shift, midline from data or context (Q3) |
| `symbolic-steps` | 2-3 | Q4 rewriting and solving step by step: logs, exponentials, trig identities and equations, inverse trig |
| `polar-graphs` | 3 | Polar coordinates and curves drawn as θ sweeps, rates of change of r |
| `vectors-matrices` | 4 | Parametric functions, vectors, matrices as linear transformations (beyond the exam) |

Free (proposed, owner to confirm): `function-lab`, `rate-of-change`, `unit-circle`.

## 7. How answers are graded

All grading is code. Choice items exact; numbers with the three-decimal rule on calculator items, exact forms
otherwise; `expr` items by evaluation at seeded points (domain-aware for logs and inverse trig); FRQs self-scored with
one rubric line per point and full-credit samples (the AI grader hook only when its eval passes).

## 8. Decisions log

1. (2026-10-31) **Fork AP® Calculus AB as it is on main**, keeping every newer shared page type; bring over any
   shared page type only AP® Psychology has.
2. (2026-10-31) **No "ap" in any served path.** Folder `/precalculus/`, files `pcalc-*.js`, ids `pcalc-`. Registry
   and storage key `apprecalc`.
3. (2026-10-31) **Pass and price mirror the other AP® courses:** `pcalc-2027`, $25 one-time, through 30 June 2027,
   registered `onSale: false` until the owner checklist.
4. (2026-10-31) **Sources:** College Board CED, exam pages, scoring guidelines and Chief Reader Reports for scope and
   common errors only, in our own words. No released exam questions reproduced or adapted.
5. (2026-10-31) **Exam format as researched** (section 2). Default exam date Tue 2027-05-11. Exams draw only from
   Units 1-3.
6. (2026-10-31) **Free tier (proposed, owner to confirm):** Unit 1 and the "Algebra you need" chapter.
7. (2026-10-31) **Unit 4 built as "beyond the exam"**: lessons, notes and practice, never in exams, unit tests'
   weights or cram plans.
8. (2026-10-31) **Identity (proposed, owner to confirm):** forest green, hue 145°, apart from every other course's
   accent: light ink `#11592F` on tint `#E3F3E8` (7.3:1; 8.4:1 on white), dark ink `#ACE4BF` on
   `rgba(80,200,130,0.10)`; cover deep green `#0B4A33` with mint `#8AF0C0`. Icon: a unit circle with a radius and a
   sine wave. Headline "AP® Precalculus, every function in motion."; hand line "see every function move". Ranks:
   Function Explorer, Rate Reader, Asymptote Hunter, Log Unlocker, Circle Turner, Model Builder, Precalculus
   Legend. One place: `IDENTITY` in `scripts/lib/apprecalc-build.mjs` (with `assets/theme.css`, `hub-progress.js`).
9. (2026-10-31) **FRQ types** `concepts`, `modeling`, `periodic`, `symbolic` (Q1-Q4), 6 points each, the calculator
   flag fixed by type; a practice exam draws one of each in exam order. Unit 4 never has an FRQ.
10. (2026-10-31) **No score calculator, composite or readiness band** (owner brief): exam results show the two
   sections apart with their weights (62.5% and 37.5%); the dashboard has `band: false`.
11. (2026-10-31) **"Make it specific"** replaces AB's justification trainer: the prompt format of AB plus the
   part-by-part builder from AP® Psychology (`ApPrecalcQuestions.specific`). Skills: values, limits, rates,
   concavity, domain, model, invertible, periodic, symbolic, decimals. The checker refuses calculus wording, an
   invertibility answer without values and a rate answer without the secant.
12. (2026-10-31) **"Beyond the exam" as built:** Unit 4's chapter has `beyondExam: true` and weight `[0, 0]`; the
   generator adds one line ("Beyond the exam. The AP® Precalculus exam does not test this unit. Many classes teach
   it, and it prepares you for calculus.") to its unit page, lessons, notes and sheet; the curriculum marks it
   `beyond: true` so exams, unit tests, mixed sets and cram plans skip it; checks refuse Unit 4 FRQs, exam items and
   a pasted copy of the line.
13. (2026-10-31) **Domain-aware `expr` grading:** sample points outside the key's domain are skipped; a point where
   the key is defined and the answer is not counts as different (so `2 ln x` is wrong for `ln(x^2)` on a two-sided
   domain, with a note); fewer than 8 defined points is refused.
14. (2026-10-31) **Calculus wording is refused** in authored text ("increasing at a decreasing rate", "derivative",
   "instantaneous rate"), except inside a `.pcalc-trap` callout that names the trap.

15. (2026-10-31, integration pass) **Form-aware `expr` grading:** an item whose stem asks for a form ("as a single
   logarithm", "in the form $a(2)^x$", "in vertex form", "multiply out") carries `expr.form` (types `log`, `power`,
   `trig`, `fraction`, `expanded`, `terms`, `vertex`, `only`); an answer equal in value but not in that form is
   wrong with a note. 29 items carry one; the content check requires it on such stems (architecture, "Forms").
16. (2026-10-31, integration pass) **Q4 FRQs have no stimulus**, as on the exam: `stimulus` is optional for
   `symbolic`, with a one-line `intro` for the directions; the five stand-in "directions" tables were removed.
17. (2026-10-31, integration pass) **Wording:** inverse trig is `\sin^{-1}` everywhere (keys and preview included;
   `\arcsin` only when naming the other notation); "undefined", never "not defined" (the CED's word and 96 of 103
   uses already; the drill checker now refuses only a bare JS `undefined`, not the word in a sentence or label);
   1.2 says "the line through $(a, f(a))$ and $(b, f(b))$" and names the secant line from 1.3, where the CED and the
   map teach it; 1.4 says "on a closed interval" and "an included endpoint", leaving "restricted domain" to 1.13.
18. (2026-10-31, integration pass) **Plot options** `ticks: false` (unscaled graphs) and `yLog: true` (semi-log
   plots) in `ApPrecalcPlot`; existing SVG figures stay as they are.

19. (2026-10-31, Phase 3) **Exams, prompts and entry pages as built.**
    - Two fixed practice exams (`precalculus/data/exams/forms.json`, `items.json`). Section I Part A: 29 bank
      no-calculator questions in course order (none a lesson check, none on a free unit test), with 3 stimulus
      pairs each. Part B: one bank calculator set of 2 (`trig-equations-s2` in form 1, `logarithmic-functions-s2`
      in form 2) and 11 exam-only calculator items (`pcalc-exam-<form>-<nn>`; a museum regression table in form 1,
      a reservoir cubic and a daylight sinusoid in form 2, plus singles), because the bank has no standalone
      calculator singles. Units per form: U1 15, U2 13, U3 14. Section II: form 1 `frq-q1-table-composition-inverse`,
      `frq-q2-quadratic-attendance`, `frq-q3-ferris-wheel`, `frq-q4-quadratic-in-ex`; form 2 `frq-q1-log-function`,
      `frq-q2-cubic-volume`, `frq-q3-tide`, `frq-q4-single-tangent`. Every exam-only key is recomputed in
      `EXAM_NUMBERS` (own least squares, ternary search, bisection; side checks such as the number of solutions)
      and every option graded through `ApPrecalcQuestions.grade` in the test.
    - "Make it specific": 30 prompts (`precalculus/data/justify/unit-1..3.json`, 10 each, none for Unit 4), every
      skill, a two-slot builder on each, first 3 free, numbers in `JUSTIFY_NUMBERS` (18 prompts).
    - Formula page (`EQ`, `NOT_ON` in `scripts/lib/apprecalc-entry.mjs`): 39 rows in seven groups, Units 1-3 only,
      trainers linked when live; 8 "easy to forget" lines. Home sample question `pcalc-rates-of-change-14`.
    - Unit tests (12 bank questions per exam unit, none for Unit 4) and the cram kit were built in Phase 0; now
      tested with every chapter published and against the real forms and FRQs.

20. (2026-10-31, launch) **Published and live, Premium not on sale.** All five chapters in
    `precalculus/data/published.json` (`skills-algebra`, `unit-1`..`unit-4`), `status: 'live'` in `assets/courses.js`,
    every generator rerun (hub and 404 cards, premium page, sitemap, search, pricing, home facts), "eleven courses"
    wording, `sources.html` section, changelog entry, `robots.txt`, `sw.js` v100, the social card rendered and a cover
    for every trainer (`assets/covers/tools/apprecalc/`). `onSale: false` stays until the owner checklist below. The
    course home says "2027 exam" (the other AP® homes still say "2026 exam": owner to decide). AP® Calculus BC
    (branch `claude/apcalcbc`) is the twelfth course and merges after this one; its migration and wording must
    then include `apprecalc` and say twelve.

21. (2026-12-18, tools v2 lean batch) **Unit circle rebuilt on the kit** (`docs/tools-v2-pcalc-unit-circle-brief.md`): a wheel
    of radius 1 whose valve P turns, a tape for the arc, sine and cosine (tab 1) and tangent on a post at x = 1 (tab 2);
    Test yourself gained the kind `degrees` (degrees and radians both ways, coterminal angle, quadrant, reference angle)
    and coords now asks every special angle, coterminal and in degrees. Free as before; ids of the old five kinds kept.

22. (2026-12-18, tools v2 lean batch) **Sinusoid builder rebuilt on the kit** (`docs/tools-v2-pcalc-sinusoid-builder-brief.md`):
    four drawn situations beside graph paper, the model set by three knobs on the graph (peak, next peak, midline),
    measured points turning green, Run the clock. Test yourself unchanged (its pools were already deep; now tested).
    Premium as before.

23. (2026-12-18, tools v2 lean batch) **Exponential and log lab rebuilt on the kit** (`docs/tools-v2-pcalc-exp-log-lab-brief.md`):
    four tabs gated by their topics as before (jars of coins for adding against multiplying, tracing paper folded along
    y = x, a slide rule for the log rules, Straighten for semi-log plots). Test yourself gained the kinds `forms`
    (topic `logarithmic-expressions`) and `equations` (topic `exp-log-equations`); inverse and rules pools widened.
    Premium as before.

24. (2026-12-22, tools v2 lean batch 2) **Symbolic steps rebuilt on the kit** (`docs/tools-v2-pcalc-symbolic-steps-brief.md`):
    Same or not? (two ropes that braid where a rewrite equals the expression, a strip for equal / not equal / one
    defined, a glass that reads both values) and Solve step by step (a notebook of moves, each naming its rule, whose
    two sides are drawn so extraneous and lost solutions show). Test yourself gained `trig-factor` (topic
    `trig-identities`); `log-eq`, `quad-ex`, `trig-eq` and `trig-id` are generated instead of picked from short lists.
    Premium as before; every old record id kept.

25. (2026-12-22, tools v2 lean batch 2) **Rate of change rebuilt on the kit** (`docs/tools-v2-pcalc-rate-of-change-brief.md`):
    a drawn situation beside its graph; Equal intervals (secant ramps and slope bars with arrows for how each slope
    changes) and Estimate on a secant. The concavity drill gained the step `both` (f increasing or decreasing, kept
    apart from its rate of change increasing or decreasing). Free as before.

26. (2026-12-22, tools v2 lean batch 2) **Polar graphs rebuilt on the kit** (`docs/tools-v2-pcalc-polar-graphs-brief.md`):
    a pen on an arm over a drawing board, linked to the graph of r against θ (blue r increasing, orange decreasing,
    lighter where r < 0, rings at r = 0); Average rate of r. The drill's r < 0 parts are a lighter solid tone, not
    dashed; the rates pool is wider (68 curves). Eight Explore curves and your own in "?". Premium as before.

27. (2026-12-23, tools v2 lean batch 2, review fixes; `docs/tools-v2-reviews/pcalc2-review-2026-12-23.md`) **A single
    sine, cosine or tangent is typed whole** (Symbolic steps `trig-id`): the last step asks for `cos(x - pi/12)`, not
    its inside, graded by value with form `trig`, so cos(π/12 − x), sin(π − A) and tan(A + π) are right; tan-dbl and
    tan-pyth have two forms and a factor in front (132 distinct statements in 3000 seeds, was 90). Polar graphs' third
    limaçon option is "A limaçon that never passes through the pole" (a cardioid is a limaçon without an inner loop);
    rates intervals never end where r = 0. Rate of change: no average rate of 0, and in `ou` and `conc` only the key
    carries the right verdict. Rate-of-a-rate wording stays split, as the course guide says.

- 2026-12-20 (owner): the free unit test pages (unit-tests/<unit>.html) were removed; their addresses 301 to practice.html?unit=<unit>. Unit tests are taken in Practice (pick the unit) or the timed unit test in Exams.

## 9. Open items for the owner

- Confirm the identity (decision 8), the free tier (decision 6) and free trainers (section 6), now live.
- The rest is in `docs/apprecalc-needs-author.md` ("Owner decisions": site weight, AI grader; teacher questions).

**Launch checklist (owner), to put AP® Precalculus Premium on sale:**
- [x] (2026-11-01) Applied together with BC's `2026-10o-apcalcbc.sql`, which lists both courses (live bodies checked
      first; they matched `2026-10l-appsych.sql`). Never rerun this file alone after BC's: it would drop `apcalcbc`.
      Was: apply migration `scripts/sql/migrations/2026-10n-apprecalc.sql` in Supabase (adds `apprecalc` to the three
      course checks and the six functions with a course list; check the live function bodies first, as for
      `2026-10l-appsych.sql`; needs that migration applied before it).
- [x] (2026-11-01) Polar product id `d68e3113-427d-471a-81c4-f68f6b7ad050`; the Founding member discount covers
      every product. Was: create the Polar product "AP® Precalculus Premium (through June 30, 2027)", one-time, at the AP® price ($25),
      and make sure the "Founding member" discount applies to it.
- [ ] Add `"pcalc-2027": "d68e3113-427d-471a-81c4-f68f6b7ad050"` (was `<id>`) to `POLAR_PRODUCTS` in the Cloudflare Worker (levlprep-ask) settings; the Worker code
      already knows the pass (`worker/src/premium.js`) and redeploys on merge.
- [x] (2026-11-01) Done; `sw.js` v101; owner access granted (to 2099). Was: remove `onSale: false` from `COURSES.apprecalc` in `assets/premium.js`, bump `sw.js`, and grant owner access.
- [x] (2026-11-01) Owner said go ahead with the proposed defaults. Was: confirm the identity (accent, cover, icon, headline, ranks), the free tier (Unit 1 and "Algebra you need") and
      the three free trainers (function lab, rate of change, unit circle).
- [ ] Merge the PR (after the Worker line, if Premium goes on sale with the merge).
- [ ] Optional: an AP® Precalculus teacher reviews the course (the "not yet reviewed" note stays until then).

- 2026-11-16 (tools frame F4): every tool uses the standard tool frame (stage dropdown, hint ladder, finished card) from its course kit; notes in `docs/tools-frame-notes/`.
- 2026-12-24 (tools v2): Regression lab rebuilt; brief `docs/tools-v2-pcalc-regression-lab-brief.md`. No tool of the course is on the old layout now.
