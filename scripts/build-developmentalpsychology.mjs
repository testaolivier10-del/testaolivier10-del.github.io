/* The Developmental Psychology course generator (docs/developmentalpsychology-spec.md, docs/developmentalpsychology-architecture.md).

   Reads developmentalpsychology/data/ and the course map and writes every page a student reads: the course home, learn.html (the
   textbook), a page per chapter, a lesson, a notes page and a printable chapter sheet, the glossary, the app page
   shells from pages.json, and the JSON the runtime loads (curriculum, glossary, the question bank split per chapter
   with its lazy index). Forked from scripts/build-apenv.mjs (spec decision 1) without what is AP® only: no
   trademark lines, exam weights, fixed practice exams, unit test pages, cram kit, justification trainer, formulas
   page or teachers page. Inside the code a chapter is a `unit`, as in the engine.

   Only topics of PUBLISHED chapters are built (developmentalpsychology/data/published.json), and only once they have a lesson,
   notes and a question file. With no chapter published every page is noindex: the course is not live.

     node scripts/build-developmentalpsychology.mjs            write everything
     node scripts/build-developmentalpsychology.mjs --check    exit 1 if anything on disk is stale
     --out <dir>                                write the developmentalpsychology/ tree there (tests, previews)
     DEVELOPMENTALPSYCHOLOGY_PUBLISHED=mendel-probability      override published.json (tests, previews)
     DEVELOPMENTALPSYCHOLOGY_DATA=<dir>  DEVELOPMENTALPSYCHOLOGY_MAP=<file>   read authored data and the map from there (tests)

   Nothing it writes is edited by hand. */
