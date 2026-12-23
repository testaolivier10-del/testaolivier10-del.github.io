# AP® Calculus BC: open points for a person

Questions and contested calls for the owner or a reviewer. Authors add here instead of guessing; each entry has
an id, the question, what was done meanwhile, and who decides. AB's open points stay in
`docs/apcalc-needs-author.md`.

## For the owner

- **identity** (Phase 0, decision 7, proposed). Accent violet, hue 270: light `--cink #5A1E96` on `--ctint #F1E7FA`
  (8.5:1; 10.2:1 on white, 9.7:1 on the page), dark `--cink #D6BFF5` (11.2:1 on the page, 9.8:1 on the tint).
  It sits between Organic Chemistry's indigo (249°) and Statistics' plum (298°), clear of the site teal and of
  Precalculus' forest green (`#11592F`, 145°), which ruled out the first proposal, emerald. Cover deep violet
  `#34104C` with lilac `#C88CFF` and gold `#FFD23F` (a function, a Taylor polynomial hugging it near its center,
  Σ). Icon: a sigma over a partial-sum curve. Headline "AP® Calculus BC, all the way to series."; hand line
  "every AB topic, then series". Ranks Sequence Starter, Curve Tracer, Polar Plotter, Series Tester, Taylor
  Builder, Convergence Prover, Calculus BC Legend. Close in hue to Psychology's old cover lilac and AB's crimson
  is a sibling, not a clash; confirm.
- **free-tier** (decision 6, proposed): Units 1 and 2, every "Math you need" lesson and 9.1-9.3; free trainer
  `series-lab`. Confirm or change (`PROFILES.bc.freeTopics`, `assets/premium.js` `apcalcbc`, `pages.json`).
- **ab-pass-upgrade**: does an AB pass holder get a discount on the BC pass? The shared pricing has no upgrade
  path today; nothing was built.
- **ab-pages-in-bc**: BC renders every AB topic's lesson and notes under `/calculus-bc/` from AB's files, so a
  BC student stays in one course (one progress store, review queue, dashboard, BC order and navigation). Those
  copies name the AB page as canonical (one copy indexed). The alternative, linking BC students out to the AB
  pages, splits their progress across two courses. Confirm the choice.
- **ab-trainers**: BC links AB's ten trainers on their AB pages rather than building them again, so answers
  there count in Calculus AB, not BC. Building them under `/calculus-bc/` would mean parameterizing the ten
  tool scripts the way the core runtime is now (Phase 2 work). Confirm.
- **launch-checklist** (launch, 2026-10-31): the course is published and live with Premium not on sale. The owner
  steps are in `docs/apcalcbc-spec.md` section 9: merge PR #123 then this one, apply `2026-10n-apprecalc.sql` then
  `2026-10o-apcalcbc.sql` (renamed from `2026-10n-apcalcbc.sql` at launch so it sorts after Precalculus), create the
  Polar product "AP® Calculus BC Premium (through June 30, 2027)" $25 with the founding discount, add `"cbc-2027"`
  to `POLAR_PRODUCTS` in the Worker settings, remove `onSale: false`.

## For the course (Phase 1 and later)

- **partial-fractions-scope**: "linear partial fractions" read as distinct linear factors only (framework.md
  section 10 item 7: our reading of "linear, nonrepeating", not an exclusion statement). Items use two or three
  distinct linear factors.
- **logistic-solving**: the CED asks for interpretation, not an explicit solution; items do not ask students to
  solve dy/dt = ky(a - y).
- **mcq-mix**: the share of BC-only versus AB-content questions on the 2027 MCQ is not published (about 60% of
  the exam is AB content). Practice exams use the BC unit weights only (`unitRange`).
- **justify-counts** (Phase 3): AB's trainer holds 3-5 prompts per unit and 32+ in all; BC's counts (Units 9
  and 10 and the BC topics of 6-8) are set in Phase 3. The content check skips AB's counts for BC.
- **frq-grader**: the AI FRQ grader is not wired for BC (`docs/frq-grader.md`). At launch it stays off for BC, as it
  is shipped off everywhere; wire it when the grader launches.
- **ab-score-calculator**: BC has no score calculator and no readiness band (owner 2026-10-14, 2026-10-26). AB
  still has its score calculator page live (`calculus/score-calculator.html`) and its band; left as is.
