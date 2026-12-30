/* The course registry: the one list of LevlPrep's courses and their basic
   facts. Everything else that needs "which courses are there" reads it.

   No page loads this file. Most pages load site-chrome.js, premium.js and the
   rest deferred and on their own, so instead of a script tag on 860 pages,
   scripts/build-courses.mjs copies the fields each browser script needs into
   a generated block inside that script (between `// courses:begin` and
   `// courses:end`), and its --check fails CI when a copy is stale. Build
   scripts read it through scripts/lib/courses.mjs, and
   scripts/check-courses.mjs compares it with what cannot read it: the
   Worker (worker/src) and the database (scripts/sql). See README, "Adding a
   course".

   Fields (all required):
     key            the course's id everywhere: sync namespace, analytics,
                    ?course=, premium_passes.course, data-course on <body>
     short          the header's name for it on a phone ("A&P")
     name           its name in lists: the hub, search, offline page
     productName    its name on a receipt: the purchase dialog, the Worker's
                    emails (premium.js COURSES[key].name, COURSE_NAMES)
     path           its home, root-relative with both slashes ("/nremt/")
     dir            its folder, which is also path without the slashes
     storagePrefix  the localStorage prefix it owns ("nremt_"); account
                    deletion clears it and progress backup exports it
     rankLabel      what its rank is called ("A&P rank")
     searchLabel    its chip in site search ("Organic Chem")
     aliases        other ?course= spellings site search accepts
     paid           true when it sells passes (premium.js, Worker, SQL)
     status         'live' | 'beta' | 'hidden'. A hidden course works at its
                    own path but is left out of the hub's Continue links, site
                    search and premium.html
     order          position in every list, lowest first

   The first course in order is the fallback for a page that names no course
   (site-chrome.js, tutor.js): NREMT, the original course. Keep it first. */