import { toolAbout } from './lib/tool-about.mjs';
import { mathHtml as toolMath } from './lib/developmentalpsychology-mathlib.mjs';
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { apToolsHubMain, swapMain, toolBand, apPageR3, apFrqItemR3 } from './lib/r3-tools.mjs';
import { apHomeMain } from './lib/course-home.mjs';
import { join, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { Hub } from './lib/hub.mjs';
import { courseTitle } from './lib/page-title.mjs';
import { connectionsWithNext } from './lib/lesson-next.mjs';
import { glossaryJson as sharedGlossaryJson, glossaryMain, glossaryScript } from './lib/glossary.mjs';
import { premiumData, lockedLd, courseOffers } from './lib/premium-data.mjs';
import {
  ROOT, SITE, BASE, COURSE_NAME, COURSE_HTML, COURSE_ID, COURSE_KEY,
  esc, text, loadMap, loadCourse, isFreeTopic, clampDesc, head, tail, crumbs, orgCrumbs, crumbNav, footer, reportButton,
  termIndex, glossify, figureImg, credit, renderFigures, stimulusBody, stimulusPanel, questionForPage, questionHtml,
  groupSets, IDENTITY, FREE_CHAPTERS,
} from './lib/developmentalpsychology-build.mjs';
import { applyVideo } from './lib/videos.mjs';
import { r3Reading } from './lib/r3-reading.mjs';
import { dashboardPage, examsPage } from './lib/dashboard-page.mjs';
import { practicePage } from './lib/practice-panel.mjs';

const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : join(ROOT, 'developmentalpsychology');
const map = loadMap();
/* A definition is plain text with build-time MathML in it (and the <wbr> the
   math renderer puts between formulas): escape the text, keep the math. */
const escKeepMath = (s) => String(s).split(/(<math\b[\s\S]*?<\/math>|<wbr>)/).map((x, i) => i % 2 ? x : esc(x)).join('');
const C = loadCourse(ROOT, { map, data: process.env.DEVELOPMENTALPSYCHOLOGY_DATA || undefined, published: process.env.DEVELOPMENTALPSYCHOLOGY_PUBLISHED !== undefined ? process.env.DEVELOPMENTALPSYCHOLOGY_PUBLISHED.split(',').filter(Boolean) : undefined });
const outputs = new Map();
const LABEL = 'Developmental Psychology';
const PRELAUNCH = C.published.size === 0;

/* Every table sits in a focusable, named scrolling region (site rule table-wrap-keyboard). */
const tableLabel = inner => {
  const cap = inner.match(/<caption[^>]*>([\s\S]*?)<\/caption>/);
  const heads = [...inner.matchAll(/<th\b[^>]*scope="col"[^>]*>([\s\S]*?)<\/th>/g)].map(x => text(x[1])).filter(Boolean);
  const name = cap ? text(cap[1]) : heads.length ? `Table: ${heads.slice(0, 4).join(', ')}` : 'Table';
  return esc(name.length > 90 ? name.slice(0, 87).replace(/\s+\S*$/, '') + '…' : name);
};
const wrapTables = html => html.replace(/(<div class="table-wrap"[^>]*>\s*)?<table\b([\s\S]*?)<\/table>(\s*<\/div>)?/g,
  (m, open, inner, close) => open && close ? m : `<div class="table-wrap" tabindex="0" role="region" aria-label="${tableLabel(inner)}"><table${inner}</table></div>`);
const put = (rel, content) => {
  // Video lessons from docs/videos.json (scripts/lib/videos.mjs).
  outputs.set(rel, rel.endsWith('.html') ? r3Reading(applyVideo(`developmentalpsychology/${rel}`, wrapTables(content)), { key: 'developmentalpsychology', rel: `developmentalpsychology/${rel}` }) : content);
};

if (map) {
  // A TeX typo in a built topic stops the build; elsewhere the content check lists it.
  const bad = C.mathProblems.filter(m => [...C.built].some(id => m.includes(`/${id}.`)));
  if (bad.length) { console.error(`build-developmentalpsychology: math that does not render:\n  ${bad.join('\n  ')}`); process.exit(1); }
  build();
}

function build() {
  // Only published chapters' definitions go out (as A&P decision 63).
  for (const c of map.concepts) {
    const t = map.topicById(c.taughtIn);
    if (C.glossary[c.id] && (!t || !C.published.has(t.chapter))) delete C.glossary[c.id];
  }
  const GLOSS = termIndex(C);
  const topics = map.topics;
  const built = topics.filter(t => C.built.has(t.id));
  const chapterById = id => map.chapterById(id);
  const topicsOf = chId => topics.filter(t => t.chapter === chId);
  const chapterBuilt = ch => topicsOf(ch.id).some(t => C.built.has(t.id));
  const topicNo = t => t.ced || null;
  const practiceName = n => (map.practices.find(p => String(p.id) === String(n)) || {}).name || `Practice ${n}`;
  const unitLabel = ch => `Chapter ${ch.n}`;
  const pos = id => topics.findIndex(t => t.id === id);
  const noindex = PRELAUNCH;
  const freeLd = t => isFreeTopic(map, t) ? { isAccessibleForFree: true } : lockedLd('.dvp-ls-card');
  const offers = (() => { try { return premiumData().COURSES[COURSE_KEY] ? courseOffers(COURSE_KEY) : undefined; } catch { return undefined; } })();

  /* Direct prerequisite topics, from concept dependencies. */
  function buildsOn(id) {
    const here = pos(id), out = new Set();
    for (const c of map.concepts.filter(c => c.taughtIn === id)) for (const d of c.dependsOn) {
      const dc = map.concepts.find(x => x.id === d);
      if (dc && dc.taughtIn !== id && pos(dc.taughtIn) < here) out.add(dc.taughtIn);
    }
    return [...out].sort((a, b) => pos(a) - pos(b));
  }
  const topicRef = (id, depth, kind = 'notes') => C.built.has(id)
    ? `<a href="${depth}${kind}/${id}.html">${esc(map.topicById(id).title)}</a>`
    : `<span class="dvp-unbuilt">${esc(map.topicById(id).title)}</span>`;
  const nextBuilt = id => topics.slice(pos(id) + 1).find(t => C.built.has(t.id)) || null;
  const prevBuilt = id => topics.slice(0, pos(id)).reverse().find(t => C.built.has(t.id)) || null;
  const bodyOpen = (attrs = '') => `<body class="dvp"${attrs}>\n<header id="site-header"></header>\n<div class="course-nav"></div>`;
  /* Copy link and Print on every lesson, notes page, chapter sheet and written problem, wired by dvp-nav.js; on
     notes pages (book) the shared notes action row (assets/course/book.css .bk-actions). */
  const shareBar = (path, what, book = false) => {
    const [wrap, btn] = book ? ['bk-actions dvp-share', 'bk-action'] : ['dvp-share', 'dvp-share-btn'];
    return `<div class="${wrap} dvp-nav-ref" role="group" aria-label="Share or print this ${what}"><button type="button" class="${btn}" data-copy="${esc(`${SITE}${BASE}${path}`)}">Copy link</button><button type="button" class="${btn}" data-print>Print</button></div>`;
  };

  /* Stimuli used by a list of questions, with paths from developmentalpsychology/ (the runtime
     prefixes the page's base, as it does for the bank). */
  const stimuliFor = (topicId, qs) => {
    const all = (C.questions[topicId] || {}).stimuli || {};
    const out = {};
    for (const q of qs) if (q.stimulus && all[q.stimulus]) out[q.stimulus] = { kind: all[q.stimulus].kind, title: all[q.stimulus].title, html: stimulusBody(C, all[q.stimulus], '') };
    return out;
  };
  const staticQuestions = (qs, stimuli, depth) => groupSets(qs).map(g => {
    const items = g.items.map(q => questionHtml(q, qs.indexOf(q) + 1)).join('');
    const s = g.stimulus && stimuli[g.stimulus];
    return s ? `<div class="dvp-set">${stimulusPanel(g.stimulus, s, s.html.replace(/(src|href)="figures\//g, `$1="${depth}figures/`))}${items}</div>` : items;
  }).join('');

  /* ------------------------------------------------------------ lesson */
  /* A lesson's Connections: the authored list, or, when it has none, the
     topics it builds on and the next one, from the map. They name other
     topics, so the list is navigation (dvp-nav-ref), not teaching. */
  function connections(id, L) {
    if ((L.connections || []).length) return L.connections;
    const label = t => `${t.title}${t.ced ? ` (${t.ced})` : ''}`;
    const back = buildsOn(id).slice(-2).map(x => map.topicById(x)).map(t => ({ href: `../notes/${t.id}.html`, label: `Back: ${label(t)}` }));
    const nx = nextBuilt(id);
    return [...back, ...(nx ? [{ href: `../notes/${nx.id}.html`, label: `Next: ${label(nx)}` }] : [])];
  }
  const STEP_FIRST_PAINT = `<script>(function(){var s=document.querySelector('.dvp-ls'),p=s&&s.querySelectorAll('.dvp-step');if(!p||p.length<2)return;var i=0;try{var h=location.hash.slice(1),e=h&&document.getElementById(decodeURIComponent(h)),q=e&&e.closest('.dvp-step');if(q)i=[].indexOf.call(p,q);else i=Math.max(0,Math.min((JSON.parse(localStorage.getItem('developmentalpsychology_step_'+document.body.getAttribute('data-topic')))||{}).step|0,p.length-1));}catch(x){}for(var k=0;k<p.length;k++)p[k].classList.toggle('is-on',k===i);})();</script>`;

  function lessonPage(id) {
    const t = map.topicById(id), ch = chapterById(t.chapter), L = C.lessons[id];
    const depth = '../', seen = new Set();
    const g = html => glossify(C, html, { depth, topic: id, seen, index: GLOSS });
    const items = C.questions[id].items;
    const byId = new Map(items.map(q => [q.id, q]));
    const check = (L.check || []).map(x => byId.get(x)).filter(Boolean).map(questionForPage);
    const stimuli = stimuliFor(id, check);
    const title = courseTitle(C.descriptions.titles?.[id] || t.title, [`${LABEL} Lesson`, LABEL]);
    const desc = C.descriptions.lessons?.[id] || clampDesc(L.summary, `${t.title}: a developmental psychology lesson taught from scratch, step by step, with practice problems.`);
    const url = `${SITE}${BASE}lessons/${id}.html`;
    const fig = L.figure && L.figure.figure ? C.figures[L.figure.figure] : null;
    const earlier = buildsOn(id);
    const pageData = {
      topic: id, unit: t.chapter, free: isFreeTopic(map, t),
      prereq: (L.prereq || []).map((p, i) => ({ id: `${id}-pre-${i + 1}`, type: 'single', unit: t.chapter, topic: id, q: p.q, options: p.options, correct: p.correct, why: { correct: p.why, options: p.options.map(() => '') }, reviewHref: C.built.has(p.review) ? `../notes/${p.review}.html` : null, reviewTitle: (map.topicById(p.review) || {}).title || '' })),
      check, stimuli,
    };
    const nx = nextBuilt(id);
    const parts = [
      { id: 'hook', kind: 'Hook', nav: 'Why this matters', h: 'Why this matters', cls: 'dvp-hook', html: g(L.hook) },
      earlier.length && { id: 'builds-on', kind: 'Before you start', nav: 'What this builds on', h: 'What this builds on', html: `<nav class="dvp-nav-ref" aria-label="Earlier topics"><ul class="dvp-links">${earlier.map(x => `<li>${topicRef(x, depth)}</li>`).join('')}</ul></nav>` },
      (L.prereq || []).length && { id: 'prereq', kind: 'Prerequisite check', nav: 'Quick check', h: 'Quick check before you start', html: `<div class="dvp-qs" data-set="prereq">${pageData.prereq.map((p, i) => questionHtml(p, i + 1)).join('')}</div>` },
      fig && { id: 'figure', kind: 'See it', nav: 'See it', h: 'See it first', html: `<figure class="dvp-figure dvp-lesson-fig">${figureImg(C, L.figure.figure, depth, { masks: (fig.labels || []).length > 0 })}<figcaption>${g(L.figure.caption || '')} ${credit(fig, { adapted: (fig.labels || []).length > 0 })}</figcaption></figure>${(fig.labels || []).length ? '<button type="button" class="btn-outline dvp-toggle-labels" aria-pressed="false">Hide labels</button>' : ''}` },
      { id: 'chain', kind: 'Step by step', nav: 'How it works', h: 'How it works, step by step', html: `<ol class="dvp-chain">${L.chain.map(s => `<li><span class="dvp-cause">${g(s.cause)}</span><span class="dvp-arrow" aria-hidden="true">→</span><span class="dvp-effect">${g(s.effect)}</span></li>`).join('')}</ol>` },
      (L.ideas || []).length && { id: 'ideas', kind: 'Key ideas', nav: 'Key ideas', h: 'Key ideas', html: `<ul class="dvp-ideas">${L.ideas.map(x => `<li>${g(x)}</li>`).join('')}</ul>` },
      { id: 'misconception', kind: 'Misconception', nav: 'A common mistake', h: 'A common mistake', cls: 'dvp-misconception', html: `<p class="dvp-wrong"><b>The wrong idea:</b> ${g(L.misconception.wrong)}</p><p class="dvp-right"><b>What actually happens:</b> ${g(L.misconception.right)}</p>` },
      { id: 'check', kind: 'Check yourself', nav: 'Check yourself', h: 'Check yourself', html: `<p class="dvp-hint">Anything you miss goes into your review queue.</p><div class="dvp-qs" data-set="check">${staticQuestions(check, stimuli, depth)}</div>` },
      { id: 'summary', kind: 'Summary', nav: 'Summary', h: 'Summary', html: g(L.summary) },
      { id: 'next', kind: 'Up next', nav: 'What comes next', h: 'What comes next', html: nx ? `<nav class="dvp-nav-ref" aria-label="Next topic"><p><a class="btn-press sm" href="${nx.id}.html">${esc(nx.title)} &rarr;</a></p></nav>` : '<p>This is the last topic in the course.</p>' },
      connections(id, L).length && { id: 'connections', kind: 'Connections', nav: 'Connections', h: 'Connections', html: `<ul class="dvp-links dvp-nav-ref">${connectionsWithNext(connections(id, L), nx).map(c => `<li><a href="${esc(c.href)}">${esc(c.label)}</a></li>`).join('')}</ul>` },
    ].filter(Boolean);
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'LearningResource', '@id': `${url}#lesson`, name: t.title, url, description: desc, learningResourceType: 'Lesson', educationalLevel: 'College', inLanguage: 'en', ...freeLd(t),
        teaches: map.concepts.filter(c => c.taughtIn === id).slice(0, 12).map(c => ({ '@type': 'DefinedTerm', name: c.term })), isPartOf: { '@id': COURSE_ID }, provider: { '@id': `${SITE}/#org` } },
      crumbs(orgCrumbs([{ name: ch.title, url: `${SITE}${BASE}chapters/${ch.id}.html` }, { name: t.title, url }])),
    ] };
    const lede = (text(L.summary).match(/^.*?[.!?](?=\s|$)/) || [text(L.summary)])[0];
    const body = `
${bodyOpen(` data-topic="${id}" data-unit="${ch.id}"`)}
<div class="xshell">${crumbNav([{ name: 'LevlPrep', href: '../../index.html' }, { name: COURSE_NAME, href: '../index.html' }, { name: ch.title, href: `../chapters/${ch.id}.html` }, { name: t.title }])}</div>
<!-- ls:rail -->${tocBtn('Contents')}
${courseRail(ch.id, '../')}<!-- /ls:rail -->
<div class="xshell dvp-ls cx-ls${parts.length > 1 ? ' dvp-stepped' : ''}" data-course="developmentalpsychology"${nx ? ` data-next-title="${esc(nx.title)}" data-next-unit="${nx.chapter}"${isFreeTopic(map, nx) ? ' data-next-free="1"' : ''}` : ''}>
  <aside class="dvp-ls-rail dvp-nav-ref" aria-label="Lesson parts">
    <p class="dvp-ls-k cx-ls-k">${unitLabel(ch)} · ${esc(ch.title)}</p>
    <p class="dvp-ls-links"><a href="../chapters/${ch.id}.html">&larr; Back to the chapter</a><a href="../notes/${id}.html">Read the notes</a></p>
    <div class="dvp-ls-prog cx-ls-prog"><div class="dvp-ls-track"><div class="dvp-ls-fill"></div></div><span class="dvp-ls-count">Step 1 / ${parts.length}</span></div>
    <button type="button" class="cx-ls-toggle" aria-expanded="false" aria-controls="lesson-steps"><span class="cx-ls-now">Step 1 of ${parts.length}</span><span class="cx-ls-all">All steps</span></button>
    <ol class="dvp-ls-steps cx-ls-steps" id="lesson-steps">${parts.map((p, i) => `<li><a href="#${p.id}"><span class="n">${i + 1}</span><span class="t">${p.nav}</span></a></li>`).join('')}</ol>
  </aside>
  <main id="main" class="dvp-ls-main dvp-lesson">
  <header class="dvp-ls-hero">
    <div class="eyebrow">${unitLabel(ch)}${topicNo(t) ? ` · Topic ${esc(t.ced)}` : ''}</div>
    <h1>${esc(t.title)}</h1>
    <p class="lede">${esc(lede)}</p>
    <p class="dvp-tags dvp-nav-ref">${(t.practices || []).map(n => `<span class="dvp-tag">${esc(practiceName(n))}</span>`).join('')}</p>
  </header>
  <div class="dvp-ls-card">
${parts.map((p, i) => `  <section class="dvp-part dvp-step${i === 0 ? ' is-on' : ''}" id="${p.id}" aria-labelledby="h-${p.id}">
    <p class="dvp-step-k">Part ${i + 1} · ${p.kind}</p>
    <h2 id="h-${p.id}" tabindex="-1">${p.h}</h2>
    <div class="dvp-step-body${p.cls ? ` ${p.cls}` : ''}">${p.html}</div>
  </section>`).join('\n')}
    <div class="dvp-ls-actions dvp-nav-ref"><button type="button" class="dvp-ls-back">&larr; Previous</button><button type="button" class="dvp-ls-go">Continue &rarr;</button><a class="dvp-ls-go" hidden href="${nx ? `${nx.id}.html">Next lesson` : `../chapters/${ch.id}.html">Back to the chapter`} &rarr;</a></div>
  </div>
  <div class="cx-ls-end">
    <!-- share row and question set link removed from lesson steps (owner 2026-11-24; design pass 2026-12-12) -->
  </div>
  </main>
</div>
${STEP_FIRST_PAINT}
${footer(depth, `lesson:${id}`)}
<script type="application/json" id="dvp-page-data">${JSON.stringify(pageData).replace(/</g, '\\u003c')}</script>
${tail({ depth, section: 'learn', extra: ['dvp-questions.js', 'dvp-lesson.js', 'dvp-toc.js'], premium: true, site: ['course/lesson.js', 'course/read-toggle.js'] })}
</body>
</html>
`;
    return head({ title, desc, path: `lessons/${id}.html`, depth, jsonld, noindex, meta: '<link rel="stylesheet" href="../../assets/course/lesson.css">\n' }) + body;
  }

  /* ------------------------------------------------------------ notes */
  function sectionIds(html) {
    const used = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
    const sections = [];
    const out = html.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (m, attrs, inner) => {
      const title = text(inner);
      let hid = (attrs.match(/\bid="([^"]+)"/) || [])[1];
      if (!hid) {
        const b = title.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').split('-').slice(0, 6).join('-') || 'section';
        hid = b; for (let i = 2; used.has(hid); i++) hid = `${b}-${i}`;
        used.add(hid); attrs = ` id="${hid}"${attrs}`;
      }
      sections.push({ id: hid, title });
      return `<h2${attrs}>${inner}</h2>`;
    });
    return { html: out, sections };
  }
  const tocBtn = label => `<button type="button" class="tb-toc-btn" aria-controls="dvp-rail" aria-expanded="false">&#9776; ${label}</button>`;
  const chip = id => `<span class="bk-chip" data-chip-topic="${id}">Not practiced</span>`;
  /* Lessons-done progress and the course search box, as on A&P's rail
     (assets/course/book.css); dvp-toc.js paints the numbers. */
  const tocProg = (total, label, chId = '') =>
    `<div class="dvp-toc-prog" data-toc-prog="${chId}"><div class="tb-progress-row"><span><b>0</b> of ${total} ${label}</span><span class="bk-toc-pct">0%</span></div><div class="tb-progress-track"><div class="tb-progress-fill" style="width:0%"></div></div></div>`;
  const tocSearch = depth => `<form class="bk-toc-search" action="${depth}search.html" method="get" role="search"><input type="search" name="q" class="tb-filter" placeholder="Search the notes&hellip;" aria-label="Search the notes"></form>`;

  /* The whole course in the rail: chapters and their topics. */
  function courseRail(curId, depth, book = false) {
    const chDir = book ? 'chapters/' : '';
    const groups = map.parts.map(p => {
      const chs = map.chapters.filter(c => c.part === p.id);
      if (!chs.length) return '';
      return `<p class="bk-toc-group">${esc(p.title)}</p>` + chs.map(ch => {
        const ts = topicsOf(ch.id), cur = ch.id === curId, has = chapterBuilt(ch);
        const inner = `<span class="tb-toc-num">${ch.n}</span><span class="tb-toc-modtitle">${esc(ch.title)}</span><span class="tb-toc-count" data-toc-ch="${ch.id}">0/${ts.filter(t => C.built.has(t.id)).length}</span>`;
        const headEl = !has ? `<span class="tb-toc-modhead bk-unbuilt">${inner}</span>` : `<a class="tb-toc-modhead" href="${cur ? '#main' : `${chDir}${ch.id}.html`}"${cur ? ' aria-current="page"' : ''}${book ? ` data-book-ch="${ch.id}"` : ''}>${inner}</a>`;
        const tl = (cur || (book && has)) ? `<div class="tb-toc-topics">${ts.filter(t => C.built.has(t.id)).map(t => `<a class="tb-toc-topic" href="${depth}${book ? 'notes' : 'lessons'}/${t.id}.html" data-toc-t="${t.id}"><span class="tb-toc-tick"></span>${esc(t.title)}</a>`).join('')}</div>` : '';
        return `<div class="tb-toc-mod${cur ? ' open' : ''}">${headEl}${tl}</div>`;
      }).join('');
    }).join('');
    return `<aside class="tb-rail dvp-nav-ref" id="dvp-rail">
    <p class="tb-rail-title">Contents</p>
    ${tocProg(topics.filter(t => C.built.has(t.id)).length, 'lessons done')}
    ${tocSearch(depth)}
    <nav class="tb-contents" aria-label="Course contents">${groups}</nav>
  </aside>`;
  }
  function notesRail(id, sections) {
    const t = map.topicById(id), ch = chapterById(t.chapter);
    const ts = topicsOf(ch.id).filter(x => C.built.has(x.id));
    const onPage = sections.length ? `<div class="bk-toc-onpage"><p>On this page</p>${sections.map(s => `<a href="#${s.id}">${esc(s.title)}</a>`).join('')}</div>` : '';
    const ci = map.chapters.indexOf(ch);
    const other = c => c && chapterBuilt(c) ? `<a class="bk-toc-other" href="../chapters/${c.id}.html"><span class="bk-toc-n">${c.n}</span>${esc(c.title)}</a>` : '';
    return `<aside class="tb-rail dvp-nav-ref bk-rail" id="dvp-rail">
    <p class="tb-rail-title">Contents</p>
    ${other(map.chapters[ci - 1])}
    <a class="bk-toc-chap" href="../chapters/${ch.id}.html"><span class="bk-toc-chap-n">${ch.n}</span><span><b>${esc(ch.title)}</b><small>${ts.length} topic${ts.length === 1 ? '' : 's'}</small></span></a>
    ${tocProg(ts.length, 'lessons done', ch.id)}
    <nav class="tb-contents" aria-label="Chapter contents"><ol class="bk-toc-list">${ts.map(x => x.id === id
      ? `<li class="current" data-toc-t="${x.id}"><a href="#main" aria-current="page"><span class="bk-toc-n">${esc(x.ced)}</span>${esc(x.title)}</a>${onPage}</li>`
      : `<li data-toc-t="${x.id}"><a href="${x.id}.html"><span class="bk-toc-n">${esc(x.ced)}</span>${esc(x.title)}</a></li>`).join('')}</ol></nav>
    ${other(map.chapters[ci + 1])}
  </aside>`;
  }

  function notesPage(id) {
    const t = map.topicById(id), ch = chapterById(t.chapter), depth = '../';
    const seen = new Set();
    const { html: withIds, sections } = sectionIds(C.notes[id]);
    const html = glossify(C, renderFigures(C, withIds, depth), { depth, topic: id, seen, index: GLOSS });
    const firstP = [...C.notes[id].matchAll(/<p>([\s\S]*?)<\/p>/g)].slice(0, 2).map(m => m[1]).join(' ') || t.title;
    const minutes = Math.max(1, Math.round(text(C.notes[id]).split(' ').length / 200));
    const title = courseTitle(C.descriptions.titles?.[id] || t.title, [`${LABEL} Notes`]);
    const desc = C.descriptions.notes?.[id] || clampDesc(firstP, `${t.title} explained from scratch: free developmental psychology study notes with figures and worked problems.`);
    const url = `${SITE}${BASE}notes/${id}.html`;
    const pv = prevBuilt(id), nx = nextBuilt(id);
    const link = (x, dir) => x ? `<a class="tb-chapter-link${dir === 'next' ? ' next' : ''}" href="${x.id}.html"><span>${dir === 'next' ? 'Next topic &rarr;' : '&larr; Previous topic'}</span><b>${esc(x.title)}</b></a>` : '';
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'LearningResource', '@id': `${url}#reading`, name: t.title, url, description: desc, learningResourceType: 'Reading', educationalLevel: 'College', inLanguage: 'en', isAccessibleForFree: true, keywords: t.searchPhrase, isPartOf: { '@id': COURSE_ID }, provider: { '@id': `${SITE}/#org` } },
      crumbs(orgCrumbs([{ name: ch.title, url: `${SITE}${BASE}chapters/${ch.id}.html` }, { name: `${t.title}: notes`, url }])),
    ] };
    const body = `
${bodyOpen(` data-topic="${id}" data-unit="${ch.id}"`)}
<div class="tb-shell bk bk-notes">
  ${tocBtn(`${unitLabel(ch)} contents`)}
  ${notesRail(id, sections)}
  <main class="tb-main" id="main">
    ${crumbNav([{ name: 'LevlPrep', href: '../../index.html' }, { name: COURSE_NAME, href: '../index.html' }, { name: ch.title, href: `../chapters/${ch.id}.html` }, { name: `${t.title}: notes` }])}
    <div class="bk-pillbar"><a class="bk-pill" href="../lessons/${id}.html">Practice this lesson</a></div>
    <header class="bk-head">
      <p class="bk-eyebrow">${unitLabel(ch)}${t.ced ? ` &middot; Topic ${esc(t.ced)}` : ''}</p>
      <h1 class="bk-title">${esc(t.title)}</h1>
      <p class="bk-meta dvp-nav-ref"><span class="bk-small">${minutes} min read &middot; free</span>${chip(id)}</p>
      ${shareBar(`notes/${id}.html`, 'notes page', true)}
    </header>
    <article class="dvp-prose bk-prose">
${html}
    </article>
    <p class="dvp-report-page dvp-nav-ref">Spot a mistake on this page? ${reportButton(`notes:${id}`)}</p>
    <nav class="tb-chapter-nav dvp-nav-ref" aria-label="Topic navigation">${link(pv, 'prev')}${link(nx, 'next')}</nav>
  </main>
</div>
${footer(depth, `notes:${id}`)}
${tail({ depth, section: 'learn', extra: ['dvp-toc.js'], site: ['course/read-toggle.js'] })}
</body>
</html>
`;
    return head({ title, desc, path: `notes/${id}.html`, depth, jsonld, noindex, book: true }) + body;
  }

  /* ------------------------------------------------------------- unit */
  function unitPage(chId) {
    const ch = chapterById(chId), depth = '../', ts = topicsOf(chId);
    const title = courseTitle(`Chapter ${ch.n}: ${ch.title}`, [LABEL]);
    const desc = C.descriptions.units?.[chId] || clampDesc(`${ch.title}: ${ts.length} topics in course order, from ${ts[0].title.toLowerCase()} to ${ts[ts.length - 1].title.toLowerCase()}, with lessons, free notes and practice problems.`, `${ch.title}: developmentalpsychology lessons, free notes and practice problems, in course order.`);
    const url = `${SITE}${BASE}chapters/${chId}.html`;
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', '@id': `${url}#unit`, name: ch.title, url, description: desc, isPartOf: { '@id': COURSE_ID } },
      crumbs(orgCrumbs([{ name: ch.title, url }])),
    ] };
    const body = `
${bodyOpen(` data-unit="${chId}"`)}
<div class="tb-shell bk bk-chapter">
  ${tocBtn('Contents')}
  ${courseRail(chId, depth)}
  <main class="tb-main" id="main">
    ${crumbNav([{ name: 'LevlPrep', href: '../../index.html' }, { name: COURSE_NAME, href: '../index.html' }, { name: ch.title }])}
    <header class="tb-chapter-head bk-chap-head">
      <div>
        <p class="tb-chapter-eyebrow">${unitLabel(ch)}</p>
        <h1 class="tb-chapter-title">${esc(ch.title)}</h1>
        <p class="tb-chapter-meta">${ts.length} topics &middot; <span data-unit-meta="${chId}">not practiced yet</span></p>
      </div>
      <p class="bk-chap-acts"><a class="bk-btn solid" href="../practice.html?unit=${chId}">Practice this chapter</a><a class="bk-btn ghost" href="../chapter-sheets/${chId}.html">Chapter sheet</a></p>
    </header>
    <h2 class="bk-h" id="h-topics">Topics, in course order</h2>
    <ol class="bk-list" aria-labelledby="h-topics">${ts.map(t => `<li class="bk-row" data-topic="${t.id}"><span class="bk-row-n">${esc(t.ced)}</span>${C.built.has(t.id)
      ? `<a class="bk-row-title" href="../lessons/${t.id}.html">${esc(t.title)}</a>${chip(t.id)}<span class="bk-row-btns"><a class="bk-btn solid" href="../lessons/${t.id}.html" aria-label="Lesson: ${esc(t.title)}">Lesson</a><a class="bk-btn ghost" href="../notes/${t.id}.html" aria-label="Notes: ${esc(t.title)}">Notes</a></span>`
      : `<span class="bk-row-title bk-unbuilt">${esc(t.title)}</span><span class="bk-small">Coming soon</span>`}</li>`).join('')}</ol>
    ${chapterBuilt(ch) ? unitPractice(ch) : ''}
    <nav class="tb-chapter-nav dvp-nav-ref" aria-label="Chapter navigation">${unitLink(map.chapters[map.chapters.indexOf(ch) - 1], 'prev')}${unitLink(map.chapters[map.chapters.indexOf(ch) + 1], 'next')}</nav>
  </main>
</div>
${footer(depth, `unit:${chId}`)}
${tail({ depth, section: 'learn', extra: ['dvp-toc.js'] })}
</body>
</html>
`;
    return head({ title, desc, path: `chapters/${chId}.html`, depth, ogType: 'website', jsonld, noindex, book: true }) + body;
  }

  /* The unit page's lower half, laid out like an A&P chapter page
     (assets/course/book.css): three "Practice this chapter" cards, then the
     unit's tools grouped by kind. A tool belongs to the unit of the topic it
     teaches; a free-response question to every unit it lists. */
  const TOOL_KIND_NAME = { simulator: 'Trainers', skill: 'Skills tools', drill: 'Drills' };
  function unitTools(chId) {
    // a tool sits on its own chapter's page; `also` ([{ topic, query }]) lists it on another chapter's too, opened in that chapter's mode
    const inCh = id => (map.topicById(id) || {}).chapter === chId;
    const live = (C.pages.tools || []).filter(toolLive).map(t => inCh(t.topic) ? { ...t, query: '' } : (a => a && { ...t, query: a.query || '' })((t.also || []).find(a => inCh(a.topic)))).filter(Boolean);
    const groups = Object.entries(TOOL_KIND_NAME).map(([k, name]) => [name, live.filter(t => t.kind === k).map(t => ({ href: `../tools/${t.slug}.html${t.query}`, title: t.name }))]);
    groups.push(['Written problems', frqs.filter(f => f.units.includes(chId)).map(f => ({ href: `../frq/${f.id}.html`, title: frqTitle(f) }))]);
    return groups.filter(([, items]) => items.length);
  }
  function unitPractice(ch) {
    const groups = unitTools(ch.id);
    const tools = groups.filter(([name]) => name !== 'Written problems');
    const n = tools.reduce((a, [, items]) => a + items.length, 0);
    const summary = tools.map(([name, items]) => `${items.length} ${(items.length === 1 ? name.replace(/s$/, '') : name).toLowerCase()}`).join(', ');
    const built = topicsOf(ch.id).filter(t => C.built.has(t.id)).length;
    const cards = [
      `<a class="bk-card" href="../practice.html?unit=${ch.id}"><b>Question set</b><span>Questions from this chapter's ${built} topic${built === 1 ? '' : 's'}, with an explanation for every option.</span></a>`,
      `<a class="bk-card" href="../exams.html?kind=chapter&amp;chapter=${ch.id}"><b>Chapter test</b><span>20 or 25 timed questions over every topic, new ones each time.</span></a>`,
      ...(n ? [`<a class="bk-card" href="../tools.html"><b>Tools for this chapter</b><span>${summary}.</span></a>`] : []),
    ];
    const sets = groups.map(([name, items]) => `<section class="bk-toolset"><h3>${name} <small>${items.length}</small></h3><ul>${items.map(it => `<li><a href="${it.href}">${esc(it.title)}</a></li>`).join('')}</ul></section>`).join('');
    return `<h2 class="bk-h" id="h-practice">Practice this chapter</h2>
    <div class="bk-cards">
      ${cards.join('\n      ')}
    </div>
    ${sets ? `<h2 class="bk-h" id="h-tools">In this chapter</h2>
    <div class="bk-tools">${sets}</div>` : ''}`;
  }
  const unitLink = (c, dir) => c && chapterBuilt(c)
    ? `<a class="tb-chapter-link${dir === 'next' ? ' next' : ''}" href="${c.id}.html"><span>${dir === 'next' ? `${unitLabel(c)} &rarr;` : `&larr; ${unitLabel(c)}`}</span><b>${esc(c.title)}</b></a>` : '';

  /* One printable page per unit (spec section 1): each built topic's
     summary, key ideas, the chain in brief and the terms it defines. */
  function unitSheet(chId) {
    const ch = chapterById(chId), depth = '../';
    const ts = topicsOf(chId).filter(t => C.built.has(t.id));
    const title = courseTitle(`Chapter ${ch.n} summary sheet`, [`${LABEL} Chapter Sheet`, LABEL]);
    const desc = clampDesc(`A one-page printable summary of ${ch.title.toLowerCase()}: every topic's key ideas, steps and terms on a single sheet, free to print.`);
    const url = `${SITE}${BASE}chapter-sheets/${chId}.html`;
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'LearningResource', '@id': `${url}#sheet`, name: `${ch.title} summary sheet`, url, description: desc, learningResourceType: 'Summary', isAccessibleForFree: true, isPartOf: { '@id': COURSE_ID } },
      crumbs(orgCrumbs([{ name: ch.title, url: `${SITE}${BASE}chapters/${chId}.html` }, { name: 'Chapter sheet', url }])),
    ] };
    const terms = t => map.concepts.filter(c => c.taughtIn === t.id && C.glossary[c.id]);
    const body = `
${bodyOpen(` data-unit="${chId}"`)}
<main id="main" class="xshell dvp-sheet">
  ${crumbNav([{ name: 'LevlPrep', href: '../../index.html' }, { name: COURSE_NAME, href: '../index.html' }, { name: ch.title, href: `../chapters/${chId}.html` }, { name: 'Chapter sheet' }])}
  <header class="dvp-sheet-head">
    <p class="eyebrow">${unitLabel(ch)}</p>
    <h1>${esc(ch.title)}: the one-page sheet</h1>
    ${shareBar(`chapter-sheets/${chId}.html`, 'chapter sheet')}
  </header>
  <div class="dvp-sheet-grid">${ts.map(t => {
      const L = C.lessons[t.id];
      return `<section class="dvp-sheet-topic" aria-labelledby="s-${t.id}"><h2 id="s-${t.id}">${t.ced ? `<span>${esc(t.ced)}</span> ` : ''}${esc(t.title)}</h2>
      <p>${text(L.summary)}</p>
      ${(L.ideas || []).length ? `<ul>${L.ideas.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
      <p class="dvp-sheet-chain">${L.chain.map(s => esc(text(s.effect))).join(' <span aria-hidden="true">&rarr;</span> ')}</p>
      ${terms(t).length ? `<dl class="dvp-sheet-terms">${terms(t).map(c => `<div><dt>${esc(c.term)}</dt><dd>${escKeepMath(C.glossary[c.id].def)}</dd></div>`).join('')}</dl>` : ''}
    </section>`;
    }).join('\n  ')}</div>
