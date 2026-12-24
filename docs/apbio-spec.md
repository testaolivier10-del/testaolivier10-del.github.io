# AP® Biology course: spec and status

The source of truth for LevlPrep's fourth course. A fresh session reads this file, `CLAUDE.md` and
`docs/apbio-needs-author.md`, not the chat history. When the plan changes, update this file in the
same commit. Open points for a person go in `docs/apbio-needs-author.md`.

Course key `apbio` (storage, analytics, registry, SQL). URL path `/bio/`. Every new browser global
starts with `ApBio`. Template: the Anatomy & Physiology course (`docs/anp-spec.md`,
`docs/anp-phase1-architecture.md`, `docs/anp-tools-contract.md`).

## 1. Owner brief (2026-10-03), condensed

- **Positioning (course home):** built on the 2025 framework, in order; teaches from scratch for
  students whose class moves too fast; harder, data-heavy practice that matches the real exam; see
  the process, then answer questions about it.
- **Lessons** for every CED topic in CED order, A&P lesson format (hook, prerequisites with review
  links, figure, numbered cause-and-effect chain, key ideas, misconception, check questions,
  summary, connections), from zero at high-school level, slower and visual.
- **Notes page per topic (free forever), glossary with popups, flashcards, printable unit sheet
  per unit.**
- **Question bank:** every item tagged explicitly with unit, topic and science practice (no
  keyword inference). Standalone MCQ and stimulus sets of 4-5 MCQs sharing one stimulus (table,
  graph, experimental setup, model). At least 60% application/analysis, realistic distractors,
  data-heavy stimuli. Per-option explanations, never by letter. The A&P test-wise balance rules,
  no duplicates, no length tells.
- **Skills track** (own Learn section, mixed into practice), built on the official formula sheet,
  auto-checked numeric or structured answers: chi-square, SD and SE, 95% CI and error bars,
  Hardy-Weinberg, water potential, rates and percent change, Simpson's diversity index, graph
  construction (keyboard accessible, auto-checked).
- **Experimental design and argumentation drills:** IV/DV, choose and justify a control, null
  hypothesis, claim-evidence-reasoning, prediction plus mechanism.
- **FRQ practice, all 6 types** (2 long 9-point Interpreting and Evaluating Experimental Results,
  one with graphing; 4-point Scientific Investigation, Conceptual Analysis, Analyze Model or
  Visual Representation, Analyze Data), each with point-by-point rubric, sample full-credit
  answer, self-score checklist (an optional AI estimate beside it, decision 31, off until its eval passes), printable PDF with lined space.
- **Simulators** (each followed by 3-5 stimulus questions and a mini FRQ), anp-tools-contract
  standards: enzyme activity and inhibition, osmosis and water potential, ETC and ATP synthase,
  light reactions and Calvin cycle, signal transduction with amplification, cell cycle
  checkpoints, meiosis and nondisjunction, lac and trp operons, Hardy-Weinberg and drift,
  phylogenetic tree reading, population growth, energy flow through trophic levels.
- **Exams:** unit tests weighted by topic; full timed practice exams in the hybrid format (60 MCQ
  in 90 min with stimulus sets, then 6 FRQs in 90 min on screen with printable answer booklet
  and timer, then rubric self-scoring); readiness estimate labelled "not calibrated". Exam date
  countdown defaults to Monday 3 May 2027.
- **Dashboard:** mastery by unit, topic and science practice; misses link to the exact lesson.
- **Cram kit by 2027-03-01:** 3-week and 2-week plans weighted by unit, unit sheets, mixed timed
  sets.
- **Teachers and under-18s:** no login for student content; stable share links, "Share to Google
  Classroom", printable versions; `/bio/teachers.html`; no new personal data; privacy.html "For
  schools" section; terms and purchase dialog fit buyers under 18 with parent permission.
- **Trademark:** "AP®" with ®, adjective only, never plural or possessive, no College Board logos,
  no "AP" in URLs, file names, meta tags or ad copy. Disclaimer on the course home, the site home
  and every page using the mark. Site rule enforces disclaimer, ®, and no "ap" in course URLs.
  Everything original; never reproduce released questions, AP Classroom items or CED text.
- **Figures:** (superseded by decision 24: own SVGs only) OpenStax Biology 2e (CC BY 4.0) via the A&P pipeline (own credit line, CC BY or PD
  only, "Adapted: labels hidden") plus generated SVGs.
- **Free:** every notes page, glossary, unit sheets, all Unit 1 and 2 lessons, the first lesson of
  each skills topic, one simulator, 15 practice questions a day, one full practice exam.
  **Premium:** "AP® Biology pass", $25 one-time, valid through 2027-06-30, founding discount
  applies: every lesson, every simulator, unlimited practice and review, all FRQs and exams, cram
  kit, full dashboard.
- **Quality:** independent accuracy check per unit (separate helper, against OpenStax Biology 2e
  and the CED); contested items to `docs/apbio-needs-author.md`; Beta badge and "not yet reviewed
  by an AP® Biology teacher" until sign-off; Report a problem on lessons, notes, questions; every
  audit lesson held (no false free claims, gated structured data, no global collisions, ordered
  items never shuffled, explicit concept tags, accessible SVG, contrast, lazy banks within
  budgets, no hard-coded counts, title pattern, noindex app pages).
- **Schedule:** (1) Phase 0 merged; (2) Units 1-3 + statistics skills, published in Beta, with
  hub card, sitemap, OG image, search, tutor, manifest, pricing; (3) Units 4-8 one at a time, full
  course and practice exams by 2027-01-15; (4) cram kit by 2027-03-01. After (2): summary, Polar
  product, human-review list; update README, sources.html, changelog, generated counts.

## 2. Phase status

