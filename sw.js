// Offline support for LevlPrep. Precaches the core pages/assets so the
// site works with no connection; everything else (the 3D body-map model,
// the three.js vendor bundle, the ochem course, the font files) is cached the
// first time it's actually requested, so a first visit isn't stuck
// downloading 15MB+ before it's usable.
//
// This lives at the site ROOT rather than under nremt/ because a service
// worker only sees fetches inside its own scope, and the shared account and
// progression modules (/assets/account.js, /assets/hub-progress.js) are
// loaded by every subject from outside nremt/. Registered from nremt/ this
// worker never saw those requests, so going offline silently cost the app
// its level, XP and streak. Root scope also means ochem pages get the same
// offline behavior for free.
//
// Pages/CSS/JS use network-first: when online, always fetch the latest
// version and update the cache, so a site update reaches every open tab on
// its next load instead of being stuck behind a stale cache indefinitely.
// The cached copy is served when the network fails (whatever its age), or
// when the network has not answered in NETWORK_TIMEOUT_MS (weak campus wifi
// used to leave a blank page for as long as the browser cared to wait) and
// the copy is under a day old. An older copy waits for the network: a slow
// moment once showed the owner a home page from eight weeks before (2027-01-02).
// The network answer still lands in the cache for next time.
// Bump CACHE_NAME whenever this file changes, so old cached entries are
// dropped instead of lingering forever.
//
// Two caches, not one. Bumping CACHE_NAME used to delete everything, so a
// one-line CSS change made every device re-download the 3.2 MB body-map
// model, the 670 KB three.js bundle and the fonts. Those never change with
// the shell, so they live in STATIC_CACHE, which activate leaves alone.
// They are served stale-while-revalidate: the cached copy at once, and a
// fresh fetch behind it replaces the copy, so a replaced image or figure
// (same path, new bytes) shows up on the next view instead of never.
const CACHE_NAME = 'levlprep-v137';
const STATIC_CACHE = 'levlprep-static';
/* Precached per course (site audit 2026-10, performance: about 110 URLs
   across all three courses were fetched on a first visit to any page). Install
   takes only the site shell below; a course's own shell (COURSE_URLS) is
   warmed in the background the first time a page of that course is opened,
   so someone studying only ochem never downloads the NREMT question bank. */
const PRECACHE_URLS = [
  'index.html',
  // Shown in place of an uncached page while offline. Precached rather than
  // cached on demand for the obvious reason: it is only ever needed at the
  // moment nothing can be fetched.
  'offline.html',
  'assets/theme.css',
  'assets/fonts/fonts.css',
  'assets/account.js',
  'assets/premium.js',
  'assets/hub-progress.js',
  'assets/site-chrome.js',
  'assets/tutor-launcher.js',
  'assets/tutor.js',
  'assets/announce.js',
  'assets/motion.js',
  // The end-of-session next step and the cross-course card, fetched on demand
  // by site-chrome.js. Precached so an end screen offline still has one.
  'assets/next-step.js',
  'assets/next-step.css',
  'assets/cross-course.js',
  'assets/analytics.js',
  'assets/chime.js',
  'assets/icon.svg',
  'assets/exam-date.js',
  // The shared course shell (docs/course-shell.md): every study page loads these.
  'assets/course/base.css',
  'assets/course/study.css',
  // Round 3 redesign styles (docs/site-redesign.md).
  'assets/course/r3-inner.css',
  'assets/course/r3-reading.css',
  'assets/course/r3-study.css',
  'assets/course/r3-tools.css',
  'assets/course/r3.css',
  'assets/course/study.js',
  'assets/course/practice-panel.js',
  'assets/course/practice-panel.css',
  'assets/course/learn.js',
  'assets/course/more-menu.js',
  'assets/course/glossary-tip.js',
  'assets/course/glossary-page.js',
  'assets/course/glossary.css',
  // Fetched on demand (site-chrome.js, LevlLazy) at the end of an exam or a
  // chapter, which is exactly when a student on a train has no signal.
  'assets/share.js',
  'assets/invite.js',
  'assets/milestones.js',
  'assets/milestones.css',
  'certificate.html',
  'assets/certificate.js',
  'search.html',
  // Shared look and contents rail of the site pages (search, privacy, terms, changelog).
  'assets/site-pages.css',
  'assets/site-toc.js',
  'assets/site-search-all.js',
  'assets/site-search.js',
];