</main>
${footer(depth, `sheet:${chId}`)}
${tail({ depth, section: 'learn' })}
</body>
</html>
`;
    return head({ title, desc, path: `chapter-sheets/${chId}.html`, depth, jsonld, noindex }) + body;
  }

  /* ---------------------------------------------------------- glossary */
  /* The shared glossary page (scripts/lib/glossary.mjs): the opener, filters
     and A-Z rail are here; assets/course/glossary-page.js draws every term
     from assets/glossary.json. #t-<concept> anchors still land on the term. */
  function glossaryChapters() {
    return map.chapters.map(ch => ({ id: ch.id, title: `Chapter ${ch.n}: ${ch.title}` }));
  }
  function glossaryTerms() {
    return map.concepts.filter(c => C.glossary[c.id]).map(c => {
      const t = map.topicById(c.taughtIn);
      return {
        id: c.id, term: c.term, def: C.glossary[c.id].def, topic: c.taughtIn, topicTitle: t ? t.title : '',
        href: C.built.has(c.taughtIn) ? `notes/${c.taughtIn}.html` : '',
        aka: c.aliases.filter(a => a.toLowerCase() !== c.term.toLowerCase()), chapter: t ? t.chapter : '',
      };
    });
  }
  function glossaryPage() {
    const depth = '';
    const terms = glossaryTerms();
    const title = courseTitle('Glossary', [LABEL]);
    const desc = clampDesc(`${terms.length.toLocaleString('en-US')} developmentalpsychology terms with plain definitions, each linked to the free notes page that teaches it.`);
    const url = `${SITE}${BASE}glossary.html`;
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'DefinedTermSet', '@id': `${url}#terms`, name: `${COURSE_NAME} glossary`, url, description: desc },
      crumbs(orgCrumbs([{ name: 'Glossary', url }])),
    ] };
    const body = `
${bodyOpen()}
<main id="main" class="xshell">
  ${terms.length ? glossaryMain({
    crumbs: [{ name: 'LevlPrep', href: '../index.html' }, { name: COURSE_NAME, href: 'index.html' }, { name: 'Glossary' }],
    courseHtml: COURSE_HTML, beta: false, chapterWord: 'chapter',
    lede: `${terms.length.toLocaleString('en-US')} terms${!map.chapters.every(chapterBuilt) ? ' so far' : ''}, in plain words. Each one links to the page that teaches it.`,
    chapters: glossaryChapters(), terms, placeholder: 'e.g. object permanence, temperament, scaffolding', searchHref: 'search.html',
  }) : '<header class="page-head"><h1>Glossary</h1><p>Terms appear here as chapters are published.</p></header>'}
  <p class="dvp-report-page dvp-nav-ref">Spot a mistake on this page? ${reportButton('glossary')}</p>
</main>
${footer(depth, 'glossary')}
${tail({ depth, section: 'glossary' })}
${glossaryScript('glossary-page.js', { up: '../', data: 'assets/glossary.json', root: '' })}
</body>
</html>
`;
    return head({ title, desc, path: 'glossary.html', depth, ogType: 'website', jsonld, noindex }).replace('<link rel="stylesheet" href="assets/dvp.css">', '<link rel="stylesheet" href="../assets/course/base.css">\n<link rel="stylesheet" href="../assets/course/glossary.css">\n<link rel="stylesheet" href="assets/dvp.css">') + body;
  }

  /* ------------------------------------------------------------- learn */
  function learnPage() {
    const depth = '';
    const title = courseTitle('Textbook', [LABEL]);
    const desc = clampDesc(`A full college developmental psychology textbook, free to read: ${map.chapters.length} chapters and ${topics.length} topics, from genes and prenatal life through childhood, adolescence, adulthood, aging and grief.`);
    const url = `${SITE}${BASE}learn.html`;
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', '@id': `${url}#learn`, name: 'All chapters', url, description: desc, isPartOf: { '@id': COURSE_ID } },
      crumbs(orgCrumbs([{ name: 'All chapters', url }])),
    ] };
    const section = (chs, h) => `<section class="tb-static-part"><h2>${h}</h2>${chs.map(ch => {
      const ts = topicsOf(ch.id);
      return `<section class="tb-static-chapter"><h3>Chapter ${ch.n}: ${esc(ch.title)}</h3><ol>${ts.map(t => `<li>${C.built.has(t.id) ? `<a href="notes/${t.id}.html">${esc(t.title)}</a>` : `<span class="bk-unbuilt">${esc(t.title)}</span>`}${t.ced ? ` <span class="bk-small">${esc(t.ced)}</span>` : ''}</li>`).join('')}</ol>${chapterBuilt(ch) ? '' : '<p class="bk-small">Coming soon.</p>'}</section>`;
    }).join('')}</section>`;
    const body = `
${bodyOpen()}
<div class="tb-shell bk bk-book">
  ${tocBtn('Contents')}
  ${courseRail(null, depth, true)}
  <main class="tb-main" id="main">
    ${crumbNav([{ name: 'LevlPrep', href: '../index.html' }, { name: COURSE_NAME, href: 'index.html' }, { name: 'All chapters' }])}
    <div id="dvp-book" aria-live="polite">
      <div class="tb-static-toc">
        <h1>The ${COURSE_HTML} textbook</h1>
        <p>${map.chapters.length} chapters in course order. Each topic is a notes page you can read on its own, free.</p>
        ${section(map.chapters, 'Chapters')}
      </div>
    </div>
  </main>
</div>
${footer(depth, 'learn')}
${tail({ depth, section: 'learn', extra: ['dvp-toc.js', 'dvp-book.js'], premium: true, site: ['course/read-toggle.js'] })}
</body>
</html>
`;
    return head({ title, desc, path: 'learn.html', depth, ogType: 'website', jsonld, noindex, book: true }) + body;
  }

  /* -------------------------------------------------------------- home
     The shared course home (scripts/lib/course-home.mjs): the cover band and the guided path, with the words in
     scripts/lib/course-homes.json. assets/dvp-home.js fills the hidden progress card other pages read. */
  function homePage() {
    const depth = '';
    const title = `${LABEL} Course, Free to Start | LevlPrep`;
    const desc = 'College developmental psychology from the first cell to the end of life: free notes, step by step lessons, and practice problems with cases, studies and data by age.';
    const url = `${SITE}${BASE}`;
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Course', '@id': COURSE_ID, name: COURSE_NAME, url, description: desc, inLanguage: 'en', ...(offers ? { offers } : {}),
        provider: { '@id': `${SITE}/#org` }, educationalLevel: 'College',
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'Self-paced' },
        syllabusSections: map.chapters.map(c => ({ '@type': 'Syllabus', name: c.title })) },
      crumbs(orgCrumbs([])),
    ] };
    const first = topics.find(t => C.built.has(t.id));
    const firstCh = first && chapterById(first.chapter);
    const nq = built.reduce((n, t) => n + C.questions[t.id].items.length, 0);
    const freeUnits = FREE_CHAPTERS.map(chapterById).filter(Boolean);
    const HOME = {
      key: COURSE_KEY, prefix: 'dvp', mainClass: 'dvp-home', courseHtml: COURSE_HTML, beta: '', t2: esc(IDENTITY.headline), storageKey: 'developmentalpsychology_progress_v1',
      first, firstCh, unitLabel, freeUnits, freeUnitsText: `Chapters ${freeUnits.map(c => c.n).join(' and ')}`, chapters: map.chapters, topicsOf, chapterBuilt,
      partLabel: { course: 'Chapters' }, nq, apps: C.pages.apps || [], tools: (C.pages.tools || []).filter(toolLive), toolIcon: TOOL_ICON, sample: '',
    };
    const body = `
${bodyOpen()}
${apHomeMain(HOME)}
${footer(depth, 'home')}
${tail({ depth, section: 'home', extra: ['dvp-home.js'] })}
</body>
</html>
`;
    return head({ title, desc, path: '', depth, ogType: 'website', jsonld, noindex, meta: '<link rel="stylesheet" href="../assets/course/base.css">\n<link rel="stylesheet" href="../assets/course/hub.css">\n<link rel="stylesheet" href="assets/dvp-home.css">\n<link rel="stylesheet" href="../assets/course/r3.css">\n' }) + body;
  }

  /* --------------------------------------------------- app page shells */
  // Pages that show one student's own state are never indexed.
  const STATE_PAGES = new Set(['dashboard', 'search']);
  /* ---- Tools hub (docs/course-shell.md, W-D): every published tool as the
     shared tool card (assets/course/hub.js), grouped by kind, written into
     the page so it reads and links without JavaScript. pages/tools.js adds
     each tool's "Not tried yet" or accuracy and the Premium pills. */
  const HUB_PAGES = new Set(['dashboard', 'search', 'tools']);
  const TOOL_ICON = {
    // The course icon (IDENTITY.iconPaths, docs/developmentalpsychology-spec.md decision 5), the same 24-px stroke icon as the hub card.
    simulator: IDENTITY.iconPaths,
    skill: '<path d="M4 4v16h16"/><path d="M7 15l4-4 3 3 5-6"/>',
    drill: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  };

  const TOOL_GROUPS = [
    { kind: 'simulator', h: 'Trainers', p: 'Work through a model, then answer questions about it.' },
    { kind: 'skill', h: 'Skills tools', p: 'The math and data skills developmental psychology needs, with worked steps.' },
    { kind: 'drill', h: 'Drills', p: 'Seeded, unlimited calculation drills, checked step by step.' },
  ];
  function toolsHub() {
    const live = (C.pages.tools || []).filter(toolLive);
    const topicTitle = t => { const x = map.topicById(t.topic); return x ? x.title : ''; };
    const groups = TOOL_GROUPS.map(g => ({ ...g, tools: live.filter(t => t.kind === g.kind) })).filter(g => g.tools.length);
    return `
  <div class="cx-tools">
  ${groups.map(g => `<div class="cx-tools-h"><h2>${esc(g.h)}</h2><p>${esc(g.p)}</p></div>
  ${Hub.toolGrid(g.tools.map(t => ({
    href: `tools/${t.slug}.html`, name: t.name, desc: t.blurb, icon: TOOL_ICON[t.slug] || TOOL_ICON[t.kind], stroke: true,
    attrs: ` data-tool="${t.slug}"${t.premium ? ' data-premium="1"' : ''}`, foot: esc(topicTitle(t)), status: '',
  })), g.h)}`).join('\n  ')}
  <p class="cx-tools-note">Every tool records what you answer: missed questions go into your <a href="practice.html?m=rev">review queue</a>, and your accuracy shows here and on the <a href="dashboard.html">dashboard</a>.</p>
  </div>
  `;
  }

  function toolsHubR3(a) {
    const live = (C.pages.tools || []).filter(toolLive);
    const topicTitle = t => { const x = map.topicById(t.topic); return x ? x.title : ''; };
    return apToolsHubMain({
      key: 'developmentalpsychology', up: '../', courseName: COURSE_HTML, lede: a.lede || a.desc, mountClass: 'dvp-app-mount',
      groups: TOOL_GROUPS.map(g => ({ h: g.h, p: g.p, tools: live.filter(t => t.kind === g.kind).map(t => ({ ...t, foot: topicTitle(t) })) })),
      note: !live.length ? 'No tools are published yet. Meanwhile, work some <a href="practice.html">practice questions</a>.' : 'Every tool records what you answer: missed questions go into your <a href="practice.html?m=rev">review queue</a>, and your accuracy shows here and on the <a href="dashboard.html">dashboard</a>.',
    });
  }

  function appShell(a) {
    const depth = '', path = `${a.slug}.html`, url = `${SITE}${BASE}${path}`;
    const scriptOk = a.script && existsSync(join(ROOT, 'developmentalpsychology', 'assets', a.script));
    // css: one file, or a list (a page that adds its own sheet on top of pages.css).
    const cssList = [].concat(a.css || []).filter(f => existsSync(join(ROOT, 'developmentalpsychology', 'assets', f)));
    const hub = HUB_PAGES.has(a.slug);
    // Practice, Review, Flashcards and Exams: the shared study shell
    // (docs/course-shell.md, W-C), as in the other three courses.
    const study = ['practice', 'exams', 'flashcards'].includes(a.slug);
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': `${url}#page`, name: a.h1, url, description: a.desc, isPartOf: { '@id': COURSE_ID } },
      crumbs(orgCrumbs([{ name: a.h1, url }])),
    ] };
    const body = `
${bodyOpen(` data-app="${a.slug}"`)}
<main id="main" class="xshell dvp-app">
  ${study || hub ? crumbNav([{ name: 'LevlPrep', href: '../index.html' }, { name: COURSE_NAME, href: 'index.html' }, { name: a.h1 }]).replace('class="dvp-crumb', 'class="cx-crumb dvp-crumb')
    : crumbNav([{ name: 'LevlPrep', href: '../index.html' }, { name: COURSE_NAME, href: 'index.html' }, { name: a.h1 }])}
  ${study || hub
    ? `<header class="page-head"><div class="eyebrow">${COURSE_HTML}</div><h1>${esc(a.h1)}</h1><p class="lede">${esc(a.lede || a.desc)}</p></header>`
    : `<header class="hero dvp-hero"><div class="eyebrow">${COURSE_HTML}</div><h1>${esc(a.h1)}</h1><p class="lede">${esc(a.lede || a.desc)}</p></header>`}
  <div id="app" class="dvp-app-mount${study ? ' cx-study' : ''}" data-slug="${a.slug}"${a.premium ? ` data-premium="${a.premium}"` : ''}${a.studio ? ' data-studio="1"' : ''}>${a.slug === 'tools' ? toolsHub() : scriptOk
    ? '<noscript><p>This page needs JavaScript. Every notes page works without it.</p></noscript>'
    : `<p class="dvp-soon">This page arrives with the first published chapter. Meanwhile, read the <a href="learn.html">free notes</a>.</p>`}</div>
</main>
${footer(depth, `page:${a.slug}`)}
${hub ? '<link rel="stylesheet" href="../assets/course/base.css">\n<link rel="stylesheet" href="../assets/course/hub.css">\n<script src="../assets/course/hub.js" defer></script>\n' : ''}${cssList.map(f => `<link rel="stylesheet" href="assets/${f}">\n`).join('')}${a.studio ? '<link rel="stylesheet" href="../assets/course/tool-studio.css">\n' : ''}${tail({ depth, section: a.section, extra: ['dvp-questions.js', ...(a.slug === 'exams' ? ['pages/exam-pick.js'] : []), ...(scriptOk ? [a.script] : [])], premium: true, site: [...(study ? ['course/study.js'] : []), ...(['practice', 'exams', 'dashboard'].includes(a.slug) ? ['course/flags.js'] : []), ...(a.studio ? ['course/tool-studio.js'] : []), ...(a.siteScripts || [])] })}
</body>
</html>
`;
    const page = head({ title: courseTitle(a.title, [LABEL]), desc: a.desc, path, depth, ogType: 'website', jsonld, noindex: noindex || STATE_PAGES.has(a.slug) }) + body;
    // Progress page: the redesigned opener and its sheet (scripts/lib/dashboard-page.mjs).
    if (a.slug === 'dashboard') return dashboardPage(page, 'developmentalpsychology');
    // Tools hub, round 3 (scripts/lib/r3-tools.mjs): the cover band and every tool led by its own cover.
    if (a.slug === 'tools') return swapMain(page, toolsHubR3(a), '../');
    const out = study ? page.replace('<link rel="stylesheet" href="assets/dvp.css">',
      '<link rel="stylesheet" href="../assets/course/base.css">\n<link rel="stylesheet" href="../assets/course/study.css">\n<link rel="stylesheet" href="assets/dvp.css">') : page;
    if (a.slug === 'practice') return practicePage(out, 'developmentalpsychology');
    return a.slug === 'exams' ? examsPage(out, 'developmentalpsychology') : out;
  }

  /* ------------------------------------------------------------- FRQs */
  /* Written problems (data/frq/<id>.json, docs/developmentalpsychology-architecture.md).
     One goes out when every unit it lists is published and its topics are
     in the map: assets/frq/index.json (the list frq.html and exams.html
     read), assets/frq/<id>.json (the whole question, stimulus rendered) and
     frq/<id>.html, the stable, shareable, printable page. The rubric and the
     sample answer are not in that page's HTML: frq-kit.js fetches them when
     the student asks for them (and prints them only when asked). */
  // The kinds of written problem, in the order the list shows them (frq-kit.js has the same).
  const FRQ_TYPE_NAME = { problem: 'Written problem' };
  const FRQ_ORDER = Object.keys(FRQ_TYPE_NAME);
  const frqStimulus = f => {
    if (f.stimulus && typeof f.stimulus === 'object') return f.stimulus;
    for (const q of Object.values(C.questions)) if (q.stimuli && q.stimuli[f.stimulus]) return q.stimuli[f.stimulus];
    return null;
  };
  const frqs = Object.values(C.frq)
    .filter(f => f && f.id && FRQ_TYPE_NAME[f.type] && (f.units || []).length && f.units.every(u => C.published.has(u)) && (f.topics || []).every(t => map.topicById(t)) && frqStimulus(f))
    .sort((a, b) => FRQ_ORDER.indexOf(a.type) - FRQ_ORDER.indexOf(b.type) || a.id.localeCompare(b.id));
  const frqTitle = f => text(f.title || frqStimulus(f).title) || FRQ_TYPE_NAME[f.type];
  const frqUnitLabel = f => f.units.map(u => { const c = chapterById(u); return c ? unitLabel(c) : u; }).join(', ');
  function frqJson(f) {
    const s = frqStimulus(f);
    return {
      id: f.id, type: f.type, typeName: FRQ_TYPE_NAME[f.type], points: f.points, title: frqTitle(f), units: f.units, topics: f.topics, practices: f.practices,
      ...(f.placeholder ? { placeholder: true } : {}),
      stimulus: { kind: s.kind, title: s.title || '', html: stimulusBody(C, s, '') },
      parts: f.parts.map(p => ({ label: p.label, prompt: p.prompt, points: p.points, rubric: p.rubric, sample: p.sample, ...(p.space ? { space: p.space } : {}), ...(p.check ? { check: p.check } : {}) })),
      ...(f.graphSpec ? { graphSpec: f.graphSpec } : {}),
    };
  }
  const frqIndex = () => JSON.stringify(frqs.map(f => ({ id: f.id, type: f.type, points: f.points, title: frqTitle(f), units: f.units, topics: f.topics, practices: f.practices, ...(f.placeholder ? { placeholder: true } : {}) })));
  /* Lined answer space for paper (shown only in print): about six lines a point. */
  const lines = n => `<div class="dvp-lines" aria-hidden="true">${'<div></div>'.repeat(n)}</div>`;
  const graphGrid = g => `<div class="dvp-frq-grid" role="img" aria-label="Blank grid for your graph${g.x && g.x.label ? `: ${esc(text(g.x.label))} on the x-axis` : ''}${g.y && g.y.label ? `, ${esc(text(g.y.label))} on the y-axis` : ''}"></div>`;
  /* Which answer space a part gets on paper: its own "space" ("graph" or
     "lines"), else a blank grid when the FRQ has a graphSpec and the prompt
     asks for a sketch. */
  const partSpace = (f, p) => p.space || (f.graphSpec && /sketch|graph|draw/i.test(text(p.prompt)) ? 'graph' : 'lines');
  function frqPage(f) {
    const depth = '../', s = frqStimulus(f), title = frqTitle(f);
    const url = `${SITE}${BASE}frq/${f.id}.html`;
    const desc = clampDesc(`${title}: a ${f.points}-point developmental psychology problem in several parts, with a point by point rubric, a full answer and a printable answer sheet.`);
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'LearningResource', '@id': `${url}#frq`, name: title, url, description: desc, learningResourceType: 'Problem', educationalLevel: 'College', inLanguage: 'en', isPartOf: { '@id': COURSE_ID }, provider: { '@id': `${SITE}/#org` } },
      crumbs(orgCrumbs([{ name: 'Written problems', url: `${SITE}${BASE}frq.html` }, { name: title, url }])),
    ] };
    const g = f.graphSpec || null;
    const body = `
${bodyOpen(` data-frq="${f.id}"`)}
<main id="main" class="xshell dvp-app dvp-frq-page">
  ${crumbNav([{ name: 'LevlPrep', href: '../../index.html' }, { name: COURSE_NAME, href: '../index.html' }, { name: 'Written problems', href: '../frq.html' }, { name: title }])}
  <header class="hero dvp-hero">
    <div class="eyebrow">Written problem &middot; ${esc(frqUnitLabel(f))}</div>
    <h1>${esc(title)}</h1>
    <p class="lede">${esc(FRQ_TYPE_NAME[f.type])} &middot; ${f.points} points${f.placeholder ? ' &middot; <b>placeholder question</b>, written to test the page and not checked for accuracy' : ''}</p>
    ${shareBar(`frq/${f.id}.html`, 'question')}
  </header>
  <article class="dvp-frq" aria-labelledby="h-frq-q">
    <h2 id="h-frq-q" class="sr-only">The question</h2>
    <p class="dvp-frq-print-head">Name: ______________________ &nbsp; Date: ____________ &nbsp; ${esc(title)} (${f.points} points)</p>
    ${stimulusPanel(`frq-${f.id}`, s, stimulusBody(C, s, depth))}
    <ol class="dvp-frq-parts">${f.parts.map(p => `<li class="dvp-frq-part" data-part="${esc(p.label)}"><p class="dvp-frq-prompt"><b class="dvp-frq-label">(${esc(p.label)})</b> ${p.prompt} <span class="dvp-small">[${p.points} point${p.points === 1 ? '' : 's'}]</span></p>${partSpace(f, p) === 'graph' && g ? graphGrid(g) + lines(4) : lines(Math.max(5, p.points * 6))}</li>`).join('')}</ol>
  </article>
  <div id="app" class="dvp-app-mount dvp-frq-work" data-slug="frq-item" data-frq="${f.id}" data-unit="${esc(f.units[0])}" data-topic="${esc(f.topics[0] || '')}"><noscript><p>Writing your answer, the rubric and the sample answer need JavaScript. The question above prints without it.</p></noscript></div>
</main>
${footer(depth, `frq:${f.id}`)}
<link rel="stylesheet" href="../assets/pages/pages.css">
<link rel="stylesheet" href="../../assets/course/reading.css">
${tail({ depth, section: 'exams', extra: ['dvp-expr.js', 'dvp-math.js', 'dvp-calc.js', 'dvp-grade.js', 'pages/frq-kit.js', 'pages/frq.js'], premium: true })}
</body>
</html>
`;
    return head({ title: courseTitle(title, [`${LABEL} Problem`, LABEL]), desc, path: `frq/${f.id}.html`, depth, jsonld, noindex }) + body;
  }

  /* ------------------------------------------------------------- tools
     The ten trainers (docs/developmentalpsychology-architecture.md, "Tools") are all
     pre-registered in pages.json tools[], each with its context `topic`. A
     tool is built (tools/<slug>.html and assets/tool-data/<slug>.json) only
     when its data file data/tools/<slug>.json exists AND its context topic
     is published, so four authors can add tools in parallel without a tool
     appearing half-made. Inside a live tool, an item is served when its own
     topic is published (for a skill topic also its anchor's chapter); a
     scenario that "requires" units waits for them too. The page loads the
     shared dvp-tool-math.js, then the tool's own model file
     assets/tools/math/<slug>.js (DvpMath.<camelSlug>), then the shared
     framework, the plot helper (dvp-plot.js, DvpPlot) and the tool's
     script. */
  const anchorOf = t => { const id = t.after || t.before; return id ? map.topicById(id) : null; };
  const topicLive = id => { const t = map.topicById(id); if (!t || !C.published.has(t.chapter)) return false; const a = anchorOf(t); return !a || C.published.has(a.chapter); };
  const releaseOf = id => { const t = map.topicById(id); if (!t) return null; const a = anchorOf(t); return chapterById(a ? a.chapter : t.chapter); };
  const toolFile = entry => join(C.data, 'tools', `${entry.slug}.json`);
  const arrivesOf = topicId => { const rel = releaseOf(topicId); return rel ? (rel.part === 'course' ? `Chapter ${rel.n}` : rel.title) : 'its chapter'; };
  function toolData(entry) {
    if (!existsSync(toolFile(entry))) return { slug: entry.slug, live: false, arrives: arrivesOf(entry.topic) };
    const d = JSON.parse(readFileSync(toolFile(entry), 'utf8'));
    if (d.topic !== entry.topic) throw new Error(`build-developmentalpsychology: developmentalpsychology/data/tools/${entry.slug}.json has topic "${d.topic}", pages.json says "${entry.topic}"`);
    const live = x => (!x.topic || topicLive(x.topic)) && (!x.requires || x.requires.every(u => C.published.has(u)));
    const used = new Set();
    const walk = v => {
      if (Array.isArray(v)) return v.filter(x => !(x && typeof x === 'object' && !Array.isArray(x)) || live(x)).map(walk);
      if (v && typeof v === 'object') { if (typeof v.topic === 'string') used.add(v.topic); return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])); }
      return v;
    };
    const out = walk(d);
    for (const t of Object.values(d.partTopics || {})) used.add(t);
    delete out.about;
    const arrives = arrivesOf(d.topic);
    const content = ['questions', 'contexts', 'problems', 'datasets', 'scenarios'].reduce((n, k) => n + (out[k] ? out[k].length : 0), 0);
    if (!topicLive(d.topic) || !content) return { slug: d.slug, live: false, arrives };
    out.live = true;
    out.units = Object.fromEntries([...used].filter(t => map.topicById(t)).map(t => [t, map.topicById(t).chapter]));
    return out;
  }
  const toolLive = entry => existsSync(toolFile(entry)) && topicLive(entry.topic) && toolData(entry).live;
  function toolShell(t) {
    const depth = '../', path = `tools/${t.slug}.html`, url = `${SITE}${BASE}${path}`;
    const scriptOk = existsSync(join(ROOT, 'developmentalpsychology', 'assets', 'tools', `${t.slug}.js`));
    const jsonld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebApplication', '@id': `${url}#tool`, name: t.name, url, description: t.desc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any',
        ...(t.premium ? lockedLd('.dvp-app-mount') : { isAccessibleForFree: true }), isPartOf: { '@id': COURSE_ID } },
      crumbs(orgCrumbs([{ name: 'Tools', url: `${SITE}${BASE}tools.html` }, { name: t.name, url }])),
    ] };
    // Shared helpers, then this tool's own model (DvpMath.<camelSlug>),
    // then the framework and the tool (docs/developmentalpsychology-architecture.md, Tools).
    const lib = f => existsSync(join(ROOT, 'developmentalpsychology', 'assets', f)) ? [f] : [];
    const extra = ['dvp-questions.js', ...lib('tools/dvp-tool-math.js'), ...lib(`tools/math/${t.slug}.js`), 'tools/dvp-tools.js', ...lib('tools/dvp-plot.js'), ...(scriptOk ? [`tools/${t.slug}.js`] : [])];
    const body = `
${bodyOpen(` data-app="tool-${t.slug}"`)}
${toolBand({ key: 'developmentalpsychology', up: '../../', slug: t.slug, title: t.name, hand: esc(t.lede || t.tag || t.blurb), lede: esc(t.desc), backHref: '../tools.html',
  crumbs: [{ name: 'LevlPrep', href: '../../index.html' }, { name: COURSE_HTML, href: '../index.html' }, { name: 'Tools', href: '../tools.html' }, { name: esc(t.name) }] })}
<main id="main" class="xshell dvp-app">
  ${crumbNav([{ name: 'LevlPrep', href: '../../index.html' }, { name: COURSE_NAME, href: '../index.html' }, { name: 'Tools', href: '../tools.html' }, { name: t.name }])}
  <header class="hero dvp-hero"><div class="eyebrow">${COURSE_HTML} ${t.kind === 'simulator' ? 'trainer' : t.kind === 'drill' ? 'drills' : 'skills'}</div><h1>${esc(t.name)}</h1><p class="lede">${esc(t.lede || t.blurb)}</p></header>
  <div id="app" class="dvp-app-mount" data-slug="${t.slug}" data-src="${depth}assets/tool-data/${t.slug}.json"${t.premium ? ` data-premium="${t.premium}"` : ''}${t.studio ? ' data-studio="1"' : ''}>${scriptOk
    ? '<noscript><p>This tool needs JavaScript. Every notes page works without it.</p></noscript>' + toolAbout({ file: join(C.data, 'tools', `${t.slug}.json`), title: (id) => (map.topicById(id) || {}).title, math: toolMath, esc })
    : `<p class="dvp-soon">This tool arrives with its chapter. Meanwhile, read the <a href="../learn.html">free notes</a>.</p>`}</div>
</main>
${footer(depth, `tool:${t.slug}`)}
<link rel="stylesheet" href="${depth}assets/tools/dvp-tools.css">${existsSync(join(ROOT, 'developmentalpsychology', 'assets', 'tools', `${t.slug}.css`)) ? `\n<link rel="stylesheet" href="${depth}assets/tools/${t.slug}.css">` : ''}${t.studio ? `\n<link rel="stylesheet" href="${depth}../assets/course/tool-studio.css">` : ''}${t.kit2 ? `\n<link rel="stylesheet" href="${depth}../assets/course/tool-kit2.css">\n<link rel="stylesheet" href="${depth}../assets/course/scene-fx.css">` : ''}
${tail({ depth, section: 'tools', extra, premium: true, site: t.studio ? ['course/tool-studio.js', ...(t.kit2 ? ['course/tool-kit2.js', 'course/scene-fx.js'] : [])] : [] })}
</body>
</html>
`;
    return head({ title: courseTitle(t.title, [LABEL]), desc: t.desc, path, depth, ogType: 'website', jsonld, noindex: noindex || !toolLive(t) }) + body;
  }

  /* ----------------------------------------------------------- runtime */
  function curriculumJs() {
    const data = {
      units: map.chapters.map(c => ({ id: c.id, n: c.n ?? null, title: c.title, part: c.part, built: chapterBuilt(c) })),
      topics: topics.map((t, i) => ({ id: t.id, ced: t.ced || null, title: t.title, unit: t.chapter, kind: t.kind, practices: t.practices || [], n: i + 1, built: C.built.has(t.id), free: isFreeTopic(map, t), qn: C.built.has(t.id) ? C.questions[t.id].items.length : 0, ...(bankFile(t) !== t.chapter ? { bank: bankFile(t) } : {}) })),
      practices: map.practices.map(p => ({ id: p.id, name: p.name })),
      parts: map.parts,
      // Built questions per practice: practice mastery is measured against min(20, this).
      practiceCounts: Object.fromEntries(map.practices.map(p => [p.id, built.reduce((n, t) => n + C.questions[t.id].items.filter(q => String(q.practice).split('.')[0] === String(p.id)).length, 0)])),
    };
    const pages = (C.pages.apps || []).map(a => ({ slug: a.slug, h1: a.h1 }));
    const toolList = (C.pages.tools || []).map(t => { const live = toolLive(t); return { slug: t.slug, kind: t.kind, name: t.name, blurb: t.blurb, topic: t.topic, live, ...(live ? {} : { arrives: arrivesOf(t.topic) }), ...(t.premium ? { premium: 1 } : {}) }; });
    return `/* Generated by scripts/build-developmentalpsychology.mjs from the course map. Do not edit. */
window.DvpPages = ${JSON.stringify(pages)};
window.DvpToolList = ${JSON.stringify(toolList)};
window.DvpCurriculum = ${JSON.stringify(data)};
`;
  }
  function glossaryJson() {
    return sharedGlossaryJson({ chapters: glossaryChapters(), terms: glossaryTerms() });
  }
  /* The bank, one pair of files per published chapter: questions and their
     stimulus panels, then explanations (fetched after an answer). */
  /* Which bank file a topic's questions go in: its unit, or, when the unit's
     questions would pass BANK_GZ gzipped (MathML and plotted stimuli make
     math-heavy items), <unit>-a, <unit>-b, ... packed in course order, so
     no file outgrows its weight budget (check-weight.mjs: split a unit rather
     than raise the budget). The curriculum carries it as topics[].bank for
     the runtime; explanations follow the same split. */
  const BANK_GZ = 44 * 1024;
  let plan = null;
  const cores = new Map();
  function coreOf(t) {
    if (cores.has(t.id)) return cores.get(t.id);
    const qf = C.questions[t.id], stimuli = {}, items = [];
    for (const [sid, s] of Object.entries(qf.stimuli || {})) stimuli[sid] = { kind: s.kind, title: s.title, html: stimulusBody(C, s, '') };
    for (const q of qf.items) {
      const { why: _w, ...rest } = questionForPage(q);
      if (rest.variables) rest.variables = rest.variables.map(v => ({ name: v.name, answer: v.answer }));
      items.push(rest);
    }
    cores.set(t.id, { stimuli, items });
    return cores.get(t.id);
  }
  function bankPlan() {
    if (plan) return plan;
    plan = new Map();
    const gz = parts => gzipSync(JSON.stringify({ stimuli: Object.assign({}, ...parts.map(p => p.stimuli)), items: parts.flatMap(p => p.items) })).length;
    for (const ch of [...new Set(built.map(t => t.chapter))]) {
      const ts = built.filter(t => t.chapter === ch), groups = [];
      let cur = [];
      for (const t of ts) {
        const next = [...cur, t];
        if (cur.length && gz(next.map(coreOf)) > BANK_GZ) { groups.push(cur); cur = [t]; } else cur = next;
      }
      groups.push(cur);
      groups.forEach((g, i) => g.forEach(t => plan.set(t.id, groups.length === 1 ? ch : `${ch}-${'abcdefgh'[i]}`)));
    }
    return plan;
  }
  function bankFile(t) {
    return bankPlan().get(t.id) || t.chapter;
  }
  function bank() {
    const out = {};
    for (const t of built) {
      const f = bankFile(t);
      const b = out[f] || (out[f] = { stimuli: {}, items: [], why: {} });
      const qf = C.questions[t.id];
      for (const [sid, s] of Object.entries(qf.stimuli || {})) b.stimuli[sid] = { kind: s.kind, title: s.title, html: stimulusBody(C, s, '') };
      for (const q of qf.items) {
        const p = questionForPage(q);
        b.why[p.id] = { why: p.why, ...(p.variables ? { variables: p.variables } : {}) };
        const { why: _w, ...rest } = p;
        if (rest.variables) rest.variables = rest.variables.map(v => ({ name: v.name, answer: v.answer }));
        b.items.push(rest);
      }
    }
    return out;
  }
  /* Every question's id, type, level, difficulty, practice and stimulus,
     compact enough to fetch first (A&P decision 76). Per topic, one entry per
     question, "n.type.level.diff.practice.stimulus.set" with type, level,
     practice and stimulus as indexes into the lists at the top, then
     "q", "v", "x" or "p" for its stimulus's kind
     (quantitative, visual, text, pedigree); the id
     is dvp-<topic>-<n>. */
  function bankIndex() {
    const ty = [], lv = [], pr = [], st = [];
    const at = (list, v) => { let i = list.indexOf(v); if (i < 0) { i = list.length; list.push(v); } return i; };
    const t = {};
    for (const topic of built) t[topic.id] = C.questions[topic.id].items.map(q => {
      const m = q.id.match(/^dvp-(.+)-(\d+)$/);
      if (!m || m[1] !== topic.id) throw new Error(`bank index: question id ${q.id} is not dvp-${topic.id}-<n>`);
      const stim = q.stimulus && C.questions[topic.id].stimuli && C.questions[topic.id].stimuli[q.stimulus];
      const set = stim && stim.kind;
      return [m[2], at(ty, q.type), at(lv, q.level), q.diff, at(pr, q.practice), q.stimulus ? at(st, q.stimulus) : '', ({ quantitative: 'q', visual: 'v', text: 'x', pedigree: 'p' })[set] || ''].join('.');
    }).join(',');
    return JSON.stringify({ v: 1, ty, lv, pr, st, t });
  }

  /* ------------------------------------------------------------ output */
  put('index.html', homePage());
  put('learn.html', learnPage());
  put('glossary.html', glossaryPage());
  for (const ch of map.chapters.filter(chapterBuilt)) { put(`chapters/${ch.id}.html`, unitPage(ch.id)); put(`chapter-sheets/${ch.id}.html`, unitSheet(ch.id)); }
  for (const t of built) { put(`lessons/${t.id}.html`, lessonPage(t.id)); put(`notes/${t.id}.html`, notesPage(t.id)); }
  // Round 3 (scripts/lib/r3-tools.mjs): the written problems page opens with the short cover band.
  const r3Ctx = { key: 'developmentalpsychology', frqFirst: frqs.length ? `frq/${frqs[0].id}.html` : '', frqCount: frqs.length,
    frq: { kicker: 'Written problems', h1: 'Written <span>problems.</span>', hand: 'several parts, like a problem set', lede: 'Pick a problem, work every part, then score it yourself with the rubric.', cta: 'Start with the first problem', item: 'Written problem', all: n => (n === 1 ? "All problems" : `All ${n} problems`) } };
  for (const a of C.pages.apps || []) put(`${a.slug}.html`, apPageR3(a.slug, appShell(a), r3Ctx));
  put('assets/frq/index.json', frqIndex());
  for (const f of frqs) { put(`assets/frq/${f.id}.json`, JSON.stringify(frqJson(f))); put(`frq/${f.id}.html`, apFrqItemR3(frqPage(f), r3Ctx)); }
  put('assets/summaries.json', JSON.stringify(Object.fromEntries(built.map(t => [t.id, text(C.lessons[t.id].summary)]))));
  for (const t of (C.pages.tools || []).filter(toolLive)) { put(`tools/${t.slug}.html`, toolShell(t)); put(`assets/tool-data/${t.slug}.json`, JSON.stringify(toolData(t))); }
  put('assets/dvp-curriculum.js', curriculumJs());
  put('assets/glossary.json', glossaryJson());
  put('assets/notes-index.json', JSON.stringify(built.map(t => ({ file: `${BASE}notes/${t.id}.html`, title: t.title }))));
  for (const [ch, b] of Object.entries(bank())) {
    put(`assets/bank/${ch}.json`, JSON.stringify({ stimuli: b.stimuli, items: b.items }));
    put(`assets/bank/${ch}-why.json`, JSON.stringify(b.why));
  }
  put('assets/bank/index.json', bankIndex());
}