- **teacher-review**: the "not yet reviewed by an AP® Calculus BC teacher" note stays until a teacher reviews
  the course.
- **2026-statistics**: 2026 BC FRQ means, CR report and AB subscore distribution were not posted on 2026-10-31
  (framework.md section 10); refresh before quoting them.

## From the Phase 1 self-reports (merged 2026-10-31, integration pass)

Ids keep the author letter and number from `docs/apcalcbc-reviews/self-<a-d>.md`. Duplicates merged: A1 and B1's
meta descriptions sit with the integration fixes under "Resolved"; C4 (absolute words) is resolved there too.

- **a3-split-integral** (map). **Resolved 2026-10-31 (review units-6-8):** no map change; `split-integral` is the 8.6 technique (split at crossings), and 6.13's wording is clear. AB's map teaches the concept `split-integral` at 8.6, though splitting an integral
  at a point is 6.6's additivity; 6.13 avoids the phrase. Consider moving the concept to `integral-properties`
  (an AB map change: AB's map check and build must stay clean). Reviewer.
- **a4-euler-multistep** (accuracy). **Resolved 2026-10-31 (review units-6-8):** concavity decides it when it holds for every solution curve a step starts on (solution curves do not cross); `cbc-eulers-method-3` and the 7.5 notes now say so. concavity alone does not always fix the sign of a multi-step Euler error (it
  also depends on how the slope changes with y). The one multi-step item (`cbc-eulers-method-3`, dy/dx = x + y)
  holds because every solution curve in the region is concave up and the slope increases with y; the FRQ asks only
  about the first step. Phase 3 exam items and reviewers: keep that care.
- **a5-logistic-scope**: items interpret only; the fish table and figure come from the closed-form solution, but no
  item or note asks for or shows it. Matches `logistic-solving` above; confirm.
- **a6-figure-text-size** (site-wide): single-panel figures are 760 px wide with 13-15 px labels (as AB's), small
  on a phone; two-panel ones were stacked. A site-wide rule on figure text size would help both courses. Owner.
- **b2-both-rates-zero** (9.1 scope): the notes say the slope test does not apply when dx/dt = dy/dt = 0 and stop
  (no limit of dy/dx taught); no item depends on it. Reviewer to confirm the scope. **Resolved 2026-10-31 (Unit 9
  review):** in scope as written. The CED gives dy/dx = (dy/dt)/(dx/dt) where dx/dt ≠ 0 and asks for nothing about
  the case where both rates are 0; the notes say correctly that the curve may have a corner or a smooth tangent there.
- **b3-frq-sign-chart** (`frq-u9-motion-tangent` (b)): the point for the interval with a reason is given only for a
  reason based on dy/dt (2024 report). Confirm that a sign chart of dy/dt with a sentence earns it (AB's rule: a
  sign chart alone does not). Reviewer. **Resolved 2026-10-31 (Unit 9 review):** yes. The reason must cite the sign
  of dy/dt; a labelled sign chart of dy/dt with a sentence ("y is decreasing because dy/dt < 0 on the interval")
  earns it, a chart alone does not. Added to the rubric's accepted wordings.
- **b4-two-particles**: the CED Unit 9 note asks for care with subscripts when two particles appear; there is one
  collision item (9.6 item 15). A two-particle FRQ part could be added in Phase 3 if the exams need one.
- **c1-polar-frq-slot**: the polar FRQ `frq-u9-polar-area` is type `parametric` (the Q2 slot), per the brief; its
  part (b) uses a candidates test (a global argument). Reviewer. **Resolved 2026-10-31 (Unit 9 review):** both
  right. Q2 is parametric/vector or polar (spec section 2; `parametric` covers polar), and part (b) asks for the
  greatest distance on a closed interval, a global question, so the candidates test is the argument the scoring
  guidelines want (the 2026 rule against a candidates test is for a local classification).
- **c2-basel**: Σ1/n² = π²/6 is stated as a known fact, not derived; one p-series item gives it in the stem.
- **c3-alternating-harmonic** **Resolved 2026-10-31 (Unit 10 review):** EK LIM-7.A.7 lists it among 10.5's reference series, so stating it there follows the CED. the alternating harmonic series is stated to converge (to ln 2) in 10.5 as a
  reference series (EK LIM-7.A.7), with the proof deferred to 10.7. Reviewer.
- **d1-rearrangement**: 10.9 notes mention Riemann's rearrangement theorem in a `going-further` aside only; items
  test only LIM-7.A.14 (absolutely convergent series keep their sum).
- **d2-taylor-equals-f** (accuracy) **Resolved 2026-10-31 (Unit 10 review):** the 10.14 notes now name the functions and say not every function equals its Taylor series. 10.14 notes say that for "the functions in this course" the Taylor series
  equals the function on its interval. True for the four memorized series and those derived from them, not for
  every function. A teacher may want a sentence on that. Reviewer.
- **d3-frq-general-term** **Resolved 2026-10-31 (Unit 10 review):** a released BC6 pattern; the stem now states the right interval, −1 < x < 3. `frq-u10-taylor-error` gives the general term of the Taylor series in the stem, since
  part (d) needs it. Confirm it matches the Q6 style. Reviewer.
- **d4-small-values-items**: error bounds below about 0.005 are single-answer items, not numeric ones. With the
  guard below (`small-values`) a numeric item could now take such a key on BC; the content check's own
  three-decimal test (`check-apcalc-content.mjs`, numeric mistakes) does not know the guard yet, so keep tiny keys
  out of numeric items until it does.
- **figure-accent** (new, integration pass): 39 of BC's 41 figures use emerald `#0A5A34`, the accent proposed **Resolved 2026-10-31:** `EMERALD` set to violet #5A1E96 in author-a..d.mjs and all figures regenerated.
  first and dropped for violet (decision 7). Once the owner confirms the identity, change `EMERALD` in
  `scripts/apcalcbc-figures/author-{a,b,c,d}.mjs` and rerun them (the 6.14 flowchart already uses violet).

## Resolved

- **ab-text-on-bc** (Phase 1, author A; resolved 2026-10-31). AB's 6.10 and 6.14 notes and the 6.14 lesson carry
  `calc-ab-only`/`cbc-only` spans; `courseOnly` unwraps the current course's spans (and drops the marker class
  from a kept `<li>`/`<tr>`), so AB's build is byte-identical and BC's pages read the BC wording (checked on
  both builds: no course-only class or AB-only sentence left on BC, no BC sentence on AB).
- **a1-next-link** (6.10's "Next" to 6.14; resolved). The generator's BC path adds the real next topic as "Next: ..."
  in front of an authored Next that BC's order relabels "Later: ..." (`lessonConnections` in
  `build-apcalc.mjs`): 6.10 now says Next 6.11, Later 6.14; 8.13 says Next "Parametric Equations and Vectors",
  Later 9.1. Every BC lesson's Connections, "What comes next" and notes pager agree (scan of a full BC build).
- **a2-flowchart** (resolved). BC has its own `integration-flowchart` (six questions, the two BC ones in violet,
  tagged "BC"): `scripts/apcalcbc-figures/integration-flowchart.mjs` → `calculus-bc/figures/`, registered in
  `calculus-bc/data/figures/choosing-integration-methods.json` (BC's figures win on a clash; AB's figure and pages
  unchanged). BC captions in the 6.14 notes and lesson name the six questions. The content check now also checks
  BC figure files that belong to no BC topic.
- **b1-meta-descriptions** (resolved). `calculus-bc/data/descriptions.json` has hand-written lesson and notes
  descriptions for all 30 BC topics and the 3 BC math topics (author B's wording for Unit 9), the BC 6.14 notes
  (its BC opening is too long to be one), units 9 and 10, and shorter `<title>` names for 8 topics that were cut.
- **c4-absolute-words** (resolved). The bank-wide absolute-word rule is clean: 0 of 786 distractors in BC's bank
  (and of the AB + BC bank together) carry an absolute word; nothing needed changing by the time of this pass.
- **small-values** (D's choice; resolved for BC). The three-decimal rule accepted 0 or a wrong tiny value when the
  key is below about 0.005. `calc-questions.js` now, with `ApCalcCourse.smallValues` (BC pages only), also
  requires three significant digits there and says so; AB is unchanged, and its same weakness is logged in
  `docs/apcalc-needs-author.md` (`small-values`). Test in `apcalcbc-questions.test.mjs`. The calculus shell budget
  went 69.5 → 69.7 KB for it (`check-weight.mjs`).
- **order-and-links** (checked). BC's unit pages, course home and curriculum (dashboard) list the 121 topics in the
  merged map's order (BC topics between AB's in CED order); no BC page links an AB lesson, notes or unit page
  (only canonicals, AB's trainers by decision `ab-trainers`, AB's runtime and figures).

## Phase 3

- **p3-exam-sets** (reviewer). BC's practice exams have fewer and shorter stimulus sets than AB's (6 and 8 sets of
  2-4; 17 and 21 of 42 questions in sets; AB's test wants 6+ sets of 3-5 and half the questions). Most BC bank
  sets mix single-answer items with numeric, `expr` or interval items, and the s1 sets are lesson checks, so few
  whole single-answer sets are left. More sets would need exam-only no-calculator sets; say if worth it.
- **p3-part-b** (reviewer). Part B is all exam-only calculator items, as AB. Each form has 4 Unit 9 calculator
  items (one set) and 1 Unit 10 item (a Taylor value; a series integrated term by term); the real exam's
  calculator mix by unit is not published. Check the balance.
- **p3-logistic-solution** (reviewer). **Resolved 2026-10-31 (review units-6-8):** in scope: the solution is given, EK FUN-7.H.4 plus a calculator solve; numbers rechecked. `cbc-exam-2-08` gives the logistic solution formula and asks when growth is
  fastest (P = L/2, then solve). The guide says logistic models are interpreted, not solved; giving the solution
  keeps it in scope, but confirm.
- **p3-free-prompts** (owner). The first three prompts in course order are free, so BC's free prompts are AB's
  Unit 1 ones. A BC visitor might be better served by one BC prompt free (say `u10-interval-endpoints`); that
  needs a per-course rule in `FREE_JUSTIFY`.
- **p3-spare-frqs** (author). Spares: `frq-u9-motion-tangent`, `frq-u10-geometric-tests`. Both `techniques` FRQs
  are used, so there is no spare Q5; a third would let a future form vary.
- **p3-accuracy** (Phase 4). The 26 exam-only items, 11 prompts and the formula rows await the independent
  accuracy check; every key is recomputed by code but the distractor explanations are unreviewed.

## Unit 10 review (Phase 4)

- **u10-weak-distractors** (author, low): `cbc-nth-term-test-15` mistake 1000 and `cbc-geometric-series-12` mistake 2/3 match
  no clear slip; graded wrong, could be retargeted. Details in `docs/apcalcbc-reviews/unit-10.md`.

## Units 6-8 review (Phase 4)

- **u68-separation-wording**: AB's 7.6 notes say "On the AP® Calculus AB exam it is the only solving method you
  need" on BC pages too (true for BC, reads oddly); a `cbc-only` wording would fit. Lead or 7.6 owner.
- **u68-convergence-term**: the glossary id `convergence` (6.13) covers improper integrals only; series convergence
  lives under Unit 10 ids. Consider widening the definition or renaming the term "convergence (improper integral)".

## Unit 9 review (2026-10-31)

Report: `docs/apcalcbc-reviews/unit-9.md`. b2, b3 and c1 resolved above. Nothing new for a person.

## Tools and exams review (Phase 4)

Report: `docs/apcalcbc-reviews/tools-exams.md`. **p3-accuracy resolved 2026-10-31**: the 26 exam-only items (every
option recomputed), the 11 BC prompts, the 24 unit-test items and the formula rows were checked; two distractor
explanations rewritten (`cbc-exam-1-08`, `cbc-exam-1-10`), no key changed.

- **te-abs-bars** (lead, shared, cosmetic): bare `|a_n|` renders with a gap after the first bar in the shared TeX
  renderer (AB and BC). A shared fix, not done here.

## Tools v2, lean round 1 (2026-12-22)

Briefs: `docs/tools-v2-calcbc-{integration-methods,parametric-motion,polar-lab}-brief.md`. For the independent math check:

- **tv2-polar-meet** (polar lab, between): the "smallest positive θ where they meet" step means where the two equations
  are equal; curves can also cross at the pole with different θ (circle 3cos θ and the cardioid both pass through it).
  The step's wording names the equation, so it is kept; a person may prefer "the meeting angle in [0, π/2]".
- **tv2-polar-limacon-pairs** (between): limaçon a ± b cos θ (or sin θ) against r = a is generated only for b ≤ a, so the
  limaçon has no inner loop that could poke outside the circle; area 2ab + πb²/4 by a numeric and an exact check.
- **tv2-param-steep** (parametric Explore): where x′ prints as 0.00 but is not 0 (near a cusp), the cause line says
  "nearly vertical" instead of a slope worked from a printed 0.
- **tv2-im-improper-print** (integration Explore): the running area prints with extra places near a limit (0.9999)
  so it never prints as the limit before it is reached.
  Review 2026-12-23: right, but it failed for e^(−x) past b = 12 (five places round to 1); fixed by ending that axis at
  b = 12 (tested for every stop of every converging item).

## Tools v2, lean round 2 (tv2-bc2, 2026-12-23)

Briefs: `docs/tools-v2-calcbc-{series-lab,taylor-lab,euler-logistic}-brief.md`. For the independent math check:

- **tv2-bc2-series-p-board** (series lab, Which test): the p-series check on an alternating series is marked "settles it"
  for (−1)ⁿ⁺¹/n² (its absolute values form a p-series with p = 2, so it converges absolutely) and "does not apply" for
  the alternating harmonic and Leibniz series (their absolute values behave like p = 1: not absolute). A person may prefer
  "does not apply" for all three, since a p-series has positive terms.
- **tv2-bc2-series-direct-self** (series lab, Which test): direct and limit comparison on a series that is itself the
  benchmark (1/2ⁿ, 1/n², 1/n) draw bₙ = aₙ and say "settles it", as the old board did ("compared with itself").
  **Changed 2026-12-23 (review: circular):** both now say "does not apply", with the reason (use the benchmark fact
  itself); 1/√n against 1/n stays "settles it".
- **tv2-bc2-integral-start** (series lab, Test yourself, integral): kn/(n² + c) starts at n = ⌈√c⌉ so f decreases from the
  first n; ln n/n² starts at 2 or 3 (decreasing past √e), ln n/n at 3 or 4 (past e). The condition step's right option
  says "decreasing for x ≥ n₀" for that start.
- **tv2-bc2-alt-error** (series lab, Test yourself, alternating): the new error step keys |a(m+1)| for S_m through n = m
  (exact as a fraction where it is one, else three decimal places; the bound 1/(an + b) can be as small as 1/(6·13 + 9)).
- **tv2-bc2-ratio-ae** (series lab, ratio): aⁿn!/nⁿ with a = 2 (L = 2/e, converges) and a = 3 (L = 3/e > 1, diverges);
  a = e is never drawn.
- **tv2-bc2-taylor-band** (Taylor lab, How far off): the band at each t between c and x uses M = max |f^(n+1)| on [c, t]
  (Lagrange) or, where the series at t alternates with shrinking terms, the first term left out; both are bounds at t, so
  the band is a bound wherever it is drawn. For arctan the maximum is sampled (800 points), as the model's Lagrange
  problems already do.
- **tv2-bc2-taylor-fit** (Taylor lab, More terms): "fits within 0.01" is the stretch around the center where
  |f − Pₙ| < 0.01, walked outward in steps of 1/1,200 of the view; it stops at the first point that fails (a polynomial
  that re-enters the band farther out is not counted).
- **tv2-bc2-built-how** (Taylor lab, Test yourself, built): the "how" distractors are the other moves on the same base
  series (e.g. for x²e^(2x): differentiate, integrate from 0, put x² for x, multiply by x); each is checked numerically to
  give a different function.
- **tv2-bc2-euler-rounding** (Euler Explore): the table rounds every value to four decimal places and each step starts
  from the rounded values (as a calculator user would); with 16 steps the end value can differ from the unrounded Euler
  value in the fourth place. Over or under is claimed from concavity only when d²y/dx² keeps one sign at every Euler
  point and along the true solution; otherwise the line names the comparison and says the concavity changes.
- **tv2-bc2-fish** (logistic Explore): one fish stands for L/40 (25 when L = 1000); the count is round(P/(L/40)) of the
  printed P.