| Phase | What | Branch | Status |
|---|---|---|---|
| 0.1 | Course registry refactor | `claude/apbio-registry` | merged (PR #33) |
| 0.2 | CED topic map (own words) | — | done: `docs/apbio-ced-map.json` (61 topics; unverified against the official PDF, needs-author ced-verify) |
| 0.3 | Dependency map, build-apbio, check-apbio-map, check-apbio-content, CI | `claude/apbio-phase0` | done: map 777 concepts, 61 CED + 14 skills topics (`docs/apbio-phase0.md`); engine and generator (`docs/apbio-architecture.md`); nothing published, all pages noindex |
| 0.4a | App pages: practice, review, exams, FRQ, dashboard, flashcards, search, teachers; share links | `claude/apbio-apps` | done against the placeholder sample (`docs/apbio-architecture.md`, "App pages") |
| 0.4b | Simulators + skills tools: osmosis and enzyme simulators, 6 skills tools + Hardy-Weinberg and Simpson (hidden until Units 7-8), design drills (placeholder) | `claude/apbio-tools` | merged into `claude/apbio-beta` |
| 0.5 | Site registration: registry, Premium and the fixed-date pass, Worker, SQL migration, hub/404/pricing (shown once a unit is published), search, tutor, sitemap, manifest, OG card, budgets, browser checks, exam-date default, privacy "For schools" | `claude/apbio-register` | done (decisions 9-19); owner steps in section 6 |
| 2 | Units 1-3 + statistics and design skills, Beta | `claude/apbio-beta` | published 2026-10-03: 35 topics (23 CED + 12 skills/design), 688 questions, 13 FRQs, 2 simulators, 9 tools; every unit accuracy-checked (`docs/apbio-reviews/`). Pass not on sale yet (owner checklist) |
| 3 | Units 4-8 (one at a time, each with its accuracy check), remaining 10 simulators, full practice exams (by 2027-01-15); glossary page to the A&P index design (decision 22) | `claude/apbio-u4` … `-u8` | done: Unit 4 published 2026-10-03 (6 topics, 120 questions, 4 FRQs, 2 simulators; review `docs/apbio-reviews/u4.md`); Unit 5 published 2026-10-03 (5 topics, 108 questions, 5 FRQs, meiosis simulator; review `u5.md`). Unit 6 published 2026-10-03 (8 topics, 168 questions, 5 FRQs, operon simulator; review `u6.md`). Unit 7 published 2026-10-03 (12 topics, 249 questions, 6 FRQs, drift and tree-reading simulators; reviews `u7a.md`, `u7b.md`); design drills written and reviewed (`drills.md`). Unit 8 published 2026-10-03 (7 topics, 154 questions, 6 FRQs, population-growth and energy-flow simulators; review `u8.md`): all eight units, 10 simulators and the full practice exams are live. Done; glossary index done (decision 22) |
| 4 | Cram kit (by 2027-03-01) | `claude/apbio-cram` | done 2026-10-03 (decision 26): `bio/cram.html`, 3-week and 2-week plans, timed mixed sets in exams.js; plan generator tests `scripts/test/apbio-cram.test.mjs` |
| 6 | Unit practice tests and justification trainer (decision 29) | `claude/p-ap` | done 2026-10-17: 8 unit tests, 32 prompts, independent check `docs/apbio-reviews/justify.md` |
| 5 | Second accuracy pass, whole course | `claude/vibrant-newton-gxohg6` | done 2026-10-06: ten independent checkers (Units 1-8, Unit 7 in two halves, skills track and tools), every bank item, lesson, notes page, glossary entry, figure label, FRQ and tool rechecked, numeric keys recomputed, no OpenStax (decision 24). 18 fixes, none to an answer key; reports in `docs/apbio-reviews/second-pass/`; 4 new entries in `docs/apbio-needs-author.md` |

## 3. Decisions log

1. (2026-10-03) **Fork, not generalize, the A&P runtime.** The course gets its own `ApBio*`
   modules under `bio/assets/`, copied from the A&P ones and adapted (units, science practices,
   stimulus sets, numeric answers). Reason: the A&P engines are reviewed and live; generalizing
   them risks A&P for no gain to it (the reason A&P itself gave for not reusing ochem's engines,
   anp-spec decision 26). Shared site modules (header, XP, accounts, report, analytics, service
   worker, premium) are used as they are, through the course registry.
2. (2026-10-03) **No "ap" in any served course path.** Files under `bio/` never contain the
   token "ap" or "apbio" (`bio/assets/bio-core.js`, not `apbio-core.js`), and question ids start
   `bio-`. Storage keys, analytics names and the registry key stay `apbio` (never in a URL). The
   course key in query strings is `bio`. Build scripts and docs outside `bio/` keep the names the
   owner gave (`build-apbio.mjs`, `docs/apbio-spec.md`).
3. (2026-10-03, owner) **"AP® Biology" in page titles, always with the ®.** The owner allowed the
   mark in `<title>` (and so in `og:title`, which the site copies from it) when written "AP®
   Biology", e.g. "Cell Membranes — AP® Biology Notes | LevlPrep". Every other meta tag
   (description, keywords, og:description), URLs and file names stay free of "AP". The site rule
   fails a title with "AP" not followed by "®" or not used as an adjective, and any other meta tag
   with "AP".
4. (2026-10-03) **CED source access.** apcentral.collegeboard.org is blocked by this environment's
   network policy, so the topic map was built from secondary sources that reproduce the CED's
   structure, cross-checked against each other, and written in our own words. A person should
   confirm it against the official CED (needs-author).

5. (2026-10-03) **Phase 0 engine.** Data layout, formats, generator, runtime and checks are in
   `docs/apbio-architecture.md`; authoring rules in `docs/apbio-authoring-guide.md`. The
   generator's own small map loader (`scripts/lib/apbio-build.mjs`) stands in for
   `scripts/lib/apbio-map.mjs` until the map lands; without `docs/apbio-dependency-map.json`
   nothing is generated, and tests use `scripts/test/fixtures/apbio-map-stub.json` under
   `APBIO_MAP_STUB=1`. `bio/data/published.json` starts empty, and while it is empty every
   generated page is noindex. The sample topic `water-hydrogen-bonding` is placeholder content.
6. (2026-10-03) **Item formats.** Every item carries `unit`, `topic` and `practice` (skill id,
   e.g. "4.B"); types single, multi, numeric (absolute tolerance, unit, decimals), order (graded
   against authored order), predict; stimulus sets are 4-5 consecutive items sharing a stimulus
   (table, graph drawn from data at build time, setup, model); a concept topic needs 15+ items,
   60% apply/analyze and 40% in sets; the key may be the longest option at most 40% of the time.
   The bank is split per unit with a lazy index (A&P decision 76).
7. (2026-10-03) **Beta, report, disclaimer on every page.** Every course page's footer carries the
   Beta note ("not yet been reviewed by an AP® Biology teacher"), the trademark disclaimer and a
   Report a problem button; site rules `apbio-trademark` and `apbio-beta-and-report`.
8. (2026-10-03) **App pages** (`docs/apbio-architecture.md`, "App pages"). Stimulus sets are
   served whole in unit tests and Section I; in practice the last set is cut to the number picked (docs/set-step.md). The practice exam scales down
   honestly to a "shorter practice exam" while the bank is incomplete. Readiness band from 60% MCQ
   + 40% FRQ, labelled "Not calibrated". FRQ workspace gated like lessons, prompt and printable
   sheet always open (needs-author frq-gating). The dashboard seeds the exam date 2027-05-03 once
   (exam-date.js has no per-course default). teachers.html is generated, not an app.

9. (2026-10-03) **Tools.** One tool = a `pages.json` `tools[]` entry, a script, a data file and
   a validator, on a shared framework (`ApBioMath`, `ApBioProblems`, `ApBioTools`); details in
   `docs/apbio-architecture.md`, "Tools". Tool data is served per published topic, so the
   Hardy-Weinberg and Simpson tools (built now) go live with Units 7 and 8. The osmosis simulator
   is the free one; the enzyme simulator is Premium (`tools`). Skills tools and drills are free
   for now (owner to confirm, needs-author `tools-premium`). Formula-sheet conventions: sample SD
   with n − 1, 95% CI ≈ mean ± 2 SE, T = °C + 273, R = 0.0831 L·bar/(mol·K), χ² at p = 0.05.
   (2026-10-09, tools upgrade P1-Bio, `docs/tools-upgrade.md`) Every tool page now opens on the tool:
   a slim hero on phones; the intro and "How this model works" are moved by `bio-tools.js` into one
   closed "About this tool" disclosure after the tool (before its questions); a simulator's figure
   and graph (`.bt-stage`) sit above its controls. `ApBioTools.mount`/`skillTool` take a
   `stage(host, state)` slot drawn first. After every recorded answer and every run, a "Keep going"
   strip links the topic's lesson, notes, up to three glossary terms and (after a miss) Review.
   (2026-10-09, tools upgrade U-Bio-skills, `docs/tools-upgrade-notes/bio-skills.md`) Skills tools
   open on an "Explore" card (drag the data, see the result) before the graded problems, and each
   problem card has a live stage that draws the student's typed answers, then the true ones after
   Check. Shared pieces are in `bio-skill-stage.js` (loaded on skills and drill pages). The graph
   builder leads with its grid and has an unchecked free-plot mode; design drills build the null
   hypothesis from tiles and tag CER with a highlighter (the graded radios stay under "Answer as a
   list"). Grading, item ids, seeds and recording are unchanged.
   (2026-10-09, tools upgrade U-Bio-sims, `docs/tools-upgrade-notes/bio-sims.md`) The ten simulators put a live,
   tappable stage first (osmosis beaker, enzyme molecules, cycle ring, meiosis figure, operon DNA, signal cascade,
   energy flow, population field, allele jar, tree) and seven gain a quiz mode that records new items
   (`osmosis:predict-*`, `enzyme-activity:predict-*`, `cell-cycle-checkpoints:find-*`,
   `meiosis-nondisjunction:make-*`, `operons:mutant-*`, `hardy-weinberg-drift:guess-n*`), each opened by a `#` hash.
   Osmosis links to Water potential as its calculation practice. New model helpers `osmosis.trajectory` and
   `enzyme.states`, tested in `scripts/test/apbio-sims-upgrade.test.mjs`.
   (2026-10-09, simplify pass, branch `claude/simplify-bio`) Simple first, depth on demand. Each tool's header
   lede is a plain one-sentence `tag` (`pages.json`; hub cards keep `blurb`). `bio-tools.js` `simplify()` runs after
   mount on every simulator card: `.bt-controls[data-primary=n]` shows its first n controls with a "More options"
   button (the rest and any `.bt-more` block wait); a `.bt-hero` figure and the controls sit in a `.bt-split` two-column
   wrapper whose figure is sticky only inside it (fixes the 1626 px overlap where the sticky stage covered readouts on
   osmosis, enzyme, cell cycle, meiosis and signal; the old per-tool sticky grids and the water-potential phone pin are
   gone); readouts, equations, summary, `.bt-num` graphs, trial buttons and data tables move into one closed "Show the
   numbers" disclosure (open state remembered per tool, hidden in quiz modes); long `.os-why` text clamps to two lines
   with "Why? Read the rest". Each simulator has one `.bt-first` line saying what to do first. Nothing removed: every
   control, mode, hash, item id and recording is unchanged.
   (2026-10-10, calm tools P1-Bio, branch `claude/tools-calm-bio`, `docs/tools-calm.md`, per-tool lines in
   `docs/tools-calm-notes/bio.md`) All 19 tools run on the Tool Studio (`"studio": true` in `pages.json`): the figure
   is the stage, 1 to 3 controls in the dock, one live caption, "Show the numbers" content and extra settings in
   Details, explanations in Why. Simulators pass `T.mount(..., { studio: { sim: true, ... } })` (`studioSim`): the
   tool's own `.os-modes` become the switch plus a "Questions" mode (stimulus on the stage, one question or FRQ part
   at a time); moved parts stay findable through the card (`studioVirtual`). Skills tools keep Explore + Practice
   (`studioArrange`); graph builder and design drills arrange themselves (`studio.arrange`) as steppers. Hashes
   (`#predict`, `#find`, `#make`, `#mutant`, `#guess`, `?seed=`) and every recorded item id are unchanged; new
   `#questions` opens the Questions mode. `simplify()` still runs only on pages without the studio.
   (2026-10-27, tool audit fixes, branch `fix-bio-tools`, `docs/tool-audit-2026-10.md`) Skills Practice checks one part
   at a time like the chem and physics drills: each part has its own Check; a wrong answer gets the message for the
   slip it matches (`part.slips` from the solver: divide by n, forgot √, °C not K, counted individuals not alleles and
   so on) and the part's method (`part.hint`) before Show the answer; the first try is what is recorded (item ids
   unchanged). Simulators put their key graphs on the stage behind chips (`studioCard` `cfg.views`: enzyme rate
   curve, osmosis mass graph, growth curves, p over generations, pyramids, cell-cycle graphs). Water potential has an
   Explore mode; design drills draw a setup sketch from each scenario's data table with tappable parts (they answer
   the variables drill). Operons and signal transduction re-lay for a portrait phone (DNA on two lines, the ladder in
   two columns). Enzyme "% of best Vmax" divides by the enzyme's Vmax at its optimum, so a denatured enzyme reads 0%.
   The snapdragon Hardy-Weinberg context names its phenotypes (`phen`), so no "carrier" for incomplete dominance.
   (2026-11-10, tool review redesign, branch `claude/tv-bio-redesign`, `docs/tool-review/done/bio-redesign.md`)
   Design drills draw each scenario's own setup (`SCENES` in `design-drills.js`, keyed by scenario id; a new
   scenario without a scene falls back to plain flasks): the organism or apparatus per group, the level under it,
   and the equipment for what is measured and kept the same. Drawn parts are `.dr-part[data-part=i]`, tied to
   variables option i: tapping one answers the drill like its tag, and after Check both show the role. The data
   are a plain bar chart beside the scene (zero line, negative bars point down, ± error bars).
   Signal transduction draws the cascade inside a liver cell (`drawFig`): epinephrine outside, receptors in the
   membrane, then one row of drawn molecules per step on a powers-of-ten scale (3 drawings per factor of 10, the
   key says so), faint rings for a fixed pool, a shaded funnel joining the rows, counts and gains as labels; rows
   with a drug are the tap targets; a G protein locked off or a PKA inhibitor draws a stop line. The tool opens at
   0 s (`readTime.value` 0). The PKA step's note no longer calls 1 PKA per 200 cAMP binding: four cAMP bind each
   PKA (two per regulatory subunit), freeing two catalytic subunits; the 200 is a count ratio (most cAMP is free),
   said in "How this model works". The two-column phone ladder (`ladder2`) is gone: one column fits a phone.
   (2026-11-10, tool review fixes, branch `claude/tv-bio-fix`, `docs/tool-review/bio.md`, notes in
   `docs/tool-review/done/bio-fix.md`) Operons: the Mutant quiz stage draws strain X in every medium (switch parts
   behind "?", mRNA and enzyme made), Explore draws the enzyme band, gene choices sit in the dock. Cell cycle: DNA
   damage is on the main panel at 2% per hour (`damage.value`), damaged cells are red (`popCount` adds `dam` per
   phase). Energy flow pyramids open to scale. Enzyme: pH, inhibitor and enzyme in the dock. Graph builder: points
   table stacks in the dock, data set choice in the dock (Details on a phone). Hardy-Weinberg drift: beads fit the
   jar at any N, Guess N and Compare population sizes draw on the stage. Population growth: live N(t) curve under
   the meadow, fixed habitat scale (the meadow is the largest K the slider allows), flood and frost drawn. Rates:
   bold tangent with a rise-over-run step and a Hide/Show switch, a percent change Explore picture. Questions
   mode keeps the stimulus on the stage for the FRQ (every FRQ says "Use Table 1 above"); tree reading draws its
   Drawing 1 and 2. No item id, hash, data key or recording changed.