// One entry per course folder in assets/courses.js (scripts/check-courses.mjs).
const COURSE_URLS = {};
COURSE_URLS.nremt = [
  'nremt/index.html',
  'nremt/practice.html',
  'nremt/body-map.html',
  'nremt/flowcharts.html',
  'nremt/glossary.html',
  'nremt/assets/glossary.json',
  'nremt/mnemonics.html',
  'nremt/scenario-sim.html',
  'nremt/skillsheets.html',
  'nremt/sound-trainer.html',
  'nremt/study-notes.html',
  // The forty chapters themselves. study-notes.html is a 58 KB shell since the
  // split, and without this file it is a shell that says "the notes did not
  // load" — so the data is content, not an optional extra.
  'nremt/assets/study-notes.json',
  'nremt/review.html',
  'nremt/exams.html',
  'nremt/practice-engine.js',
  'nremt/assets/tei-items.js',
  'nremt/assets/cat.js',
  'nremt/practice.css',
  'nremt/practice-study.js',
  'nremt/flashcards.html',
  'nremt/assets/flashcards-page.js',
  'nremt/assets/premium-gates.js',
  'nremt/assets/flashcards.json',
  'nremt/exam-day.html',
  'nremt/dashboard.html',
  'nremt/tools.html',
  'nremt/search.html',
  'nremt/manifest.json',
  'nremt/assets/nav.js',
  // What every stored record means. practice.html cannot resolve a single
  // saved question without it, so it is shell, not content.
  'nremt/assets/question-ids.js',
  'nremt/assets/icon.svg',
  // The three tool behaviours. Small, and each one is the difference between a
  // page that works offline and a page that renders as inert text offline —
  // flowcharts and skillsheets in particular are now drills rather than
  // documents, and a drill that will not start is worse than the document was.
  'nremt/assets/flow-drill.js',
  'nremt/assets/flow-build.js',
  'nremt/assets/scenario-monitor.js',
  'nremt/assets/scenario-care.js',
  'nremt/assets/station-run.js',
  'nremt/assets/station-patient.js',
  'nremt/assets/body-figures.js',
  'nremt/assets/sound-bank.js',
  'nremt/assets/sound-stage.js',
  // The shared tool layer: misses into Review, and the 3D body (its model and
  // three.js stay runtime-cached, as before).
  'nremt/assets/tool-results.js',
  'nremt/assets/body-content.js',
  'assets/body3d/viewer.js',
  'nremt/assets/burns.js',
];

COURSE_URLS.ochem = [
  // The ochem shell. That course was cached only as pages happened to be
  // visited, so the one page a reader opens specifically to FIND something was
  // the one most likely not to be there when they were offline.
  // (No apostrophes in this block: the precache test parses this list by
  // pulling quoted strings out of the file, and one would open a string.)
  'ochem/index.html',
  'ochem/learn.html',
  'ochem/search.html',
  'ochem/tools.html',
  'ochem/manifest.json',
  'ochem/assets/ochem.css',
  'ochem/assets/ochem-premium.js',
  'ochem/assets/ochem-nav.js',
  'ochem/assets/curriculum.js',
  'ochem/assets/tools-registry.js',
  // The flashcard deck, whole: the page, its scripts, the generated deck and
  // the concept teach strings its concept cards are built from. A deck is the
  // thing most likely to be opened on a train, and a deck that loads only
  // when the tunnel ends is not one. About 105 KB gzipped for all of it.
  'ochem/flashcards.html',
  'ochem/assets/flashcards-page.js',
  'ochem/assets/flashcard-scheduler.js',
  'ochem/assets/flashcards.json',
  'ochem/assets/concepts.js',
  'ochem/assets/concept-teach.json',
  'ochem/assets/mastery-engine.js',
  'ochem/assets/ochem-xp.js',
  'ochem/dashboard.html',
  'ochem/exams.html',
  'ochem/assets/exam-core.js',
  'ochem/assets/exams-page.js',
  'ochem/glossary.html',
  'ochem/assets/glossary.json',
];

