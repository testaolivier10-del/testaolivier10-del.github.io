/* Data loading, page templates and helpers for the Calculus generator
   (scripts/build-collegecalculus.mjs) and its content check
   (scripts/check-collegecalculus-content.mjs).

   Forked from scripts/lib/apenv-build.mjs (docs/collegecalculus-spec.md decision 1):
   the same head, glossary markup, stimulus tables and build-time math (every
   $...$ rendered to MathML at load through collegecalculus-mathlib.mjs; a TeX typo is
   a listed problem, C.mathProblems), data figures plotted from a spec
   (stimulus.plot), numeric keys and setups recomputed by CclCalc from their
   recipes. Added: pedigree stimuli drawn from the family's data
   (stimulus.pedigree, collegecalculus/assets/tools/ccl-pedigree.js). A college
   course: chapters, no exam weights, no trademark lines
   (docs/collegecalculus-architecture.md describes every data format read here).
   Inside the engine a chapter is still called `unit` (item.unit, data-unit,
   ?unit=), as in every course of this family; students only ever read
   "chapter", and the folders are chapters/ and chapter-sheets/.

   THE MAP. loadMap() reads docs/collegecalculus-dependency-map.json (validated in
   full by scripts/lib/collegecalculus-map.mjs and check-collegecalculus-map.mjs). Its
   interface is deliberately small: { chapters, topics, concepts, practices,
   parts, order(), topicById(id), chapterById(id) }, where topics is already
   in course order. COLLEGECALCULUS_MAP points the tests at a small fixture map. */
import { footerLinks } from './footer-links.mjs';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSP } from './site-config.mjs';
import { Tex, Plot, Pedigree, Expr, Cas, Calc, Grade, mathHtml, RAW_KEYS } from './collegecalculus-mathlib.mjs';

export const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
export const SITE = 'https://levlprep.com';
export const BASE = '/collegecalculus/';
export const COURSE_KEY = 'collegecalculus';
export const COURSE_NAME = 'Calculus';
export const COURSE_HTML = 'Calculus';
export const COURSE_ID = `${SITE}${BASE}#course`;
/* THE COURSE IDENTITY, in one place (docs/collegecalculus-spec.md decision 5,
   provisional; owner to confirm). The accent's CSS values live in
   assets/theme.css (body[data-course="collegecalculus"], with the contrast ratios in
   its comment) and collegecalculus/assets/ccl.css (body.ccl); the ranks in
   assets/hub-progress.js TITLES.collegecalculus; the cover in assets/covers/. */