(function (root) {
  'use strict';

  var LIST = [
    {
      key: 'nremt', short: 'NREMT', name: 'NREMT-EMT', productName: 'NREMT-EMT Prep',
      path: '/nremt/', dir: 'nremt', storagePrefix: 'nremt_', rankLabel: 'NREMT rank',
      searchLabel: 'NREMT', aliases: [], paid: true, status: 'live', order: 1,
    },
    {
      key: 'ochem', short: 'Ochem', name: 'Organic Chemistry', productName: 'Organic Chemistry',
      path: '/ochem/', dir: 'ochem', storagePrefix: 'ochem_', rankLabel: 'Ochem rank',
      searchLabel: 'Organic Chem', aliases: ['organic-chemistry'], paid: true, status: 'live', order: 2,
    },
    {
      key: 'anp', short: 'A&P', name: 'Anatomy & Physiology', productName: 'Anatomy & Physiology',
      path: '/anatomy-physiology/', dir: 'anatomy-physiology', storagePrefix: 'anp_', rankLabel: 'A&P rank',
      searchLabel: 'A&P', aliases: ['a&p', 'ap', 'anatomy-physiology'], paid: true, status: 'live', order: 3,
    },
    {
      // The mark only as an adjective, with the ® (docs/apbio-spec.md,
      // "Trademark"); the short, rank and search labels leave it out, and
      // "ap" stays A&P's alias (no "ap" in a course URL either).
      key: 'apbio', short: 'Biology', name: 'AP® Biology', productName: 'AP® Biology',
      path: '/bio/', dir: 'bio', storagePrefix: 'apbio_', rankLabel: 'Biology rank',
      searchLabel: 'Biology', aliases: ['bio', 'biology'], paid: true, status: 'live', order: 4,
    },
    {
      // As AP® Biology (docs/apchem-spec.md decision 2): the mark only in the
      // full names, never in a URL; the key travels as its folder, "chem".
      key: 'apchem', short: 'Chemistry', name: 'AP® Chemistry', productName: 'AP® Chemistry',
      path: '/chem/', dir: 'chem', storagePrefix: 'apchem_', rankLabel: 'Chemistry rank',
      searchLabel: 'Chemistry', aliases: ['chem', 'chemistry'], paid: true, status: 'live', order: 5,
    },
    {
      // As AP® Chemistry (docs/apphys-spec.md decision 2): the mark only in
      // the full names, never in a URL; the key travels as its folder, "physics".
      // Was 'hidden' until published (docs/apphys-spec.md decision 6); 'beta'
      // since the launch (decision 11).
      key: 'apphys', short: 'Physics', name: 'AP® Physics 1', productName: 'AP® Physics 1',
      path: '/physics/', dir: 'physics', storagePrefix: 'apphys_', rankLabel: 'Physics rank',
      searchLabel: 'Physics', aliases: ['physics', 'phys', 'physics-1'], paid: true, status: 'live', order: 6,
    },
    {
      // As AP® Physics 1 (docs/apcalc-spec.md decision 2): the mark only in
      // the full names, never in a URL; the key travels as its folder,
      // "calculus". Was 'hidden' until published (docs/apcalc-spec.md
      // decision 6); 'beta' since the launch (decision 12).
      key: 'apcalc', short: 'Calculus AB', name: 'AP® Calculus AB', productName: 'AP® Calculus AB',
      path: '/calculus/', dir: 'calculus', storagePrefix: 'apcalc_', rankLabel: 'Calculus AB rank',
      searchLabel: 'Calculus AB', aliases: ['calculus', 'calc', 'calculus-ab'], paid: true, status: 'live', order: 7,
    },
    {
      // As AP® Calculus AB (docs/apcalcbc-spec.md decision 2): the mark only in
      // the full names, never in a URL; the key travels as its folder,
      // "calculus-bc". Was 'hidden' until published; 'live' since the launch
      // (docs/apcalcbc-spec.md decision 11). Order 12, after Precalculus (the math path).
      key: 'apcalcbc', short: 'Calculus BC', name: 'AP® Calculus BC', productName: 'AP® Calculus BC',
      path: '/calculus-bc/', dir: 'calculus-bc', storagePrefix: 'apcalcbc_', rankLabel: 'Calculus BC rank',
      searchLabel: 'Calculus BC', aliases: ['calculus-bc', 'calc-bc', 'calcbc', 'bc'], paid: true, status: 'live', order: 12,
    },
    {
      // As AP® Calculus AB (docs/apstat-spec.md decision 2): the mark only in
      // the full names, never in a URL; the key travels as its folder,
      // "statistics". Was 'hidden' until published; 'beta' since the launch
      // (docs/apstat-spec.md decision 15).
      key: 'apstat', short: 'Statistics', name: 'AP® Statistics', productName: 'AP® Statistics',
      path: '/statistics/', dir: 'statistics', storagePrefix: 'apstat_', rankLabel: 'Statistics rank',
      searchLabel: 'Statistics', aliases: ['statistics', 'stats', 'stat'], paid: true, status: 'live', order: 8,
    },
    {
      // As AP® Statistics (docs/apenv-spec.md decision 2): the mark only in
      // the full names, never in a URL; the key travels as its folder,
      // "environmental-science". Was 'hidden' until published; 'beta' since
      // the launch (docs/apenv-spec.md decision 12).
      key: 'apenv', short: 'Env Science', name: 'AP® Environmental Science', productName: 'AP® Environmental Science',
      path: '/environmental-science/', dir: 'environmental-science', storagePrefix: 'apenv_', rankLabel: 'Environmental Science rank',
      searchLabel: 'Environmental Science', aliases: ['environmental-science', 'environmental', 'envsci', 'apes'], paid: true, status: 'live', order: 9,
    },
    {
      // As AP® Environmental Science (docs/appsych-spec.md decision 2): the
      // mark only in the full names, never in a URL; the key travels as its
      // folder, "psychology". Was 'hidden' until published; 'live' since the
      // launch (docs/appsych-spec.md decision 13).
      key: 'appsych', short: 'Psychology', name: 'AP® Psychology', productName: 'AP® Psychology',
      path: '/psychology/', dir: 'psychology', storagePrefix: 'appsych_', rankLabel: 'Psychology rank',
      searchLabel: 'Psychology', aliases: ['psychology', 'psych', 'psy'], paid: true, status: 'live', order: 10,
    },
    {
      // As AP® Calculus AB (docs/apprecalc-spec.md decision 2): the mark only
      // in the full names, never in a URL; the key travels as its folder,
      // "precalculus". Was 'hidden' until published; 'live' since the launch
      // (docs/apprecalc-spec.md decision 20).
      key: 'apprecalc', short: 'Precalculus', name: 'AP® Precalculus', productName: 'AP® Precalculus',
      path: '/precalculus/', dir: 'precalculus', storagePrefix: 'apprecalc_', rankLabel: 'Precalculus rank',
      searchLabel: 'Precalculus', aliases: ['precalculus', 'precalc', 'pcalc'], paid: true, status: 'live', order: 11,
    },
    {
      // As AP® Psychology (docs/apmacro-spec.md decision 2): the mark only in
      // the full names, never in a URL; the key travels as its folder,
      // "macroeconomics". Was 'hidden' until published; 'live' since the launch
      // (docs/apmacro-spec.md decision 13).
      key: 'apmacro', short: 'Macroeconomics', name: 'AP® Macroeconomics', productName: 'AP® Macroeconomics',
      path: '/macroeconomics/', dir: 'macroeconomics', storagePrefix: 'apmacro_', rankLabel: 'Macroeconomics rank',
      searchLabel: 'Macroeconomics', aliases: ['macroeconomics', 'macro', 'mac'], paid: true, status: 'live', order: 13,
    },
    {
      // As AP® Macroeconomics (docs/apmicro-spec.md decision 2): the mark only
      // in the full names, never in a URL; the key travels as its folder,
      // "microeconomics". Was 'hidden' until published; 'live' since the launch
      // (docs/apmicro-spec.md decision 12).
      key: 'apmicro', short: 'Microeconomics', name: 'AP® Microeconomics', productName: 'AP® Microeconomics',
      path: '/microeconomics/', dir: 'microeconomics', storagePrefix: 'apmicro_', rankLabel: 'Microeconomics rank',
      searchLabel: 'Microeconomics', aliases: ['microeconomics', 'micro', 'mic'], paid: true, status: 'live', order: 14,
    },
    {
      // As AP® Psychology (docs/aphug-spec.md decision 2): the mark only in
      // the full names, never in a URL; the key travels as its folder,
      // "human-geography". Published and live since the launch steps
      // (2026-11-10, docs/aphug-spec.md decision 11); order 15, after AP®
      // Microeconomics.
      key: 'aphug', short: 'Human Geography', name: 'AP® Human Geography', productName: 'AP® Human Geography',
      path: '/human-geography/', dir: 'human-geography', storagePrefix: 'aphug_', rankLabel: 'Human Geography rank',
      searchLabel: 'Human Geography', aliases: ['human-geography', 'geography', 'humangeo', 'hug'], paid: true, status: 'live', order: 15,
    },
    {
      // A college course beside Organic Chemistry and A&P (docs/genetics-spec.md).
      // Live since 2026-12-16 on the owner's word; order 16, last in the lists.
      key: 'genetics', short: 'Genetics', name: 'Genetics', productName: 'Genetics',
      path: '/genetics/', dir: 'genetics', storagePrefix: 'genetics_', rankLabel: 'Genetics rank',
      searchLabel: 'Genetics', aliases: ['genetic', 'gen'], paid: true, status: 'live', order: 16,
    },
    {
      // A college course on the Genetics engine (docs/biochemistry-spec.md). Live since 2026-12-27; not on sale yet, so nothing is locked (premium.js).
      key: 'biochemistry', short: 'Biochem', name: 'Biochemistry', productName: 'Biochemistry',
      path: '/biochemistry/', dir: 'biochemistry', storagePrefix: 'biochemistry_', rankLabel: 'Biochemistry rank',
      searchLabel: 'Biochemistry', aliases: ['biochem', 'bch'], paid: true, status: 'live', order: 17,
    },
    {
      // A college course on the Genetics engine (docs/microbiology-spec.md). Live since 2026-12-27; not on sale yet, so nothing is locked (premium.js).
      key: 'microbiology', short: 'Micro', name: 'Microbiology', productName: 'Microbiology',
      path: '/microbiology/', dir: 'microbiology', storagePrefix: 'microbiology_', rankLabel: 'Microbiology rank',
      searchLabel: 'Microbiology', aliases: ['microbio', 'mbi'], paid: true, status: 'live', order: 18,
    },
    {
      // A college course on the Genetics engine (docs/cellbiology-spec.md). Live since 2026-12-27; not on sale yet, so nothing is locked (premium.js).
      key: 'cellbiology', short: 'Cell Biology', name: 'Cell and Molecular Biology', productName: 'Cell and Molecular Biology',
      path: '/cellbiology/', dir: 'cellbiology', storagePrefix: 'cellbiology_', rankLabel: 'Cell and Molecular Biology rank',
      searchLabel: 'Cell and Molecular Biology', aliases: ['cell-biology', 'molecular-biology', 'cellbio', 'cel'], paid: true, status: 'live', order: 19,
    },
    {
      // A college course on the Genetics engine (docs/generalchemistry-spec.md). Hidden, and unpaid until its launch.
      key: 'generalchemistry', short: 'Gen Chem', name: 'General Chemistry', productName: 'General Chemistry',
      path: '/generalchemistry/', dir: 'generalchemistry', storagePrefix: 'generalchemistry_', rankLabel: 'General Chemistry rank',
      searchLabel: 'General Chemistry', aliases: ['genchem', 'gen-chem', 'gch'], paid: true, status: 'live', order: 20,
    },
    {
      // A college course on the Genetics engine (docs/collegephysics-spec.md). Hidden, and unpaid until its launch.
      key: 'collegephysics', short: 'College Physics', name: 'College Physics', productName: 'College Physics',
      path: '/collegephysics/', dir: 'collegephysics', storagePrefix: 'collegephysics_', rankLabel: 'College Physics rank',
      searchLabel: 'College Physics', aliases: ['college-physics', 'physics2', 'cph'], paid: true, status: 'live', order: 21,
    },
    {
      // A college course on the Genetics engine (docs/evolution-spec.md). Hidden, and unpaid until its launch.
      key: 'evolution', short: 'Evolution', name: 'Evolution', productName: 'Evolution',
      path: '/evolution/', dir: 'evolution', storagePrefix: 'evolution_', rankLabel: 'Evolution rank',
      searchLabel: 'Evolution', aliases: ['evolutionary-biology', 'evo'], paid: true, status: 'live', order: 22,
    },
    {
      // A college course on the Genetics engine (docs/ecology-spec.md). Hidden, and unpaid until its launch.
      key: 'ecology', short: 'Ecology', name: 'Ecology', productName: 'Ecology',
      path: '/ecology/', dir: 'ecology', storagePrefix: 'ecology_', rankLabel: 'Ecology rank',
      searchLabel: 'Ecology', aliases: ['general-ecology', 'eco'], paid: false, status: 'hidden', order: 26,
    },
    {
      // A college course on the Genetics engine (docs/humanphysiology-spec.md). Hidden, and unpaid until its launch.
      key: 'humanphysiology', short: 'Physiology', name: 'Human Physiology', productName: 'Human Physiology',
      path: '/humanphysiology/', dir: 'humanphysiology', storagePrefix: 'humanphysiology_', rankLabel: 'Human Physiology rank',
      searchLabel: 'Human Physiology', aliases: ['physiology', 'human-phys', 'hph'], paid: false, status: 'hidden', order: 25,
    },
    {
      // A college course on the Genetics engine (docs/biostatistics-spec.md). Hidden, and unpaid until its launch.
      key: 'biostatistics', short: 'Biostats', name: 'Biostatistics', productName: 'Biostatistics',
      path: '/biostatistics/', dir: 'biostatistics', storagePrefix: 'biostatistics_', rankLabel: 'Biostatistics rank',
      searchLabel: 'Biostatistics', aliases: ['biostats', 'bst'], paid: false, status: 'hidden', order: 24,
    },
    {
      // A college course on the Genetics engine (docs/immunology-spec.md). Hidden, and unpaid until its launch.
      key: 'immunology', short: 'Immunology', name: 'Immunology', productName: 'Immunology',
      path: '/immunology/', dir: 'immunology', storagePrefix: 'immunology_', rankLabel: 'Immunology rank',
      searchLabel: 'Immunology', aliases: ['immuno', 'immunobiology', 'imm'], paid: false, status: 'hidden', order: 27,
    },
    {
      // A college course on the Genetics engine (docs/generalbiology-spec.md). Hidden, and unpaid until its launch.
      key: 'generalbiology', short: 'Gen Bio', name: 'General Biology', productName: 'General Biology',
      path: '/generalbiology/', dir: 'generalbiology', storagePrefix: 'generalbiology_', rankLabel: 'General Biology rank',
      searchLabel: 'General Biology', aliases: ['genbio', 'gen-bio', 'gbi'], paid: false, status: 'hidden', order: 23,
    },
    {
      // A college course on the Genetics engine (docs/collegecalculus-spec.md). Hidden, and unpaid until its launch.
      key: 'collegecalculus', short: 'Calculus', name: 'Calculus', productName: 'Calculus',
      path: '/collegecalculus/', dir: 'collegecalculus', storagePrefix: 'collegecalculus_', rankLabel: 'Calculus rank',
      searchLabel: 'Calculus', aliases: ['college-calculus', 'calculus-1', 'calculus-2', 'calc-1', 'calc-2', 'ccl'], paid: false, status: 'hidden', order: 28,
    },
    {
      // A college course on the Genetics engine (docs/intropsychology-spec.md). Hidden, and unpaid until its launch.
      key: 'intropsychology', short: 'Intro Psych', name: 'Introductory Psychology', productName: 'Introductory Psychology',
      path: '/intropsychology/', dir: 'intropsychology', storagePrefix: 'intropsychology_', rankLabel: 'Introductory Psychology rank',
      searchLabel: 'Introductory Psychology', aliases: ['intro-psych', 'introduction-to-psychology', 'general-psychology', 'ips'], paid: false, status: 'hidden', order: 29,
    },
    {
      // A college course on the Genetics engine (docs/sociology-spec.md). Hidden, and unpaid until its launch.
      key: 'sociology', short: 'Sociology', name: 'Sociology', productName: 'Sociology',
      path: '/sociology/', dir: 'sociology', storagePrefix: 'sociology_', rankLabel: 'Sociology rank',
      searchLabel: 'Sociology', aliases: ['introduction-to-sociology', 'intro-sociology', 'sgy'], paid: false, status: 'hidden', order: 30,
    },
    {
      // A college course on the Genetics engine (docs/developmentalpsychology-spec.md). Hidden, and unpaid until its launch.
      key: 'developmentalpsychology', short: 'Dev Psych', name: 'Developmental Psychology', productName: 'Developmental Psychology',
      path: '/developmentalpsychology/', dir: 'developmentalpsychology', storagePrefix: 'developmentalpsychology_', rankLabel: 'Developmental Psychology rank',
      searchLabel: 'Developmental Psychology', aliases: ['lifespan-development', 'human-development', 'dev-psych', 'dvp'], paid: false, status: 'hidden', order: 31,
    },
    {
      // A college course on the Genetics engine (docs/nutrition-spec.md). Hidden, and unpaid until its launch.
      key: 'nutrition', short: 'Nutrition', name: 'Nutrition', productName: 'Nutrition',
      path: '/nutrition/', dir: 'nutrition', storagePrefix: 'nutrition_', rankLabel: 'Nutrition rank',
      searchLabel: 'Nutrition', aliases: ['human-nutrition', 'intro-nutrition', 'ntr'], paid: false, status: 'hidden', order: 32,
    },
  ];

  var list = LIST.slice().sort(function (a, b) { return a.order - b.order; });

  function byKey(key) {
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }

  /* The course a root-relative path belongs to ("/ochem/x.html", "/ochem"),
     or null for the hub and the site pages. */
  function keyOfPath(pathname) {
    var p = String(pathname || '');
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (p.indexOf(c.path) === 0 || p === '/' + c.dir) return c.key;
    }
    return null;
  }

  root.LevlCourses = {
    list: list,
    keys: function () { return list.map(function (c) { return c.key; }); },
    paid: function () { return list.filter(function (c) { return c.paid; }); },
    listed: function () { return list.filter(function (c) { return c.status !== 'hidden'; }); },
    byKey: byKey,
    keyOfPath: keyOfPath,
    defaultKey: list[0].key,
  };
})(typeof window !== 'undefined' ? window : this);
