# AP® Statistics: open questions for a person

Things a person (the owner, or an AP® Statistics teacher) should decide or check. Add to this file
instead of guessing; mark an entry resolved with the date and move it to the end.

## ced-text: the CED's Units 2-5 topic pages were not read (open, 2026-10-17)

WebFetch returns only the first 110k characters of the CED PDF (through Unit 2's topic list), and the
shell cannot download it (proxy 403). So:

- **Learning objectives and essential knowledge** were read for Unit 1 and topic 2.1 only. The
  `objectives` and `knowledge` lines for 2.2-5.5 in `docs/apstat-ced-map.json` are our summaries
  from the topic titles and the old course, not checked against the revised CED.
- **Four topic titles** come from third parties that agree with each other (Fiveable, num8ers,
  OnePrep): 4.3 (Justifying a Claim Based on a Confidence Interval for a Population Mean or Population
  Mean Difference), 4.5 (Carrying Out a Test for a Population Mean or Population Mean Difference), 4.9
  (Setting Up a Test for the Difference Between Two Population Means) and 5.4 (Residuals). Every other
  title is official (`source` per topic in the CED map).
- **Normal approximation to the binomial**: not mentioned in any readable official text (CED through
  Unit 2, reference sheet, revisions page, student page). Treated as not tested: the authoring guide
  forbids it in items. A person should check Units 2-3 of the CED.
- **Exclusion statements** in Units 2-5 (the CED marks some content "not assessed"): none could be
  read.
- **Regression output**: whether the exam still expects students to read s (the residual standard
  deviation) and SE of the slope from computer output, now that inference for slope is gone. The map
  teaches s in 5.5; the slope SE is not taught.

Resolved in Phase 0 from official text (2026-10-17): the 10% condition is in the course (the CED's
Unit 4 overview names it); pooled two-sample t is not (the 2026 reference sheet has only the unpooled
SE for means, and p_c only for two proportions); b = r·s_y/s_x is not on the 2026 sheet.

## u1-u2-review: judgment calls left by the Units 1-2 accuracy review (open, 2026-10-17)

From `docs/apstat-reviews/u1-u2.md`. None changes a key; a teacher should confirm.

- **z-scores in 1.9.** The CED's 1.9.D reads "Calculate z-scores with population parameters"; the course
  teaches $z = \frac{x - \bar{x}}{s}$ from sample summaries (with $\frac{x - \mu}{\sigma}$ named as the
  population form), and the FRQ `frq-u1-compare-distributions` part (c) uses sample means and SDs.
  Confirm that sample-based z-scores are fine for 1.9 items.
- **"Statistically significant" in 1.13.** The CED text read has the phrase only in the Unit 1 overview,
  not in topic 1.13's own statements; 1.13 teaches it as "too large to be explained by chance alone" and
  three items and the blocking FRQ use it. Confirm it belongs in 1.13 rather than only in Unit 3.
- **Direction of voluntary response bias.** `stat-sampling-problems-2` keys "overestimates the
  proportion who oppose the fee" (strong objectors are most motivated); the FRQ rubric for
  `frq-u1-survey-sampling` (c) accepts either direction with a reason. Confirm the single key is
  defensible as written.
- **CED 2.2-2.12 still unread** (see `ced-text`): this review could read Unit 1's objectives and 2.1's,
  nothing past the Unit 2 skill list.

## frq-scoring: the 10-point rubric split is an estimate (open)

No released 10-point scoring guideline exists beyond the CED sample. Our FRQs use one rubric line per
point and a part split chosen by the author (architecture, "FRQ"). Revisit when College Board releases
2027 scoring guidelines.

## set-format: other multiple-choice stimulus sets (open)

The two 3-question sets (probability, regression) are confirmed. Whether Section I has other shared
stimuli is not; practice uses 4-5 item sets as the other AP® courses do, and the exam forms use only
the two exam sets plus standalone questions.

## identity: accent, icon, headline, ranks (owner to confirm, 2026-10-17)

Proposed in spec decision 5 and built that way: plum accent (`#6E2470` on `#F5E6F4`), a bell curve
over histogram bars, "AP® Statistics, one idea at a time.", ranks Data Collector to Statistics Legend.
Each lives in one place (`IDENTITY` in `scripts/lib/apstat-build.mjs`, `assets/theme.css`,
`statistics/assets/stat.css`, `TITLES.apstat` in `assets/hub-progress.js`).

## free-tier: Unit 1 and the math chapter (owner to confirm, 2026-10-17)

Decision 10, built as proposed: `FREE_UNITS` in `scripts/lib/apstat-build.mjs` and `freeChapters` in
`assets/premium.js` (keep the two equal).

## tools-premium: which trainers are free (owner to confirm, 2026-10-17)

`sampling-distributions`, `data-explorer` and `probability-trees` are free; the other seven are
Premium (`statistics/data/pages.json`, the only place that says so).

## no-band: no readiness band on exams (owner to confirm, 2026-10-17)

Decision 6 goes further than the other AP® courses: exam results show section percentages and
breakdowns, never an estimated AP® score. Built that way; `statistics/assets/pages/exams.js` has no
band and there is no score calculator page.

## unit3-review: points left open by the Unit 3 accuracy review (open, 2026-10-17)

From `docs/apstat-reviews/u3.md`. The CED's Unit 3 pages are still unread (`ced-text`: WebFetch stops at
character 109,952, before Unit 3; another scraper was out of credits), so these stay with a person:

