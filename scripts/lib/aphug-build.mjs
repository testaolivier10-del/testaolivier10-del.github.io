/* Data loading, page templates and helpers for the AP® Human Geography
   generator (scripts/build-aphug.mjs) and its content check
   (scripts/check-aphug-content.mjs).

   Forked from scripts/lib/appsych-build.mjs (docs/aphug-spec.md decision 1):
   the same head, footer, glossary markup, stimulus tables and build-time math
   (every $...$ rendered to MathML at load through aphug-mathlib.mjs; a TeX
   typo is a listed problem, C.mathProblems), data figures plotted from a
   spec (stimulus.plot, human-geography/assets/tools/hug-plot.js: line, bar,
   scatter, pyramid), maps drawn at build time from a data spec on the base
   maps (stimulus.map, hug-map.js; written as SVG files under figures/maps/),
   drawn scenes (stimulus.image), and the human-geography items: numbers
   whose key is recomputed by ApHugCalc from its recipe, "Make it specific"
   builders (concept, place, scale, cause, effect) and model builds
   (hug-model.js). No setup items: the exam has no calculator
   (docs/aphug-architecture.md describes every data format read here).

   THE MAP. loadMap() reads docs/aphug-dependency-map.json (validated in full by
   scripts/lib/aphug-map.mjs and check-aphug-map.mjs); without it, only when
   APHUG_MAP_STUB=1 (tests), the fixture scripts/test/fixtures/aphug-map-stub.json;
   otherwise there is no map and nothing is built. Its interface is deliberately
   small: { chapters, topics, concepts, practices, parts, bigIdeas, order(),
   topicById(id), chapterById(id) }, where topics is already in course order. */
import { footerLinks } from './footer-links.mjs';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSP } from './site-config.mjs';
import { Tex, Plot, Calc, Grade, HugMap, Model, mathHtml, RAW_KEYS } from './aphug-mathlib.mjs';

export const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
export const SITE = 'https://levlprep.com';
export const BASE = '/human-geography/';
export const COURSE_KEY = 'aphug';              // storage, analytics, registry: never in a URL
export const COURSE_NAME = 'AP® Human Geography';
export const COURSE_HTML = 'AP&reg; Human Geography';
export const COURSE_ID = `${SITE}${BASE}#course`;
export const DISCLAIMER = 'AP® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this site.';
export const BETA_NOTE = 'No AP® Human Geography teacher has reviewed it yet.';
/* THE COURSE IDENTITY, in one place (docs/aphug-spec.md decisions 9 and 11,
   final at launch; owner to confirm). The accent's CSS values live in
   assets/theme.css (body[data-course="aphug"], with the contrast ratios in
   its comment) and human-geography/assets/hug.css (body.hug); the ranks
   in assets/hub-progress.js TITLES.aphug. Change the rest here and rebuild. */