COURSE_URLS['anatomy-physiology'] = [
  // The A&P shell: the course home, the lesson list, search and the runtime
  // every A&P page loads. Lessons, notes and figures are cached as visited.
  'anatomy-physiology/index.html',
  'anatomy-physiology/learn.html',
  'anatomy-physiology/search.html',
  'anatomy-physiology/tools.html',
  'anatomy-physiology/manifest.json',
  'anatomy-physiology/assets/anp.css',
  'anatomy-physiology/assets/anp-curriculum.js',
  'anatomy-physiology/assets/anp-core.js',
  'anatomy-physiology/assets/anp-questions.js',
  'anatomy-physiology/assets/anp-nav.js',
  'anatomy-physiology/assets/glossary.json',
  'anatomy-physiology/dashboard.html',
];
COURSE_URLS.bio = [
  // The AP® Biology shell (key apbio, folder bio): home, learn, search, tools,
  // dashboard and the runtime every course page loads. Lessons, notes, the
  // bank and figures are cached as visited.
  'bio/index.html',
  'bio/learn.html',
  'bio/search.html',
  'bio/tools.html',
  'bio/dashboard.html',
  'bio/manifest.json',
  'bio/assets/bio.css',
  'bio/assets/bio-curriculum.js',
  'bio/assets/bio-core.js',
  'bio/assets/bio-questions.js',
  'bio/assets/bio-nav.js',
  'bio/assets/glossary.json',
];
COURSE_URLS.chem = [
  // The AP® Chemistry shell (key apchem, folder chem), the same files as Biology.
  'chem/index.html',
  'chem/learn.html',
  'chem/search.html',
  'chem/tools.html',
  'chem/dashboard.html',
  'chem/manifest.json',
  'chem/assets/chem.css',
  'chem/assets/chem-curriculum.js',
  'chem/assets/chem-core.js',
  'chem/assets/chem-questions.js',
  'chem/assets/chem-nav.js',
  'chem/assets/glossary.json',
];
COURSE_URLS.physics = [
  // The AP® Physics 1 shell (key apphys, folder physics), the same files as Chemistry.
  'physics/index.html',
  'physics/learn.html',
  'physics/search.html',
  'physics/tools.html',
  'physics/dashboard.html',
  'physics/manifest.json',
  'physics/assets/phys.css',
  'physics/assets/phys-curriculum.js',
  'physics/assets/phys-core.js',
  'physics/assets/phys-questions.js',
  'physics/assets/phys-nav.js',
  'physics/assets/glossary.json',
];
COURSE_URLS.calculus = [
  // The AP® Calculus AB shell (key apcalc, folder calculus), as Physics plus
  // the parser and the math renderer every question page loads.
  'calculus/index.html',
  'calculus/learn.html',
  'calculus/search.html',
  'calculus/tools.html',
  'calculus/dashboard.html',
  'calculus/manifest.json',
  'calculus/assets/calc.css',
  'calculus/assets/calc-curriculum.js',
  'calculus/assets/calc-core.js',
  'calculus/assets/calc-expr.js',
  'calculus/assets/calc-math.js',
  'calculus/assets/calc-questions.js',
  'calculus/assets/calc-nav.js',
  'calculus/assets/glossary.json',
];
COURSE_URLS['calculus-bc'] = [
  // The AP® Calculus BC shell (key apcalcbc, folder calculus-bc): its own pages,
  // curriculum and glossary, plus the AB runtime files that BC pages run
  // (docs/apcalcbc-architecture.md).
  'calculus-bc/index.html',
  'calculus-bc/learn.html',
  'calculus-bc/search.html',
  'calculus-bc/tools.html',
  'calculus-bc/dashboard.html',
  'calculus-bc/manifest.json',
  'calculus-bc/assets/cbc.css',
  'calculus-bc/assets/calc-curriculum.js',
  'calculus-bc/assets/cbc-interval.js',
  'calculus-bc/assets/glossary.json',
  'calculus/assets/calc.css',
  'calculus/assets/calc-core.js',
  'calculus/assets/calc-expr.js',
  'calculus/assets/calc-math.js',
  'calculus/assets/calc-questions.js',
  'calculus/assets/calc-nav.js',
];
COURSE_URLS.statistics = [
  // The AP® Statistics shell (key apstat, folder statistics), as Calculus plus
  // the distributions library and the graders every question page loads.
  'statistics/index.html',
  'statistics/learn.html',
  'statistics/search.html',
  'statistics/tools.html',
  'statistics/dashboard.html',
  'statistics/manifest.json',
  'statistics/assets/stat.css',
  'statistics/assets/stat-curriculum.js',
  'statistics/assets/stat-core.js',
  'statistics/assets/stat-expr.js',
  'statistics/assets/stat-math.js',
  'statistics/assets/stat-dist.js',
  'statistics/assets/stat-grade.js',
  'statistics/assets/stat-questions.js',
  'statistics/assets/stat-nav.js',
  'statistics/assets/glossary.json',
];
COURSE_URLS['environmental-science'] = [
  // The AP® Environmental Science shell (key apenv, folder
  // environmental-science), as Statistics with the calculation recipes in
  // place of the distributions library.
  'environmental-science/index.html',
  'environmental-science/learn.html',
  'environmental-science/search.html',
  'environmental-science/tools.html',
  'environmental-science/dashboard.html',
  'environmental-science/manifest.json',
  'environmental-science/assets/env.css',
  'environmental-science/assets/env-curriculum.js',
  'environmental-science/assets/env-core.js',
  'environmental-science/assets/env-expr.js',
  'environmental-science/assets/env-math.js',
  'environmental-science/assets/env-calc.js',
  'environmental-science/assets/env-grade.js',
  'environmental-science/assets/env-questions.js',
  'environmental-science/assets/env-nav.js',
  'environmental-science/assets/glossary.json',
];
COURSE_URLS['psychology'] = [
  // The AP® Psychology shell (key appsych, folder psychology), as
  // Environmental Science with the descriptive statistics library in place
  // of the calculation recipes and no setup parser.
  'psychology/index.html',
  'psychology/learn.html',
  'psychology/search.html',
  'psychology/tools.html',
  'psychology/dashboard.html',
  'psychology/manifest.json',
  'psychology/assets/psy.css',
  'psychology/assets/psy-curriculum.js',
  'psychology/assets/psy-core.js',
  'psychology/assets/psy-math.js',
  'psychology/assets/psy-stats.js',
  'psychology/assets/psy-grade.js',
  'psychology/assets/psy-questions.js',
  'psychology/assets/psy-nav.js',
  'psychology/assets/glossary.json',
];
COURSE_URLS['macroeconomics'] = [
  // The AP® Macroeconomics shell (key apmacro, folder macroeconomics), as
  // Psychology with the macro calculations and the graph model in place of
  // the statistics library.
  'macroeconomics/index.html',
  'macroeconomics/learn.html',
  'macroeconomics/search.html',
  'macroeconomics/tools.html',
  'macroeconomics/dashboard.html',
  'macroeconomics/manifest.json',
  'macroeconomics/assets/mac.css',
  'macroeconomics/assets/mac-curriculum.js',
  'macroeconomics/assets/mac-core.js',
  'macroeconomics/assets/mac-math.js',
  'macroeconomics/assets/mac-calc.js',
  'macroeconomics/assets/mac-graph.js',
  'macroeconomics/assets/mac-grade.js',
  'macroeconomics/assets/mac-questions.js',
  'macroeconomics/assets/mac-nav.js',
  'macroeconomics/assets/glossary.json',
];
COURSE_URLS['microeconomics'] = [
  // The AP® Microeconomics shell (key apmicro, folder microeconomics), as
  // Macroeconomics with the micro calculations, the graph model and the
  // payoff matrix.
  'microeconomics/index.html',
  'microeconomics/learn.html',
  'microeconomics/search.html',
  'microeconomics/tools.html',
  'microeconomics/dashboard.html',
  'microeconomics/manifest.json',
  'microeconomics/assets/mic.css',
  'microeconomics/assets/mic-curriculum.js',
  'microeconomics/assets/mic-core.js',
  'microeconomics/assets/mic-math.js',
  'microeconomics/assets/mic-calc.js',
  'microeconomics/assets/mic-graph.js',
  'microeconomics/assets/mic-matrix.js',
  'microeconomics/assets/mic-grade.js',
  'microeconomics/assets/mic-questions.js',
  'microeconomics/assets/mic-nav.js',
  'microeconomics/assets/glossary.json',
];
COURSE_URLS['human-geography'] = [
  // The AP® Human Geography shell (key aphug, folder human-geography), as
  // Psychology with the geography arithmetic, the map renderer and the model
  // item in place of the statistics library.
  'human-geography/index.html',
  'human-geography/learn.html',
  'human-geography/search.html',
  'human-geography/tools.html',
  'human-geography/dashboard.html',
  'human-geography/manifest.json',
  'human-geography/assets/hug.css',
  'human-geography/assets/hug-curriculum.js',
  'human-geography/assets/hug-core.js',
  'human-geography/assets/hug-math.js',
  'human-geography/assets/hug-calc.js',
  'human-geography/assets/hug-model.js',
  'human-geography/assets/hug-grade.js',
  'human-geography/assets/hug-questions.js',
  'human-geography/assets/hug-nav.js',
  'human-geography/assets/glossary.json',
];
COURSE_URLS['genetics'] = [
  // The Genetics shell: the recipes, the expression parser and the grader every question page loads.
  'genetics/index.html',
  'genetics/learn.html',
  'genetics/search.html',
  'genetics/tools.html',
  'genetics/dashboard.html',
  'genetics/manifest.json',
  'genetics/assets/gen.css',
  'genetics/assets/gen-curriculum.js',
  'genetics/assets/gen-core.js',
  'genetics/assets/gen-math.js',
  'genetics/assets/gen-calc.js',
  'genetics/assets/gen-expr.js',
  'genetics/assets/gen-grade.js',
  'genetics/assets/gen-questions.js',
  'genetics/assets/gen-nav.js',
  'genetics/assets/glossary.json',
];
COURSE_URLS['nutrition'] = [
  // The Nutrition shell: the recipes, the expression parser and the grader every question page loads.
  'nutrition/index.html',
  'nutrition/learn.html',
  'nutrition/search.html',
  'nutrition/tools.html',
  'nutrition/dashboard.html',
  'nutrition/manifest.json',
  'nutrition/assets/ntr.css',
  'nutrition/assets/ntr-curriculum.js',
  'nutrition/assets/ntr-core.js',
  'nutrition/assets/ntr-math.js',
  'nutrition/assets/ntr-calc.js',
  'nutrition/assets/ntr-expr.js',
  'nutrition/assets/ntr-grade.js',
  'nutrition/assets/ntr-questions.js',
  'nutrition/assets/ntr-nav.js',
  'nutrition/assets/glossary.json',
];
COURSE_URLS['developmentalpsychology'] = [
  // The Developmental Psychology shell: the recipes, the expression parser and the grader every question page loads.
  'developmentalpsychology/index.html',
  'developmentalpsychology/learn.html',
  'developmentalpsychology/search.html',
  'developmentalpsychology/tools.html',
  'developmentalpsychology/dashboard.html',
  'developmentalpsychology/manifest.json',
  'developmentalpsychology/assets/dvp.css',
  'developmentalpsychology/assets/dvp-curriculum.js',
  'developmentalpsychology/assets/dvp-core.js',
  'developmentalpsychology/assets/dvp-math.js',
  'developmentalpsychology/assets/dvp-calc.js',
  'developmentalpsychology/assets/dvp-expr.js',
  'developmentalpsychology/assets/dvp-grade.js',
  'developmentalpsychology/assets/dvp-questions.js',
  'developmentalpsychology/assets/dvp-nav.js',
  'developmentalpsychology/assets/glossary.json',
];
COURSE_URLS['sociology'] = [
  // The Sociology shell: the recipes, the expression parser and the grader every question page loads.
  'sociology/index.html',
  'sociology/learn.html',
  'sociology/search.html',
  'sociology/tools.html',
  'sociology/dashboard.html',
  'sociology/manifest.json',
  'sociology/assets/sgy.css',
  'sociology/assets/sgy-curriculum.js',
  'sociology/assets/sgy-core.js',
  'sociology/assets/sgy-math.js',
  'sociology/assets/sgy-calc.js',
  'sociology/assets/sgy-expr.js',
  'sociology/assets/sgy-grade.js',
  'sociology/assets/sgy-questions.js',
  'sociology/assets/sgy-nav.js',
  'sociology/assets/glossary.json',
];
COURSE_URLS['intropsychology'] = [
  // The Introductory Psychology shell: the recipes, the expression parser and the grader every question page loads.
  'intropsychology/index.html',
  'intropsychology/learn.html',
  'intropsychology/search.html',
  'intropsychology/tools.html',
  'intropsychology/dashboard.html',
  'intropsychology/manifest.json',
  'intropsychology/assets/ips.css',
  'intropsychology/assets/ips-curriculum.js',
  'intropsychology/assets/ips-core.js',
  'intropsychology/assets/ips-math.js',
  'intropsychology/assets/ips-calc.js',
  'intropsychology/assets/ips-expr.js',
  'intropsychology/assets/ips-grade.js',
  'intropsychology/assets/ips-questions.js',
  'intropsychology/assets/ips-nav.js',
  'intropsychology/assets/glossary.json',
];
COURSE_URLS['collegecalculus'] = [
  // The Calculus shell: the recipes, the expression parser and the grader every question page loads.
  'collegecalculus/index.html',
  'collegecalculus/learn.html',
  'collegecalculus/search.html',
  'collegecalculus/tools.html',
  'collegecalculus/dashboard.html',
  'collegecalculus/manifest.json',
  'collegecalculus/assets/ccl.css',
  'collegecalculus/assets/ccl-curriculum.js',
  'collegecalculus/assets/ccl-core.js',
  'collegecalculus/assets/ccl-math.js',
  'collegecalculus/assets/ccl-calc.js',
  'collegecalculus/assets/ccl-expr.js',
  'collegecalculus/assets/ccl-cas.js',
  'collegecalculus/assets/ccl-grade.js',
  'collegecalculus/assets/ccl-questions.js',
  'collegecalculus/assets/ccl-nav.js',
  'collegecalculus/assets/glossary.json',
];
COURSE_URLS['generalbiology'] = [
  // The General Biology shell: the recipes, the expression parser and the grader every question page loads.
  'generalbiology/index.html',
  'generalbiology/learn.html',
  'generalbiology/search.html',
  'generalbiology/tools.html',
  'generalbiology/dashboard.html',
  'generalbiology/manifest.json',
  'generalbiology/assets/gbi.css',
  'generalbiology/assets/gbi-curriculum.js',
  'generalbiology/assets/gbi-core.js',
  'generalbiology/assets/gbi-math.js',
  'generalbiology/assets/gbi-calc.js',
  'generalbiology/assets/gbi-expr.js',
  'generalbiology/assets/gbi-grade.js',
  'generalbiology/assets/gbi-questions.js',
  'generalbiology/assets/gbi-nav.js',
  'generalbiology/assets/glossary.json',
];
COURSE_URLS['immunology'] = [
  // The Immunology shell: the recipes, the expression parser and the grader every question page loads.
  'immunology/index.html',
  'immunology/learn.html',
  'immunology/search.html',
  'immunology/tools.html',
  'immunology/dashboard.html',
  'immunology/manifest.json',
  'immunology/assets/imm.css',
  'immunology/assets/imm-curriculum.js',
  'immunology/assets/imm-core.js',
  'immunology/assets/imm-math.js',
  'immunology/assets/imm-calc.js',
  'immunology/assets/imm-expr.js',
  'immunology/assets/imm-grade.js',
  'immunology/assets/imm-questions.js',
  'immunology/assets/imm-nav.js',
  'immunology/assets/glossary.json',
];
COURSE_URLS['biostatistics'] = [
  // The Biostatistics shell: the recipes, the expression parser and the grader every question page loads.
  'biostatistics/index.html',
  'biostatistics/learn.html',
  'biostatistics/search.html',
  'biostatistics/tools.html',
  'biostatistics/dashboard.html',
  'biostatistics/manifest.json',
  'biostatistics/assets/bst.css',
  'biostatistics/assets/bst-curriculum.js',
  'biostatistics/assets/bst-core.js',
  'biostatistics/assets/bst-math.js',
  'biostatistics/assets/bst-calc.js',
  'biostatistics/assets/bst-expr.js',
  'biostatistics/assets/bst-grade.js',
  'biostatistics/assets/bst-questions.js',
  'biostatistics/assets/bst-nav.js',
  'biostatistics/assets/glossary.json',
];
COURSE_URLS['humanphysiology'] = [
  // The Human Physiology shell: the recipes, the expression parser and the grader every question page loads.
  'humanphysiology/index.html',
  'humanphysiology/learn.html',
  'humanphysiology/search.html',
  'humanphysiology/tools.html',
  'humanphysiology/dashboard.html',
  'humanphysiology/manifest.json',
  'humanphysiology/assets/hph.css',
  'humanphysiology/assets/hph-curriculum.js',
  'humanphysiology/assets/hph-core.js',
  'humanphysiology/assets/hph-math.js',
  'humanphysiology/assets/hph-calc.js',
  'humanphysiology/assets/hph-expr.js',
  'humanphysiology/assets/hph-grade.js',
  'humanphysiology/assets/hph-questions.js',
  'humanphysiology/assets/hph-nav.js',
  'humanphysiology/assets/glossary.json',
];
COURSE_URLS['ecology'] = [
  // The Ecology shell: the recipes, the expression parser and the grader every question page loads.
  'ecology/index.html',
  'ecology/learn.html',
  'ecology/search.html',
  'ecology/tools.html',
  'ecology/dashboard.html',
  'ecology/manifest.json',
  'ecology/assets/eco.css',
  'ecology/assets/eco-curriculum.js',
  'ecology/assets/eco-core.js',
  'ecology/assets/eco-math.js',
  'ecology/assets/eco-calc.js',
  'ecology/assets/eco-expr.js',
  'ecology/assets/eco-grade.js',
  'ecology/assets/eco-questions.js',
  'ecology/assets/eco-nav.js',
  'ecology/assets/glossary.json',
];
COURSE_URLS['evolution'] = [
  // The Evolution shell: the recipes, the expression parser and the grader every question page loads.
  'evolution/index.html',
  'evolution/learn.html',
  'evolution/search.html',
  'evolution/tools.html',
  'evolution/dashboard.html',
  'evolution/manifest.json',
  'evolution/assets/evo.css',
  'evolution/assets/evo-curriculum.js',
  'evolution/assets/evo-core.js',
  'evolution/assets/evo-math.js',
  'evolution/assets/evo-calc.js',
  'evolution/assets/evo-expr.js',
  'evolution/assets/evo-grade.js',
  'evolution/assets/evo-questions.js',
  'evolution/assets/evo-nav.js',
  'evolution/assets/glossary.json',
];
COURSE_URLS['collegephysics'] = [
  // The College Physics shell: the recipes, the expression parser and the grader every question page loads.
  'collegephysics/index.html',
  'collegephysics/learn.html',
  'collegephysics/search.html',
  'collegephysics/tools.html',
  'collegephysics/dashboard.html',
  'collegephysics/manifest.json',
  'collegephysics/assets/cph.css',
  'collegephysics/assets/cph-curriculum.js',
  'collegephysics/assets/cph-core.js',
  'collegephysics/assets/cph-math.js',
  'collegephysics/assets/cph-calc.js',
  'collegephysics/assets/cph-expr.js',
  'collegephysics/assets/cph-grade.js',
  'collegephysics/assets/cph-questions.js',
  'collegephysics/assets/cph-nav.js',
  'collegephysics/assets/glossary.json',
];
COURSE_URLS['generalchemistry'] = [
  // The General Chemistry shell: the recipes, the expression parser and the grader every question page loads.
  'generalchemistry/index.html',
  'generalchemistry/learn.html',
  'generalchemistry/search.html',
  'generalchemistry/tools.html',
  'generalchemistry/dashboard.html',
  'generalchemistry/manifest.json',
  'generalchemistry/assets/gch.css',
  'generalchemistry/assets/gch-curriculum.js',
  'generalchemistry/assets/gch-core.js',
  'generalchemistry/assets/gch-math.js',
  'generalchemistry/assets/gch-calc.js',
  'generalchemistry/assets/gch-expr.js',
  'generalchemistry/assets/gch-grade.js',
  'generalchemistry/assets/gch-questions.js',
  'generalchemistry/assets/gch-nav.js',
  'generalchemistry/assets/glossary.json',
];
COURSE_URLS['cellbiology'] = [
  // The Cell and Molecular Biology shell: the recipes, the expression parser and the grader every question page loads.
  'cellbiology/index.html',
  'cellbiology/learn.html',
  'cellbiology/search.html',
  'cellbiology/tools.html',
  'cellbiology/dashboard.html',
  'cellbiology/manifest.json',
  'cellbiology/assets/cel.css',
  'cellbiology/assets/cel-curriculum.js',
  'cellbiology/assets/cel-core.js',
  'cellbiology/assets/cel-math.js',
  'cellbiology/assets/cel-calc.js',
  'cellbiology/assets/cel-expr.js',
  'cellbiology/assets/cel-grade.js',
  'cellbiology/assets/cel-questions.js',
  'cellbiology/assets/cel-nav.js',
  'cellbiology/assets/glossary.json',
];
COURSE_URLS['microbiology'] = [
  // The Microbiology shell: the recipes, the expression parser and the grader every question page loads.
  'microbiology/index.html',
  'microbiology/learn.html',
  'microbiology/search.html',
  'microbiology/tools.html',
  'microbiology/dashboard.html',
  'microbiology/manifest.json',
  'microbiology/assets/mbi.css',
  'microbiology/assets/mbi-curriculum.js',
  'microbiology/assets/mbi-core.js',
  'microbiology/assets/mbi-math.js',
  'microbiology/assets/mbi-calc.js',
  'microbiology/assets/mbi-expr.js',
  'microbiology/assets/mbi-grade.js',
  'microbiology/assets/mbi-questions.js',
  'microbiology/assets/mbi-nav.js',
  'microbiology/assets/glossary.json',
];
COURSE_URLS['biochemistry'] = [
  // The Biochemistry shell: the recipes, the expression parser and the grader every question page loads.
  'biochemistry/index.html',
  'biochemistry/learn.html',
  'biochemistry/search.html',
  'biochemistry/tools.html',
  'biochemistry/dashboard.html',
  'biochemistry/manifest.json',
  'biochemistry/assets/bch.css',
  'biochemistry/assets/bch-curriculum.js',
  'biochemistry/assets/bch-core.js',
  'biochemistry/assets/bch-math.js',
  'biochemistry/assets/bch-calc.js',
  'biochemistry/assets/bch-expr.js',
  'biochemistry/assets/bch-grade.js',
  'biochemistry/assets/bch-questions.js',
  'biochemistry/assets/bch-nav.js',
  'biochemistry/assets/glossary.json',
];
COURSE_URLS['precalculus'] = [
  // The AP® Precalculus shell (key apprecalc, folder precalculus), as Calculus AB:
  // the parser and the math renderer every question page loads.
  'precalculus/index.html',
  'precalculus/learn.html',
  'precalculus/search.html',
  'precalculus/tools.html',
  'precalculus/dashboard.html',
  'precalculus/manifest.json',
  'precalculus/assets/pcalc.css',
  'precalculus/assets/pcalc-curriculum.js',
  'precalculus/assets/pcalc-core.js',
  'precalculus/assets/pcalc-expr.js',
  'precalculus/assets/pcalc-math.js',
  'precalculus/assets/pcalc-questions.js',
  'precalculus/assets/pcalc-nav.js',
  'precalculus/assets/glossary.json',
];