/* Generated places hold nothing else. With no map, every generated file
   left behind is stale. */
const OWNED_DIRS = ['lessons', 'notes', 'chapters', 'chapter-sheets', 'assets/bank', 'frq', 'assets/frq', 'tools', 'assets/tool-data'];
const OWNED_FILES = ['index.html', 'learn.html', 'glossary.html', 'assets/dvp-curriculum.js', 'assets/glossary.json', 'assets/notes-index.json', 'assets/summaries.json',
  ...(C.pages.apps || []).map(a => `${a.slug}.html`)];
const stale = [];
for (const d of OWNED_DIRS) {
  const dir = join(OUT, d);
  if (existsSync(dir)) for (const f of readdirSync(dir)) if (!outputs.has(`${d}/${f}`)) stale.push(`${d}/${f}`);
}
for (const f of OWNED_FILES) if (!outputs.has(f) && existsSync(join(OUT, f))) stale.push(f);

let bad = 0;
for (const [rel, content] of outputs) {
  const p = join(OUT, rel);
  const cur = existsSync(p) ? readFileSync(p, 'utf8') : null;
  if (cur === content) continue;
  if (CHECK) { console.log(`stale: developmentalpsychology/${rel}`); bad++; continue; }
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
}
for (const rel of stale) {
  if (CHECK) { console.log(`not generated (remove it): developmentalpsychology/${rel}`); bad++; }
  else unlinkSync(join(OUT, rel));
}
if (CHECK && bad) { console.log(`${bad} developmentalpsychology file(s) out of date. Run: node scripts/build-developmentalpsychology.mjs`); process.exit(1); }
console.log(map
  ? `Developmental Psychology: ${C.built.size} topics built (${C.published.size ? [...C.published].join(', ') : 'no chapter published'}), ${outputs.size} files ${CHECK ? 'checked' : 'written'}.`
  : 'Developmental Psychology: no course map yet (docs/developmentalpsychology-dependency-map.json), so nothing is generated.');