export const IDENTITY = {
  headline: 'one step at a time.',
  // Provisional until Olivier has seen it.
  accent: { ink: '#1C4FA0', tint: '#E6EEFA', darkInk: '#AFCBFA', darkTint: 'rgba(120,165,245,0.12)', soft: '#AFCBFA' },
  // 24-px stroke paths, as every course card.
  iconPaths: '<path d="M4 4v16h16"/><path d="M6 17c4 0 5-10 12-11"/><path d="M8 14l9-8" stroke-opacity=".55"/><circle cx="12.500" cy="10" r="1.200"/>',
  firstRank: 'Graph Sketcher',
};
// THE FREE TIER, in one place (docs/collegecalculus-spec.md section 1): the lessons
// of Chapters 1 and 2; every notes page is free. Change it here and in
// assets/premium.js COURSES.collegecalculus.freeChapters (scripts/test/collegecalculus-build.test.mjs
// compares the two), then rebuild.
export const FREE_CHAPTERS = ['functions-review', 'limits'];
export const MAP_PATH = join(ROOT, 'docs', 'collegecalculus-dependency-map.json');

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Plain text of authored HTML: a rendered formula becomes its plain-text
// reading (from the TeX in its annotation), a $...$ its plain text.
const mathText = s => String(s ?? '').replace(/<math\b[\s\S]*?<\/math>/g, m => {
  const a = m.match(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/);
  return a ? ` ${Tex.text(a[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'))} ` : ' ';
});
export const text = html => Tex.plain(mathText(html)).replace(/<\/?[A-Za-z!][^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&reg;/g, '®').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const readJson = p => JSON.parse(readFileSync(p, 'utf8'));

/* ------------------------------------------------------------------ map */

export function mapSource(env = process.env) {
  if (env.COLLEGECALCULUS_MAP) return env.COLLEGECALCULUS_MAP;
  return existsSync(MAP_PATH) ? MAP_PATH : null;
}

/* Validates the parts of the map this generator relies on and returns the
   interface above. Throws with every problem listed. */
export function loadMap(path = mapSource()) {
  if (!path) return null;
  const raw = readJson(path);
  const errs = [];
  for (const k of ['practices', 'parts', 'chapters', 'topics', 'concepts']) if (!Array.isArray(raw[k])) errs.push(`map: "${k}" must be an array`);
  if (errs.length) throw new Error(errs.join('\n'));
  const chapterById = new Map(raw.chapters.map(c => [c.id, c]));
  const partIds = new Set(raw.parts.map(p => p.id));
  const seen = new Set();
  for (const c of raw.chapters) {
    if (seen.has(c.id)) errs.push(`map: duplicate chapter ${c.id}`); seen.add(c.id);
    if (!partIds.has(c.part)) errs.push(`map: chapter ${c.id} has unknown part "${c.part}"`);
  }
  const topicIds = new Set();
  for (const t of raw.topics) {
    if (topicIds.has(t.id)) errs.push(`map: duplicate topic ${t.id}`); topicIds.add(t.id);
    if (!chapterById.has(t.chapter)) errs.push(`map: topic ${t.id} has unknown chapter "${t.chapter}"`);
    if (!['concept', 'skill', 'drill'].includes(t.kind)) errs.push(`map: topic ${t.id} kind must be concept, skill or drill`);
  }
  for (const t of raw.topics) for (const k of ['after', 'before']) if (t[k] && !topicIds.has(t[k])) errs.push(`map: topic ${t.id} is placed ${k} unknown topic "${t[k]}"`);
  for (const c of raw.concepts) {
    if (!topicIds.has(c.taughtIn)) errs.push(`map: concept ${c.id} taught in unknown topic "${c.taughtIn}"`);
    c.aliases = c.aliases || []; c.dependsOn = c.dependsOn || [];
  }
  if (errs.length) throw new Error(errs.join('\n'));

  /* Course order: by chapter, then by topic number (`ced`, our own 2.4). */
  const cedKey = t => String(t.ced || '').split('.').map(n => String(+n).padStart(3, '0')).join('.');
  const chN = c => c.n ?? 999;
  const main = raw.topics.filter(t => !t.after && !t.before)
    .map((t, i) => ({ t, i }))
    .sort((a, b) => chN(chapterById.get(a.t.chapter)) - chN(chapterById.get(b.t.chapter)) || (a.t.ced && b.t.ced ? cedKey(a.t).localeCompare(cedKey(b.t)) : 0) || a.i - b.i)
    .map(x => x.t);
  const ordered = [];
  const place = t => { for (const s of raw.topics.filter(x => x.before === t.id)) place(s); ordered.push(t); for (const s of raw.topics.filter(x => x.after === t.id)) place(s); };
  for (const t of main) place(t);
  const byId = new Map(ordered.map(t => [t.id, t]));
  return {
    raw, path,
    practices: raw.practices, parts: raw.parts,
    chapters: raw.chapters, topics: ordered, concepts: raw.concepts,
    everyday: new Set(((raw.everydayWords || {}).words || []).map(w => w.toLowerCase())),
    order: () => ordered.slice(),
    topicById: id => byId.get(id),
    chapterById: id => chapterById.get(id),
  };
}

/* ------------------------------------------------------------------ data */

function mergeDir(dir) {
  const all = {};
  if (!existsSync(dir)) return all;
  for (const f of readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
    for (const [k, v] of Object.entries(readJson(join(dir, f)))) if (!(k in all)) all[k] = { ...v, _file: f };
  }
  return all;
}

/* published: override for tests (an array of chapter ids). */
export function loadCourse(root = ROOT, { map = loadMap(), published: pubOverride, data: dataDir } = {}) {
  const data = dataDir || join(root, 'collegecalculus', 'data');
  const lessons = {}, notes = {}, questions = {};
  const topics = map ? map.topics : [];
  for (const t of topics) {
    const lp = join(data, 'lessons', `${t.id}.json`), np = join(data, 'notes', `${t.id}.html`), qp = join(data, 'questions', `${t.id}.json`);
    if (existsSync(lp)) lessons[t.id] = readJson(lp);
    if (existsSync(np)) notes[t.id] = readFileSync(np, 'utf8');
    if (existsSync(qp)) questions[t.id] = readJson(qp);
  }
  const glossary = mergeDir(join(data, 'glossary'));
  const figures = mergeDir(join(data, 'figures'));
  const labelDir = join(data, 'labels');
  if (existsSync(labelDir)) for (const f of readdirSync(labelDir).filter(f => f.endsWith('.json'))) {
    const id = f.slice(0, -5);
    if (figures[id]) figures[id] = { ...figures[id], labels: readJson(join(labelDir, f)).labels || [] };
  }
  const frq = {};
  const frqDir = join(data, 'frq');
  if (existsSync(frqDir)) for (const f of readdirSync(frqDir).filter(f => f.endsWith('.json')).sort()) frq[f.slice(0, -5)] = readJson(join(frqDir, f));
  const pubPath = join(data, 'published.json');
  const published = new Set(pubOverride || (existsSync(pubPath) ? readJson(pubPath).chapters || [] : []));
  const readOpt = (f, d) => existsSync(join(data, f)) ? readJson(join(data, f)) : d;
  const anchorLive = t => { const id = t.after || t.before; const a = id && topics.find(x => x.id === id); return !a || published.has(a.chapter); };
  const built = new Set(topics.filter(t => lessons[t.id] && notes[t.id] && questions[t.id] && published.has(t.chapter) && anchorLive(t)).map(t => t.id));
  // Math: every $...$ becomes MathML here, once. A TeX typo is listed in
  // mathProblems (the content check reports it, the build refuses a built
  // topic that has one) and rendered loosely so the rest still loads.
  const mathProblems = [];
  const R = (v, where) => renderMath(v, msg => mathProblems.push(`${where}: ${msg}`));
  const raw = { questions: {} };
  for (const id of Object.keys(lessons)) lessons[id] = R(lessons[id], `lessons/${id}.json`);
  for (const id of Object.keys(notes)) notes[id] = R(notes[id], `notes/${id}.html`);
  for (const id of Object.keys(questions)) { raw.questions[id] = questions[id]; questions[id] = prepareBank(R(questions[id], `questions/${id}.json`), id, mathProblems); }
  for (const id of Object.keys(glossary)) glossary[id] = R(glossary[id], `glossary/${glossary[id]._file}`);
  for (const id of Object.keys(frq)) {
    frq[id] = R(frq[id], `frq/${id}.json`);
    for (const p of frq[id].parts || []) if (p.check) {
      try { p.check = prepareFrqCheck(p.check, `part (${p.label}) check`); } catch (e) { mathProblems.push(`frq/${id}.json: ${e.message}`); }
    }
  }
  return {
    map, data, lessons, notes, questions, glossary, figures, frq, published, built, mathProblems, raw,
    pages: readOpt('pages.json', { apps: [], tools: [] }),
    descriptions: readOpt('descriptions.json', {}),
  };
}

/* Every string with a $ rendered to MathML (strict), except keys and
   expressions in the student syntax (RAW_KEYS) and plot specs, which
   ccl-plot.js reads itself. onError(msg) hears about a TeX typo. */
const SKIP_TREE = new Set(['plot', 'chart', 'field', 'pedigree']);
export function renderMath(v, onError = msg => { throw new Error(msg); }) {
  if (typeof v === 'string') {
    if (!v.includes('$')) return v;
    try { return mathHtml(v); } catch (e) { onError(e.message); return Tex.html(v); }
  }
  if (Array.isArray(v)) return v.map(x => renderMath(x, onError));
  if (v && typeof v === 'object') {
    const out = {};
    for (const [k, x] of Object.entries(v)) out[k] = SKIP_TREE.has(k) || (RAW_KEYS.has(k) && typeof x !== 'object') ? x : renderMath(x, onError);
    return out;
  }
  return v;
}

/* A numeric key recomputed from its recipe (docs/collegecalculus-architecture.md,
   "numeric"): from = { fn, args, pick? }, where fn names an CclCalc
   function (FROM_FNS), args its arguments (an argument may be a recipe) and
   pick the path into an object result ("value" of a chain). Returns the
   number, or throws. */
export const FROM_FNS = Calc.FNS.slice();
export function fromValue(from) {
  if (!from || !FROM_FNS.includes(from.fn)) throw new Error(`from.fn "${from && from.fn}" must be one of ${FROM_FNS.join(', ')}`);
  return Calc.evaluate(from);
}

/* A builder's slots: authored
   options, the right one marked by `correct`, each wrong one with a why. */
export function specificSlots(S) {
  return { ...((S && S.slots) || {}) };
}

/* A numeric grader's key from its recipe; an authored answer that disagrees
   with the recipe (beyond a tenth of its tolerance) throws. Mistakes may be
   recipes too ({ from, why }): the slip computed, never typed. */
function prepareNumeric(N, where) {
  if (N.from) {
    const v = fromValue(N.from);
    if (typeof N.answer === 'number' && Math.abs(N.answer - v) > Grade.tolerance({ ...N, answer: v }) / 10 + 1e-12)
      throw new Error(`${where}.answer ${N.answer} disagrees with its recipe (${N.from.fn} gives ${v})`);
    N.answer = v;
  }
  for (const m of N.mistakes || []) if (m.from) m.value = fromValue(m.from);
  if (typeof N.answer !== 'number' || !Number.isFinite(N.answer)) throw new Error(`${where} needs a number answer or a from recipe`);
  return N;
}

/* An FRQ part's "check my number" grader (`check`), computed from its recipe
   as bank keys are, so the built JSON carries the answer. */
export function prepareFrqCheck(check, where = 'frq check') {
  if (!check) return check;
  const out = JSON.parse(JSON.stringify(check));
  if (out.type === 'numeric' && out.numeric) prepareNumeric(out.numeric, `${where}.numeric`);
  else if (out.type === 'setup' && out.setup) prepareSetup(out.setup, `${where}.setup`);
  else throw new Error(`${where}: check type must be numeric or setup`);
  return out;
}

/* A setup's key rendered as math, its value step (then) prepared as a
   numeric item, and every authored mistake shown to evaluate. */
function prepareSetup(S, where) {
  const got = Expr.evaluate(String(S.answer), S.bind || {}, S.units || []);
  if (!got.ok) throw new Error(`${where}.answer "${S.answer}" does not evaluate: ${got.error || 'not a number'}`);
  S.answerHtml = Tex.render(S.answerTex || got.tex, { strict: true });
  for (const m of S.mistakes || []) if (!Expr.evaluate(String(m.expr), S.bind || {}, S.units || []).ok) throw new Error(`${where} mistake "${m.expr}" does not evaluate`);
  if (S.then) prepareNumeric(S.then, `${where}.then`);
  return S;
}

/* What the runtime needs beyond what was authored: numeric keys recomputed
   from their recipes (`from`), setup keys rendered as math with their value
   step, "Make it specific" slots. A key that disagrees with its recipe, or
   does not parse, is a listed problem. */
export function prepareBank(bank, topicId, problems = []) {
  for (const q of (bank && bank.items) || []) {
    try {
      if (q.type === 'numeric' && q.numeric) prepareNumeric(q.numeric, 'numeric');
      if (q.type === 'setup' && q.setup) prepareSetup(q.setup, 'setup');
      if (q.type === 'expr' && q.expr) {
        const E = q.expr, tree = Cas.parse(String(E.answer), { vars: E.vars || ['x'] });
        E.answerHtml = Tex.render((E.answerTex || Cas.toTex(tree)) + (E.mode === 'constant' ? ' + C' : ''), { strict: true });
        if (E.lhs) E.lhsHtml = Tex.render(E.lhs, { strict: true });
      }
      if (q.type === 'specific' && q.specific) q.specific.slots = specificSlots(q.specific);
    } catch (e) { problems.push(`questions/${topicId}.json [${q.id}]: ${e.message}`); }
  }
  return bank;
}

/* Free lessons (structured data and the runtime gate agree on this). */
export function isFreeTopic(map, t) {
  return !!map.chapterById(t.chapter) && FREE_CHAPTERS.includes(t.chapter);
}

/* ------------------------------------------------------------- the head */

const REFERS_BACK = /^(That|This|These|Those|It|Its|They|Their|Them|So|But|And|Or|Then|Here|There|Both|Each|Such|Now|Also|Yet|Instead|Because|Which|We)\b/;
/* Whole sentences that fit, else the fallback (as scripts/lib/anp-build.mjs). */
export function clampDesc(s, fallback) {
  s = text(s);
  if (s.length <= 158) return s;
  const sentences = s.split(/(?<=[.!?])\s+(?=[A-Z0-9(])/);
  for (let i = 0; i < Math.min(3, sentences.length); i++) {
    if (i && REFERS_BACK.test(sentences[i])) continue;
    let out = '';
    for (const sentence of sentences.slice(i)) {
      const next = out ? `${out} ${sentence}` : sentence;
      if (next.length > 158) break;
      out = next;
    }
    if (out.length >= 70) return out;
  }
  if (fallback) return clampDesc(fallback);
  return s.slice(0, 157).replace(/\s+\S*$/, '') + '…';
}
export const NOINDEX = '<meta name="robots" content="noindex, follow">';

/* depth: '' for pages in collegecalculus/, '../' one folder down. */
export function head({ title, desc, path, depth, ogType = 'article', jsonld, meta = '', noindex = false, book = false }) {
  const url = `${SITE}${BASE}${path}`;
  const up = depth + '../';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<script>try{var d=document.documentElement,s=localStorage,t=s.getItem("nremt_theme");if(t==="dark"||t==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)d.setAttribute("data-theme","dark");if(t=s.getItem("levl_text"))d.setAttribute("data-text",t);if(s.getItem("levl_motion"))d.setAttribute("data-motion","reduce")}catch(e){}</script>
<link rel="preload" href="/assets/fonts/nunito-variable-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="${up}assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}assets/icon-180.png">
<link rel="manifest" href="${depth}manifest.json">
<meta name="theme-color" content="#16332E">
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? `${NOINDEX}\n` : ''}<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="LevlPrep">
<meta property="og:image" content="${SITE}${BASE}assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${meta}<link rel="stylesheet" href="${up}assets/theme.css">
<script src="${up}assets/errors.js" defer></script>
<script src="${up}assets/account.js" defer></script>
<script src="${up}assets/hub-progress.js" defer></script>
<script src="${up}assets/chime.js" defer></script>
<script src="${up}assets/site-chrome.js" defer></script>
${book ? `<link rel="stylesheet" href="${up}assets/course/base.css">
<link rel="stylesheet" href="${up}assets/course/book.css">
` : ''}<link rel="stylesheet" href="${depth}assets/ccl.css">
<link rel="stylesheet" href="${up}assets/fonts/fonts.css">
<!-- levlprep-structured-data -->
<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
</script>
</head>`;
}

/* The scripts every course page ends with. premium loads the site's Premium
   module first on pages with a Premium surface; CclCore does without it. */
export function tail({ depth, section, extra = [], premium = false, site = [] }) {
  const s = src => `<script src="${depth}assets/${src}" defer></script>`;
  return [
    ...['report-question.js', ...site].map(f => `<script src="${depth}../assets/${f}" defer></script>`),
    ...(premium ? [`<script src="${depth}../assets/premium.js" defer></script>`] : []),
    `<script>window.CclSection = '${section}'; window.CclBase = '${depth}';</script>`,
    s('ccl-curriculum.js'), s('ccl-core.js'), s('ccl-nav.js'),
    `<script src="${depth}../assets/course/glossary-tip.js" data-glossary="${depth}assets/glossary.json" data-course-root="${depth}" defer></script>`,
    // The question engine needs the expression parser and the math renderer.
    ...extra.flatMap(f => f === 'ccl-questions.js' ? ['ccl-expr.js', 'ccl-cas.js', 'ccl-math.js', 'ccl-calc.js', 'ccl-grade.js', f] : [f]).map(s),
  ].join('\n');
}

export function crumbs(items) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) };
}
export const orgCrumbs = extra => [{ name: 'LevlPrep', url: `${SITE}/` }, { name: COURSE_NAME, url: `${SITE}${BASE}` }, ...extra];
export function crumbNav(items) {
  return `<nav class="ccl-crumb ccl-nav-ref" aria-label="Breadcrumb">${items.map((it, i) =>
    i === items.length - 1 ? `<span aria-current="page">${esc(it.name)}</span>`
      : `<a href="${it.href}">${esc(it.name)}</a> <span aria-hidden="true">&rsaquo;</span>`).join(' ')}</nav>`;
}

/* "Report a problem" for a page, through the site dialog (assets/report-question.js). */
export const reportButton = (pageId) => `<button type="button" class="report-btn" data-report-kind="page" data-report-course="${COURSE_KEY}" data-report-question="${esc(pageId)}">Report a problem</button>`;

/* Every page. No line about review (docs/collegecalculus-spec.md section 1, standing rules). */
export function footer(depth, pageId) {
  return `<footer class="ccl-foot xshell">
  <p class="ccl-accuracy-note">Made by <a href="${depth}../about.html">Olivier Testa</a>, an EMT and pre-med student at UC San Diego, from published sources listed on the <a href="${depth}../sources.html">Sources</a> page. Spot a mistake? <span class="ccl-nav-ref">${reportButton(pageId)}</span></p>
  ${footerLinks(depth + '../')}
</footer>`;
}

/* ------------------------------------------------------------ glossary */

const termRe = t => new RegExp(`(?<![A-Za-z0-9-])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9-])`, /^[A-Z0-9]+$/.test(t) ? 'g' : 'gi');
/* Every term and alias of every concept with a definition, longest first. */
export function termIndex(C) {
  const out = [];
  for (const c of C.map.concepts) {
    if (!C.glossary[c.id]) continue;
    for (const t of [c.term, ...c.aliases]) if (t && t.length > 1) out.push({ t, id: c.id, re: termRe(t) });
  }
  return out.sort((a, b) => b.t.length - a.t.length);
}

const SKIP_TAGS = new Set(['a', 'script', 'style', 'svg', 'math', 'h1', 'h2', 'h3', 'code', 'button', 'summary', 'figcaption', 'th', 'label', 'title', 'nav', 'caption']);
const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'path', 'rect', 'circle', 'line', 'polyline', 'polygon', 'ellipse', 'wbr']);

/* Marks the first use of each defined term on a page: a link to the notes
   page that teaches it when that page is built, else a hover span. */
export function glossify(C, html, { depth, topic, seen, index }) {
  const parts = String(html).split(/(<[^>]+>)/);
  const stack = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.startsWith('<')) {
      const m = p.match(/^<\s*(\/)?\s*([a-zA-Z0-9]+)/);
      if (m) {
        const tag = m[2].toLowerCase();
        if (m[1]) { const k = stack.lastIndexOf(tag); if (k > -1) stack.length = k; }
        else if (!/\/>$/.test(p) && !VOID.has(tag)) stack.push(tag);
      }
      continue;
    }
    if (!p.trim() || stack.some(t => SKIP_TAGS.has(t))) continue;
    let s = p;
    const marks = [];
    for (const { id, re } of index) {
      if (seen.has(id)) continue;
      re.lastIndex = 0;
      const m = re.exec(s);
      if (!m) continue;
      const start = m.index, end = start + m[0].length;
      if (marks.some(k => start < k.end && end > k.start)) continue;
      seen.add(id);
      marks.push({ start, end, id, word: m[0] });
    }
    marks.sort((a, b) => b.start - a.start);
    for (const k of marks) {
      const c = C.map.concepts.find(x => x.id === k.id);
      const href = c && C.built.has(c.taughtIn) && c.taughtIn !== topic ? `${depth}notes/${c.taughtIn}.html` : null;
      const tag = href ? `<a class="gl" href="${href}" data-c="${k.id}">${k.word}</a>` : `<span class="gl" tabindex="0" data-c="${k.id}">${k.word}</span>`;
      s = s.slice(0, k.start) + tag + s.slice(k.end);
    }
    parts[i] = s;
  }
  return parts.join('');
}

/* ------------------------------------------------------------- figures */

/* Figures: our own SVGs by default; a public-domain image or an OpenStax
   Biology 2e figure (CC BY 4.0) with its credit (docs/collegecalculus-spec.md section 2). */
export const ALLOWED_LICENSES = ['Public domain', 'LevlPrep original', 'CC BY 4.0'];
const LICENSE_URL = { 'Public domain': 'https://creativecommons.org/publicdomain/mark/1.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/' };

/* { text, html } credit for a figure as shown; adapted when labels are hidden. */
export function attribution(f, { adapted = false } = {}) {
  if (!f) return { text: '', html: '' };
  const ad = adapted ? ' Adapted: labels hidden.' : '';
  if (f.source === 'levlprep') return { text: 'LevlPrep original diagram.', html: 'LevlPrep original diagram.' };
  if (!f.credit) return { text: '', html: '' };
  const lic = LICENSE_URL[f.license] ? `<a href="${LICENSE_URL[f.license]}" rel="license">${esc(f.license)}</a>` : esc(f.license);
  return { text: `${f.credit} (${f.license}).${ad}`, html: `${esc(f.credit)} (${lic}).${ad}` };
}

/* One figure's markup: an <img> for raster or SVG files, with masks for
   labeled figures when asked. */
export function figureImg(C, figId, depth, { masks = false } = {}) {
  const f = C.figures[figId];
  if (!f) return '';
  const W = f.w || 800, H = f.h || 600;
  const labels = (f.labels || []).filter(l => l.box);
  const pct = (v, of) => (100 * v / of).toFixed(2) + '%';
  const maskHtml = masks ? labels.map(l => `<button type="button" class="ccl-mask" data-label="${esc(l.id)}" aria-label="Hidden label: ${esc(l.name)}. Select to reveal." style="left:${pct(l.box[0], W)};top:${pct(l.box[1], H)};width:${pct(l.box[2], W)};height:${pct(l.box[3], H)}"><span>${esc(l.name)}</span></button>`).join('') : '';
  return `<div class="ccl-figimg${maskHtml ? ' has-masks' : ''}" data-fig="${esc(figId)}"><img src="${depth}figures/${figId}.${f.ext || 'svg'}" alt="${esc(f.alt)}" width="${W}" height="${H}" loading="lazy" decoding="async">${maskHtml}</div>`;
}
export const credit = (f, opts) => { const a = attribution(f, opts); return a.html ? `<span class="ccl-credit">${a.html}</span>` : ''; };

/* Numbers every <figure> on a page and fills <figure data-fig> with its image. */
export function renderFigures(C, html, depth) {
  let n = 0;
  return String(html).replace(/<figure\b([^>]*)>([\s\S]*?)<\/figure>/g, (all, attrs, inner) => {
    n++;
    const fig = (attrs.match(/\bdata-fig="([^"]+)"/) || [])[1];
    const cap = ((inner.match(/<figcaption>([\s\S]*?)<\/figcaption>/) || [])[1] || '').replace(/^\s*(<b>)?\s*Figure\s+\d+[.:]?\s*(<\/b>)?\s*/i, '');
    const body = fig ? figureImg(C, fig, depth) : inner.replace(/<figcaption>[\s\S]*?<\/figcaption>/, '');
    const cr = fig ? ' ' + credit(C.figures[fig]) : '';
    const rest = attrs.replace(/\bdata-fig="[^"]*"/, '').replace(/\bclass="[^"]*"/, '');
    return `<figure${rest} class="ccl-figure">${body}<figcaption><b>Figure ${n}.</b> ${cap}${cr}</figcaption></figure>`;
  });
}

/* ---------------------------------------------------- charts (stimuli) */

/* A small, accessible chart drawn at build time from data, so a graph
   stimulus is authored as numbers, not as a picture:
   { type: "line"|"bar", x: { label, unit?, categories? }, y: { label, unit?, min?, max?, step? },
     series: [{ name, points: [[x, y, err?], ...], line?: false, markers?: false }] }
   err draws an error bar (±err). The SVG is role="img" with a label; the
   data table follows in a <details> for screen readers and for checking. */
const SERIES_CLASS = ['s1', 's2', 's3', 's4', 's5'];
const fmt = v => (Math.round(v * 1000) / 1000).toString();
export function chartSvg(spec, title = '') {
  const W = 560, H = 320, L = 64, R = 18, T = 18, B = 58;
  const pw = W - L - R, ph = H - T - B;
  const series = spec.series || [];
  const isBar = spec.type === 'bar';
  const cats = isBar ? (spec.x.categories || [...new Set(series.flatMap(s => s.points.map(p => p[0])))]) : null;
  const ys = series.flatMap(s => s.points.flatMap(p => [p[1] + (p[2] || 0), p[1] - (p[2] || 0)]));
  const yMin = spec.y.min ?? Math.min(0, ...ys), yMax = spec.y.max ?? Math.max(...ys) * 1.1;
  const step = spec.y.step || niceStep((yMax - yMin) / 5);
  const sy = v => T + ph - (v - yMin) / (yMax - yMin) * ph;
  let xs, sx;
  if (!isBar) {
    const xv = series.flatMap(s => s.points.map(p => p[0]));
    const xMin = spec.x.min ?? Math.min(...xv), xMax = spec.x.max ?? Math.max(...xv);
    sx = v => L + (v - xMin) / ((xMax - xMin) || 1) * pw;
    const xstep = spec.x.step || niceStep((xMax - xMin) / 6);
    xs = []; for (let v = xMin; v <= xMax + 1e-9; v += xstep) xs.push(v);
  }
  const yt = []; for (let v = Math.ceil(yMin / step) * step; v <= yMax + 1e-9; v += step) yt.push(v);
  const axisLabel = a => esc(a.label + (a.unit ? ` (${a.unit})` : ''));
  const parts = [];
  parts.push(`<line class="axis" x1="${L}" y1="${T + ph}" x2="${L + pw}" y2="${T + ph}"/><line class="axis" x1="${L}" y1="${T}" x2="${L}" y2="${T + ph}"/>`);
  for (const v of yt) parts.push(`<line class="grid" x1="${L}" y1="${sy(v).toFixed(1)}" x2="${L + pw}" y2="${sy(v).toFixed(1)}"/><text class="tick" x="${L - 8}" y="${(sy(v) + 4).toFixed(1)}" text-anchor="end">${fmt(v)}</text>`);
  if (isBar) {
    const gw = pw / cats.length, bw = Math.min(46, gw * 0.7 / Math.max(1, series.length));
    cats.forEach((c, ci) => {
      parts.push(`<text class="tick" x="${(L + gw * (ci + 0.5)).toFixed(1)}" y="${T + ph + 18}" text-anchor="middle">${esc(c)}</text>`);
      series.forEach((s, si) => {
        const p = s.points.find(q => q[0] === c);
        if (!p) return;
        const x = L + gw * (ci + 0.5) - bw * series.length / 2 + bw * si;
        parts.push(`<rect class="bar ${SERIES_CLASS[si % SERIES_CLASS.length]}" x="${x.toFixed(1)}" y="${sy(Math.max(p[1], 0)).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${Math.abs(sy(p[1]) - sy(0)).toFixed(1)}"/>`);
        if (p[2]) parts.push(errBar(x + (bw - 4) / 2, sy(p[1] + p[2]), sy(p[1] - p[2])));
      });
    });
  } else {
    for (const v of xs) parts.push(`<text class="tick" x="${sx(v).toFixed(1)}" y="${T + ph + 18}" text-anchor="middle">${fmt(v)}</text>`);
    series.forEach((s, si) => {
      const cls = SERIES_CLASS[si % SERIES_CLASS.length];
      // A series may set line: false (measured data: points only, never dot to dot)
      // or markers: false (a fitted line: no points that look like data).
      if (s.line !== false) parts.push(`<polyline class="series ${cls}" points="${s.points.map(p => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ')}"/>`);
      for (const p of s.points) {
        if (s.markers === false && !p[2]) continue;
        parts.push(si % 2 ? `<rect class="pt ${cls}" x="${(sx(p[0]) - 4).toFixed(1)}" y="${(sy(p[1]) - 4).toFixed(1)}" width="8" height="8"/>` : `<circle class="pt ${cls}" cx="${sx(p[0]).toFixed(1)}" cy="${sy(p[1]).toFixed(1)}" r="4.5"/>`);
        if (p[2]) parts.push(errBar(sx(p[0]), sy(p[1] + p[2]), sy(p[1] - p[2])));
      }
    });
  }
  parts.push(`<text class="lbl" x="${L + pw / 2}" y="${H - 12}" text-anchor="middle">${axisLabel(spec.x)}</text>`);
  parts.push(`<text class="lbl" transform="translate(16 ${T + ph / 2}) rotate(-90)" text-anchor="middle">${axisLabel(spec.y)}</text>`);
  const legend = series.length > 1 ? `<p class="ccl-legend">${series.map((s, si) => `<span class="${SERIES_CLASS[si % SERIES_CLASS.length]}"><i aria-hidden="true"></i>${esc(s.name)}</span>`).join('')}</p>` : '';
  const label = `${title ? `${title}: ` : ''}${isBar ? 'bar' : 'line'} graph of ${text(spec.y.label)} against ${text(spec.x.label)}${series.length > 1 ? ` for ${series.map(s => s.name).join(', ')}` : ''}. The data table follows.`;
  const anyErr = series.some(s => s.points.some(p => p[2]));
  const xHead = axisLabel(spec.x);
  const table = `<details class="ccl-chart-data"><summary>Data table</summary><div class="table-wrap" tabindex="0" role="region" aria-label="Data table"><table><thead><tr><th scope="col">${xHead}</th>${series.map(s => `<th scope="col">${esc(s.name || text(spec.y.label))}${anyErr ? ' (± error)' : ''}</th>`).join('')}</tr></thead><tbody>${
    [...new Set(series.flatMap(s => s.points.map(p => p[0])))].map(x => `<tr><th scope="row">${esc(x)}</th>${series.map(s => { const p = s.points.find(q => q[0] === x); return `<td>${p ? fmt(p[1]) + (p[2] ? ` ± ${fmt(p[2])}` : '') : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  return `<div class="ccl-chart"><svg class="ccl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${parts.join('')}</svg>${legend}${table}</div>`;
}
function errBar(x, y1, y2) {
  return `<path class="err" d="M${x.toFixed(1)} ${y1.toFixed(1)}V${y2.toFixed(1)}M${(x - 5).toFixed(1)} ${y1.toFixed(1)}h10M${(x - 5).toFixed(1)} ${y2.toFixed(1)}h10"/>`;
}
function niceStep(raw) {
  const p = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * p) return m * p;
  return 10 * p;
}

/* ------------------------------------------------------------ stimuli */

export function tableHtml(t) {
  const cap = t.caption ? `<caption>${t.caption}</caption>` : '';
  return `<table class="ccl-data">${cap}<thead><tr>${t.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((v, i) => i === 0 ? `<th scope="row">${v}</th>` : `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

/* The body of a stimulus panel, as HTML, from its authored form:
   { kind, title, text?, html? | table? | figure? | chart? | plot? | pedigree? }. Built once and
   carried in the bank, so the runtime only places it. depth is the path from
   the page to collegecalculus/ (the bank uses '' and the runtime prefixes CclBase). */
export function stimulusBody(C, s, depth = '') {
  const out = [];
  if (s.text) out.push(`<div class="ccl-stim-text">${s.text}</div>`);
  // A text passage (a policy brief, a news-style report): our own words, with its source line.
  if (s.passage) out.push(`<blockquote class="ccl-passage">${s.passage}</blockquote>${s.source ? `<p class="ccl-small ccl-passage-src">${s.source}</p>` : ''}`);
  // Wrapped here, not only by the page generator: the bank and page data carry
  // this HTML to the runtime, which places it as is.
  if (s.table) out.push(`<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(text(s.table.caption || s.title || 'Data table'))}">${tableHtml(s.table)}</div>`);
  if (s.plot) out.push(`<div class="ccl-plot-wrap">${Plot.svg(s.plot)}</div>`);
  if (s.chart) out.push(chartSvg(s.chart, s.title));
  if (s.figure && C.figures[s.figure]) out.push(`<figure class="ccl-figure">${figureImg(C, s.figure, depth)}<figcaption>${credit(C.figures[s.figure])}</figcaption></figure>`);
  if (s.pedigree) out.push(Pedigree.html(s.pedigree));
  if (s.html) out.push(`<div class="ccl-stim-html">${s.html}</div>`);
  // Where the numbers or the family come from (a case prints its own source line above).
  if (!s.passage && (s.source || s.invented)) out.push(`<p class="ccl-small ccl-stim-src">${s.source ? `Data: ${s.source}` : s.pedigree ? 'A family made up for practice.' : 'Data made up for practice.'}</p>`);
  return out.join('');
}
/* The kinds of stimulus: data (a table, chart or plot), a figure, a short case
   in words, and a pedigree drawn from its data. */
export const STIM_KIND = { quantitative: 'Data', visual: 'Figure', text: 'The case', pedigree: 'Pedigree' };
export function stimulusPanel(id, s, bodyHtml) {
  return `<section class="ccl-stim" data-stim="${esc(id)}" aria-labelledby="stim-${esc(id)}"><p class="ccl-stim-k">${STIM_KIND[s.kind] || 'The case'}</p><h3 id="stim-${esc(id)}">${s.title || ''}</h3>${bodyHtml}</section>`;
}

/* ---------------------------------------------------------- questions */

/* A question as a page or the bank carries it. unit, topic and practice are
   copied from the item itself: never inferred (spec section 1). */
export function questionForPage(q) {
  return {
    id: q.id, type: q.type, unit: q.unit, topic: q.topic, practice: q.practice, level: q.level, diff: q.diff,
    ...(q.stimulus ? { stimulus: q.stimulus } : {}), ...(q.fixed ? { fixed: true } : {}),
    q: q.q, options: q.options, correct: q.correct, numeric: q.numeric, expr: q.expr, setup: q.setup, specific: q.specific, why: q.why,
  };
}

/* A numeric key as it should be written, the same rule as CclGrade.formatKey. */
export const formatKey = N => esc(Grade.formatKey(N));
/* The question as static HTML, readable without JavaScript; ccl-questions.js
   swaps in the live version. */
export function questionHtml(q, n) {
  let opts = '', key = '';
  if (q.type === 'numeric') {
    opts = `<p class="ccl-small">${Grade.isProb(q.numeric) ? 'Type a fraction, a decimal or a percent.' : `Type a number${q.numeric.unit ? `, then its unit (${esc(q.numeric.unit)})` : ''}.`}</p>`;
    key = `<li>Answer: ${formatKey(q.numeric)}</li>`;
  } else if (q.type === 'expr') {
    opts = `<p class="ccl-small">Type an expression${q.expr.lhsHtml ? ` for ${q.expr.lhsHtml}` : ''}.</p>`;
    key = `<li>Answer: ${q.expr.lhsHtml ? `${q.expr.lhsHtml} ` : ''}${q.expr.answerHtml || esc(q.expr.answer)}</li>`;
  } else if (q.type === 'setup') {
    opts = '<p class="ccl-small">Type the setup, then the answer.</p>';
    key = `<li>Setup: ${q.setup.answerHtml || esc(q.setup.answer)}${q.setup.then ? `; answer ${formatKey(q.setup.then)}` : ''}</li>`;
  } else if (q.type === 'specific') {
    opts = '<p class="ccl-small">Fill in each blank.</p>';
    key = `<li>A complete answer: ${q.specific.model || ''}</li>`;
  } else {
    opts = `<ol class="ccl-opts">${(q.options || []).map(o => `<li>${o}</li>`).join('')}</ol>`;
    key = q.type === 'order'
      ? `<li>Correct order: ${q.options.map((o, i) => `${i + 1}. ${o}`).join(' ')}</li>`
      : (q.options || []).map((o, i) => `<li>${[].concat(q.correct).includes(i) ? '<b>Correct:</b> ' : ''}${o}: ${((q.why || {}).options || [])[i] || ''}</li>`).join('');
  }
  return `<div class="ccl-q" data-qid="${esc(q.id)}"><p class="ccl-q-stem"><span class="ccl-q-n">${n}.</span> ${q.q}</p>${opts}<details class="ccl-q-key"><summary>Show the answer</summary>${q.why && q.why.correct ? `<p>${q.why.correct}</p>` : ''}<ul>${key}</ul></details></div>`;
}

/* Consecutive items sharing a stimulus, in authored order:
   [{ stimulus: id|null, items: [...] }]. */
export function groupSets(items) {
  const out = [];
  for (const q of items) {
    const last = out[out.length - 1];
    if (q.stimulus && last && last.stimulus === q.stimulus) last.items.push(q);
    else out.push({ stimulus: q.stimulus || null, items: [q] });
  }
  return out;
}