// The question bank is 2.3 MB across its two files — an order of magnitude
// more than everything above put together — so it is NOT in PRECACHE_URLS:
// blocking install on it would stall the first visit on a slow connection. It
// is still essential offline (practice.html and search.html are both useless
// without it), so it is warmed separately, after install has already resolved.
//
// Core first. If the connection dies partway through warming these, the half
// that makes practice work at all is the half already in the cache.
const DEFERRED_URLS = {
  nremt: [
    'nremt/assets/questions-core.json',
    'nremt/assets/explanations.json',
    // The line under each option once an answer is checked; last, because practice works without it.
    'nremt/assets/option-whys.json',
  ],
};

/* A course's shell, warmed once per worker the first time one of its pages is
   opened: entries already cached are skipped, nothing here can fail a page,
   and the course's deferred files follow its shell. */
const warmed = new Set();
function warmCourse(course) {
  if (!COURSE_URLS[course] || warmed.has(course)) return Promise.resolve();
  warmed.add(course);
  return caches.open(CACHE_NAME).then(cache => {
    const missing = url => cache.match(url).then(hit => (hit ? null : precache(cache, url)));
    return Promise.allSettled(COURSE_URLS[course].map(missing))
      .then(() => Promise.allSettled((DEFERRED_URLS[course] || []).map(missing)));
  }).catch(() => {});
}