export const IDENTITY = {
  headline: 'from local to global.',
  // Deep ocean teal, hue 188°, between NREMT's teal (174°) and Psychology's
  // cerulean (202°); the cover is clay (#7A3310) so the hub keeps it apart
  // from Psychology's blue cover. Kept at launch (spec decision 11).
  accent: { ink: '#094953', tint: '#E1F1F4', darkInk: '#A8DEE6', darkTint: 'rgba(80,190,205,0.10)', soft: '#8CCFD9' },
  // A globe (outline, one meridian, the equator), the common globe sign, in 24-px stroke paths as every course
  // card; two parallels made it read as a ball at 24 px (launch, decision 11).
  iconPaths: '<circle cx="12" cy="12" r="9.5"/><path d="M12 2.5c-2.8 2.6-4.2 5.8-4.2 9.5s1.4 6.9 4.2 9.5c2.8-2.6 4.2-5.8 4.2-9.5S14.8 5.1 12 2.5z"/><path d="M2.5 12h19"/>',
  firstRank: 'Map Reader',
};
// THE FREE TIER, in one place (docs/aphug-spec.md decision 6): the chapters
// in FREE_UNITS ("Skills you need" and Unit 1) and the lessons FREE_TOPICS
// lists (Unit 2 topics 2.1 to 2.5). Change it here and in assets/premium.js
// COURSES.aphug.freeChapters (scripts/test/aphug-build.test.mjs compares the
// two), then rebuild. The icon paths are also the hub card's (hubHugCard in
// scripts/build-pricing.mjs).
export const FREE_UNITS = ['geo-skills', 'unit-1'];
export const FREE_TOPICS = ['population-distribution', 'distribution-consequences', 'population-composition', 'population-dynamics', 'transition-model'];
export const MAP_PATH = join(ROOT, 'docs', 'aphug-dependency-map.json');
export const STUB_PATH = join(ROOT, 'scripts', 'test', 'fixtures', 'aphug-map-stub.json');

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Plain text of authored HTML: a rendered formula becomes its plain-text
// reading (from the TeX in its annotation), a $...$ its plain text.
const mathText = s => String(s ?? '').replace(/<math\b[\s\S]*?<\/math>/g, m => {
  const a = m.match(/<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/);
  return a ? ` ${Tex.text(a[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'))} ` : ' ';
});
export const text = html => Tex.plain(mathText(html)).replace(/<\/?[A-Za-z!][^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&reg;/g, '®').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const readJson = p => JSON.parse(readFileSync(p, 'utf8'));

/* The token rule (spec decision 2): no "ap" or "aphug" token in a served path. */
export const hasApToken = s => String(s).toLowerCase().split(/[^a-z0-9]+/).some(t => /^ap(hug|micro|macro|psych|precalc|calcbc|env|stat|calc|phys|chem|bio)?$/.test(t));

/* The trademark (spec section 1, decision 3): "AP®" with the ®, as an
   adjective before a capitalized noun ("AP® Human Geography"), never plural or
   possessive. Returns problems found in a piece of authored text. */
export function trademarkProblems(s) {
  // The disclaimer is the one sentence where the mark is the subject.
  const t = String(s ?? '').replace(/&reg;/g, '®').replace(/<\/?[A-Za-z!][^>]*>/g, ' ').split(DISCLAIMER).join(' ');
  const out = [];
  for (const m of t.matchAll(/\bAP\b(®?)(\S*)/g)) {
    const [all, reg, after] = m;
    if (!reg) out.push(`"${all}": write "AP®", with the ®`);
    else if (/^(s|'s|’s)\b/.test(after) || /^(s|'s|’s)$/.test(after)) out.push(`"${all}": the mark is never plural or possessive`);
    else if (after) out.push(`"${all}": "AP®" is followed by a space and a noun ("AP® Human Geography")`);
    else {
      const next = t.slice(m.index + all.length).match(/^\s+(\S+)/);
      if (!next || !/^[A-Z]/.test(next[1])) out.push(`"AP®${next ? ' ' + next[1] : ''}": use the mark as an adjective before a capitalized noun ("AP® Human Geography")`);
    }
  }
  // The common shorthand is a nickname for the exam, not a name we can use.
  for (const m of t.matchAll(/\bAP®?\s?Hu(?:man)?\s?G(?:eo)?\b|\bAPHG\b|\bAPHuG\b/gi)) out.push(`"${m[0]}": write "AP® Human Geography", not the shorthand`);
  return out;
}

/* ------------------------------------------------------------------ map */

export function mapSource(env = process.env) {
  if (existsSync(MAP_PATH)) return MAP_PATH;
  if (env.APHUG_MAP_STUB === '1') return STUB_PATH;
  return null;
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
    if (hasApToken(c.id)) errs.push(`map: chapter id ${c.id} contains the token "ap"`);
  }
  const topicIds = new Set();
  for (const t of raw.topics) {
    if (topicIds.has(t.id)) errs.push(`map: duplicate topic ${t.id}`); topicIds.add(t.id);
    if (!chapterById.has(t.chapter)) errs.push(`map: topic ${t.id} has unknown chapter "${t.chapter}"`);
    if (hasApToken(t.id)) errs.push(`map: topic id ${t.id} contains the token "ap"`);
    if (!['concept', 'skill', 'drill'].includes(t.kind)) errs.push(`map: topic ${t.id} kind must be concept, skill or drill`);
  }
  for (const t of raw.topics) for (const k of ['after', 'before']) if (t[k] && !topicIds.has(t[k])) errs.push(`map: topic ${t.id} is placed ${k} unknown topic "${t[k]}"`);
  for (const c of raw.concepts) {
    if (!topicIds.has(c.taughtIn)) errs.push(`map: concept ${c.id} taught in unknown topic "${c.taughtIn}"`);
    c.aliases = c.aliases || []; c.dependsOn = c.dependsOn || [];
  }
  if (errs.length) throw new Error(errs.join('\n'));

  /* Course order (docs/aphug-phase0.md): unit topics in CED order, each skill
     topic right before its "before" topic or right after its "after" topic. */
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
    practices: raw.practices, parts: raw.parts, bigIdeas: raw.bigIdeas || [],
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

/* The base maps (scripts/build-aphug-basemaps.mjs): the committed files
   under human-geography/figures/base/, whatever data folder is read. */
export function loadBases(root = ROOT) {
  let d = join(root, 'human-geography', 'figures', 'base');
  if (!existsSync(d)) d = join(ROOT, 'human-geography', 'figures', 'base');
  const out = {};
  if (existsSync(d)) for (const f of readdirSync(d).filter(f => f.endsWith('.json'))) out[f.slice(0, -5)] = readJson(join(d, f));
  return out;
}

/* published: override for tests (an array of chapter ids). */
export function loadCourse(root = ROOT, { map = loadMap(), published: pubOverride, data: dataDir } = {}) {
  const data = dataDir || join(root, 'human-geography', 'data');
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
  // A skills topic also waits for the chapter of the topic it sits before or
  // after (the logs refresher publishes with Unit 5, which first needs ln).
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
  // A map stimulus's picture is figures/maps/<stimulus id>.svg (ids start with the topic).
  for (const id of Object.keys(questions)) for (const [sid, st] of Object.entries(questions[id].stimuli || {})) if (st && st.map) st.mapId = sid;
  // A free-layout model item sits on its drawing: model.figure (a figure id)
  // becomes modelFigure, the figure's markup with paths from the course root
  // (hug-questions.js and questionHtml re-root them for the page).
  for (const id of Object.keys(questions)) for (const q of questions[id].items || []) {
    if (q.type !== 'model' || !q.model || q.model.layout !== 'free') continue;
    if (!q.model.figure) mathProblems.push(`questions/${id}.json [${q.id}]: a free model needs model.figure (the drawing its places sit on)`);
    else if (!figures[q.model.figure]) mathProblems.push(`questions/${id}.json [${q.id}]: model.figure "${q.model.figure}" is not in data/figures`);
    // No Enlarge here: the enlarged copy would lose the numbered badges.
    else q.modelFigure = figureImg({ figures }, q.model.figure, '').replace(/<button type="button" class="hug-fig-zoom"[\s\S]*?<\/button>/, '');
  }
  for (const id of Object.keys(glossary)) glossary[id] = R(glossary[id], `glossary/${glossary[id]._file}`);
  for (const id of Object.keys(frq)) {
    frq[id] = R(frq[id], `frq/${id}.json`);
    for (const p of frq[id].parts || []) if (p.check) {
      try { p.check = prepareFrqCheck(p.check, `part (${p.label}) check`); } catch (e) { mathProblems.push(`frq/${id}.json: ${e.message}`); }
    }
  }
  return {
    map, data, lessons, notes, questions, glossary, figures, frq, published, built, mathProblems, raw, bases: loadBases(root), maps: new Map(),
    pages: readOpt('pages.json', { apps: [], tools: [] }),
    descriptions: readOpt('descriptions.json', {}),
  };
}

/* Every string with a $ rendered to MathML (strict), except keys and
   expressions in the student syntax (RAW_KEYS) and plot specs, which
   hug-plot.js reads itself. onError(msg) hears about a TeX typo. */
const SKIP_TREE = new Set(['plot', 'chart', 'field', 'map', 'model']);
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

/* A numeric key recomputed from its recipe (docs/aphug-architecture.md,
   "numeric"): from = { fn, args, pick? }, where fn names an ApHugCalc
   function (FROM_FNS), args its arguments (an argument may be a recipe) and
   pick the path into an object result ("value" of a chain). Returns the
   number, or throws. */
export const FROM_FNS = Calc.FNS.slice();
export function fromValue(from) {
  if (!from || !FROM_FNS.includes(from.fn)) throw new Error(`from.fn must be one of ${FROM_FNS.join(', ')}`);
  return Calc.evaluate(from);
}

/* A "Make it specific" builder's slots (spec section 7, rule 4): authored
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
  else throw new Error(`${where}: check type must be numeric`);
  return out;
}

/* What the runtime needs beyond what was authored: numeric keys recomputed
   from their recipes (`from`) and "Make it specific" slots. A key that disagrees with its recipe, or
   does not parse, is a listed problem. */
export function prepareBank(bank, topicId, problems = []) {
  for (const q of (bank && bank.items) || []) {
    try {
      if (q.type === 'numeric' && q.numeric) prepareNumeric(q.numeric, 'numeric');
      if (q.type === 'specific' && q.specific) q.specific.slots = specificSlots(q.specific);
      if (q.type === 'model') { const pr = Model.check(q.model); if (pr.length) throw new Error(`model: ${pr.join('; ')}`); }
    } catch (e) { problems.push(`questions/${topicId}.json [${q.id}]: ${e.message}`); }
  }
  return bank;
}

/* Free lessons (structured data and the runtime gate agree on this): the
   chapters in FREE_UNITS, the lessons in FREE_TOPICS and every "Skills you
   need" topic. */
export function isFreeTopic(map, t) {
  const ch = map.chapterById(t.chapter);
  if (FREE_UNITS.includes(t.chapter) || FREE_TOPICS.includes(t.id)) return true;
  return !!(ch && ch.part !== 'course');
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
/* Meta descriptions never carry the mark (spec decision 3). */
export const stripMark = s => String(s).replace(/\bAP®?\s*/g, '').replace(/\s+/g, ' ').trim();

export const NOINDEX = '<meta name="robots" content="noindex, follow">';

/* depth: '' for pages in human-geography/, '../' one folder down. */
export function head({ title, desc, path, depth, ogType = 'article', jsonld, meta = '', noindex = false, book = false }) {
  const url = `${SITE}${BASE}${path}`;
  const up = depth + '../';
  desc = stripMark(desc);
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
` : ''}<link rel="stylesheet" href="${depth}assets/hug.css">
<link rel="stylesheet" href="${up}assets/fonts/fonts.css">
<!-- levlprep-structured-data -->
<script type="application/ld+json">
${JSON.stringify(jsonld, null, 2)}
</script>
</head>`;
}

/* The scripts every course page ends with. premium loads the site's Premium
   module first on pages with a Premium surface; ApHugCore does without it. */
export function tail({ depth, section, extra = [], premium = false, site = [] }) {
  const s = src => `<script src="${depth}assets/${src}" defer></script>`;
  return [
    ...['report-question.js', ...site].map(f => `<script src="${depth}../assets/${f}" defer></script>`),
    ...(premium ? [`<script src="${depth}../assets/premium.js" defer></script>`] : []),
    `<script>window.ApHugSection = '${section}'; window.ApHugBase = '${depth}';</script>`,
    s('hug-curriculum.js'), s('hug-core.js'), s('hug-nav.js'),
    `<script src="${depth}../assets/course/glossary-tip.js" data-glossary="${depth}assets/glossary.json" data-course-root="${depth}" defer></script>`,
    // The question engine needs the expression parser and the math renderer.
    ...extra.flatMap(f => f === 'hug-questions.js' ? ['hug-math.js', 'hug-calc.js', 'hug-grade.js', 'hug-model.js', f] : [f]).map(s),
  ].join('\n');
}

export function crumbs(items) {
  return { '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) };
}
export const orgCrumbs = extra => [{ name: 'LevlPrep', url: `${SITE}/` }, { name: COURSE_NAME, url: `${SITE}${BASE}` }, ...extra];
export function crumbNav(items) {
  return `<nav class="hug-crumb hug-nav-ref" aria-label="Breadcrumb">${items.map((it, i) =>
    i === items.length - 1 ? `<span aria-current="page">${esc(it.name)}</span>`
      : `<a href="${it.href}">${esc(it.name)}</a> <span aria-hidden="true">&rsaquo;</span>`).join(' ')}</nav>`;
}

/* Beta until an AP® Human Geography teacher signs off (docs/aphug-needs-author.md,
   teacher-review). hug-nav-ref: a label, not teaching. */
/* The Beta label is gone (Olivier, 2026-10-26); the export stays so the pages that place it need no change. */
export const BETA_PILL = '';

/* "Report a problem" for a page, through the site dialog (assets/report-question.js). */
export const reportButton = (pageId) => `<button type="button" class="report-btn" data-report-kind="page" data-report-course="${COURSE_KEY}" data-report-question="${esc(pageId)}">Report a problem</button>`;

/* Every page: the Beta note, the trademark disclaimer and Report a problem
   (spec section 1, "Quality" and "Trademark"; site rules aphug-trademark and
   aphug-beta-and-report). */
export function footer(depth, pageId) {
  return `<footer class="hug-foot xshell">
  <p class="hug-accuracy-note">${BETA_PILL} Made by <a href="${depth}../about.html">Olivier Testa</a>, an EMT and pre-med student at UC San Diego. It follows the published course framework and open textbooks, listed on the <a href="${depth}../sources.html">Sources</a> page. Spot a mistake? <span class="hug-nav-ref">${reportButton(pageId)}</span></p>
  <p class="hug-disclaimer">${esc(DISCLAIMER)}</p>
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

/* Figures: our own SVGs, or a public-domain image with its source (NOAA,
   USGS, NASA, EPA work is public domain). No OpenStax material in this
   course (docs/aphug-spec.md decision 4). */
export const ALLOWED_LICENSES = ['Public domain', 'LevlPrep original'];
const LICENSE_URL = { 'Public domain': 'https://creativecommons.org/publicdomain/mark/1.0/' };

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
  const maskHtml = masks ? labels.map(l => `<button type="button" class="hug-mask" data-label="${esc(l.id)}" aria-label="Hidden label: ${esc(l.name)}. Select to reveal." style="left:${pct(l.box[0], W)};top:${pct(l.box[1], H)};width:${pct(l.box[2], W)};height:${pct(l.box[3], H)}"><span>${esc(l.name)}</span></button>`).join('') : '';
  // Enlarge (hug-nav.js): on a phone a 720 px drawing shrinks its 15 px words
  // to about 6 px, so a figure without masks opens full size in a dialog
  // (tap the drawing or the button; the button shows on narrow screens).
  const zoom = maskHtml ? '' : '<button type="button" class="hug-fig-zoom" data-zoom>Enlarge<span class="sr-only"> the figure</span></button>';
  return `<div class="hug-figimg${maskHtml ? ' has-masks' : ''}" data-fig="${esc(figId)}"><img src="${depth}figures/${figId}.${f.ext || 'svg'}" alt="${esc(f.alt)}" width="${W}" height="${H}" loading="lazy" decoding="async">${maskHtml}${zoom}</div>`;
}
export const credit = (f, opts) => { const a = attribution(f, opts); return a.html ? `<span class="hug-credit">${a.html}</span>` : ''; };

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
    return `<figure${rest} class="hug-figure">${body}<figcaption><b>Figure ${n}.</b> ${cap}${cr}</figcaption></figure>`;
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
  const legend = series.length > 1 ? `<p class="hug-legend">${series.map((s, si) => `<span class="${SERIES_CLASS[si % SERIES_CLASS.length]}"><i aria-hidden="true"></i>${esc(s.name)}</span>`).join('')}</p>` : '';
  const label = `${title ? `${title}: ` : ''}${isBar ? 'bar' : 'line'} graph of ${text(spec.y.label)} against ${text(spec.x.label)}${series.length > 1 ? ` for ${series.map(s => s.name).join(', ')}` : ''}. The data table follows.`;
  const anyErr = series.some(s => s.points.some(p => p[2]));
  const xHead = axisLabel(spec.x);
  const table = `<details class="hug-chart-data"><summary>Data table</summary><div class="table-wrap" tabindex="0" role="region" aria-label="Data table"><table><thead><tr><th scope="col">${xHead}</th>${series.map(s => `<th scope="col">${esc(s.name || text(spec.y.label))}${anyErr ? ' (± error)' : ''}</th>`).join('')}</tr></thead><tbody>${
    [...new Set(series.flatMap(s => s.points.map(p => p[0])))].map(x => `<tr><th scope="row">${esc(x)}</th>${series.map(s => { const p = s.points.find(q => q[0] === x); return `<td>${p ? fmt(p[1]) + (p[2] ? ` ± ${fmt(p[2])}` : '') : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  return `<div class="hug-chart"><svg class="hug-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${parts.join('')}</svg>${legend}${table}</div>`;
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
  return `<table class="hug-data">${cap}<thead><tr>${t.cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((v, i) => i === 0 ? `<th scope="row">${v}</th>` : `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

/* The body of a stimulus panel, as HTML, from its authored form:
   { kind, title, text?, html? | table? | figure? | chart? }. Built once and
   carried in the bank, so the runtime only places it. depth is the path from
   the page to human-geography/ (the bank uses '' and the runtime prefixes ApHugBase). */
export function stimulusBody(C, s, depth = '') {
  const out = [];
  if (s.text) out.push(`<div class="hug-stim-text">${s.text}</div>`);
  // Wrapped here, not only by the page generator: the bank and page data carry
  // this HTML to the runtime, which places it as is.
  if (s.table) out.push(`<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(text(s.table.caption || s.title || 'Data table'))}">${tableHtml(s.table)}</div>`);
  if (s.plot) out.push(`<div class="hug-plot-wrap">${Plot.svg(s.plot)}</div>`);
  if (s.chart) out.push(chartSvg(s.chart, s.title));
  if (s.map) out.push(mapHtml(C, s, depth));
  if (s.image) out.push(imageHtml(C, s.image, depth));
  if (s.figure && C.figures[s.figure]) out.push(`<figure class="hug-figure">${figureImg(C, s.figure, depth)}<figcaption>${credit(C.figures[s.figure])}</figcaption></figure>`);
  if (s.html) out.push(`<div class="hug-stim-html">${s.html}</div>`);
  // Every real figure carries a dated source; invented data says so (accuracy-risks.md rule 1).
  if (!s.map && (s.table || s.plot || s.chart)) out.push(s.source ? `<p class="hug-small hug-src">Source: ${esc(s.source)}.</p>` : s.invented ? '<p class="hug-small hug-src">Invented data for practice.</p>' : '');
  return out.join('');
}
/* A map stimulus (hug-map.js): the picture is an SVG file the build writes
   under figures/maps/<s.mapId>.svg (C.maps collects them); marks, isoline
   values and the legend are HTML at the page's own size, and every map on
   real outlines carries the border note. */
export function mapHtml(C, s, depth = '') {
  const spec = s.map, base = C.bases[spec.base];
  const pr = HugMap.check(spec, base);
  if (pr.length) throw new Error(`map ${s.mapId || s.title || ''}: ${pr.join('; ')}`);
  const id = s.mapId || `map-${C.maps.size + 1}`;
  C.maps.set(id, HugMap.svg(spec, base));
  const over = HugMap.overlay(spec, base).filter(o => o.x != null)
    .map(o => `<span class="hug-map-${o.kind}${o.low ? ' is-low' : ''}" style="left:${o.x}%;top:${o.y}%">${esc(o.text)}</span>`).join('');
  const src = spec.invented ? 'Invented data for practice.' : spec.source ? `Source: ${esc(spec.source)}.` : '';
  return `<figure class="hug-map" data-render="${esc(spec.render)}"><div class="hug-map-pic"><img src="${depth}figures/maps/${esc(id)}.svg" alt="${esc(spec.label)}" width="${base.width}" height="${base.height}" loading="lazy" decoding="async">${over ? `<div class="hug-map-over" aria-hidden="true">${over}</div>` : ''}</div>${HugMap.legendHtml(spec, base)}<figcaption class="hug-small">${src ? `<span class="hug-src">${src}</span> ` : ''}<span class="hug-border-note">${esc(HugMap.note(base))}</span>${base.invented ? '' : ' <span class="hug-base-src">Base map: Natural Earth.</span>'} <a class="hug-map-big" href="${depth}figures/maps/${esc(id)}.svg" target="_blank" rel="noopener">Open the map full size</a></figcaption></figure>`;
}
/* A drawn scene (no photos): a figure from data/figures (a LevlPrep original
   SVG), or, until it is drawn, a placeholder box that carries its alt text. */
export function imageHtml(C, im, depth = '') {
  if (im.figure && C.figures[im.figure]) return `<figure class="hug-figure hug-scene">${figureImg(C, im.figure, depth)}${im.caption ? `<figcaption>${im.caption}</figcaption>` : ''}</figure>`;
  return `<figure class="hug-scene is-placeholder" role="img" aria-label="${esc(im.alt || '')}"><p class="hug-scene-ph"><b>Scene to be drawn.</b> ${esc(im.alt || '')}</p>${im.caption ? `<figcaption>${im.caption}</figcaption>` : ''}</figure>`;
}
/* The kinds of multiple-choice set (framework.md section 5): a map, data (a
   table, chart or population pyramid), an image (a drawn scene or
   landscape) and a text passage. */
export const STIM_KIND = { map: 'Map', data: 'Data', image: 'Image', text: 'Text' };
export function stimulusPanel(id, s, bodyHtml) {
  return `<section class="hug-stim" data-stim="${esc(id)}" aria-labelledby="stim-${esc(id)}"><p class="hug-stim-k">${STIM_KIND[s.kind] || 'Stimulus'}</p><h3 id="stim-${esc(id)}">${s.title || ''}</h3>${bodyHtml}</section>`;
}

/* ---------------------------------------------------------- questions */

/* A question as a page or the bank carries it. unit, topic and practice are
   copied from the item itself: never inferred (spec section 1). */
export function questionForPage(q) {
  return {
    id: q.id, type: q.type, unit: q.unit, topic: q.topic, practice: q.practice, level: q.level, diff: q.diff,
    ...(q.stimulus ? { stimulus: q.stimulus } : {}), ...(q.fixed ? { fixed: true } : {}),
    q: q.q, options: q.options, correct: q.correct, numeric: q.numeric, specific: q.specific, model: q.model, why: q.why,
    ...(q.modelFigure ? { modelFigure: q.modelFigure } : {}),
  };
}

/* A numeric key as it should be written, the same rule as ApHugGrade.formatKey. */
export const formatKey = N => esc(Grade.formatKey(N));
/* The question as static HTML, readable without JavaScript; hug-questions.js
   swaps in the live version. */
export function questionHtml(q, n, depth = '') {
  let opts = '', key = '';
  if (q.type === 'numeric') {
    const u = q.numeric.unit ? ` (${esc(q.numeric.unit)})` : '';
    opts = `<p class="hug-small">Type a number${u}. No calculator needed: work it out by hand, as on the exam.</p>`;
    key = `<li>Answer: ${formatKey(q.numeric)}</li>`;
  } else if (q.type === 'model') {
    opts = Model.html(q.model, `mdl-${esc(q.id)}`, q.modelFigure ? q.modelFigure.replace(/(src|href)="figures\//g, `$1="${depth}figures/`) : '');
    key = q.model.slots.map((sl, i) => `<li>${esc(Model.slotName(q.model, i))}: ${Model.pieceText(q.model, q.model.key[sl.id])}</li>`).join('');
  } else if (q.type === 'specific') {
    opts = '<p class="hug-small">Build the answer part by part, then write it in your own words.</p>';
    key = `<li>An answer that earns the point: ${q.specific.model || ''}</li>`;
  } else {
    opts = `<ol class="hug-opts">${(q.options || []).map(o => `<li>${o}</li>`).join('')}</ol>`;
    key = q.type === 'order'
      ? `<li>Correct order: ${q.options.map((o, i) => `${i + 1}. ${o}`).join(' ')}</li>`
      : (q.options || []).map((o, i) => `<li>${[].concat(q.correct).includes(i) ? '<b>Correct:</b> ' : ''}${o}: ${((q.why || {}).options || [])[i] || ''}</li>`).join('');
  }
  return `<div class="hug-q" data-qid="${esc(q.id)}"><p class="hug-q-stem"><span class="hug-q-n">${n}.</span> ${q.q}</p>${opts}<details class="hug-q-key"><summary>Show the answer</summary>${q.why && q.why.correct ? `<p>${q.why.correct}</p>` : ''}<ul>${key}</ul></details></div>`;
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
