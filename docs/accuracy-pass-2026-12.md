# Sitewide accuracy pass (status file, started 2026-12-20)

Owner (2026-12-20): an accuracy pass of all content on the site, every course, in rounds by risk. Fix what is wrong
**and** what is ambiguous (two defensible answers, misleading wording). Clear fixes merge without his review once
checks pass; contested science goes to each course's needs-author list.

Scope at the start: 16 courses, about 2,250 notes pages, 1,290 lessons, 145 tools, 22,700 questions.

## Method
- Independent reviewers, one slice each (a few topics: notes, lesson, that topic's questions), brief in
  `docs/accuracy-pass-2026-12-brief.md`. They never edit; they write findings (exact find/replace, severity,
  problem, source).
- The lead applies them with `scripts/accuracy/apply-patches.mjs` (exactly one match, JSON still parses, options
  never added, removed or reordered), reruns the builders and `scripts/ci-local.sh`, and logs every fix in
  `docs/accuracy-reviews/<course>.md`. Notes for a person go to that log and the course's needs-author file.
- One PR per course (or per batch of courses), merged when checks pass and every change is an accuracy fix.
- Helpers: `scripts/accuracy/page-text.mjs` (what a student reads, figure labels and inline lesson text
  included), `scripts/accuracy/show-questions.mjs` (questions with the key marked).
- Already fixed pages: the owner's 2026-11-14 "leave fixed pages alone" was about search work; accuracy fixes
  are his explicit request here (2026-12-20).

## Rounds (order by risk)
| # | Course | Content | Status |
|---|---|---|---|
| 1 | Organic Chemistry | 123 notes, 119 lessons, 3,675 questions, glossary, mechanisms, 9 tools | done, PR #277 merged 2026-12-20 |
| 2 | Anatomy & Physiology | 324 notes, 162 lessons, 3,321 questions, 8 tools | done, PR #278 merged |
| 3 | Genetics | 132 notes, 66 lessons, bank, 8 tools | done, PR #279 merged |
| 4 | AP Biology | 150 notes, 75 lessons, bank, 19 tools | done, PR #281 |
| 5 | AP Chemistry | 192 notes, 96 lessons, bank, 8 tools | done, PR #281 |
| 6 | AP Physics 1 | 96 notes, 48 lessons, bank, 11 tools | done 2026-12-21 |
| 7 | AP Environmental Science | 208 notes, 104 lessons, bank, 12 tools | done 2026-12-21 |
| 8 | AP Psychology | 84 notes, 42 lessons, bank, 10 tools | done 2026-12-21 |
| 9 | AP Human Geography | 142 notes, 71 lessons, bank, 8 tools (stale facts: `docs/aphug-research/accuracy-risks.md`) | done 2026-12-21 |
| 10 | AP Macroeconomics, AP Microeconomics | 172 notes, 86 lessons, banks, 16 tools | done 2026-12-21 |
| 11 | AP Statistics | 120 notes, 60 lessons, bank, 10 tools | done 2026-12-21 |
| 12 | AP Calculus AB, BC, Precalculus | 468 notes, 278 lessons, banks, 26 tools | done 2026-12-21 |
| 13 | NREMT | 40 notes, 80 lessons, scenarios, skills (bank done 2026-11-10: `docs/nremt-reviews/bank-audit-2026-11.md`) | done 2026-12-22 |
| 14 | Sitewide pages | glossary, mnemonics, flowcharts, skill sheets, body map, about, premium claims | done 2026-12-22 |

## Round log
(Each round adds: reviewers, items checked, fixes by severity, notes for a person, PR.)

### Round 1: Organic Chemistry (2026-12-20)
23 reviewers (21 slices of up to 6 topics with notes, lesson, mechanism pages and questions; glossary and concept cards; the 9 tools).
168 fixes applied (about 30 must: wrong keys in energy diagrams x2, Hofmann elimination and protecting groups; questions with two
defensible answers; toluene's preferred IUPAC name; triple bonds written as double bonds; the Conformation Lab's build-your-own
curve mirrored against its drawing), 3 notes for the owner. Lead checks: every key change and the toluene claim verified by hand;
the Conformation fix verified against the 2-methylbutane preset. Log: docs/accuracy-reviews/ochem.md. PR #277, merged.

### Round 2: Anatomy & Physiology (2026-12-20)
24 reviewers (23 slices of 7 or 8 topics with notes, lesson, questions and glossary; the 8 tools from data/tools). Much cleaner
than ochem: 6 slices found nothing. 40 fixes (3 must: a cardiac output division off by ten, the lymphatic anchoring filament
fibers, the predict tool's proximal tubule variable; the rest misleading or self-contradicting lines), 4 notes for the owner
(osmosis mechanism, Marieb vs OpenStax nervous system divisions, apocrine secretion, one review link).
Log: docs/accuracy-reviews/anp.md.

### Round 3: Genetics (2026-12-20)
10 reviewers (9 slices covering all 66 topics; the 36 written problems and the 8 tools). Every ratio, map distance, LOD score,
chi-square and Hardy-Weinberg value was reworked by hand and held up. 31 fixes (6 must, all in gene regulation and epistasis:
stems missing a fact so a second answer was defensible, a false count of constitutive lac mutations, an enhancer conclusion the
table contradicted), 3 notes for the owner (a frameshift figure, Holstein milk heritability 0.30 vs 0.20, one FRQ check box).
Log: docs/accuracy-reviews/genetics.md.

### Rounds 4 and 5: AP Biology and AP Chemistry (2026-12-21)
26 reviewers (11 Bio and 13 Chem slices of about 7 topics; one per course for FRQs and tools). Interrupted by the weekly usage
limit on 2026-12-20 and resumed after the reset. AP Bio: 31 fixes (4 must: a membrane question with two defensible answers, the
capillary rise limit, a design-question pH range), 1 note. AP Chem: 39 fixes (5 must: the zero-order law is on the current
equations sheet, a wrong NO2 rate, sulfate called the conjugate base of a strong acid, an oxalic acid ionization claim, a
self-ionization question with two answers); the multistep energy profile rule now has the same exception the ochem fix added.
Logs: docs/accuracy-reviews/apbio.md, apchem.md.

### Rounds 6 to 8: AP Physics 1, AP Environmental Science, AP Psychology (2026-12-21)
31 reviewers. Physics 23 fixes (a torque grader that accepted joules, an impossible orbit worked example, a tool generating
problems where the crate would lift off the floor), 2 notes. APES 52 fixes (dated figures refreshed: 1.2 °C warming, 374 Mt of
meat, NOAA's 2026 Relative ONI; lightning makes nitrate; questions with two defensible answers in thermal pollution, woodlots and
coal efficiency), 5 notes. Psych 12 fixes (an operant schedule stem that described the wrong schedule, AAQ point count, twin
concordance), 4 notes. Lead fixes from the notes: two physics and two chem figures were invalid SVG and could not display; three
APES figure descriptions corrected. Logs: docs/accuracy-reviews/apphys.md, apenv.md, appsych.md.

### Rounds 9 and 10: AP Human Geography, AP Macroeconomics, AP Microeconomics (2026-12-21)
26 reviewers (a slicing bug had dropped HuG's seven urban topics; caught and fixed before launch). HuG 32 fixes (Chicago River
direction, a false farm-output claim, scale wording, EEZ distance, a pyramid description), 6 notes (HDI 2026 report needs a table
refresh and one item rewrite, refugee definition, a diffusion map). Macro 12 fixes (questions with two defensible answers in GDP
limits, multipliers order, policy mix, curve shifts), 3 notes (a Phillips drill disagreeing with Graph Studio). Micro 14 fixes (a
monopoly question where two outputs tie for profit, a rent ceiling question, deadweight loss wording). Logs: aphug.md, apmacro.md,
apmicro.md. Lesson for the lead: run each course's content check with --check before pushing (CI runs it strict).

### Rounds 11-12 (2026-12-21): AP Statistics, AP Calculus AB and BC, AP Precalculus

41 reviewers (9 Statistics, 13 Calculus AB, 5 BC, 10 Precalculus, plus one FRQ and tools reviewer each). Fixes: Statistics 25, Calculus AB 31, BC 12, Precalculus 40, plus lead figure fixes. Worst: a Precalculus polar tool told students a wrong angle was "in the right range"; two related-rates items asked for a speed but keyed a negative rate; a stat FRQ rubric gave the wrong P(X = 128); the BC series lab claimed 1/(n ln n) stays under 3 for 500 million terms (it passes 3 at n = 8,718). Every builder, `--check` content check, `build-apcalc.mjs --check` and check-site pass. Logs: `docs/accuracy-reviews/{apstat,apcalc,apcalcbc,apprecalc}.md`. For a person: the chi-square lab's goodness-of-fit drill (topic dropped for 2026-27) and its large-counts step; pcalc-sinusoidal-transformations-16 order item.

### Rounds 13-14 (2026-12-22): NREMT notes and lessons, sitewide pages

15 reviewers: 10 for the 40 study-notes chapters and 80 lessons (bank already audited 2026-11-10), 5 for the glossary and flashcards, mnemonics and formulary, flowcharts and skill sheets, body map, exam day, scenarios and sounds, and the home, Premium and teacher pages. Fixes: NREMT 35 (including the 2021 field triage red injury list), sitewide 15. Worst: the highway lesson keyed "airbags can deploy until the battery is disconnected" (a stored charge remains); START yellow said "Alert" for "follows simple commands" and the START chart's perfusion check said "or" for "and"; the reassessment order put vital signs third; the home and Premium pages still said teacher classes are free (30-day trial, then $5 a student since 2026-12-01). Logs: `docs/accuracy-reviews/{nremt,sitewide}.md`. For a person: two vital-sign tables disagree (ch 8 vs reference cards), the ACS oxygen target, the EMT inhaled beta agonist scope, and four exam-day and sources claims.

Open points for the owner, all courses: `docs/accuracy-pass-2026-12-owner.md` (all resolved and shipped 2026-12-22).