10. (2026-10-03) **Free lessons: Units 1 and 2 and every skills lesson.** The brief's "the first
   lesson of each skills topic" is every skills lesson, because a skills topic has one lesson.
   `isFreeTopic` (`scripts/lib/apbio-build.mjs`) marks every topic outside the course units free;
   `topic.free` in the curriculum carries it to `ApBioCore.locked`, the lesson gate and the
   structured data. `freeChapters` in `assets/premium.js` stays `['unit-1', 'unit-2']`, so skills
   *practice* still counts against the 15 a day. One free simulator is the tools branch's to mark
   (`ApBioCore.allowed('tools')` still locks every tool when locked; 0.4b must free one).
11. (2026-10-03) **Registered now, listed once a unit is published.** `apbio` is in
   `assets/courses.js` (status `beta`) and every per-course table, the Worker and the SQL, so the
   course is a full site citizen the moment `bio/data/published.json` lists a chapter. Until then
   `isOpen()` in `scripts/lib/courses.mjs` keeps it off what build scripts write: the hub card,
   the 404 card, its premium.html section, the hub FAQ and structured data
   (`scripts/build-pricing.mjs`), and the sitemap (every page is noindex before launch). Runtime
   lists read the registry directly and show nothing because the generated data is empty (site
   search, the tutor, hub Continue links). Nothing anywhere states a count that is not counted
   from the generated data; premium.js names no bank size for this course.
   `APBIO_PUBLISHED=unit-1` shows the launched state: run `build-apbio`, `build-pricing`,
   `build-sitemap` with it, then again without.