const NETWORK_TIMEOUT_MS = 3500;
const SLOW_COPY_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/* Young enough to stand in for a slow network. The age comes from the
   server's Date header, which every stored answer carries (a 304 renews it);
   a copy without one counts as old. */
function recent(res) {
  const sent = Date.parse((res && res.headers.get('date')) || '');
  return !isNaN(sent) && Math.abs(Date.now() - sent) < SLOW_COPY_MAX_AGE_MS;
}

/* Fetched past the browser's HTTP cache (cache: 'reload'), so a new worker
   never precaches a stale copy the HTTP cache still held from the old site.
   Each URL is added on its own: one missing or failing file used to reject
   cache.addAll() and with it the whole install, forever. Only the two pages
   the offline fallback depends on are required. */
const REQUIRED_URLS = ['index.html', 'offline.html'];

function precache(cache, url) {
  return fetch(new Request(url, { cache: 'reload' })).then(res => {
    if (!cacheable(res)) throw new Error('precache ' + url + ' ' + res.status);
    return cache.put(url, res);
  });
}

/* Only a complete, same-origin 200 is stored: a 206 (a range request for
   audio or video) makes cache.put() throw, and an error page or a redirect
   stored under a real URL would be served offline as if it were the page. */
function cacheable(res) {
  return !!res && res.status === 200 && res.type === 'basic';
}