- **Large counts for the two-proportion test.** 3.12, 3.13 and their items check $n_1 p_c$, $n_1(1 - p_c)$,
  $n_2 p_c$, $n_2(1 - p_c)$ (the old CED's wording, which matches the pooled SE on the reference sheet).
  Scoring guidelines have usually also accepted the observed successes and failures. No item makes the observed
  counts wrong, but `stat-test-two-proportions-setup-4` keys only the pooled check. Confirm against the revised CED.
- **Power as a calculation (3.8).** `stat-errors-and-power-7` and the notes compute power from a stated cutoff.
  Keep if the revised 3.8 still has power only conceptually plus "factors that affect power"; retire the numeric
  item otherwise (rewrite it in place, keep its id).
- **Sample size for a margin of error (3.3).** Notes and `stat-ci-one-proportion-9` solve for $n$. Confirm it is in
  the revised 3.3 objectives.
- **Interval and test agreement (one proportion).** Now taught as "almost always agree" (the test's SD uses
  $p_0$, the interval's SE uses $\hat{p}$), as 3.11-3.13 already did; keep that wording course-wide.

## u4-u5-review: points left open by the Units 4-5 accuracy review (open, 2026-10-17)

From `docs/apstat-reviews/u4-u5.md`. **The first three were fixed at launch (2026-10-17)**: `df` now accepts the
technology df (within 0.05) or a whole number read as Table B is read, rounded down to the df or its row (an
integer key stays exact), never rounded up, so 26 for 25.58 is now an authored mistake; `prepareBank` adds the
conservative-df and Table B row intervals to every t interval as `interval.alts` (the z* interval stays wrong),
so `stat-ci-two-means-3` lost its `alts` and `stat-ci-two-means-4`, `-8` and `stat-ci-two-means-claims-11` went
back to "either df" with the default tolerance; data plots draw the x axis on the bottom edge, so residual
plots keep y = 0 as a dashed line with the tick labels below. The text below is the record.

- **The `df` grader rounds to the nearest whole number** (`statistics/assets/stat-grade.js`, `numeric`, the
  `count`/`df` rule `Math.round(v) === Math.round(x)`). Judgment: this does not match the course's own
  convention or the exam. Readers do not score df alone; they accept the technology df (25.58, at any
  sensible rounding) or the conservative df, and judge the $t^*$ or p-value that follows; with Table B the
  course says "round the row down". The rule had two effects in `stat-ci-two-means-3` (key 25.58): the Table B
  row 25 was graded wrong while 26 was graded right, and 26 is also $n_1 + n_2 - 2$, the pooled df the
  course excludes, so that slip cannot be authored as a mistake. Content workaround: the item now lists
  `alts: [25]`. Proposed fix (lead): for `df`, accept a typed value within `tol` of the key, `floor(key)` and
  the `alts`; drop the nearest-integer rule (or keep it only with a note that Table B rows round down).
- **Two-sample intervals cannot accept both df routes without also accepting $z^*$.** The interval grader
  has no `alts`, so `stat-ci-two-means-4`, `-8` and `stat-ci-two-means-claims-11` used a wide `tol`
  (0.3, 0.1, 0.03) to admit the conservative interval, and that band also admitted the $z^* = 1.96$ interval,
  a slip the CED's Unit 4 overview names (confusing t and z). Content workaround: each stem now says "Use the
  technology degrees of freedom" and the `tol` is narrow (0.05, 0.03, 0.01); the explanation names the
  conservative interval as also accepted on the exam. Proposed fix (lead): for an `interval` with
  `from.fn: "ci2mean"`, have `prepareBank` add the conservative interval as an accepted alternative (as
  `fromValue` already does for numeric `lo`/`hi`), then the stems can go back to either df.
- **Residual plots draw the x axis through 0** (`statistics/assets/tools/stat-plot.js`, `kind: "resid"`
  has no `leftAxis`, and the frame puts the x axis at y = 0). Tick labels then sit among the points: in
  the regression exam set `residuals-s2`, the 88°F residual ($-1.0$) lands on the "90" label. Proposed:
  draw the axis at the bottom for `resid` and keep the dashed zero line. Data dotplots also place the
  x-axis label inside the plot at the lower right, where tall stacks can cover it (two stimuli were given
  wider x ranges to clear it).
- **CED Units 4-5 pages still unread** (`ced-text`). WebFetch reached the Unit 4 overview ("students often
  confuse t-tests with z-tests", hypotheses about parameters) and the titles of 4.1, 4.2, 4.7, 5.1, 5.3
  and 5.5, nothing from the topic pages. Still to confirm: whether reading $s$ from output is assessed
  (taught in 5.5 and the regression FRQ), and whether 5.5 still expects $b = r\frac{s_y}{s_x}$ as a
  relationship (taught, one setup item).

## tools-review: points left open by the trainers accuracy review (open, 2026-10-17)

From `docs/apstat-reviews/tools.md`. Every drill key passed an independent SciPy recheck; these are judgment calls.

- **Rules of thumb graded as keys.** `regression-lab` "How strong is it?" keys strong/moderate/weak from
  |r| ≥ 0.8 / 0.5 to 0.8 / below 0.5, and `data-explorer` "What is the shape?" keys skewed or roughly
  symmetric from a skewness rule. Both rules are stated in the feedback and the generators keep every
  problem far from a border (|r| ≥ 0.88, 0.56-0.72, 0.15-0.38; skewness ≥ 0.8, ≤ −0.8, |g| ≤ 0.25), but the
  course has no fixed cutoffs. Confirm this is acceptable, or turn strength into a comparison item.
- **The 2 SD outlier rule.** `data-explorer` z-score drills key "outlier" as |z| > 2 and the solution says
  the course also uses 1.5 × IQR and the two can disagree. Confirm the revised CED (1.8-1.9) still names
  the 2 SD rule.
- **Bias names.** `sampling-lab` offers "Convenience sampling bias" beside undercoverage, nonresponse,
  response and voluntary response bias. Confirm the course term (some texts say only "convenience
  sampling" is the method and the bias is "likely not representative").
- **Very small p-values in Explore** (fixed at launch: "< 0.0001", worded "less than 0.0001" in sentences). `chi-square-lab` and `p-value-explorer` show a p-value under
  0.00005 as 0.0000 in the Explore pills and Why sentence ("Because 0.0000 is less than α"). The drills
  never reach it. Consider "less than 0.0001" there.
- **Interval capture v2 (`ci-capture-v2`, 2026-11-24, `docs/tools-v2-stat-ci-capture-brief.md`).** (1) After review round 1 the cause
  line says "below" or "above" C% in the long run only when an AP condition fails (large counts under 10, a skewed
  population with n < 30, z* for a mean) and the method's rate is more than 2 points off; when the conditions hold
  it always says "about C%", and "?" gives the exact rate. Before that it said "below" whenever the rate was more
  than 2 points under the level, conditions or not. The long run rate is exact for a proportion (a sum over the binomial, the
  plain z interval the course teaches) and a normal mean, and simulated (200,000 samples per n) for the skewed one.
  The z interval for p = 0.40 at n = 30 and 90% (85.8%) now reads "about 90%" (the conditions hold); "?" says the
  rate wobbles, mostly a little below the level, because p̂ takes only a few values. Confirm this framing (the
  reviewer's call) and the 2 point band used when a condition fails. (2) The crowd is a picture of the population ("each figure stands for many"); the
  samples are drawn from the population model, not from the drawn figures, and the scoop in the crowd is the
  sampling act, not the sample's members. (3) The takeaway is shortened to fit two rows on a phone: "Over many
  samples, about 95% of 95% intervals capture the true value." The full template sentence ("If we took many random
  samples of this size and built a 95% interval from each ...") stays in "?" and in Test yourself. Confirm.
- **Design randomizer v2 (`design-randomizer-v2`, 2026-11-24, `docs/tools-v2-stat-design-randomizer-brief.md`).**
  (1) The memory study's "no random assignment" case changed from "the volunteers choose their own pill" to "the
  researcher hands the caffeine pills to the volunteers who seem most alert, mostly the younger ones; the pills still
  look alike". Volunteers who choose their pill know which one they took, so the old scene could be shown "blind"
  while it could not be; the Test yourself context `caffeine` still describes self-selection (an observational
  comparison) and is unchanged. Confirm. (2) Review round 1: "biased" (the vermillion "centered" and "true 1.5: biased") is shown only for rows that can be
  biased by design (someone picks, or not blind runs), with the old test (a row's mean more than three standard errors
  and 0.3 units from the true effect), which flags those rows every time. A random design is never called biased:
  checked after every run, that test had falsely flagged 2.4 to 4.5% of students on the random rows. (3) Review round
  1: the memory study's age effect is now 7 words of 30 (was 4), so blocking by age visibly narrows the row; the
  blocking takeaway (block SD under 85% of the completely randomized SD) now shows for 96% of students at 20 runs and
  100% at 100 (plants: 100%). Confirm 7 words is a fair younger and older gap in free recall of 30 words.
  (4) Matched pairs here pair neighbours in the same row or age group, alike in the other variable (light, age group)
  but no more alike than any two units of that row or group in the model; the text says only that (review round 1),
  and "?" names the other form (each unit gets both treatments). (5) When the researcher picks who gets caffeine,
  the researcher knows, so that study is at best single blind (the volunteers can still be kept from knowing); "?"
  says so for that design.

- **Chi-square lab v2 (`chi-square-lab-v2`, 2026-11-24, `docs/tools-v2-stat-chi-square-lab-brief.md`).** (1) Chance
  table draws a table with each row's total kept and the counts following the pooled column shares, for both designs;
  for the independence study (one sample) that conditions on the row totals, a standard simplification. The takeaway
  "About 95 in 100 land above 0.05" leans on the chi-square curve being a good fit (all expected counts at least 5);
  with small expected counts the share differs. Confirm the wording. (2) The decision takeaway is short to fit two
  phone rows: "p < 0.05: convincing evidence that lunch choice differs by school." (and "that age and news source are
  associated", "that flowering differs by fertilizer"); the full four part conclusion stays in "?" and in Test
  yourself. Confirm. (3) For the fertilizer experiment "?" adds that a rejection is evidence the fertilizer causes the
  difference (random assignment); for the news sample it adds that an association is not cause and effect.
- **Data explorer v2 (`data-explorer-v2`, 2026-11-24, `docs/tools-v2-stat-data-explorer-brief.md`).** (1) The mean is
  shown as the balance point of a plank resting on a wedge; the plank is treated as weightless ("?" says so), so the
  people alone decide the balance, and while the wedge catches up the plank tips by 420 × (x̄ − tip) ÷ the scale's range
  degrees (at most 6): a picture of the sign of the turning effect, not a physics model. A real seesaw's own weight would move its balance point; confirm the idealization is acceptable as
  stated. (2) The shape word in "?" still comes from the stated skewness rule of thumb (`SHAPE_RULE`, see
  `tools-review` above); Explore no longer says the shape in the cause line. (3) New people added with "+" land
  between Q1 − IQR/2 and Q3 + IQR/2 (a golden ratio fraction of that span); the old tool put them just above or below the
  median. Either way they are made up values, not data; confirm students will not read them as part of the data set
  (Start over restores it). (5) The histogram offers only bin widths that split each data set's scale into equal bins (pulse rates now default to
  bins of 5 on 45 to 95); a bin holds its left edge and the last also holds the maximum. Confirm. (4) The quartile note in "?" says a TI-84's 1-Var Stats uses the same rule as the course
  and that some software interpolates; confirm the wording.
- **p-value explorer v2 (`p-value-explorer-v2`, 2026-11-30, `docs/tools-v2-stat-p-value-explorer-brief.md`).** (1) The
  heap is the normal model of p̂ (a continuous density) while real sample proportions are whole counts out of n; the
  flag moves in whole counts, and the lit share is the normal model's p-value, as on the exam. Confirm a heap of tokens
  filling the density reads as "every sample we could get", not as a simulation. (2) At true p = p₀ the tool says the
  test "rejects 0.05 = α" and names that share "Type I" (red), not power; "?" then lists no Type II error and no power (power is undefined when the truth is in H₀; some
  textbooks call it power equal to α). Confirm. (3) Two sided in Errors and power: the α tag beside one cutoff reads
  α/2, and the power tag counts both bands though it sits beside one ("?" says so). (4) The takeaways are short to fit
  two phone rows ("Above α: not rare enough under H₀ to rule out chance. Fail to reject H₀.", reworded in review round 1); "failing to reject never
  proves H₀" is in "?". (5) The recycling study's story now says "Is there convincing evidence that fewer than 30% of all
  households ... recycle every week?" and the bond's "more than half of all registered voters"; confirm these match
  the studies' Hₐ. (6) A typed n for a proportion must be at least 10 / min(p₀, 1 − p₀) (large counts with p₀).

## Design randomizer: units in self paired arm and foot designs (2026-12-16)
In the sunscreen (one sunscreen on each arm) and shoes (one sole on each foot) studies, Test yourself keys the
experimental units as the volunteers or runners (each person is a matched pair of two arms or feet). Some teachers
would call the 40 arms or feet the units, since each treatment is applied to an arm or a foot. The drill offers only
one units answer. Decide: keep the person as the unit (the pair), or key the arms and feet and call each person a
pair (the drill would need a units answer per design). Until then the solution names the person.
- **Distribution areas v2 (2026-12-17, `docs/tools-v2-stat-distribution-areas-brief.md`).** The old Explore drew a
  normal curve with mean np and SD √(np(1 − p)) over the binomial bars "for comparison only". It is removed because the
  normal approximation to the binomial is not in the revised course (`ced-text`). Confirm, or say whether a comparison
  figure may appear in "?".

## Sampling lab and Sampling distributions v2 (2026-12-19, lean round 2)

- **Differences in the revised course.** `sampling-distributions` keeps its Differences tab and `diff` drill
  (√(σ₁²/n₁ + σ₂²/n₂), "variances add" for two independent statistics). The authoring guide excludes combining random
  variables; confirm the sampling distribution of a difference of two means or proportions is still taught in the
  2026-27 course, or move the tab behind a "beyond the exam" note.
- **"Biased" in Explore.** `sampling-lab` calls a row biased when its center is more than 3 standard errors and a
  quarter SD from μ after 20 samples; a teacher may prefer a plainer rule or none (only the takeaway uses it).
- **New bias scenarios.** 21 authored scenarios in seven new `sampling-lab` contexts; each direction (over or under)
  is argued in its "how" line, but some rest on a plausible behaviour (for example that renters who feel overcharged
  are the ones who post their rent). A teacher read is welcome.
- **New populations.** Nine `sampling-distributions` populations for the shape drill are illustrative shapes (gamma
  and normal mixtures on bins), not real data; their stated shapes (skewed right or left, uniform) match their
  histograms.