12. (2026-10-03) **Names and the mark.** `name` and `productName` "AP® Biology" (receipts, dialog,
   hub, account); `short` "Biology" (phone header), `rankLabel` "Biology rank", `searchLabel`
   "Biology": a label shown on every page should not need the disclaimer. Aliases `bio`,
   `biology` (A&P keeps `ap`). Manifest `bio/manifest.json` is "LevlPrep — Biology" and the
   OG card says "Biology for the May exam, from scratch": neither carries the mark (an install name
   and a preview card are ad copy; an image cannot carry the disclaimer). The disclaimer is on the
   site home, account, offline, search, privacy, terms and, when the course is open, premium.html
   and the 404 card. Site rule `apbio-trademark` now also checks pages outside `bio/` that show
   "AP®" (disclaimer, adjective, no mark in meta descriptions) and every manifest.
13. (2026-10-03) **The course key never goes into a URL.** `apbio` contains the token "ap"
   (decision 2), so URLs name the course by its folder, `bio`: site search's `?course=`
   (`LevlSearchAll.urlKey`), the header's search link and overlay (`site-chrome.js`), and the
   Polar success URL (`urlCourse` in `worker/src/premium.js`; `returnCourse` in premium.js accepts
   a folder name). The pass id is `bio-2027`.
14. (2026-10-03) **A fixed-date pass.** `{ id: 'bio-2027', label: 'Through June 30, 2027', price:
   25, until: '2027-06-30' }`. The dialog says "One pass, valid through June 30, 2027" and hides
   it after the date. The Worker's PASSES entry has `until: '2027-06-30T23:59:59-10:00'` (end of the
   day in Hawaii, the last US time zone): checkout refuses it after that (410), and the webhook and
   reconcile call `premium_add_pass` with `p_until` and one day as the floor, so a pass runs at
   least to the date whenever it is bought (a purchase behind a running pass or grant starts when
   that ends and still runs to the date; inside the last day it gets one day). The founding
   discount applies exactly as for other passes (the same `FOUNDING_DISCOUNT_ID` at checkout).