/* The same request, sent past the HTTP cache with a revalidation. A
   navigation request cannot be copied with new options in every browser
   (mode "navigate" is not constructible), so it is rebuilt from its URL. */
function revalidate(req) {
  try {
    if (req.mode === 'navigate') return new Request(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'follow' });
    return new Request(req, { cache: 'no-cache' });
  } catch (e) {
    return req;
  }
}

function putLater(cacheName, request, res) {
  if (!cacheable(res)) return;
  const copy = res.clone();
  caches.open(cacheName).then(cache => cache.put(request, copy)).catch(() => {});
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return Promise.allSettled(PRECACHE_URLS.map(u => precache(cache, u))).then(results => {
          const failedRequired = PRECACHE_URLS.filter((u, i) => results[i].status === 'rejected' && REQUIRED_URLS.includes(u));
          if (failedRequired.length) throw new Error('precache failed: ' + failedRequired.join(', '));
        });
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME && k !== STATIC_CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

const NETWORK_FIRST_EXTENSIONS = /\.(html|css|js|json)$/;

self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  /* The Cache API only accepts http and https. A browser extension fetching
     through the page arrives here as chrome-extension:// and made cache.put()
     throw — an uncaught promise rejection on every page load for anybody with
     the wrong extension installed, and nothing this site can do anything about
     except decline to touch it.

     Extensions are also not ours to cache even where the scheme allows it. */
  if(url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if(url.origin !== self.location.origin) return;
  const isNetworkFirst = event.request.mode === 'navigate' || NETWORK_FIRST_EXTENSIONS.test(url.pathname);
  if(event.request.mode === 'navigate'){
    const course = url.pathname.split('/')[1];
    if(COURSE_URLS[course]) event.waitUntil(warmCourse(course));
  }

  if(isNetworkFirst){
    /* Revalidated with the server every time (cache: 'no-cache': a
       conditional request, a 304 when nothing changed), never answered from
       the browser's HTTP cache. GitHub Pages sends max-age=600, so a plain
       fetch could hand back a page up to ten minutes old, or older from a
       cache in between, while the same URL with ?v= was current
       (polish 2026-10-17, A12: /nremt/ showed a retired bank count). */
    const network = fetch(revalidate(event.request)).then(response => {
      putLater(CACHE_NAME, event.request, response);
      return response;
    });
    // Whichever comes first: the network, or (after NETWORK_TIMEOUT_MS) a
    // recent cached copy. With none, keep waiting for the network; if that
    // fails, the catch below serves a copy of any age.
    const slow = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT_MS))
      .then(() => caches.match(event.request))
      .then(cached => (recent(cached) ? cached : network));
    event.waitUntil(network.catch(() => {}));
    event.respondWith(
      Promise.race([network, slow]).catch(() =>
        caches.match(event.request).then(cached => {
          if(cached) return cached;
          if(event.request.mode !== 'navigate') return undefined;
          // This used to quietly serve the home page instead. It worked, in
          // that something rendered — but from the visitor's side they tapped
          // "Practice", landed on a home page, and were given no reason. The
          // failure was invisible, so it read as the app being broken.
          //
          // offline.html says what happened, keeps the address bar pointed at
          // the page they asked for so a reload retries it, and lists what is
          // actually cached on this device. The old behavior stays as the
          // fallback's fallback, for a device whose cache predates this
          // worker and has no copy of offline.html in it.
          return caches.match('/offline.html').then(page => {
            if(page) return page;
            const home = url.pathname.startsWith('/nremt/') ? '/nremt/index.html'
                       : url.pathname.startsWith('/ochem/') ? '/ochem/index.html'
                       : '/index.html';
            return caches.match(home).then(p => p || caches.match('/index.html'));
          });
        })
      )
    );
    return;
  }

  // Everything else (3D model, vendor JS, fonts, images): stale-while-
  // revalidate in STATIC_CACHE, which survives a CACHE_NAME bump. The cached
  // copy answers at once; a fetch behind it refreshes the copy (a 200 only),
  // so a replaced figure under the same path is current on the next view.
  // Range requests (audio, video) go straight to the network: their 206
  // answers cannot be cached and a cached 200 cannot answer them.
  if(event.request.headers.has('range')) return;
  //
  // If the network fails for something not yet cached, fall back to a match
  // that ignores the query string (a font or model fetched under a cache-
  // busting suffix is still the same bytes) before giving up, so a partly
  // warmed cache can still answer.
  event.respondWith(
    caches.match(event.request).then(cached => {
      const fresh = fetch(event.request).then(response => {
        putLater(STATIC_CACHE, event.request, response);
        return response;
      });
      if(cached){
        event.waitUntil(fresh.catch(() => {}));
        return cached;
      }
      return fresh.catch(() =>
        caches.match(event.request, { ignoreSearch: true }).then(fallback => fallback || Response.error())
      );
    })
  );
});

