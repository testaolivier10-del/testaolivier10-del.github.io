/* What the site-wide search (/search.html) searches, and how it gets it.

   assets/site-search.js owns HOW to search (matching, ranking, snippets). This
   file owns WHAT: one loader per course, each turning that course's own data
   into chunks of the shape LevlSearch.rank() takes, with every link rewritten
   to be relative to the site root.

   Lazy by course. Nothing is fetched until a query needs a course: a reader on
   /search.html?course=ochem who never presses "All" never downloads the NREMT
   question bank. Within a course every source is its own promise and is
   allowed to fail on its own, so offline you search whatever the service
   worker has cached and the status line says what is missing.

   The chunk builders are pure (data in, chunks out) and tested in
   scripts/test/site-search.test.mjs; only load() touches the network.

   Adding a source is meant to be one line. termsFromJson() reads every
   glossary shape on this site (A&P's {id: {t, d}} map, ochem's
   {terms: [{id, term, def}]}). */
(function (window) {
  'use strict';

  /* The courses search covers: every one in assets/courses.js that is not
     hidden, in registry order. SOURCES below needs an entry for each. */
  // courses:begin COURSE_LIST key,searchLabel,name,dir,aliases,status (generated from assets/courses.js by scripts/build-courses.mjs; edit there)
  var COURSE_LIST = [
    { key: 'nremt', searchLabel: 'NREMT', name: 'NREMT-EMT', dir: 'nremt', aliases: [], status: 'live' },
    { key: 'ochem', searchLabel: 'Organic Chem', name: 'Organic Chemistry', dir: 'ochem', aliases: ['organic-chemistry'], status: 'live' },
    { key: 'anp', searchLabel: 'A&P', name: 'Anatomy & Physiology', dir: 'anatomy-physiology', aliases: ['a&p', 'ap', 'anatomy-physiology'], status: 'live' },
    { key: 'apbio', searchLabel: 'Biology', name: 'AP® Biology', dir: 'bio', aliases: ['bio', 'biology'], status: 'live' },
    { key: 'apchem', searchLabel: 'Chemistry', name: 'AP® Chemistry', dir: 'chem', aliases: ['chem', 'chemistry'], status: 'live' },
    { key: 'apphys', searchLabel: 'Physics', name: 'AP® Physics 1', dir: 'physics', aliases: ['physics', 'phys', 'physics-1'], status: 'live' },
    { key: 'apcalc', searchLabel: 'Calculus AB', name: 'AP® Calculus AB', dir: 'calculus', aliases: ['calculus', 'calc', 'calculus-ab'], status: 'live' },
    { key: 'apstat', searchLabel: 'Statistics', name: 'AP® Statistics', dir: 'statistics', aliases: ['statistics', 'stats', 'stat'], status: 'live' },
    { key: 'apenv', searchLabel: 'Environmental Science', name: 'AP® Environmental Science', dir: 'environmental-science', aliases: ['environmental-science', 'environmental', 'envsci', 'apes'], status: 'live' },
    { key: 'appsych', searchLabel: 'Psychology', name: 'AP® Psychology', dir: 'psychology', aliases: ['psychology', 'psych', 'psy'], status: 'live' },
    { key: 'apprecalc', searchLabel: 'Precalculus', name: 'AP® Precalculus', dir: 'precalculus', aliases: ['precalculus', 'precalc', 'pcalc'], status: 'live' },
    { key: 'apcalcbc', searchLabel: 'Calculus BC', name: 'AP® Calculus BC', dir: 'calculus-bc', aliases: ['calculus-bc', 'calc-bc', 'calcbc', 'bc'], status: 'live' },
    { key: 'apmacro', searchLabel: 'Macroeconomics', name: 'AP® Macroeconomics', dir: 'macroeconomics', aliases: ['macroeconomics', 'macro', 'mac'], status: 'live' },
    { key: 'apmicro', searchLabel: 'Microeconomics', name: 'AP® Microeconomics', dir: 'microeconomics', aliases: ['microeconomics', 'micro', 'mic'], status: 'live' },
    { key: 'aphug', searchLabel: 'Human Geography', name: 'AP® Human Geography', dir: 'human-geography', aliases: ['human-geography', 'geography', 'humangeo', 'hug'], status: 'live' },
    { key: 'genetics', searchLabel: 'Genetics', name: 'Genetics', dir: 'genetics', aliases: ['genetic', 'gen'], status: 'live' },
    { key: 'biochemistry', searchLabel: 'Biochemistry', name: 'Biochemistry', dir: 'biochemistry', aliases: ['biochem', 'bch'], status: 'live' },
    { key: 'microbiology', searchLabel: 'Microbiology', name: 'Microbiology', dir: 'microbiology', aliases: ['microbio', 'mbi'], status: 'live' },
    { key: 'cellbiology', searchLabel: 'Cell and Molecular Biology', name: 'Cell and Molecular Biology', dir: 'cellbiology', aliases: ['cell-biology', 'molecular-biology', 'cellbio', 'cel'], status: 'live' },
    { key: 'generalchemistry', searchLabel: 'General Chemistry', name: 'General Chemistry', dir: 'generalchemistry', aliases: ['genchem', 'gen-chem', 'gch'], status: 'live' },
    { key: 'collegephysics', searchLabel: 'College Physics', name: 'College Physics', dir: 'collegephysics', aliases: ['college-physics', 'physics2', 'cph'], status: 'live' },
    { key: 'evolution', searchLabel: 'Evolution', name: 'Evolution', dir: 'evolution', aliases: ['evolutionary-biology', 'evo'], status: 'live' },
    { key: 'generalbiology', searchLabel: 'General Biology', name: 'General Biology', dir: 'generalbiology', aliases: ['genbio', 'gen-bio', 'gbi'], status: 'live' },
    { key: 'biostatistics', searchLabel: 'Biostatistics', name: 'Biostatistics', dir: 'biostatistics', aliases: ['biostats', 'bst'], status: 'live' },
    { key: 'humanphysiology', searchLabel: 'Human Physiology', name: 'Human Physiology', dir: 'humanphysiology', aliases: ['physiology', 'human-phys', 'hph'], status: 'live' },
    { key: 'ecology', searchLabel: 'Ecology', name: 'Ecology', dir: 'ecology', aliases: ['general-ecology', 'eco'], status: 'live' },
    { key: 'immunology', searchLabel: 'Immunology', name: 'Immunology', dir: 'immunology', aliases: ['immuno', 'immunobiology', 'imm'], status: 'live' },
    { key: 'collegecalculus', searchLabel: 'Calculus', name: 'Calculus', dir: 'collegecalculus', aliases: ['college-calculus', 'calculus-1', 'calculus-2', 'calc-1', 'calc-2', 'ccl'], status: 'live' },
    { key: 'intropsychology', searchLabel: 'Introductory Psychology', name: 'Introductory Psychology', dir: 'intropsychology', aliases: ['intro-psych', 'introduction-to-psychology', 'general-psychology', 'ips'], status: 'live' },
    { key: 'sociology', searchLabel: 'Sociology', name: 'Sociology', dir: 'sociology', aliases: ['introduction-to-sociology', 'intro-sociology', 'sgy'], status: 'live' },
    { key: 'developmentalpsychology', searchLabel: 'Developmental Psychology', name: 'Developmental Psychology', dir: 'developmentalpsychology', aliases: ['lifespan-development', 'human-development', 'dev-psych', 'dvp'], status: 'live' },
    { key: 'nutrition', searchLabel: 'Nutrition', name: 'Nutrition', dir: 'nutrition', aliases: ['human-nutrition', 'intro-nutrition', 'ntr'], status: 'live' },
  ];
  // courses:end
  var COURSES = COURSE_LIST.filter(function (c) { return c.status !== 'hidden'; }).map(function (c) {
    return { key: c.key, label: c.searchLabel, name: c.name, base: c.dir + '/', aliases: c.aliases };
  });

  /* Glossary data per course, relative to the course folder. Every course
     serves assets/glossary.json in one shape (scripts/lib/glossary.mjs); A&P
     and Bio have their own loaders below. */
  var GLOSSARY = {
    nremt: 'assets/glossary.json', // built by scripts/build-nremt-glossary.mjs; entries are #t-<id>
    ochem: 'assets/glossary.json', // built by scripts/build-ochem-glossary.mjs; entries are #t-<id>
  };

  function courseOf(key) {
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].key === key) return COURSES[i];
    return null;
  }

  /* ?course= accepts the course keys and the spellings people (and other
     pages) actually use, each course's `aliases` in assets/courses.js;
     anything else means every course. */
  function parseCourse(value) {
    var v = String(value || '').toLowerCase().trim();
    COURSE_LIST.forEach(function (c) { if (c.aliases.indexOf(v) !== -1) v = c.key; });
    return courseOf(v) ? v : 'all';
  }

  /* The ?course= value written for a course. A key with the token "ap" in it
     (apbio, apchem, apphys, apcalc, apstat, apenv, appsych, apprecalc, apmacro, apmicro, aphug) never goes into a URL (docs/apbio-spec.md decision 2): it travels
     as its folder ("bio"), which parseCourse reads back through its aliases. */
  function urlKey(key) {
    var tokens = String(key || '').toLowerCase().split(/[^a-z0-9]+/);
    if (tokens.indexOf('ap') === -1 && tokens.indexOf('apbio') === -1 && tokens.indexOf('apchem') === -1 && tokens.indexOf('apphys') === -1 && tokens.indexOf('apcalc') === -1 && tokens.indexOf('apstat') === -1 && tokens.indexOf('apenv') === -1 && tokens.indexOf('appsych') === -1 && tokens.indexOf('apprecalc') === -1 && tokens.indexOf('apcalcbc') === -1 && tokens.indexOf('apmacro') === -1 && tokens.indexOf('apmicro') === -1 && tokens.indexOf('aphug') === -1) return key;
    for (var i = 0; i < COURSE_LIST.length; i++) if (COURSE_LIST[i].key === key) return COURSE_LIST[i].dir;
    return key;
  }

  function scopeKeys(scope) {
    return scope === 'all' || !courseOf(scope) ? COURSES.map(function (c) { return c.key; }) : [scope];
  }

  /* ---- text helpers ---- */

  var ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
    rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', deg: '°', middot: '·', times: '×', rarr: '→' };

  function decodeEntities(s) {
    return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (m, e) {
      if (e[0] === '#') {
        var n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return isFinite(n) ? String.fromCodePoint(n) : m;
      }
      return Object.prototype.hasOwnProperty.call(ENTITIES, e.toLowerCase()) ? ENTITIES[e.toLowerCase()] : m;
    });
  }

  // Tags out, entities decoded, whitespace collapsed. Block-level tags become
  // a space so "<li>a</li><li>b</li>" does not read as "ab".
  /* AP® Calculus AB math (<math>...<annotation>TeX</annotation></math>) as
     plain text: its TeX read out by ApCalcTex.text once calc-math.js is
     loaded ("d/dx f(g(x)) = f′(g(x)) · g′(x)"), else the formula's symbols.
     AP® Statistics math the same way through ApStatTex (stat-math.js), AP®
     Precalculus math through ApPrecalcTex (pcalc-math.js). */
  function mathText(m) {
    var tex = /<annotation[^>]*>([\s\S]*?)<\/annotation>/.exec(m);
    var T = window.ApCalcTex || window.ApPrecalcTex || window.ApStatTex;
    if (tex && T) return ' ' + T.text(decodeEntities(tex[1])) + ' ';
    return ' ' + m.replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, '') + ' ';
  }
  function stripHtml(html) {
    var s = String(html || ''), math = /<math\b/.test(s);
    s = decodeEntities(s
      .replace(/<math\b[\s\S]*?<\/math>/g, mathText)
      .replace(/<(script|style|annotation)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ').trim();
    // A formula ends where its sentence goes on: no space before the punctuation.
    return math ? s.replace(/ ([.,;:])/g, '$1') : s;
  }

  /* Long prose split into pieces of at most `max` characters, at a sentence
     end where there is one and a space where there is not. A 3,000-character
     notes topic as one chunk gives every query the same snippet from its
     first match; split, a hit points at the paragraph that matched. */
  function splitText(text, max) {
    var m = max || 600;
    var s = String(text || '').trim();
    var out = [];
    while (s.length > m) {
      var cut = s.lastIndexOf('. ', m);
      if (cut < m * 0.4) cut = s.lastIndexOf(' ', m);
      if (cut <= 0) cut = m;
      else cut += 1;
      out.push(s.slice(0, cut).trim());
      s = s.slice(cut).trim();
    }
    if (s) out.push(s);
    return out;
  }

  /* A page as a flat run of headings and text, the way a DOM walk sees it,
     grouped into one or more chunks per heading. Used for the NREMT reference
     pages, whose content is cards of <div>s rather than paragraphs, which is
     why the old per-course search found nothing in most of them. */
  function sectionChunks(items, base) {
    var out = [];
    var heading = base.heading;
    var buf = [];
    function flush() {
      var text = buf.join(' ').replace(/\s+/g, ' ').trim();
      buf = [];
      if (text.length < 20) return;
      splitText(text, 500).forEach(function (piece) {
        out.push(make(base, { heading: heading, text: piece }));
      });
    }
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.h != null) { flush(); heading = base.heading + ' — ' + String(it.h).trim(); }
      else if (it.t) buf.push(String(it.t));
    }
    flush();
    return out;
  }

  function make(base, extra) {
    var o = {};
    var k;
    for (k in base) if (Object.prototype.hasOwnProperty.call(base, k)) o[k] = base[k];
    for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
    return o;
  }

  /* ---- glossary shapes ---- */

  /* {term:"X", def:"Y"} objects written inline in a page's script (how the
     NREMT glossary carried its terms before it moved to a JSON file). Read
     from the source text rather than by running the page. */
  function inlineTerms(src) {
    var out = [];
    var re = /\{\s*term\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*def\s*:\s*"((?:[^"\\]|\\.)*)"\s*\}/g;
    var m;
    while ((m = re.exec(String(src || '')))) {
      out.push({ term: unescapeJs(m[1]), def: unescapeJs(m[2]) });
    }
    return out;
  }

  function unescapeJs(s) {
    return s.replace(/\\(u[0-9a-fA-F]{4}|.)/g, function (_, c) {
      if (c[0] === 'u' && c.length === 5) return String.fromCharCode(parseInt(c.slice(1), 16));
      return c === 'n' ? '\n' : c === 't' ? '\t' : c;
    });
  }

  /* A glossary JSON in either shape: A&P's map ({id: {t, d}}) or a list of
     {term|t|name, def|d|definition, id?}. Anything without both a term and a
     definition is dropped rather than indexed half-empty. */
  function termsFromJson(data) {
    var list = [];
    if (Array.isArray(data)) list = data.map(function (x) { return [x && x.id, x]; });
    else if (data && Array.isArray(data.terms)) return termsFromJson(data.terms);
    else if (data && typeof data === 'object') list = Object.keys(data).map(function (k) { return [k, data[k]]; });
    var out = [];
    list.forEach(function (pair) {
      var x = pair[1] || {};
      var term = x.term || x.t || x.name;
      var def = x.def || x.d || x.definition;
      if (!term || !def) return;
      out.push({ id: pair[0] == null ? null : String(pair[0]), term: String(term), def: stripHtml(def), topic: x.p || x.topic || null });
    });
    return out;
  }

  /* ---- per-course chunk builders (pure) ---- */

  function nremtNotesChunks(data) {
    var out = [];
    ((data && data.chapters) || []).forEach(function (ch) {
      var chTitle = 'Ch. ' + ch.num + ' ' + ch.title;
      if (ch.intro) {
        splitText(stripHtml(ch.intro)).forEach(function (piece) {
          out.push({ course: 'nremt', kind: 'Notes', file: 'nremt/study-notes.html#chapter-' + ch.num, heading: chTitle, text: piece, frag: true });
        });
      }
      (ch.sections || []).forEach(function (sec) {
        (sec.topics || []).forEach(function (tp) {
          var heading = chTitle + ' — ' + (tp.heading || sec.title);
          splitText(stripHtml(tp.html)).forEach(function (piece) {
            out.push({ course: 'nremt', kind: 'Notes', file: 'nremt/study-notes.html#' + sec.id, heading: heading, text: piece, frag: true });
          });
        });
      });
    });
    return out;
  }

  function nremtGlossaryChunks(terms) {
    return terms.map(function (x) {
      return { course: 'nremt', kind: 'Glossary', file: 'nremt/glossary.html', heading: x.term, text: x.term + ': ' + x.def, frag: true, weight: 2 };
    });
  }

  function nremtQuestionChunks(core, explanations) {
    var ex = explanations || [];
    return (core || []).map(function (q, i) {
      return {
        course: 'nremt', kind: 'Questions',
        file: 'nremt/practice.html?q=' + (typeof q.id === 'number' ? q.id : i),
        heading: q.domain + (q.topic ? ' — ' + q.topic : ''),
        text: (q.q || '') + ' ' + (ex[i] || ''),
        weight: 0.8,
      };
    });
  }

  function ochemTopics(CU) {
    var out = [];
    ((CU && CU.MODULES) || []).forEach(function (m) {
      (m.topics || []).forEach(function (t) { out.push({ topic: t, module: m }); });
    });
    return out;
  }

  // Mirrors ochem/search.html: lessons and mechanisms from the curriculum, a
  // topic with no href (announced, not built) is not a result.
  function ochemStructureChunks(CU) {
    var out = [];
    ochemTopics(CU).forEach(function (e) {
      var t = e.topic;
      if (!t.href) return;
      var isMech = t.href.indexOf('mechanisms/') === 0;
      out.push({
        course: 'ochem', kind: isMech ? 'Mechanisms' : (t.notesOnly ? 'Textbook' : 'Lessons'), file: 'ochem/' + t.href, heading: t.title,
        text: t.title + ' — ' + e.module.title + '. ' + (isMech ? 'Mechanism walkthrough: push the arrows step by step.' : 'Interactive lesson with guided and independent practice.'),
        weight: 3,
      });
      if (t.mechanism) {
        out.push({ course: 'ochem', kind: 'Mechanisms', file: 'ochem/' + t.mechanism, heading: t.title + ' — mechanism',
          text: 'The ' + t.title.toLowerCase() + ' mechanism, step by step: ' + e.module.title + '.', weight: 3 });
      }
    });
    return out;
  }

  function ochemToolChunks(tools) {
    return ((tools && tools.ALL) || []).map(function (t) {
      return { course: 'ochem', kind: 'Tools', file: 'ochem/tools/' + t.slug + '.html', heading: t.name,
        text: [t.tagline, t.blurb, t.teaches ? 'Teaches: ' + t.teaches : ''].filter(Boolean).join(' '), weight: 3 };
    });
  }

  function ochemQuestionChunks(bank, why, CU) {
    var byId = {};
    ochemTopics(CU).forEach(function (e) { byId[e.topic.id] = e.topic.title; });
    var out = [];
    Object.keys(bank || {}).forEach(function (topicId) {
      var whys = (why && why[topicId]) || [];
      (bank[topicId] || []).forEach(function (q, i) {
        out.push({ course: 'ochem', kind: 'Questions', file: 'ochem/learn.html#' + topicId, heading: byId[topicId] || topicId,
          text: (q.q || '') + ' ' + (whys[i] || ''), weight: 0.8, opensSection: true });
      });
    });
    return out;
  }

  function glossaryChunks(courseKey, terms, hrefFor) {
    var base = courseOf(courseKey).base;
    return terms.map(function (x) {
      var href = hrefFor(x);
      return { course: courseKey, kind: 'Glossary', file: base + href.file, heading: x.term, text: x.def, frag: !!href.frag, weight: 2 };
    });
  }

  function anpStructureChunks(CU, tools) {
    var out = [];
    var chapters = {};
    ((CU && CU.chapters) || []).forEach(function (c) { chapters[c.id] = c; });
    ((CU && CU.topics) || []).filter(function (t) { return t.built; }).forEach(function (t) {
      var ch = chapters[t.chapter];
      out.push({ course: 'anp', kind: 'Lessons', file: 'anatomy-physiology/lessons/' + t.id + '.html', heading: t.title,
        text: t.title + '. Interactive lesson in ' + (ch ? ch.title : 'the course') + '.', weight: 3 });
    });
    (tools || []).forEach(function (t) {
      out.push({ course: 'anp', kind: 'Tools', file: 'anatomy-physiology/tools/' + t.slug + '.html', heading: t.name, text: t.name + '. ' + t.blurb, weight: 3 });
    });
    return out;
  }

  function apbioStructureChunks(CU, course, dir) {
    course = course || 'apbio'; dir = dir || 'bio';
    var out = [];
    var units = {};
    ((CU && CU.units) || []).forEach(function (u) { units[u.id] = u; });
    ((CU && CU.topics) || []).filter(function (t) { return t.built; }).forEach(function (t) {
      var u = units[t.unit];
      var where = u ? (u.part === 'course' ? 'Unit ' + u.n + ': ' + u.title : 'Skills: ' + u.title) : 'the course';
      out.push({ course: course, kind: 'Lessons', file: dir + '/lessons/' + t.id + '.html', heading: t.title,
        text: t.title + '. Interactive lesson in ' + where + '.', weight: 3 });
    });
    return out;
  }

  /* ---- results ---- */

  /* Hits (already ranked, best first) grouped by course. Groups are ordered by
     their best hit, so "SN2" leads with ochem and "epinephrine" with NREMT,
     and ties keep the fixed course order so the page does not reshuffle. */
  function groupByCourse(hits) {
    var groups = {};
    hits.forEach(function (h) { (groups[h.course] = groups[h.course] || []).push(h); });
    return COURSES.map(function (c, i) { return { course: c.key, label: c.label, name: c.name, hits: groups[c.key] || [], order: i }; })
      .filter(function (g) { return g.hits.length; })
      .sort(function (a, b) { return (b.hits[0].score - a.hits[0].score) || (a.order - b.order); });
  }

  function countByCourse(hits) {
    var c = {};
    hits.forEach(function (h) { c[h.course] = (c[h.course] || 0) + 1; });
    return c;
  }

  /* ---- loading (browser only) ---- */

  function fetchOk(url) {
    return fetch(url, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
      return r;
    });
  }
  function getJson(url) { return fetchOk(url).then(function (r) { return r.json(); }); }
  function getText(url) { return fetchOk(url).then(function (r) { return r.text(); }); }
  function parseHtml(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,style,noscript,template,svg,nav,footer,#site-header,.course-nav,.site-nav-fallback').forEach(function (n) { n.remove(); });
    return doc;
  }

  var scriptPromises = {};
  function loadScript(src) {
    if (!scriptPromises[src]) {
      scriptPromises[src] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = function () { reject(new Error('script ' + src)); };
        document.head.appendChild(s);
      });
    }
    return scriptPromises[src];
  }

  // Headings and text in document order, for sectionChunks().
  function walk(root) {
    var items = [];
    var tw = root.ownerDocument.createTreeWalker(root, 5 /* SHOW_ELEMENT | SHOW_TEXT */);
    var node;
    while ((node = tw.nextNode())) {
      if (node.nodeType === 1) {
        if (/^H[1-4]$/.test(node.tagName)) {
          items.push({ h: node.textContent.replace(/\s+/g, ' ') });
          // Skip the heading's own text nodes.
          var last = node;
          while (last.lastChild) last = last.lastChild;
          tw.currentNode = last;
        }
      } else if (node.nodeValue.trim()) {
        items.push({ t: node.nodeValue });
      }
    }
    return items;
  }

  function pageSections(course, file, title, kind, weight) {
    var base = courseOf(course).base;
    return getText(base + file).then(function (html) {
      var doc = parseHtml(html);
      var root = doc.querySelector('main, [role="main"]') || doc.body;
      // A page's own H1 is its title; the chunks name the page instead.
      root.querySelectorAll('.page-head, .hero, .eyebrow').forEach(function (n) { n.remove(); });
      return sectionChunks(walk(root), { course: course, kind: kind, file: base + file, heading: title, frag: true, weight: weight || 1 });
    });
  }

  /* Each source: a label (for the status line) and a function returning a
     promise of chunks. */
  // One entry per course in assets/courses.js (scripts/check-courses.mjs).
  var SOURCES = {
    nremt: [
      ['notes', function () { return getJson('nremt/assets/study-notes.json').then(nremtNotesChunks); }],
      ['glossary', function () {
        return getJson('nremt/' + GLOSSARY.nremt).then(function (g) {
          return glossaryChunks('nremt', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['tools', function () {
        return getText('nremt/tools.html').then(function (html) {
          var doc = parseHtml(html);
          return Array.prototype.map.call(doc.querySelectorAll('a.tool-card'), function (a) {
            var name = (a.querySelector('.name') || a).textContent.trim();
            var desc = (a.querySelector('.desc') || {}).textContent || '';
            return { course: 'nremt', kind: 'Tools', file: 'nremt/' + a.getAttribute('href'), heading: name, text: name + '. ' + desc.trim(), weight: 3 };
          }).filter(function (c) { return !/search\.html$/.test(c.file); });
        });
      }],
      ['reference pages', function () {
        return Promise.all([
          ['mnemonics.html', 'Mnemonics'], ['flowcharts.html', 'Flow Diagrams'], ['skillsheets.html', 'Skill Sheets'],
          ['formulary.html', 'Drug Formulary'], ['reference-cards.html', 'Reference Cards'],
        ].map(function (p) { return pageSections('nremt', p[0], p[1], 'Reference').catch(function () { return []; }); }))
          .then(function (all) { return [].concat.apply([], all); });
      }],
      ['practice questions', function () {
        return Promise.all([
          getJson('nremt/assets/questions-core.json'),
          getJson('nremt/assets/explanations.json').catch(function () { return []; }),
        ]).then(function (b) { return nremtQuestionChunks(b[0], b[1]); });
      }],
    ],
    ochem: [
      ['lessons and tools', function () {
        return Promise.all([loadScript('ochem/assets/curriculum.js'), loadScript('ochem/assets/tools-registry.js').catch(function () {})])
          .then(function () { return ochemStructureChunks(window.OchemCurriculum).concat(ochemToolChunks(window.OchemTools)); });
      }],
      ['glossary', function () {
        if (!GLOSSARY.ochem) return Promise.resolve([]);
        return getJson('ochem/' + GLOSSARY.ochem).then(function (g) {
          return glossaryChunks('ochem', termsFromJson(g), function (x) {
            return x.id ? { file: 'glossary.html#t-' + x.id } : { file: 'glossary.html', frag: true };
          });
        });
      }],
      ['textbook', function () {
        return loadScript('ochem/assets/curriculum.js').then(function () {
          return Promise.all(ochemTopics(window.OchemCurriculum).map(function (e) {
            return getText('ochem/notes/' + e.topic.id + '.html').then(function (html) {
              var doc = parseHtml(html);
              var out = [];
              var heading = e.topic.title;
              doc.body.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,td,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
                if (!text) return;
                if (/^H[1-4]$/.test(el.tagName)) { heading = text; return; }
                if (text.length < 25) return;
                out.push({ course: 'ochem', kind: 'Textbook', file: 'ochem/learn.html#' + e.topic.id,
                  heading: heading === e.topic.title ? e.topic.title : e.topic.title + ' — ' + heading, text: text, frag: true });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
      ['practice questions', function () {
        return loadScript('ochem/assets/curriculum.js').then(function () {
          return Promise.all([
            getJson('ochem/assets/practice-bank-core.json'),
            getJson('ochem/assets/practice-bank-why.json').catch(function () { return {}; }),
          ]);
        }).then(function (b) { return ochemQuestionChunks(b[0], b[1], window.OchemCurriculum); });
      }],
    ],
    anp: [
      ['lessons and tools', function () {
        return loadScript('anatomy-physiology/assets/anp-curriculum.js').then(function () {
          return anpStructureChunks(window.AnpCurriculum, window.AnpTools);
        });
      }],
      ['glossary', function () {
        return getJson('anatomy-physiology/assets/glossary.json').then(function (g) {
          return glossaryChunks('anp', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return getJson('anatomy-physiology/assets/notes-index.json').then(function (list) {
          return Promise.all(list.map(function (n) {
            // [/] rather than \/: "\//" reads as a comment to scripts/check-courses.mjs.
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'anatomy-physiology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.anp-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.anp-crumb,.anp-onward').forEach(function (x) { x.remove(); });
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'anp', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Biology: only what is published. The curriculum, glossary and notes
    // index come from scripts/build-apbio.mjs and are empty until a unit is
    // published, so the course adds nothing to a search before then.
    apbio: [
      ['lessons', function () {
        return loadScript('bio/assets/bio-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApBioCurriculum);
        });
      }],
      ['glossary', function () {
        return getJson('bio/assets/glossary.json').then(function (g) {
          return glossaryChunks('apbio', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return getJson('bio/assets/notes-index.json').then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'bio/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.bio-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.bio-crumb,.bio-onward,.bio-share,.bio-foot').forEach(function (x) { x.remove(); });
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apbio', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Chemistry: the same, from scripts/build-apchem.mjs.
    apchem: [
      ['lessons', function () {
        return loadScript('chem/assets/chem-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApChemCurriculum, 'apchem', 'chem');
        });
      }],
      ['glossary', function () {
        return getJson('chem/assets/glossary.json').then(function (g) {
          return glossaryChunks('apchem', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return getJson('chem/assets/notes-index.json').then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'chem/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.chem-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.chem-crumb,.chem-onward,.chem-share,.chem-foot').forEach(function (x) { x.remove(); });
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apchem', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Physics 1: the same, from scripts/build-apphys.mjs (empty until a unit is published).
    apphys: [
      ['lessons', function () {
        return loadScript('physics/assets/phys-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApPhysCurriculum, 'apphys', 'physics');
        });
      }],
      ['glossary', function () {
        return getJson('physics/assets/glossary.json').then(function (g) {
          return glossaryChunks('apphys', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return getJson('physics/assets/notes-index.json').then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'physics/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.phys-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.phys-crumb,.phys-onward,.phys-share,.phys-foot').forEach(function (x) { x.remove(); });
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apphys', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Calculus AB: the same, from scripts/build-apcalc.mjs (empty until a unit is published).
    apcalc: [
      ['lessons', function () {
        return loadScript('calculus/assets/calc-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApCalcCurriculum, 'apcalc', 'calculus');
        });
      }],
      ['glossary', function () {
        return loadScript('calculus/assets/calc-math.js').catch(function () {}).then(function () {
          return getJson('calculus/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('apcalc', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('calculus/assets/calc-math.js').catch(function () {}).then(function () {
          return getJson('calculus/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'calculus/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.calc-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.calc-crumb,.calc-onward,.calc-share,.calc-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apcalc', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Calculus BC: the same, from scripts/build-apcalcbc.mjs (the
    // runtime files, calc-math.js, are AB's). Its curriculum is also window.ApCalcBCCurriculum, so AB's cannot overwrite it.
    apcalcbc: [
      ['lessons', function () {
        return loadScript('calculus-bc/assets/calc-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApCalcBCCurriculum, 'apcalcbc', 'calculus-bc');
        });
      }],
      ['glossary', function () {
        return loadScript('calculus/assets/calc-math.js').catch(function () {}).then(function () {
          return getJson('calculus-bc/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('apcalcbc', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('calculus/assets/calc-math.js').catch(function () {}).then(function () {
          return getJson('calculus-bc/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'calculus-bc/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.calc-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.calc-crumb,.calc-onward,.calc-share,.calc-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apcalcbc', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Statistics: the same, from scripts/build-apstat.mjs (empty until a unit is published).
    apstat: [
      ['lessons', function () {
        return loadScript('statistics/assets/stat-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApStatCurriculum, 'apstat', 'statistics');
        });
      }],
      ['glossary', function () {
        return loadScript('statistics/assets/stat-math.js').catch(function () {}).then(function () {
          return getJson('statistics/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('apstat', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('statistics/assets/stat-math.js').catch(function () {}).then(function () {
          return getJson('statistics/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'statistics/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.stat-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.stat-crumb,.stat-onward,.stat-share,.stat-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apstat', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Environmental Science: the same, from scripts/build-apenv.mjs (empty until a unit is published).
    apenv: [
      ['lessons', function () {
        return loadScript('environmental-science/assets/env-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApEnvCurriculum, 'apenv', 'environmental-science');
        });
      }],
      ['glossary', function () {
        return loadScript('environmental-science/assets/env-math.js').catch(function () {}).then(function () {
          return getJson('environmental-science/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('apenv', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('environmental-science/assets/env-math.js').catch(function () {}).then(function () {
          return getJson('environmental-science/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'environmental-science/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.env-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.env-crumb,.env-onward,.env-share,.env-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apenv', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Psychology: the same, from scripts/build-appsych.mjs (empty until a unit is published).
    appsych: [
      ['lessons', function () {
        return loadScript('psychology/assets/psy-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApPsychCurriculum, 'appsych', 'psychology');
        });
      }],
      ['glossary', function () {
        return loadScript('psychology/assets/psy-math.js').catch(function () {}).then(function () {
          return getJson('psychology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('appsych', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('psychology/assets/psy-math.js').catch(function () {}).then(function () {
          return getJson('psychology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'psychology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.psy-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.psy-crumb,.psy-onward,.psy-share,.psy-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'appsych', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Precalculus: the same, from scripts/build-apprecalc.mjs (empty until a unit is published).
    apprecalc: [
      ['lessons', function () {
        return loadScript('precalculus/assets/pcalc-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApPrecalcCurriculum, 'apprecalc', 'precalculus');
        });
      }],
      ['glossary', function () {
        return loadScript('precalculus/assets/pcalc-math.js').catch(function () {}).then(function () {
          return getJson('precalculus/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('apprecalc', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('precalculus/assets/pcalc-math.js').catch(function () {}).then(function () {
          return getJson('precalculus/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'precalculus/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.pcalc-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.pcalc-crumb,.pcalc-onward,.pcalc-share,.pcalc-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apprecalc', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Macroeconomics: the same, from scripts/build-apmacro.mjs (empty until a unit is published).
    apmacro: [
      ['lessons', function () {
        return loadScript('macroeconomics/assets/mac-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApMacroCurriculum, 'apmacro', 'macroeconomics');
        });
      }],
      ['glossary', function () {
        return loadScript('macroeconomics/assets/mac-math.js').catch(function () {}).then(function () {
          return getJson('macroeconomics/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('apmacro', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('macroeconomics/assets/mac-math.js').catch(function () {}).then(function () {
          return getJson('macroeconomics/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'macroeconomics/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.mac-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.mac-crumb,.mac-onward,.mac-share,.mac-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apmacro', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Microeconomics: the same, from scripts/build-apmicro.mjs (empty until a unit is published).
    apmicro: [
      ['lessons', function () {
        return loadScript('microeconomics/assets/mic-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApMicroCurriculum, 'apmicro', 'microeconomics');
        });
      }],
      ['glossary', function () {
        return loadScript('microeconomics/assets/mic-math.js').catch(function () {}).then(function () {
          return getJson('microeconomics/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('apmicro', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('microeconomics/assets/mic-math.js').catch(function () {}).then(function () {
          return getJson('microeconomics/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'microeconomics/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.mic-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.mic-crumb,.mic-onward,.mic-share,.mic-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'apmicro', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // AP® Human Geography: the same, from scripts/build-aphug.mjs (empty until a unit is published).
    aphug: [
      ['lessons', function () {
        return loadScript('human-geography/assets/hug-curriculum.js').then(function () {
          return apbioStructureChunks(window.ApHugCurriculum, 'aphug', 'human-geography');
        });
      }],
      ['glossary', function () {
        return loadScript('human-geography/assets/hug-math.js').catch(function () {}).then(function () {
          return getJson('human-geography/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('aphug', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('human-geography/assets/hug-math.js').catch(function () {}).then(function () {
          return getJson('human-geography/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'human-geography/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.hug-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.hug-crumb,.hug-onward,.hug-share,.hug-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'aphug', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Genetics: the same, from scripts/build-genetics.mjs (empty until a chapter is published; the course is hidden).
    genetics: [
      ['lessons', function () {
        return loadScript('genetics/assets/gen-curriculum.js').then(function () {
          return apbioStructureChunks(window.GenCurriculum, 'genetics', 'genetics');
        });
      }],
      ['glossary', function () {
        return loadScript('genetics/assets/gen-math.js').catch(function () {}).then(function () {
          return getJson('genetics/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('genetics', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('genetics/assets/gen-math.js').catch(function () {}).then(function () {
          return getJson('genetics/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'genetics/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.gen-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.gen-crumb,.gen-onward,.gen-share,.gen-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'genetics', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Nutrition: the same, from scripts/build-nutrition.mjs (empty until a chapter is published; the course is hidden).
    nutrition: [
      ['lessons', function () {
        return loadScript('nutrition/assets/ntr-curriculum.js').then(function () {
          return apbioStructureChunks(window.NtrCurriculum, 'nutrition', 'nutrition');
        });
      }],
      ['glossary', function () {
        return loadScript('nutrition/assets/ntr-math.js').catch(function () {}).then(function () {
          return getJson('nutrition/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('nutrition', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('nutrition/assets/ntr-math.js').catch(function () {}).then(function () {
          return getJson('nutrition/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'nutrition/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.ntr-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.ntr-crumb,.ntr-onward,.ntr-share,.ntr-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'nutrition', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Developmental Psychology: the same, from scripts/build-developmentalpsychology.mjs (empty until a chapter is published; the course is hidden).
    developmentalpsychology: [
      ['lessons', function () {
        return loadScript('developmentalpsychology/assets/dvp-curriculum.js').then(function () {
          return apbioStructureChunks(window.DvpCurriculum, 'developmentalpsychology', 'developmentalpsychology');
        });
      }],
      ['glossary', function () {
        return loadScript('developmentalpsychology/assets/dvp-math.js').catch(function () {}).then(function () {
          return getJson('developmentalpsychology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('developmentalpsychology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('developmentalpsychology/assets/dvp-math.js').catch(function () {}).then(function () {
          return getJson('developmentalpsychology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'developmentalpsychology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.dvp-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.dvp-crumb,.dvp-onward,.dvp-share,.dvp-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'developmentalpsychology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Sociology: the same, from scripts/build-sociology.mjs (empty until a chapter is published; the course is hidden).
    sociology: [
      ['lessons', function () {
        return loadScript('sociology/assets/sgy-curriculum.js').then(function () {
          return apbioStructureChunks(window.SgyCurriculum, 'sociology', 'sociology');
        });
      }],
      ['glossary', function () {
        return loadScript('sociology/assets/sgy-math.js').catch(function () {}).then(function () {
          return getJson('sociology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('sociology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('sociology/assets/sgy-math.js').catch(function () {}).then(function () {
          return getJson('sociology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'sociology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.sgy-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.sgy-crumb,.sgy-onward,.sgy-share,.sgy-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'sociology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Introductory Psychology: the same, from scripts/build-intropsychology.mjs (empty until a chapter is published; the course is hidden).
    intropsychology: [
      ['lessons', function () {
        return loadScript('intropsychology/assets/ips-curriculum.js').then(function () {
          return apbioStructureChunks(window.IpsCurriculum, 'intropsychology', 'intropsychology');
        });
      }],
      ['glossary', function () {
        return loadScript('intropsychology/assets/ips-math.js').catch(function () {}).then(function () {
          return getJson('intropsychology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('intropsychology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('intropsychology/assets/ips-math.js').catch(function () {}).then(function () {
          return getJson('intropsychology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'intropsychology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.ips-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.ips-crumb,.ips-onward,.ips-share,.ips-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'intropsychology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Calculus: the same, from scripts/build-collegecalculus.mjs (empty until a chapter is published; the course is hidden).
    collegecalculus: [
      ['lessons', function () {
        return loadScript('collegecalculus/assets/ccl-curriculum.js').then(function () {
          return apbioStructureChunks(window.CclCurriculum, 'collegecalculus', 'collegecalculus');
        });
      }],
      ['glossary', function () {
        return loadScript('collegecalculus/assets/ccl-math.js').catch(function () {}).then(function () {
          return getJson('collegecalculus/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('collegecalculus', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('collegecalculus/assets/ccl-math.js').catch(function () {}).then(function () {
          return getJson('collegecalculus/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'collegecalculus/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.ccl-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.ccl-crumb,.ccl-onward,.ccl-share,.ccl-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'collegecalculus', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // General Biology: the same, from scripts/build-generalbiology.mjs (empty until a chapter is published; the course is hidden).
    generalbiology: [
      ['lessons', function () {
        return loadScript('generalbiology/assets/gbi-curriculum.js').then(function () {
          return apbioStructureChunks(window.GbiCurriculum, 'generalbiology', 'generalbiology');
        });
      }],
      ['glossary', function () {
        return loadScript('generalbiology/assets/gbi-math.js').catch(function () {}).then(function () {
          return getJson('generalbiology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('generalbiology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('generalbiology/assets/gbi-math.js').catch(function () {}).then(function () {
          return getJson('generalbiology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'generalbiology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.gbi-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.gbi-crumb,.gbi-onward,.gbi-share,.gbi-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'generalbiology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Immunology: the same, from scripts/build-immunology.mjs (empty until a chapter is published; the course is hidden).
    immunology: [
      ['lessons', function () {
        return loadScript('immunology/assets/imm-curriculum.js').then(function () {
          return apbioStructureChunks(window.ImmCurriculum, 'immunology', 'immunology');
        });
      }],
      ['glossary', function () {
        return loadScript('immunology/assets/imm-math.js').catch(function () {}).then(function () {
          return getJson('immunology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('immunology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('immunology/assets/imm-math.js').catch(function () {}).then(function () {
          return getJson('immunology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'immunology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.imm-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.imm-crumb,.imm-onward,.imm-share,.imm-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'immunology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Biostatistics: the same, from scripts/build-biostatistics.mjs (empty until a chapter is published; the course is hidden).
    biostatistics: [
      ['lessons', function () {
        return loadScript('biostatistics/assets/bst-curriculum.js').then(function () {
          return apbioStructureChunks(window.BstCurriculum, 'biostatistics', 'biostatistics');
        });
      }],
      ['glossary', function () {
        return loadScript('biostatistics/assets/bst-math.js').catch(function () {}).then(function () {
          return getJson('biostatistics/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('biostatistics', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('biostatistics/assets/bst-math.js').catch(function () {}).then(function () {
          return getJson('biostatistics/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'biostatistics/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.bst-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.bst-crumb,.bst-onward,.bst-share,.bst-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'biostatistics', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Human Physiology: the same, from scripts/build-humanphysiology.mjs (empty until a chapter is published; the course is hidden).
    humanphysiology: [
      ['lessons', function () {
        return loadScript('humanphysiology/assets/hph-curriculum.js').then(function () {
          return apbioStructureChunks(window.HphCurriculum, 'humanphysiology', 'humanphysiology');
        });
      }],
      ['glossary', function () {
        return loadScript('humanphysiology/assets/hph-math.js').catch(function () {}).then(function () {
          return getJson('humanphysiology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('humanphysiology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('humanphysiology/assets/hph-math.js').catch(function () {}).then(function () {
          return getJson('humanphysiology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'humanphysiology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.hph-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.hph-crumb,.hph-onward,.hph-share,.hph-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'humanphysiology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Ecology: the same, from scripts/build-ecology.mjs (empty until a chapter is published; the course is hidden).
    ecology: [
      ['lessons', function () {
        return loadScript('ecology/assets/eco-curriculum.js').then(function () {
          return apbioStructureChunks(window.EcoCurriculum, 'ecology', 'ecology');
        });
      }],
      ['glossary', function () {
        return loadScript('ecology/assets/eco-math.js').catch(function () {}).then(function () {
          return getJson('ecology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('ecology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('ecology/assets/eco-math.js').catch(function () {}).then(function () {
          return getJson('ecology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'ecology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.eco-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.eco-crumb,.eco-onward,.eco-share,.eco-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'ecology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Evolution: the same, from scripts/build-evolution.mjs (empty until a chapter is published; the course is hidden).
    evolution: [
      ['lessons', function () {
        return loadScript('evolution/assets/evo-curriculum.js').then(function () {
          return apbioStructureChunks(window.EvoCurriculum, 'evolution', 'evolution');
        });
      }],
      ['glossary', function () {
        return loadScript('evolution/assets/evo-math.js').catch(function () {}).then(function () {
          return getJson('evolution/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('evolution', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('evolution/assets/evo-math.js').catch(function () {}).then(function () {
          return getJson('evolution/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'evolution/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.evo-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.evo-crumb,.evo-onward,.evo-share,.evo-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'evolution', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // College Physics: the same, from scripts/build-collegephysics.mjs (empty until a chapter is published; the course is hidden).
    collegephysics: [
      ['lessons', function () {
        return loadScript('collegephysics/assets/cph-curriculum.js').then(function () {
          return apbioStructureChunks(window.CphCurriculum, 'collegephysics', 'collegephysics');
        });
      }],
      ['glossary', function () {
        return loadScript('collegephysics/assets/cph-math.js').catch(function () {}).then(function () {
          return getJson('collegephysics/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('collegephysics', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('collegephysics/assets/cph-math.js').catch(function () {}).then(function () {
          return getJson('collegephysics/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'collegephysics/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.cph-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.cph-crumb,.cph-onward,.cph-share,.cph-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'collegephysics', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // General Chemistry: the same, from scripts/build-generalchemistry.mjs (empty until a chapter is published; the course is hidden).
    generalchemistry: [
      ['lessons', function () {
        return loadScript('generalchemistry/assets/gch-curriculum.js').then(function () {
          return apbioStructureChunks(window.GchCurriculum, 'generalchemistry', 'generalchemistry');
        });
      }],
      ['glossary', function () {
        return loadScript('generalchemistry/assets/gch-math.js').catch(function () {}).then(function () {
          return getJson('generalchemistry/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('generalchemistry', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('generalchemistry/assets/gch-math.js').catch(function () {}).then(function () {
          return getJson('generalchemistry/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'generalchemistry/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.gch-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.gch-crumb,.gch-onward,.gch-share,.gch-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'generalchemistry', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Cell and Molecular Biology: the same, from scripts/build-cellbiology.mjs (empty until a chapter is published; the course is hidden).
    cellbiology: [
      ['lessons', function () {
        return loadScript('cellbiology/assets/cel-curriculum.js').then(function () {
          return apbioStructureChunks(window.CelCurriculum, 'cellbiology', 'cellbiology');
        });
      }],
      ['glossary', function () {
        return loadScript('cellbiology/assets/cel-math.js').catch(function () {}).then(function () {
          return getJson('cellbiology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('cellbiology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('cellbiology/assets/cel-math.js').catch(function () {}).then(function () {
          return getJson('cellbiology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'cellbiology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.cel-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.cel-crumb,.cel-onward,.cel-share,.cel-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'cellbiology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Microbiology: the same, from scripts/build-microbiology.mjs (empty until a chapter is published; the course is hidden).
    microbiology: [
      ['lessons', function () {
        return loadScript('microbiology/assets/mbi-curriculum.js').then(function () {
          return apbioStructureChunks(window.MbiCurriculum, 'microbiology', 'microbiology');
        });
      }],
      ['glossary', function () {
        return loadScript('microbiology/assets/mbi-math.js').catch(function () {}).then(function () {
          return getJson('microbiology/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('microbiology', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('microbiology/assets/mbi-math.js').catch(function () {}).then(function () {
          return getJson('microbiology/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'microbiology/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.mbi-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.mbi-crumb,.mbi-onward,.mbi-share,.mbi-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'microbiology', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
    // Biochemistry: the same, from scripts/build-biochemistry.mjs (empty until a chapter is published; the course is hidden).
    biochemistry: [
      ['lessons', function () {
        return loadScript('biochemistry/assets/bch-curriculum.js').then(function () {
          return apbioStructureChunks(window.BchCurriculum, 'biochemistry', 'biochemistry');
        });
      }],
      ['glossary', function () {
        return loadScript('biochemistry/assets/bch-math.js').catch(function () {}).then(function () {
          return getJson('biochemistry/assets/glossary.json');
        }).then(function (g) {
          return glossaryChunks('biochemistry', termsFromJson(g), function (x) { return { file: 'glossary.html#t-' + x.id }; });
        });
      }],
      ['notes', function () {
        return loadScript('biochemistry/assets/bch-math.js').catch(function () {}).then(function () {
          return getJson('biochemistry/assets/notes-index.json');
        }).then(function (list) {
          return Promise.all(list.map(function (n) {
            var id = String(n.file).replace(/^.*[/]notes[/]/, '').replace(/\.html$/, '');
            var href = 'biochemistry/notes/' + id + '.html';
            return getText(href).then(function (html) {
              var doc = parseHtml(html);
              var root = doc.querySelector('.bch-prose') || doc.querySelector('main') || doc.body;
              root.querySelectorAll('.bch-crumb,.bch-onward,.bch-share,.bch-foot').forEach(function (x) { x.remove(); });
              // Each formula as plain text, not its MathML symbols plus the TeX kept in its annotation.
              root.querySelectorAll('math').forEach(function (m) { m.replaceWith(doc.createTextNode(mathText(m.outerHTML))); });
              root.normalize();
              var out = [];
              var heading = n.title;
              var hid = '';
              root.querySelectorAll('h2,h3,p,li,td,th,dd,figcaption').forEach(function (el) {
                var text = (el.textContent || '').replace(/\s+/g, ' ').trim().replace(/ ([.,;:])/g, '$1');
                if (!text) return;
                if (/^H[23]$/.test(el.tagName)) { heading = text; hid = el.id || ''; return; }
                if (text.length < 30) return;
                out.push({ course: 'biochemistry', kind: 'Notes', file: href + (hid ? '#' + hid : ''), frag: true,
                  heading: heading === n.title ? n.title : n.title + ' — ' + heading, text: text });
              });
              return out;
            }).catch(function () { return []; });
          })).then(function (all) { return [].concat.apply([], all); });
        });
      }],
    ],
  };

  /* Starts a course loading (once) and reports each source as it lands:
     onChunks(courseKey, chunks) per source, onDone(courseKey, missing[]) at the
     end with the labels of sources that failed. Returns a promise for the
     whole course. */
  var started = {};
  function load(courseKey, onChunks, onDone) {
    if (started[courseKey]) return started[courseKey];
    var missing = [];
    started[courseKey] = Promise.all((SOURCES[courseKey] || []).map(function (src) {
      return src[1]().then(function (chunks) {
        if (chunks && chunks.length) onChunks(courseKey, chunks);
      }, function () { missing.push(src[0]); });
    })).then(function () { if (onDone) onDone(courseKey, missing); });
    return started[courseKey];
  }

  window.LevlSearchAll = {
    COURSES: COURSES,
    GLOSSARY: GLOSSARY,
    courseOf: courseOf,
    urlKey: urlKey,
    parseCourse: parseCourse,
    scopeKeys: scopeKeys,
    decodeEntities: decodeEntities,
    stripHtml: stripHtml,
    splitText: splitText,
    sectionChunks: sectionChunks,
    inlineTerms: inlineTerms,
    termsFromJson: termsFromJson,
    nremtNotesChunks: nremtNotesChunks,
    nremtGlossaryChunks: nremtGlossaryChunks,
    nremtQuestionChunks: nremtQuestionChunks,
    ochemStructureChunks: ochemStructureChunks,
    ochemToolChunks: ochemToolChunks,
    ochemQuestionChunks: ochemQuestionChunks,
    glossaryChunks: glossaryChunks,
    anpStructureChunks: anpStructureChunks,
    groupByCourse: groupByCourse,
    countByCourse: countByCourse,
    load: load,
  };
})(window);