15. (2026-10-03) **Under-18 buyers.** terms.html already required a parent or guardian's
   permission (and the parent making the purchase under 16, as Polar's rule); nothing was
   weakened. The purchase dialog now says so for every course, premium.html too, and terms gained
   the fixed-date pass rule (`#fixed-date`) and the College Board in "Not affiliated". Legal
   questions for a person: `docs/apbio-needs-author.md`, "Legal".
16. (2026-10-03) **SQL.** `scripts/sql/migrations/2026-10b-apbio.sql` (named so it sorts after
   `2026-10-audit.sql`: migrations run and are tested in file-name order) re-adds the course check on
   `premium_passes`, `premium_funnel`, `exam_completions` and replaces every function with a
   course list (`report_question`, `join_waitlist`, `count_premium_step`, `premium_add_pass`,
   `record_exam_completion`, `count_premium_paid`), adding `apbio`; `premium_add_pass` gains
   `p_until` (old nine-argument version dropped). Same edits in `schema.sql` and `reports.sql`.
   Run twice against PGlite on the old schema plus the audit migration and on a fresh schema: one
   `premium_add_pass`, checks include `apbio`, a dated pass ends at the date. Not applied anywhere.
17. (2026-10-03) **Exam date default.** `assets/exam-date.js` has `DEFAULTS.apbio` (2027-05-03,
   "AP® Biology exam (Mon, May 3, 2027)"): the card counts down to it, named, until the student
   sets a date; Clear stores "none" so it does not come back. The dashboard's one-time seeding
   (decision 8) is gone.
18. (2026-10-03) **Tutor, search, offline.** The tutor indexes the published notes
   (`bio/assets/notes-index.json`) and the glossary page, falls back to `bio/search.html`, and has
   AP® Biology rules in the Worker (`COURSE_RULES.apbio`: high-school level, mechanism, no released
   exam content, coach FRQs rather than write them). No tutor bank (as A&P). Site search indexes
   published lessons, glossary and notes. `sw.js` precaches the bio shell (`COURSE_URLS.bio`).
19. (2026-10-03) **Checks are data-driven.** `check-weight` budgets the bio shell (50 KB, measured
   45.5), the home and app shells, and, from `notes-index.json`, the first published lesson,
   notes page and unit sheet, plus every bank file (A&P's per-chapter budgets), glossary,
   notes index and summaries. `check-a11y` adds the bio home, glossary, practice, exams and FRQ
   pages and, when they exist, the first lesson, notes page, unit sheet, FRQ and tool;
   `check-console` loads every bio page and runs a practice flow once a topic is published. With
   Unit 1 published both passed after one fix: an unpublished unit's card used opacity, which
   took its text below 4.5:1, and now uses a dashed outline.
20. (2026-10-03) **Privacy "For schools"** (`privacy.html#schools`): no login for student
   content; what a student who never signs in leaves (nothing with a name: device storage, the
   anonymous counter, Umami's cookieless analytics, error and problem reports); what signing in
   adds; Polar for purchases; processors Supabase, Cloudflare, Polar, Umami Cloud, Resend (and
   GitHub Pages, Google Classroom on press); retention as the existing section; no ads, no
   selling, no profiling; deletion in-app or by email; willingness to sign the SDPC NDPA. It
   summarizes the page and adds no new collection.

21. (2026-10-03) **On sale per course.** `COURSES.apbio.onSale: false` in `assets/premium.js`
   keeps the course as before launch (nothing locked, "Coming soon" cards, launch-email sign-ups)
   while the rest of the site is launched: publishing Units 1-3 must not put a paywall in front of
   students when the Polar product does not exist yet. `LevlPremium.launched(course)` answers per
   course; `launched()` is still the site switch. Tested in `scripts/test/premium.test.mjs`.
22. (2026-10-03) **Glossary page budget.** Done (2026-10-03): `bio/glossary.html` is an index in
   the A&P design (anp decision 69). It lists every published term once under its letter, as a link
   to the notes page that teaches it, keeping the `#t-<concept>` anchors; `bio/assets/bio-glossary-page.js`
   draws a letter's definitions from `glossary.json` when the letter is opened (a `#t-` link opens
   its letter and lands on the definition), the filter searches terms and aliases, and the A-Z bar is
   sticky. Its styles are inlined in the page, so bio.css lost the glossary rules, and the old filter
   left bio-glossary.js. The page is 15 KB gzipped with Units 1-4 (it was 44.8 KB); its budget is
   30 KB. The first lesson's budget
   is 13 KB (three stimulus sets' check items).
23. (2026-10-03) **Hub wording.** The hub and 404 cards say "N published topics": `check-site`
   reads "N topics" on those pages as the ochem curriculum's count.

24. (2026-10-03) **No OpenStax material in this course, and none fed to AI tools.** OpenStax
   *Biology 2e* (and *Anatomy and Physiology 2e*) now show CC BY-NC-SA 4.0 and say the books may not
   be ingested into large language models or generative AI offerings without OpenStax's written
   permission. The AP® Biology course uses no OpenStax figure (all 64+ figures are our own SVGs) or
   text, so it needs no OpenStax licence; `sources.html` and the course footer no longer claim one.
   From now on no helper fetches openstax.org or pastes its text into a generation or review step;
   facts are checked from the model's own knowledge and sources whose terms allow it. Earlier
   helpers did fetch OpenStax sections to check facts (Units 1-5, 2026-10-03); owner question in
   `docs/apbio-needs-author.md` (openstax-licence), which also covers the A&P course's OpenStax figures.

25. (2026-10-03) **A long unit's bank is split in two.** A unit of more than 10 topics (only Unit 7,
   with 12) writes `assets/bank/<unit>-a.json` and `-b.json` (and their `-why` files) by course
   order instead of one file, and the curriculum gives each of its topics `bank: "<unit>-a|b"`;
   `ApBioCore.loadQuestions` and `loadWhy` fetch by `topics[].bank || unit`. Reason: Unit 7's one
   file was 55.9 KB gzipped against the 48 KB budget, and check-weight's rule is to split a unit
   rather than raise the budget (a student practicing one topic waits on its file).

26. (2026-10-03) **Cram kit.** `bio/cram.html` (an app page, noindex like dashboard and review: it
   shows one student's plan) with `bio/assets/pages/cram.js`. The plan counts back 21 or 14 days from
   the exam date (the shared `apbio_exam_date` setting, default 2027-05-03; the page has its own date
   field writing the same key) with fixed day templates: 3 weeks = 5 study, practice exam 1, rest,
   exam review, 5 study, rest, 1 study, practice exam 2, review, 3 weak-spot days, the eve; 2 weeks =
   4 study, exam 1, review, rest, 2 study, exam 2, review, 2 weak-spot days, the eve. Each study day
   has two sessions shared over the eight course units in course order, every unit at least one, the
   rest by largest remainder over the midpoint of the unit's exam weight range, times (1.5 − unit
   mastery) when the student has answered questions and the personalised plan is allowed; a unit's
   topics are spread over its sessions in CED order. Weak-spot days take the lowest-mastery units
   (without data, the heaviest) and list topics under 60%. Every study day links the unit sheets,
   the topics' notes, a timed mixed set (10 questions in the first third, 20, then 30) and one FRQ
   (matched to the day's units, no repeat until all are used); exam days link the full practice
   exam; the last day is light review. Days done: `apbio_cram_v1` (this device only, not synced).
   Printable (print CSS keeps the day list). **Timed mixed sets** are a third kind in `exams.js`
   (`?mode=mixed&n=10|20|30`), not a new engine: questions over the published units by exam-weight
   midpoint (as Section I), sets whole, 1.5 min a question (90 min / 60), the same clock, aria-live
   warnings (5 and 1 min on a 15-min set; 10, 5, 1 on longer) and end-of-set review with
   explanations; answers recorded at the end; they never use the free exam. **Premium:** the plan
   outline (exam weight only) is free and printable; the personalised plan and the timed sets need
   `ApBioCore.allowed('cram')` (`cram` joined `WHOLE`; open while `onSale: false`). Linked from the
   course home (the apps card list) and the dashboard (under the exam-date card). premium.js now
   lists the cram kit without "from March 2027" (needs-author cram-kit-claim resolved).

27. (2026-10-06, owner) **Course home in the A&P and ochem layout.** `homePage()` in
   `scripts/build-apbio.mjs` now writes the A&P home's sections: the shared level/XP card beside the
   hero (part bars for the units and the skills track), Start here / Review queue / Today's goal
   cards, "The path through the course" (the eight units, then the skills track as S1, S2, each
   linking its unit page with generated topic counts and exam weights; "Start here" / "You are
   here" on the student's current unit), the dark simulators band (every live simulator; the ones
   without a `premium` flag, osmosis, marked free) and "Try a step." (bank item `bio-cell-size-17`,
   Unit 2, free, stimulus-free single answer; dropped if it ever stops being built or free). The
   four positioning points moved into the hero lede and "What the course covers" / "How to use
   it"; free units and the daily allowance are read from `premium.js` data, every count from the
   generated data. Styles and runtime are forks, `bio/assets/bio-home.css` and `bio-home.js`
   (decision 1: A&P's `anp-home.*` stay untouched), using the same theme.css components; the old
   unit-card and positioning-card rules left `bio.css`. Home 6.3 KB against its 7 KB budget.
28. (2026-10-06, cross-course consistency W-A; supersedes decision 22's page design) **Shared
   glossary.** `bio/glossary.html` is the page every course uses (`docs/course-shell.md`): every
   definition visible, search over term, aliases and definition, a unit filter, a sticky A-Z rail
   (5' end files under F, read as "five prime end"), "Taught in" links, and `#t-<concept>` anchors.
   `assets/course/glossary-page.js` and `glossary-tip.js` replace `bio-glossary-page.js` and
   `bio-glossary.js`; `bio/assets/glossary.json` is in the shared shape written by
   `scripts/lib/glossary.mjs` (search and flashcards adapt it to their old map).

29. (2026-10-17, polish C6, `docs/polish-2026-10-17.md`) **Free unit practice tests and a
   justification trainer**, to the Chemistry, Physics and Calculus standard (no score calculator:
   owner judged it low yield). `scripts/lib/apbio-entry.mjs` (forked from `apcalc-entry.mjs`) writes
   `unit-tests/<unit>.html` for every published unit: 12 fixed, already reviewed bank items (whole
   single-answer sets first, then standalone items over the unit's topics, lesson check items
   skipped), readable without JavaScript, graded live by `pages/sample.js`, free and indexable, in the
   sitemap and the course search, linked from the home's "Practice and study" cards. The trainer is
   `justify.html` (a `pages.json` app, `studio: true`, `css` now a list), `pages/justify.js` and
   `pages/entry.css` forked from Calculus; 32 prompts in `data/justify/<unit>.json` (4 per unit, 7
   skills in `JUSTIFY_SKILLS`, `scripts/lib/apbio-exams.mjs`), served as `assets/justify.json` for
   published units; the first 3 in course order free (`FREE_JUSTIFY`), the rest Premium feature
   `justify` (open while nothing is locked). `check-apbio-content` runs `checkJustify` (format, bold
   task verb, 2 to 4 rubric lines, fuller earning answer, trademark, purpose wording, wrapped tables,
   unit-level ordering); test `scripts/test/apbio-justify.test.mjs`. Independent accuracy check
   `docs/apbio-reviews/justify.md` (separate helper): 1 error and 13 fixes applied; open points in
   `docs/apbio-needs-author.md` ("Justification trainer and unit tests").
30. (2026-10-17, polish C1 to C5) **Course home.** The hero lede is one or two lines (the detail moved
   to "What the course covers"); the Beta note and the trademark disclaimer appear once, in the
   footer; "Practice and study" uses fixed columns (4, 2, 1) and widens the first card so none sits
   alone (`bio-home.css` `.bio-go`); primary buttons use the course green (`--btn-bg` tokens in
   `assets/theme.css`, white text 6.6:1, dark mode 12.3:1).
31. (2026-10-20, `docs/frq-grader.md`) **AI FRQ grader, built and OFF.** "Grade my answer" beside the rubric self-score on each FRQ page (shared `assets/course/frq-grader.js`, Worker `/frq/grade`): Premium only, 10 a day, Claude then the Workers AI backup then the self-score, each point quoting the student's words. Self-scoring stays the default and is never removed; the grader is an estimate the student can overrule. Turned on only after its accuracy eval passes.
32. (2026-10-26) **No Beta label.** Owner: "the label of beta should be removed". The Beta pill, badges and wording are gone site-wide and the course status is `live`; the "not yet reviewed by" note stays on every page and its site rule still checks it, and the course home's FAQ asks "Has this course been reviewed?".
33. (2026-11-17, `docs/tools-v2-osmosis-brief.md`) **Osmosis rebuilt to tools v2** (branch
   `claude/tools-v2-osmosis`, waiting for the owner's look). Explore: one control on the picture (solute outside),
   two tabs (plant cell, animal cell), the settled result at once, a cause line; Test yourself keeps the Predict
   challenges and the potato core questions and FRQ. New: `ApBioTools.studioKit2` (the course's kit adapter),
   `"kit2": true` in `pages.json`, `ApBioMath.osmosis.equilibrium`, an `explore` block in the tool's data. Still
   free. What Explore no longer does is listed as owner questions in the brief.
34. (2026-11-18, `docs/tools-v2-simpson-diversity-brief.md`) **Simpson's diversity index rebuilt to tools v2**
   (branch `claude/tools-v2-simpson-diversity`, waiting for the independent review). Explore: a drawn woodland plot,
   a tray of five trees and Cut on the picture, a D gauge with the most D can be with that many species, a cause
   line, Even it out. Test yourself: Calculate D (the old Practice, unchanged) and Build a community (the old goals).
   New `explore` block in the tool's data, checked by the content check; still free.
35. (2026-11-18, `docs/tools-v2-water-potential-brief.md`) **Water potential rebuilt to tools v2** (branch
   `claude/tools-v2-water-potential`, waiting for the independent review). Explore: a plant cell in an open beaker,
   a written sum on each (solute plus pressure, the total and a word), "Pressure in the cell" as the main knob and
   "Solute outside" as a quiet second one, water arrows and a cause line that follow at once. Test yourself is the
   old Practice mode, unchanged. Still free. What moved is listed in the brief and the owner log.
36. (2026-11-18, `docs/tools-v2-hardy-weinberg-brief.md`) **Hardy-Weinberg rebuilt to tools v2** (branch
   `claude/tools-v2-hardy-weinberg`, collects on `claude/tools-v2-all`, waiting for the independent review).
   Explore: a bed of 100 snapdragons whose pollen and eggs carry R or W, one knob for p on the picture, three signs
   that count the plants and a cause line with p², 2pq and q². Test yourself: "Set the alleles" (targets on a bed
   that is not in bloom) and the unchanged calculations. New: an `explore` block and `targets` in the tool's data,
   a `practice` part in `ApBioTools.studioKit2` (folded onto the one practice mechanism, Simpson's, when it was
   integrated: one "What to practice" dropdown holds Set the alleles and each problem), the first sweep in `scripts/tools-v2/`. Still free. Decisions made
   for the owner are in `docs/tools-v2-owner-log.md`. Review round 1 (blocked, fixed the same day): targets 1 and 3 on
   a pea bed (complete dominance, `pea` in the data) so carriers are met; plants drawn as images, one `<use>` each;
   countable plants; signs sized from their text; the pollen row is part of the control; a frame time check
   (`scripts/tools-v2/hardy-weinberg-perf.mjs`).
37. (2026-11-18, `docs/tools-v2-design-drills-brief.md`) **Design drills rebuilt to tools v2** (branch
   `claude/tools-v2-design-drills`; review PASS 2026-11-18 (recheck 3), integrated on `claude/tools-v2-all`). The tool
   had no free play; Explore is now a drawn bench of bean plants with two tabs: Fair test (tap what the test group
   gets: water, plant food, warmth; every difference is ringed; the cause line says whether the difference can be
   credited) and Sample size (plants per group, ±2 SE bars, New plants). Every drill of the 16 experiments is Test
   yourself ("Experiment drills"), unchanged, with the same record ids. The kit adapter gained a part's own picture
   (`stage` on a part). Still free. Decisions made for the owner are in `docs/tools-v2-owner-log.md`.
38. (2026-11-19, `docs/tools-v2-chi-square-brief.md`) **Chi-square test rebuilt to tools v2** (branch
   `claude/tools-v2-chi-square`, waiting for the independent review; not merged). Explore is a drawn choice chamber of
   pill bugs on a lab bench (the AP behavior lab): two tabs (two chambers, df 1; four chambers, df 3); drag a bug into
   another chamber; each chamber's sign counts the bugs drawn in it against the expected count; under it the χ² graph
   (one coloured piece per chamber, the chance curve, the critical value from the formula sheet at p = 0.05 and its 5%
   tail); "Let them wander" (the null true: about 1 run in 20 crosses the line); 40 or 80 bugs. The old Practice is
   Test yourself, "Problems" (unchanged content, grading and record ids; its figure gained drawings of what was counted
   and the formula sheet table); the old goals are Test yourself, "Challenges". Still free. Open point:
   chi-crit-p01-df1 in `docs/apbio-needs-author.md`.
39. (2026-11-19, `docs/tools-v2-rates-brief.md`) **Rates and percent change rebuilt to tools v2** (branch
   `claude/tools-v2-rates`, waiting for the independent review; not merged). Explore: three tabs on a drawn bench.
   Rate over time: the catalase apparatus (flask, delivery tube, cylinder over a trough, timer, readings on a
   clipboard) with its graph; drag the end of an interval along the readings and the slope triangle, the oxygen band
   in the cylinder and Δy ÷ Δt agree on every frame. Rate at a moment: a tangent on a smooth curve through the
   readings. Percent change: two potato cores on balances, a ruler in tenths of the start. Test yourself: Problems
   (the old Practice, unchanged, same record ids) and Challenges (the old goals and one for percent change). Still
   free. Open points: needs-author `rates-formula-sheet`, `rates-explore-catalase`, `rates-tangent-estimate`.
40. (2026-11-23, `docs/tools-v2-bio-confidence-intervals-brief.md`) **Confidence intervals and error bars rebuilt to
   tools v2** (branch `claude/tools-v2-bio-confidence-intervals`, waiting for the independent review; not merged).
   Explore: two trays of bean seedlings (full light, shade) against a measuring board and a clipboard graph of each
   tray's mean ± 2 SE; drag the shade tray's mean, spread its plants from the tallest one, choose 5, 10 or 20 plants
   (they sprout one by one and each error bar steps shorter), New sample. Every number is read from the plants as
   drawn. Test yourself: Problems (the old Practice, unchanged, same record ids) and Challenges (the old goals and one
   on chance flipping the verdict). Still free. Open point: needs-author `ci-explore-beans`.
41. (2026-11-24, `docs/tools-v2-bio-descriptive-stats-brief.md`) **Descriptive statistics rebuilt to tools v2**
   (branch `claude/tools-v2-bio-descriptive-stats`, waiting for the independent review; not merged). Explore: a tray
   of radish seedlings lined up by height against a measuring board, the mean (blue) and median (amber) as lines
   across it, the middle plant glowing, and a clipboard where the same plants are dots on a plank balanced at the
   mean; drag any plant, add or remove one (3 to 10, fewer on a phone so each plant's column is 44 px). Review round
   1 blocked, fixed 2026-11-24. Every number is read from the plants as drawn. Test yourself:
   Problems (the old Practice, unchanged, same record ids) and Challenges (the old goals). Still free. Open point:
   needs-author `ds-explore-radish`.
42. (2026-11-24, `docs/tools-v2-bio-tree-reading-brief.md`) **Phylogenetic tree reading rebuilt to tools v2**
   (branch `claude/tools-v2-bio-tree-reading`, waiting for the independent review; not merged). Explore: a drawn living
   tree with the organisms at its tips (chordates, land plants, primates drawn to scale); tap two tips and glows run
   down to their most recent common ancestor, tap a node and its branches swing round with nothing changing, and in
   Traits a tick climbs to the branch where each shared derived trait arose. Test yourself: Place the traits and Build
   a tree (the old record ids) and the questions (ids unchanged; the stimulus now reads the drawings left to right).
   Still Premium. Open point: needs-author `tree-explore-v2`.

- 2026-12-20 (owner): the free unit test pages (unit-tests/<unit>.html) were removed; their addresses 301 to practice.html?unit=<unit>. Unit tests are taken in Practice (pick the unit) or the timed unit test in Exams.

43. (2026-12-21, `docs/tools-v2-bio-meiosis-nondisjunction-brief.md`, `docs/tools-v2-bio-operons-brief.md`) **Meiosis and
   nondisjunction and Lac and trp operons rebuilt to tools v2** (lean process, branch `claude/tools-v2-bio-lean2`, waiting
   for the independent review; not merged). `"kit2": true` for both in `pages.json`; both pages also load
   `bio-skill-problems.js` (new kinds `mei` and `op`, checked in each tool's validator, `checkPractice`); Explore words in
   an `explore` block and practice contexts in a `practice` block of each tool's data. Every old record id, `#make`,
   `#mutant`, `#questions` and `#frq` kept. Contested points: `docs/apbio-needs-author.md` (meiosis-v2-picture,
   meiosis-practice-karyotypes, operons-v2-picture).

44. (2026-12-23, `docs/tools-v2-bio-cell-cycle-checkpoints-brief.md`, `docs/tools-v2-bio-signal-transduction-amplification-brief.md`)
   **Cell cycle checkpoints and Signal transduction and amplification rebuilt to tools v2** (lean process, branch
   `claude/tools-v2-bio4`; the independent review of 2026-12-23 blocked with six must fixes, all fixed the same day with
   every should fix (each brief's "Review fixes" section); waiting for the recheck; not merged). `"kit2": true` for both in `pages.json`; both
   pages load `bio-skill-problems.js` (new kinds `cc` and `sig`, keys recomputed in each tool's validator,
   `checkPractice`, with depth floors); Explore words in an `explore` block and practice contexts in a `practice` block.
   Every old record id (`cell-cycle-checkpoints:find-<case>:a`, the questions), `#find`, `#questions` and `#frq` kept.
   Contested points: `docs/apbio-needs-author.md`, heading bio-lean4-v2.
45. (2026-12-24, tools v2) **Population growth rebuilt** (`docs/tools-v2-bio-population-growth-brief.md`), with practice kind `pop`. No tool
   of the course is on the old layout now.

## 4. Map format (Phase 0)

`docs/apbio-dependency-map.json` (validated by `scripts/lib/apbio-map.mjs`, checked by
`scripts/check-apbio-map.mjs`). Source for unit/topic facts: `docs/apbio-ced-map.json`.

```
{ "about", "version", "ced": { "edition", "effective", "note" },
  "bigIdeas":  [{ "id": "EVO|ENE|IST|SYI", "name", "summary" }],
  "practices": [{ "id": 1..6, "name", "mcqWeight": [min, max] }],
  "parts":     [{ "id": "course", "title" }, { "id": "skills", "title": "Skills" }],
  "chapters":  [{ "id": "unit-1", "n": 1, "part": "course", "title", "weight": [8, 11],
                  "tools": { "simulators": [], "frqThemes": [], "stimulusThemes": [],
                             "comparisonTables": [], "pathways": [] } },
                { "id": "skills-stats", "part": "skills", "title", ... }],
  "topics":    [{ "id": "<slug>", "ced": "1.1" | null, "title", "chapter", "kind": "concept|skill|drill",
                  "bigIdeas": [], "practices": [focus practice ids], "after": "<topic id>" (skills
                  and drills only: placed right after that topic in the course order),
                  "searchPhrase" }],
  "concepts":  [{ "id", "term", "aliases": [], "taughtIn": "<topic id>", "dependsOn": [] }],
  "everydayWords": { "about", "words": [] },
  "circularDependencies": [{ "id", "problem", "resolution": "pull-forward|preview", "into": [],
                  "fullIn": [], "detail" }] }
```

Course order: unit topics in CED order; each skill/drill topic sits right after its `after`
topic. Slugs and ids never contain the token "ap" (decision 2). Ordering rule as A&P: no concept
used before the topic that teaches it, except everyday words and declared preview boxes.

## 5. Open items

See `docs/apbio-needs-author.md`.

## 6. AP® Biology launch: owner checklist (only you can do these)

In this order. The Worker sends `p_until` to `premium_add_pass` only for the dated AP® Biology
pass, so other courses' purchases work before and after the migration; an AP® Biology purchase,
or a waitlist sign-up for it, needs the migration first. Until step 3 is done, AP® Biology is
fully open with "Premium coming soon" (`onSale: false` in `assets/premium.js`, decision 21);
step 5 turns the sale on.

- [x] **1. Apply the migration before selling.** Supabase → project → SQL Editor → New query → paste
      `scripts/sql/migrations/2026-10b-apbio.sql` → Run (idempotent). Check:
      `select pg_get_constraintdef(oid) from pg_constraint where conname = 'premium_passes_course_check';`
      lists `apbio`, and `select count(*) from pg_proc where proname = 'premium_add_pass';` is 1.
- [x] **2. Create the Polar product.** Polar → Products → New product:
      - Name: **AP® Biology Premium (through June 30, 2027)**
      - Pricing: **one-time purchase, fixed price, $25.00 USD**
      - Description: "Premium for LevlPrep's AP® Biology course until June 30, 2027, whenever you
        buy it: every interactive lesson, every simulator, unlimited practice and review, all
        free-response questions and practice exams, the cram kit (study plans and timed sets) and the full
        dashboard. One-time, never renews. Buyers under 18 need a parent or guardian's permission.
        AP® is a trademark registered by the College Board, which is not affiliated with, and does
        not endorse, this site."
      - If the founding-member discount (Polar → Discounts) is limited to products, add this one.
      Copy the product id.
- [x] **3. Add it to `POLAR_PRODUCTS`.** Cloudflare → Workers → levlprep-ask → Settings →
      Variables and Secrets → `POLAR_PRODUCTS` (plaintext JSON, pass id → Polar product id). Add one
      entry to the existing object, keeping the five there:
      `"bio-2027": "<the product id from step 2>"`, e.g.
      `{"nremt-90":"…","ochem-semester":"…","ochem-year":"…","anp-semester":"…","anp-year":"…","bio-2027":"<id>"}`.
- [ ] **4. Deploy the Worker** after merging to main (the "Deploy Worker" Action, or paste
      `worker/dist/worker.js`). Then buy `bio-2027` once in Polar's sandbox (or with a 100% code),
      check the `premium_passes` row ends `2027-07-01 09:59:59+00` (June 30, 23:59:59 Hawaii), and
      refund it from the Account page.
- [x] **5. Units 1-3 and the skills track published in Beta** (2026-10-03), each after its
      independent accuracy check (`docs/apbio-reviews/`).
- [x] **6. Put the pass on sale.** After steps 1-4: in `assets/premium.js`, delete `onSale: false`
      from `COURSES.apbio`, bump `CACHE` in `sw.js`, commit to main. Free users then meet the gates
      (Units 3+, every simulator but osmosis, FRQ rubrics outside Units 1-2, more than one exam,
      more than 15 questions a day).


## Printable practice sets (2026-12-23)

`bio/print/biology-practice-set-1.pdf` (Units 1 to 4, 20 questions from the bank, key with reasons) is linked from the
teachers page. Built by `scripts/print-sets/apbio-set-1.py`; rerun it and reprint the PDF if one of its questions changes.