/* ---- study reminders ----------------------------------------------------
   A push wakes this worker. The push itself carries NO payload: the words are
   fetched here, from the Worker, at the moment the notification is shown.

   Two reasons, and the second is the better one. It skips the whole RFC 8291
   encryption path (ECDH against the browser's key, HKDF, AES128GCM), which is
   a few hundred lines whose failure mode is a push that silently never
   arrives. And it means the text cannot be stale: a reminder queued last night
   saying "12 due" is fetched fresh, so if the row changed, the notification
   changed with it.

   A service worker that receives a push and shows nothing gets its
   permission revoked on most platforms, so every path below ends in a
   notification — including the paths where the fetch failed. */
const REMINDER_ENDPOINT = 'https://api.levlprep.com'; // site-config:API_URL

/* A notification only ever opens a page on this site. The text comes from
   the Worker, which already limits it to a path, but this is the last place
   it can be checked. */
function sitePath(raw) {
  try {
    const u = new URL(String(raw || '/'), self.location.origin);
    return u.origin === self.location.origin ? u.pathname + u.search + u.hash : '/';
  } catch (e) {
    return '/';
  }
}

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let text = { title: 'Time to study', body: 'Pick up where you left off.', url: '/' };
    try {
      const sub = await self.registration.pushManager.getSubscription();
      if (sub && REMINDER_ENDPOINT) {
        const res = await fetch(
          REMINDER_ENDPOINT + '/reminders/text?endpoint=' + encodeURIComponent(sub.endpoint),
          { cache: 'no-store' });
        if (res.ok) {
          const body = await res.json();
          if (body && body.title) text = body;
        }
      }
    } catch (e) {
      // Fall through to the default above rather than showing nothing.
    }

    await self.registration.showNotification(text.title, {
      body: text.body,
      icon: '/assets/icon-192.png',
      badge: '/assets/icon-192.png',
      // One reminder at a time. Without a tag, a device that was offline for
      // two days delivers both at once, which is exactly the experience this
      // is supposed to avoid.
      tag: 'levlprep-reminder',
      renotify: false,
      data: { url: sitePath(text.url) },
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = sitePath(event.notification.data && event.notification.data.url);
  const want = new URL(target, self.location.origin);
  event.waitUntil((async () => {
    const all = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .filter(c => { try { return new URL(c.url).origin === self.location.origin; } catch (e) { return false; } });
    // Reuse a tab that is already on exactly that page rather than stacking
    // another copy of it. (A substring match made "/" match every tab.)
    for (const client of all) {
      if (new URL(client.url).pathname === want.pathname && 'focus' in client) {
        return client.focus();
      }
    }
    // Only a page that actually loads is tagged (?ref=push, read by
    // assets/analytics.js). Focusing a tab that is already open does not
    // reload it, and must not: it may be mid-exam. Those clicks go uncounted.
    const tagged = new URL(want.href);
    tagged.searchParams.set('ref', 'push');
    if (all.length && 'navigate' in all[0]) {
      await all[0].focus();
      return all[0].navigate(tagged.href);
    }
    return self.clients.openWindow(tagged.href);
  })());
});
