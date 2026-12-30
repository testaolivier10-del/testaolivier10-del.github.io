/* The Calculus content check: every authored file under collegecalculus/data/ against
   the formats in docs/collegecalculus-architecture.md and the rules in
   docs/collegecalculus-authoring-guide.md. Forked from check-apenv-content.mjs.
   Math in the course's TeX subset (every $...$ must render), four-option
   multiple choice, skills 1 to 6; numeric items whose key is recomputed by
   CclCalc from its recipe (`from`) and every authored mistake graded wrong;
   setup items graded by value; "specific" items (slots graded exactly);
   sets of four kinds (quantitative, visual, text, pedigree); pedigrees
   checked and drawn by CclPedigree; about half the items problems; written
   problems of 6 to 10 points; invented data labelled as invented, real data
   naming its source; pre-registered tools.

     node scripts/check-collegecalculus-content.mjs                every topic with content
     node scripts/check-collegecalculus-content.mjs --topic <id>   one topic (for authors); the tool
                                                         validators run only in a full run
     node scripts/check-collegecalculus-content.mjs --tools        with --topic: run them too
     node scripts/check-collegecalculus-content.mjs --check        exit 1 on a failure in a
                                                         PUBLISHED chapter; the rest print
     COLLEGECALCULUS_DATA=<dir>                                    check another data folder (tests)

   Per topic: lesson, notes, question file (items and stimuli), glossary, the
   ordering rule (no term taught by a later topic, outside a declared preview
   box). Across the bank: the test-wise balance rules (A&P decision 79, via
   scripts/site-rules/anp-test-wise.mjs's limits), near-duplicates across topics
   (A&P decision 78), unique ids. Also every written problem, every figure's license, and
   no leftover AP® wording in anything authored.

   The map comes from the same loader as the generator (scripts/lib/collegecalculus-build.mjs):
   docs/collegecalculus-dependency-map.json, else the test fixture when COLLEGECALCULUS_MAP_STUB=1.
   With no map, formats are still checked, but nothing counts as published. */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, loadMap, ALLOWED_LICENSES, fromValue, specificSlots } from './lib/collegecalculus-build.mjs';
import { scanPage } from './lib/collegecalculus-map.mjs';
import { Cas, Expr, Tex, Plot, Grade, Pedigree, isProblem } from './lib/collegecalculus-mathlib.mjs';

const DATA = process.env.COLLEGECALCULUS_DATA || join(ROOT, 'collegecalculus', 'data');
const FIGDIR = process.env.COLLEGECALCULUS_DATA ? join(DATA, '..', 'collegecalculus-figures') : join(ROOT, 'collegecalculus', 'figures');
const args = process.argv.slice(2);
const only = args.includes('--topic') ? args[args.indexOf('--topic') + 1] : null;
const readJson = p => JSON.parse(readFileSync(p, 'utf8'));
const exists = p => existsSync(p);
const strip = s => String(s ?? '').replace(/<[^>]+>/g, ' ');

export const TYPES = ['single', 'multi', 'numeric', 'expr', 'setup', 'specific', 'order'];
export const LEVELS = ['recall', 'apply', 'analyze'];
// A set's shared material: data, a picture, a passage or a family tree.
export const STIM_KINDS = ['quantitative', 'visual', 'text', 'pedigree'];
// A written problem is worth 6 to 10 points, one rubric line each.
export const FRQ_TYPES = ['problem'], FRQ_POINTS = [6, 10];
export const MCQ_OPTIONS = 4;
// Words that belong to the AP® courses this engine was forked from.
export function apWords(t) {
  const m = String(t ?? '').match(/\bAP(?:®|\b)(?! ?site)|College Board|free[- ]response|\bUnit \d+\b/);
  return m ? [`"${m[0]}" is an AP® course's word; this is a college course (chapter, written problem)`] : [];
}
/* Every $...$ in a piece of text renders in the course's TeX subset. */
export function mathProblems(t) { return Tex.check(String(t ?? '')); }
const RAW = new Set(['lhs', 'domain', 'answer', 'expr', 'id', 'topic', 'unit', 'units', 'type', 'kind', 'stimulus', 'figure', 'practice', 'level', 'answerTex', 'set', 'mode', 'forbid', 'bind', 'mustUse', 'mustNotUse', 'from', 'source', 'sex', 'mode', 'carrierMark', 'parents', 'partners']);
const allStrings = v => typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(allStrings)
  : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => k === 'plot' || k === 'chart' || (RAW.has(k) && typeof x !== 'object') ? [] : allStrings(x)) : [];
export const MIN_ITEMS = 15, MIN_HIGHER = 0.6, MIN_PROBLEMS = 0.5, MIN_IN_SETS = 0.4, SET_MIN = 3, SET_MAX = 5, LONGEST_MAX = 0.4;
// An explanation never names an option by letter or position: options are shuffled.
/* Alleles are letters too: an italic symbol (<i>A</i> and <i>B</i>) is never an option letter. */
const noGenes = t => strip(String(t ?? '').replace(/<(i|em)\b[^>]*>[\s\S]*?<\/\1>/g, ' allele '));
export const POS_RE = /\b[Oo]ptions?\s+(one|two|three|four|five|[1-6]|[A-F])\b|\b(first|second|third|fourth|fifth|last|above|below)\s+(option|choice|answer)\b|\b(choice|answer)\s+[A-F]\b|\(\s*[A-E]\s*\)|\b[A-E]\s+(and|or)\s+[A-E]\b|\bthe (other )?(options|choices) above\b/;

/* The test-wise limits A&P holds its bank to (site rule anp-test-wise),
   scaled for a bank that is still small: the count-based minimums apply once
   there are enough items for them to mean anything. */
export const TEST_WISE = { multiShare: 0.5, multiMaxFraction: 2 / 3, singleKeyShare: 0.2, singleKeyFrom: 5, distractorAbsolutes: 0.024 };
const ABS = /\b(always|never|only|all|none|every|completely|entirely|must|cannot)\b/i;
const hasAbs = s => ABS.test(strip(s).replace(/all-or-none/gi, ''));
export function testWise(items) {
  const errs = [];
  const multis = items.filter(q => q.type === 'multi' && Array.isArray(q.correct));
  let opts = 0, keys = 0, single = 0;
  for (const q of multis) {
    opts += q.options.length; keys += q.correct.length;
    if (q.correct.length === 1) single++;
    if (q.correct.length / q.options.length > TEST_WISE.multiMaxFraction + 1e-9) errs.push(`${q.id}: ${q.correct.length} of ${q.options.length} select-all options are correct (at most two thirds)`);
  }
  if (opts && keys / opts > TEST_WISE.multiShare + 1e-9) errs.push(`select-all items: ${(100 * keys / opts).toFixed(1)}% of options are correct (limit 50%)`);
  if (multis.length >= TEST_WISE.singleKeyFrom && single / multis.length < TEST_WISE.singleKeyShare) errs.push(`select-all items with one correct option: ${single} of ${multis.length} (at least 20%)`);
  let d = 0, dAbs = 0, k = 0, kAbs = 0;
  for (const q of items.filter(x => x.options && (x.type === 'single' || x.type === 'multi'))) {
    const key = [].concat(q.correct);
    q.options.forEach((o, i) => { if (key.includes(i)) { k++; if (hasAbs(o)) kAbs++; } else { d++; if (hasAbs(o)) dAbs++; } });
  }
  if (d && dAbs / d > TEST_WISE.distractorAbsolutes) errs.push(`distractors with absolute words (always, never, only...): ${(100 * dAbs / d).toFixed(1)}% (limit 2.4%)`);
  if (d && k && dAbs / d > kAbs / k) errs.push(`absolute words are more common in distractors (${(100 * dAbs / d).toFixed(1)}%) than in keys (${(100 * kAbs / k).toFixed(1)}%)`);
  return errs;
}

/* Near-duplicates across topics: 75% shared content words (A&P decision 78). Each $...$ span counts as
   one word, so "$y = x^2$" and "$x = y^2$" differ, and a set item counts its stimulus title too (`ctx`,
   added by the main loop): "find the volume when $R$ is revolved about the $x$-axis" is a different
   question for each region $R$. */
const STOP = new Set('the a an of to in and or is are which what that this does with for from by on as at it its be most best your you their than into when why how'.split(' '));
function words(t) {
  const math = [];
  const prose = strip(t).replace(/\$([^$]+)\$/g, (_, m) => { math.push('m:' + m.replace(/\s+/g, '')); return ' '; });
  return [...math, ...prose.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(x => x && !STOP.has(x))];
}
export function duplicates(items) {
  const all = items.map(q => {
    const t = [q.ctx || '', q.q, ...(q.options || []), ...(q.variables || []).map(v => v.name)].join(' ');
    return { topic: q.topic, id: q.id, w: [...new Set(words(t))] };
  });
  const errs = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j];
    if (a.topic === b.topic) continue;
    const bw = new Set(b.w); const inter = a.w.filter(x => bw.has(x)).length;
    if (inter / (a.w.length + b.w.length - inter) >= 0.75) errs.push(`${a.id} and ${b.id} are near-duplicates across topics; vary or drop one`);
  }
  return errs;
}

/* Per topic: the correct option is strictly the longest at most 40% of the time. */
export function lengthTell(items) {
  const singles = items.filter(q => q.type === 'single' && (q.options || []).length >= 3 && Number.isInteger(q.correct));
  if (singles.length < 5) return null;
  const longest = singles.filter(q => { const L = q.options.map(o => strip(o).trim().length); return L[q.correct] > Math.max(...L.filter((_, i) => i !== q.correct)); }).length;
  return longest / singles.length > LONGEST_MAX + 1e-9 ? `the correct option is the longest in ${longest} of ${singles.length} single-answer items (at most 40%): even out the option lengths` : null;
}

function checkStimulus(sid, s, figures, err) {
  const w = `stimulus ${sid}`;
  if (!STIM_KINDS.includes(s.kind)) err(`${w}: kind must be ${STIM_KINDS.join(', ')}`);
  if (!s.title) err(`${w}: title missing`);
  if (!s.html && !s.table && !s.figure && !s.chart && !s.plot && !s.passage && !s.pedigree) err(`${w}: needs a table, plot, chart, figure, passage, pedigree or html`);
  // A family tree is drawn from its people (collegecalculus/assets/tools/ccl-pedigree.js).
  if (s.kind === 'pedigree' && !s.pedigree) err(`${w}: a pedigree set has a "pedigree" (the family's data)`);
  if (s.pedigree) { for (const m of Pedigree.check(s.pedigree)) err(`${w}: pedigree: ${m}`); }
  // A graph is drawn from the numbers it claims to show: a plot spec, drawn
  // by collegecalculus/assets/tools/ccl-plot.js at build time.
  if (s.plot) { try { Plot.svg(s.plot); } catch (e) { err(`${w}: plot: ${e.message}`); } }
  if (s.set !== undefined) err(`${w}: "set" is not used; the stimulus kind is the set kind`);
  for (const p of allStrings({ title: s.title, text: s.text, html: s.html, table: s.table, passage: s.passage })) for (const m of mathProblems(p)) err(`${w}: math: ${m}`);
  if (s.table) {
    const t = s.table;
    if (!Array.isArray(t.cols) || !Array.isArray(t.rows) || !t.rows.length) err(`${w}: table needs cols and rows`);
    else for (const [i, r] of t.rows.entries()) if (!Array.isArray(r) || r.length !== t.cols.length) err(`${w}: table row ${i + 1} has ${r.length} cells for ${t.cols.length} columns`);
    if (!t.caption) err(`${w}: table needs a caption`);
  }
  if (s.chart) {
    const c = s.chart;
    if (!['line', 'bar'].includes(c.type)) err(`${w}: chart type must be line or bar`);
    if (!c.x || !c.x.label || !c.y || !c.y.label) err(`${w}: chart axes need labels`);
    for (const se of c.series || []) for (const p of se.points || []) if (!Array.isArray(p) || typeof p[1] !== 'number' || (c.type === 'line' && typeof p[0] !== 'number')) err(`${w}: chart point ${JSON.stringify(p)} is not [x, y, err?]`);
    if (!(c.series || []).length) err(`${w}: chart has no series`);
  }
  if (s.figure && !figures[s.figure]) err(`${w}: unknown figure "${s.figure}"`);
  if (s.kind === 'quantitative' && !s.table && !s.plot && !s.chart && !s.figure) err(`${w}: a quantitative set shows its data: a table, a plot spec (preferred), a chart or a figure`);
  if (s.kind === 'text' && !s.passage) err(`${w}: a text set has a passage (our own words, its source line in "source")`);
  // A diagram (a model, a map, a cycle) is a picture with a text alternative:
  // a registered figure, or our own inline SVG with role="img" and a label.
  if (s.kind === 'visual' && !s.figure && !s.plot && !/<svg/.test(s.html || '')) err(`${w}: a visual set needs a figure, a plot or an inline SVG`);
  if (/<svg/.test(s.html || '') && !(/role="img"/.test(s.html) && /aria-label="[^"]{20,}"/.test(s.html))) err(`${w}: the SVG needs role="img" and an aria-label (20+ characters) that says what it shows`);
  // Numbers and families are invented (and say so) or name their source (Mendel 1866).
  const hasData = !!(s.table || s.plot || s.chart || s.pedigree);
  if (hasData && !s.invented && !s.source) err(`${w}: data needs "invented": true (shown as invented for practice) or a "source" naming where it was published`);
  if (hasData && s.invented && s.source) err(`${w}: data is either invented or sourced, not both`);
  if (s.kind === 'text' && !s.source) err(`${w}: a passage has a "source" line: the document it summarizes, or "Invented passage for practice"`);
}

/* A numeric item's key (docs/collegecalculus-architecture.md, "numeric"): the key
   recomputed from its recipe when it has one (`from`, through CclCalc: a
   typed key that disagrees fails; every calculated key must have one), its
   unit readable, and the authored slips (a value or a recipe), each graded
   wrong by CclGrade. Returns problems. */
export function numericProblems(N, { needRecipe = true } = {}) {
  const out = [], bad = m => out.push(m);
  let A = N.answer;
  if (N.from !== undefined) {
    try { const v = fromValue(N.from); if (typeof A === 'number' && Math.abs(A - v) > Grade.tolerance({ ...N, answer: v }) / 10 + 1e-12) bad(`numeric.answer ${A} disagrees with its recipe: ${N.from.fn} gives ${v}`); A = v; }
    catch (e) { bad(`numeric.from: ${e.message}`); return out; }
  } else if (needRecipe) { bad('numeric.from is required: every calculated key is a recipe CclCalc recomputes'); if (typeof A !== 'number') return out; }
  else if (typeof A !== 'number' || !Number.isFinite(A)) { bad('numeric.answer must be a number'); return out; }
  if (N.tol !== undefined && !(N.tol >= 0)) bad('numeric.tol must be a number at least 0');
  if (N.rel !== undefined && !(N.rel >= 0 && N.rel < 0.2)) bad('numeric.rel must be between 0 and 0.2');
  if (N.unit !== undefined && typeof N.unit !== 'string') bad('numeric.unit must be a string');
  if (N.unit && !Grade.normUnit(N.unit)) bad(`numeric.unit "${N.unit}" cannot be read`);
  if (N.prob !== undefined && typeof N.prob !== 'boolean') bad('numeric.prob is true or false');
  for (const k of ['kind', 'sigfigs', 'alts', 'accept', 'alpha']) if (N[k] !== undefined) bad(`numeric.${k} is not used in collegecalculus`);
  const key = { ...N, answer: A };
  if (!Grade.numeric(key, { value: String(A), unit: N.unit || '' }).correct) bad('the key itself is not graded right by CclGrade.numeric');
  for (const u of N.units || []) if (!Grade.numeric(key, { value: String(A), unit: u }).correct) bad(`the accepted unit "${u}" is not graded right`);
  for (const [i, mk] of (N.mistakes || []).entries()) {
    let v = mk.value;
    if (mk.from) { try { v = fromValue(mk.from); } catch (e) { bad(`numeric.mistakes[${i}].from: ${e.message}`); continue; } }
    if (typeof v !== 'number' || !Number.isFinite(v)) { bad(`numeric.mistakes[${i}] needs a value or a from recipe (the slip, computed)`); continue; }
    const g = Grade.numeric({ ...key, mistakes: (N.mistakes || []).map(m => m.from ? { ...m, value: fromValue(m.from) } : m) }, { value: String(v), unit: N.unit || '' });
    if (g.correct || g.parts.value) bad(`numeric.mistakes[${i}] (${v}) is within the tolerance of the key, so it is graded right and its feedback never shows`);
    else if (!g.mistake || Math.abs(g.mistake.value - v) > 1e-9 * Math.max(1, Math.abs(v))) bad(`numeric.mistakes[${i}] (${v}) is matched by an earlier mistake`);
    if (!mk.why || strip(mk.why).trim().length < 20) bad(`numeric.mistakes[${i}] needs a "why" that names the slip and how to fix it`);
  }
  if (N.mistakes !== undefined && !Array.isArray(N.mistakes)) bad('numeric.mistakes must be a list');
  return out;
}

/* A typed expression: the key parses, is defined on its domain, and no authored mistake is graded right. */
export const EXPR_MODES = ['exact', 'constant'];
export function exprProblems(E) {
  const out = [], bad = m => out.push(m);
  if (!E || typeof E !== 'object') { bad('expr item needs an "expr" object'); return out; }
  const vars = E.vars || ['x'];
  if (!Array.isArray(vars) || !vars.length || vars.some(v => !/^([a-zA-Z]|theta)$/.test(v) || v === 'e' || v === 'C')) bad('expr.vars must be single letters other than e and C (or theta)');
  if (E.mode !== undefined && !EXPR_MODES.includes(E.mode)) bad(`expr.mode must be ${EXPR_MODES.join(' or ')}`);
  if (E.needC !== undefined && typeof E.needC !== 'boolean') bad('expr.needC must be true or false');
  const dom = E.domain;
  const okDom = d => Array.isArray(d) && d.length === 2 && d.every(Number.isFinite) && d[0] < d[1];
  if (dom !== undefined && !(okDom(dom) || (dom && typeof dom === 'object' && vars.every(v => okDom(dom[v]))))) bad('expr.domain must be [a, b] or { var: [a, b] } with a < b');
  if (typeof E.answer !== 'string' || !E.answer.trim()) { bad('expr.answer must be the key as a string in the student syntax ("2x*cos(x^2)")'); return out; }
  const r = Cas.read(E.answer, { vars });
  if (!r.ok) { bad(`expr.answer "${E.answer}" does not parse: ${r.error}`); return out; }
  const self = Cas.compare(E.answer, E.answer, { vars, domain: dom, mode: 'exact', seed: E.seed });
  if (self.tooFew || self.used < 30) bad(`expr.answer is a real number at only ${self.used} of 40 sample points of its domain; choose a domain where it is defined`);
  if (E.lhs !== undefined) { try { Tex.render(E.lhs, { strict: true }); } catch (e) { bad(`expr.lhs: ${e.message}`); } }
  if (E.answerTex !== undefined) { try { Tex.render(E.answerTex, { strict: true }); } catch (e) { bad(`expr.answerTex: ${e.message}`); } }
  for (const [i, m] of (E.mistakes || []).entries()) {
    const mr = Cas.read(String(m.expr || ''), { vars, allowC: E.mode === 'constant' });
    if (!mr.ok) { bad(`expr.mistakes[${i}].expr does not parse: ${mr.error}`); continue; }
    const c = Cas.compare(String(m.expr), E.answer, { vars, domain: dom, mode: E.mode || 'exact', seed: E.seed });
    if (c.equal) bad(`expr.mistakes[${i}] (${m.expr}) is equivalent to the key, so it is graded right and its feedback never shows`);
    if (!m.why || strip(m.why).trim().length < 20) bad(`expr.mistakes[${i}] needs a "why" that names the slip and how to fix it`);
  }
  if (E.forbid !== undefined && !(Array.isArray(E.forbid) && E.forbid.length && E.forbid.every(f => typeof f === 'string' && f && !/\s/.test(f)))) bad('expr.forbid must be a list of signs without spaces');
  // The key graded through the runtime: right as written, and with + C when it is an antiderivative.
  const g = Cas.grade({ expr: E }, E.answer + (E.mode === 'constant' ? ' + C' : ''));
  if (!g.correct) bad('expr.answer is not graded right by CclCas.grade');
  return out;
}

/* A setup item: the expression evaluates with its bindings and units, the
   key passes its own rules, every
   mistake evaluates and is graded wrong, and the value step (then) is the
   setup's value, recomputed by its own recipe. */
export function setupProblems(S) {
  const out = [], bad = m => out.push(m);
  if (!S || typeof S !== 'object' || typeof S.answer !== 'string') { bad('setup item needs setup.answer (the setup as a student types it)'); return out; }
  const r = Expr.evaluate(S.answer, S.bind || {}, S.units || []);
  if (!r.ok) { bad(`setup.answer "${S.answer}" does not evaluate: ${r.error || 'not a number'}`); return out; }
  const g = Expr.gradeSetup({ setup: S }, S.answer);
  if (!g.correct) bad(`setup.answer is not graded right by its own rules: ${g.notes.join(' ')}`);
  for (const [i, m] of (S.mistakes || []).entries()) {
    const mg = Expr.gradeSetup({ setup: S }, String(m.expr || ''));
    if (!mg.valid) bad(`setup.mistakes[${i}].expr does not evaluate`);
    else if (mg.correct) bad(`setup.mistakes[${i}] (${m.expr}) is graded right, so its feedback never shows`);
    if (!m.why || strip(m.why).trim().length < 20) bad(`setup.mistakes[${i}] needs a "why" that names the slip and how to fix it`);
  }
  if (S.unit !== undefined && Expr.unitDims(S.unit, S.units || []) === null) bad(`setup.unit "${S.unit}" cannot be read`);
  if (S.then === undefined) bad('setup.then (the answer worked out from the setup) is required');
  else {
    const tp = numericProblems(S.then);
    for (const p of tp) bad(`setup.then: ${p}`);
    if (!tp.length) {
      let tv = null; try { tv = fromValue(S.then.from); } catch { tv = null; }
      if (typeof tv === 'number' && Math.abs(tv - r.value) > Math.max(Grade.tolerance({ ...S.then, answer: tv }), 1e-9)) bad(`setup.then answer ${tv} is not the value of setup.answer (${r.value})`);
      if (S.unit && S.then.unit && Grade.normUnit(S.unit) !== Grade.normUnit(S.then.unit) && JSON.stringify(Expr.unitDims(S.unit, S.units || [])) !== JSON.stringify(Expr.unitDims(S.then.unit, S.units || []))) bad(`setup.unit "${S.unit}" and setup.then.unit "${S.then.unit}" disagree`);
    }
  }
  return out;
}

/* A "Make it specific" item: slots with 2-4 options, a label, one right
   answer each and a why for every wrong one; a model answer that passes its
   own write flags. */
export function specificProblems(S) {
  const out = [], bad = m => out.push(m);
  if (!S || typeof S !== 'object') { bad('specific item needs a "specific" object'); return out; }
  const slots = specificSlots(S);
  if (Object.keys(slots).length < 2) bad('specific needs 2 or more slots');
  for (const [n, sl] of Object.entries(slots)) {
    if (!sl.label) bad(`slot ${n}: a label (what the slot is: "Independent variable", "How it works")`);
    if (!Array.isArray(sl.options) || sl.options.length < 2 || sl.options.length > 4) bad(`slot ${n}: 2 to 4 options`);
    else if (!(Number.isInteger(sl.correct) && sl.correct >= 0 && sl.correct < sl.options.length)) bad(`slot ${n}: correct must be an option index`);
    else {
      if (new Set(sl.options.map(o => strip(o).trim())).size !== sl.options.length) bad(`slot ${n}: duplicate options`);
      for (let i = 0; i < sl.options.length; i++) if (i !== sl.correct && !(sl.why && strip(sl.why[i]).length >= 15)) bad(`slot ${n}: option ${i + 1} needs a why that names the slip`);
    }
  }
  if (!S.model || strip(S.model).trim().length < 30) bad('specific.model (an answer that earns the point) is required');
  else if (S.write) for (const f of Grade.flags(S, strip(S.model))) if (!f.ok) bad(`specific.model fails its own rule "${f.rule}": ${f.hint}`);
  return out;
}

export function checkItem(q, { topic, map, stimuli, err }) {
  const w = `item ${q.id || '(no id)'}`;
  if (!q.id || !new RegExp(`^ccl-${topic.id}-\\d+$`).test(q.id)) err(`${w}: id must be ccl-${topic.id}-<n>`);
  if (!TYPES.includes(q.type)) err(`${w}: type must be one of ${TYPES.join(', ')}`);
  // Unit, topic and practice are required and never inferred (spec section 1).
  if (!q.unit) err(`${w}: "unit" is required`); else if (q.unit !== topic.chapter) err(`${w}: unit "${q.unit}" is not this topic's chapter "${topic.chapter}"`);
  if (!q.topic) err(`${w}: "topic" is required`); else if (q.topic !== topic.id) err(`${w}: topic "${q.topic}" does not match the file`);
  if (!q.practice) err(`${w}: "practice" is required (a skill id, "1" to "6")`);
  else if (!map.practices.some(p => String(p.id) === String(q.practice))) err(`${w}: practice "${q.practice}" is not a skill id of the map (1 to 6)`);
  for (const t of allStrings({ q: q.q, options: q.options, why: q.why, numeric: q.numeric && { mistakes: q.numeric.mistakes }, expr: q.expr && { mistakes: (q.expr.mistakes || []).map(m => m.why) }, setup: q.setup && { mistakes: q.setup.mistakes }, specific: q.specific && { model: q.specific.model, slots: q.specific.slots } })) {
    for (const m of mathProblems(t)) err(`${w}: math: ${m}`);
  }
  if (!LEVELS.includes(q.level)) err(`${w}: level must be recall, apply or analyze`);
  if (![1, 2, 3].includes(q.diff)) err(`${w}: diff must be 1, 2 or 3`);
  if (!q.q || strip(q.q).trim().length < 12) err(`${w}: no question text`);
  if (q.stimulus && !stimuli[q.stimulus]) err(`${w}: unknown stimulus "${q.stimulus}"`);
  if (!q.why || !q.why.correct) err(`${w}: why.correct missing`);
  const typed = { numeric: [numericProblems, q.numeric || {}], expr: [exprProblems, q.expr], setup: [setupProblems, q.setup], specific: [specificProblems, q.specific] }[q.type];
  if (typed) {
    for (const p of typed[0](typed[1])) err(`${w}: ${p}`);
    if (q.options || q.correct !== undefined) err(`${w}: ${q.type} items have no options or correct`);
  } else {
    const n = (q.options || []).length;
    const min = q.type === 'order' ? 3 : 2;
    if (q.type === 'single' && n !== MCQ_OPTIONS) err(`${w}: a single-answer item has exactly ${MCQ_OPTIONS} options`);
    if (n < min) err(`${w}: needs at least ${min} options`);
    if (n > 6) err(`${w}: at most 6 options`);
    // Case counts: AA, Aa and aa are three different answers.
    if (new Set((q.options || []).map(o => strip(o).trim())).size !== n) err(`${w}: duplicate options`);
    if (q.type === 'multi') {
      if (!Array.isArray(q.correct) || !q.correct.length || q.correct.some(i => !(Number.isInteger(i) && i >= 0 && i < n))) err(`${w}: multi needs correct as an array of option indices`);
    } else if (q.type === 'order') {
      if (q.correct !== undefined) err(`${w}: order items list options in the correct order and have no "correct"`);
    } else if (!(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < n)) err(`${w}: correct must be an option index`);
    if (q.type !== 'order' && (!q.why || !Array.isArray(q.why.options) || q.why.options.length !== n || q.why.options.some(x => !x || strip(x).trim().length < 8))) err(`${w}: why.options must explain every option (${n})`);
  }
  const all = [q.why?.correct, ...((q.why && q.why.options) || []), ...(q.variables || []).map(v => v.why)].map(noGenes).join(' ');
  const m = all.match(POS_RE);
  if (m) err(`${w}: explanation says "${m[0]}"; options are shuffled, so name the option by its content`);
}

/* A numeric or setup item whose question asks for a rate ("... per day",
   "per person") but whose key unit has no "/" (a reviewer found "°C per
   decade" keyed as "°C", so the bare "0.15 °C" passed and "0.15 °C per
   decade" failed). A warning, not an error: "the dose per rat in mg" or "the
   energy per hectare" may rightly key a plain unit when the stem fixes the
   denominator. Only the asking sentences are read; parts per million and
   "per kWh" inside a given price are skipped by that. */
export function rateUnitWarning(q) {
  const unit = q.type === 'numeric' ? q.numeric && q.numeric.unit : q.type === 'setup' ? q.setup && q.setup.then && q.setup.then.unit : undefined;
  if (unit === undefined) return null;
  if (unit && (/\//.test(unit) || /\bper\b/.test(unit) || Grade.normUnit(unit).includes('-'))) return null;
  if (['%', 'times', 'ppm', 'ppb'].includes(unit)) return null;
  const sents = strip(q.q).split(/(?<=[.?])\s+/);
  const ask = sents.filter(x => /\?/.test(x) || /^(Calculate|Give|Find|Write|Estimate|Determine|What)\b/.test(x)).join(' ').replace(/parts per (million|billion)/gi, '').replace(/\bat (?:[^,.?]|\.\d)*\bper\b[^,.?]*,/gi, '');
  const m = ask.match(/\bper\s+(?!cent\b)([a-z]+)/i);
  return m ? `item ${q.id}: the question asks for a rate ("per ${m[1]}") but the key unit "${unit || '(none)'}" has no "/"; key it as a rate (X/${m[1]}) unless the stem fixes the "per" and a plain unit is meant` : null;
}

const textOfItem = q => [q.q, ...(q.options || []), q.why?.correct, ...((q.why && q.why.options) || []),
  ...((q.expr && q.expr.mistakes) || []).map(m => m.why), ...((q.setup && q.setup.mistakes) || []).map(m => m.why), ...((q.numeric && q.numeric.mistakes) || []).map(m => m.why),
  q.specific && q.specific.model, ...Object.values((q.specific && q.specific.slots) || {}).flatMap(sl => sl.options || [])].map(x => String(x ?? '')).join('\n');

/* Concepts taught after this topic whose words, or whose notation in $...$
   math, appear in text (outside a declared preview box) break the ordering
   rule: the map's own page scan (scripts/lib/collegecalculus-map.mjs). */
function orderingProblems(map, topicId, texts) {
  return scanPage(map.raw, `<div>${texts.join('\n')}</div>`, topicId).map(p => `ORDER: ${p}`);
}

export function checkTopic(map, id, { glossary, figures }) {
  const errors = [], warns = [];
  const err = m => errors.push(m), warn = m => warns.push(m);
  const topic = map.topicById(id);
  const here = map.topics.indexOf(topic);
  const lp = join(DATA, 'lessons', `${id}.json`), np = join(DATA, 'notes', `${id}.html`), qp = join(DATA, 'questions', `${id}.json`);
  const texts = [];
  let items = [], stimuli = {};

  // --- questions
  if (!exists(qp)) err('no question file');
  else {
    let f;
    try { f = readJson(qp); } catch (e) { err(`questions: invalid JSON (${e.message})`); }
    if (f && (Array.isArray(f) || !Array.isArray(f.items))) err('questions: the file is { "stimuli": {...}, "items": [...] }');
    else if (f) { items = f.items; stimuli = f.stimuli || {}; }
    for (const [sid, s] of Object.entries(stimuli)) {
      if (!new RegExp(`^${id}-s\\d+$`).test(sid)) err(`stimulus ${sid}: id must be ${id}-s<n>`);
      checkStimulus(sid, s, figures, err);
      texts.push([s.title, s.text, s.html, ...(s.table ? [s.table.caption, ...s.table.cols, ...s.table.rows.flat()] : [])].map(x => String(x ?? '')).join('\n'));
    }
    const ids = new Set();
    let higher = 0;
    for (const q of items) {
      if (ids.has(q.id)) err(`item ${q.id}: duplicate id`); ids.add(q.id);
      checkItem(q, { topic, map, stimuli, err });
      if (q.level && q.level !== 'recall') higher++;
      texts.push(textOfItem(q));
    }
    // Stimulus sets: 3-5 items (a block a student can finish in one sitting), consecutive in the file, and 40% of a concept topic's items.
    const bySet = new Map();
    items.forEach((q, i) => { if (q.stimulus) { if (!bySet.has(q.stimulus)) bySet.set(q.stimulus, []); bySet.get(q.stimulus).push(i); } });
    let inSets = 0;
    for (const [sid, idx] of bySet) {
      if (idx.length < SET_MIN || idx.length > SET_MAX) err(`stimulus set ${sid}: ${idx.length} items (a set has ${SET_MIN}-${SET_MAX})`);
      if (idx[idx.length - 1] - idx[0] !== idx.length - 1) err(`stimulus set ${sid}: its items must be consecutive in the file (authored order)`);
      inSets += idx.length;
    }
    for (const sid of Object.keys(stimuli)) if (!bySet.has(sid)) warn(`stimulus ${sid} is used by no item`);
    for (const q of items) { const r = rateUnitWarning(q); if (r) warn(r); }
    const problems = items.filter(q => isProblem(q)).length;
    if (items.length && problems / items.length < MIN_PROBLEMS) err(`questions: ${problems} of ${items.length} are problems (numeric, expr, setup or an item in a set); at least half`);
    if (topic.kind === 'concept' && items.length < MIN_ITEMS) err(`questions: ${items.length}, need at least ${MIN_ITEMS}`);
    if (items.length && higher / items.length < MIN_HIGHER) err(`questions: ${(100 * higher / items.length).toFixed(0)}% apply/analyze; at least 60%`);
    if (topic.kind === 'concept' && items.length && inSets / items.length < MIN_IN_SETS) err(`questions: ${(100 * inSets / items.length).toFixed(0)}% of items are in stimulus sets; at least 40%`);
    const lt = lengthTell(items);
    if (lt) err(`questions: ${lt}`);
  }

  // --- lesson
  if (!exists(lp)) err('no lesson file');
  else {
    let L;
    try { L = readJson(lp); } catch (e) { err(`lesson: invalid JSON (${e.message})`); }
    if (L) {
      if (L.topic !== id) err('lesson: "topic" must be the topic id');
      if (!L.hook || strip(L.hook).length < 80) err('lesson: hook missing (a short real-world opening)');
      if (here > 0 && (!Array.isArray(L.prereq) || L.prereq.length < 2 || L.prereq.length > 3)) err('lesson: prereq needs 2 or 3 questions');
      for (const [i, p] of (L.prereq || []).entries()) {
        if (!Array.isArray(p.options) || !(Number.isInteger(p.correct) && p.correct >= 0 && p.correct < p.options.length)) err(`lesson: prereq ${i + 1} malformed`);
        if (!p.why) err(`lesson: prereq ${i + 1} has no explanation`);
        const rv = map.topicById(p.review);
        if (!rv || map.topics.indexOf(rv) >= here) err(`lesson: prereq ${i + 1} must point "review" at an earlier topic`);
        texts.push([p.q, ...(p.options || []), p.why].map(x => String(x ?? '')).join('\n'));
      }
      if (L.figure !== null && L.figure !== undefined) {
        if (!L.figure.figure) err('lesson: figure.figure missing (use null for no figure)');
        else if (!figures[L.figure.figure]) err(`lesson: unknown figure "${L.figure.figure}"`);
        texts.push(String(L.figure.caption ?? ''));
      } else warn('lesson: no figure (the course is meant to be visual)');
      if (!Array.isArray(L.chain) || L.chain.length < 3) err('lesson: chain needs at least 3 cause-and-effect steps');
      for (const s of L.chain || []) { if (!s.cause || !s.effect) err('lesson: every chain step needs cause and effect'); texts.push(`${s.cause}\n${s.effect}`); }
      if (L.ideas !== undefined) {
        if (!Array.isArray(L.ideas) || L.ideas.some(x => typeof x !== 'string' || !x.trim())) err('lesson: ideas must be a list of short HTML strings');
        else for (const [i, x] of L.ideas.entries()) {
          const words = strip(x).split(/\s+/).filter(Boolean).length;
          if (words > 70) err(`lesson: key idea ${i + 1} is ${words} words (70 at most)`);
          texts.push(x);
        }
      }
      if (!L.misconception || !L.misconception.wrong || !L.misconception.right) err('lesson: misconception needs wrong and right');
      else texts.push(`${L.misconception.wrong}\n${L.misconception.right}`);
      if (!Array.isArray(L.check) || L.check.length < 5 || L.check.length > 8) err('lesson: check needs 5 to 8 item ids');
      const qids = new Set(items.map(q => q.id));
      for (const c of L.check || []) if (!qids.has(c)) err(`lesson: check lists unknown item "${c}"`);
      // A set's panel shows once above its items, so its items sit together.
      const checkSets = (L.check || []).map(c => (items.find(q => q.id === c) || {}).stimulus).filter(Boolean);
      for (const sid of new Set(checkSets)) { const pos = (L.check || []).map((c, i) => (items.find(q => q.id === c) || {}).stimulus === sid ? i : -1).filter(i => i > -1); if (pos[pos.length - 1] - pos[0] !== pos.length - 1) err(`lesson: check items from stimulus ${sid} must be listed together`); }
      if (!L.summary || strip(L.summary).length < 80) err('lesson: summary missing');
      texts.push(String(L.hook ?? ''), String(L.summary ?? ''));
    }
  }

  // --- notes
  let notes = '';
  if (!exists(np)) err('no notes file');
  else {
    notes = readFileSync(np, 'utf8');
    const words = strip(notes).split(/\s+/).filter(Boolean).length;
    if (topic.kind === 'concept' && words < 700) err(`notes: ${words} words; a notes page is a full explanation (700+)`);
    if ((notes.match(/<div class="worked"/g) || []).length < 2) err('notes: needs at least two worked problems (<div class="worked">)');
    if (!/<figure[\s>]/.test(notes)) err('notes: needs at least one figure');
    if (!/<h2[\s>]/.test(notes)) err('notes: needs <h2> sections');
    if (/<h1[\s>]/.test(notes)) err('notes: no <h1> (the generator adds the title)');
    const ids = new Set([...notes.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
    for (const m of notes.matchAll(/<a class="figref" href="#([^"]+)"/g)) if (!ids.has(m[1])) err(`notes: figure reference #${m[1]} points at no figure on the page`);
    for (const m of notes.matchAll(/<figure[^>]*data-fig="([^"]+)"/g)) if (!figures[m[1]]) err(`notes: unknown figure "${m[1]}"`);
    texts.push(notes);
  }

  // --- figures this topic registers
  const fp = join(DATA, 'figures', `${id}.json`);
  if (exists(fp)) {
    let F = {};
    try { F = readJson(fp); } catch (e) { err(`figures: invalid JSON (${e.message})`); }
    for (const [fid, f] of Object.entries(F)) checkFigure(fid, f, err);
  }

  // --- glossary: every concept this topic teaches is defined
  for (const c of map.concepts.filter(c => c.taughtIn === id)) {
    const g = glossary[c.id];
    if (!g || !g.def) err(`glossary: no definition for ${c.id} ("${c.term}")`);
    else texts.push(g.def);
  }

  // --- wording, math, ordering
  for (const t of texts) for (const p of apWords(strip(t))) err(p);
  for (const t of texts) if (/—/.test(t)) warn(`em dash in "${strip(t).slice(Math.max(0, strip(t).indexOf('—') - 30), strip(t).indexOf('—') + 20).trim()}"`);
  for (const t of texts) for (const p of mathProblems(t)) if (!errors.some(e => e.endsWith(p))) err(`math: ${p}`);
  for (const p of orderingProblems(map, id, texts)) err(p);
  return { errors, warns, items };
}

/* Figure licenses: our own SVG, public domain, or CC BY 4.0 with its credit. */
export function checkFigure(fid, f, err) {
  if (!ALLOWED_LICENSES.includes(f.license)) err(`figure ${fid}: license "${f.license}" is not allowed (${ALLOWED_LICENSES.join(', ')})`);
  if (!f.credit) err(`figure ${fid}: credit missing`);
  if (!f.alt || f.alt.length < 20) err(`figure ${fid}: alt text missing`);
  if (f.source === 'levlprep') {
    if (f.license !== 'LevlPrep original') err(`figure ${fid}: our own diagrams carry the license "LevlPrep original"`);
    if (f.ext !== 'svg' || !exists(join(FIGDIR, `${fid}.svg`))) err(`figure ${fid}: our own diagram must be collegecalculus/figures/${fid}.svg with "ext": "svg"`);
    return;
  }
  if (f.license === 'LevlPrep original') err(`figure ${fid}: "LevlPrep original" is only for source "levlprep"`);
  if (!f.url) err(`figure ${fid}: a figure that is not ours records where it came from (url)`);
  if (!exists(join(FIGDIR, `${fid}.${f.ext || 'jpg'}`))) err(`figure ${fid}: file collegecalculus/figures/${fid}.${f.ext || 'jpg'} is missing`);
}

/* Written problems: 6 to 10 points, one rubric line per point, the points add
   up, every part has a full-credit sample; a part may attach a "check my
   number" (a numeric or a setup), graded as the items are. */
export function checkFrq(fid, f, map, figures = {}) {
  const errs = [], err = m => errs.push(m);
  if (f.id !== fid) err(`id "${f.id}" must match the file name`);
  if (!FRQ_TYPES.includes(f.type)) err(`type must be ${FRQ_TYPES.join(', ')}`);
  if (!(f.points >= FRQ_POINTS[0] && f.points <= FRQ_POINTS[1])) err(`a written problem is worth ${FRQ_POINTS.join(' to ')} points, not ${f.points}`);
  if (/\$/.test(f.title || '')) err('title is plain text (it becomes the page title and links): no $...$ math in it');
  if (f.graphSpec && (!f.graphSpec.x || !f.graphSpec.y)) err('graphSpec needs x and y axes (the blank grid the student sketches on)');
  if (f.drawSpec) err('drawSpec is not used; sketches go on a graphSpec grid');
  for (const p of f.parts || []) if (p.check) {
    const k = p.check.type === 'setup' ? setupProblems(p.check.setup) : p.check.type === 'numeric' ? numericProblems(p.check.numeric || {}) : ['check type must be numeric or setup'];
    for (const m of k) err(`part ${p.label} check: ${m}`);
  }
  for (const p of f.parts || []) {
    if (p.space !== undefined && !['lines', 'graph'].includes(p.space)) err(`part ${p.label}: space must be lines or graph`);
    if (p.space === 'graph' && !f.graphSpec) err(`part ${p.label}: space "graph" needs a graphSpec`);
  }
  for (const t of allStrings(f)) for (const m of mathProblems(t)) err(`math: ${m}`);
  if (map) {
    for (const u of f.units || []) if (!map.chapterById(u)) err(`unknown chapter "${u}"`);
    for (const t of f.topics || []) if (!map.topicById(t)) err(`unknown topic "${t}"`);
  }
  if (!(f.units || []).length || !(f.topics || []).length || !(f.practices || []).length) err('units, topics and practices are required');
  for (const p of f.practices || []) if (map && !map.practices.some(x => String(x.id) === String(p))) err(`practice "${p}" is not a skill id`);
  if (!f.stimulus) err('stimulus missing');
  else if (typeof f.stimulus === 'object') checkStimulus('(frq)', f.stimulus, figures, err);
  if (!Array.isArray(f.parts) || !f.parts.length) err('parts missing');
  let sum = 0;
  for (const p of f.parts || []) {
    const w = `part ${p.label || '?'}`;
    if (!p.label || !p.prompt) err(`${w}: label and prompt required`);
    if (!Number.isInteger(p.points) || p.points < 1) err(`${w}: points must be a whole number`);
    sum += p.points || 0;
    if (!Array.isArray(p.rubric) || p.rubric.length !== p.points) err(`${w}: one rubric line per point (${p.points})`);
    for (const r of p.rubric || []) if (!r.point || !Array.isArray(r.accept)) err(`${w}: each rubric line has "point" and an "accept" list`);
    if (!p.sample || strip(p.sample).trim().length < 20) err(`${w}: a full-credit sample answer is required`);
  }
  if (sum !== f.points) err(`parts add up to ${sum} points, not ${f.points}`);
  for (const t of allStrings(f)) for (const p of apWords(strip(t))) err(p);
  return errs;
}

function glossaryAll() {
  const dir = join(DATA, 'glossary'), all = {};
  if (exists(dir)) for (const f of readdirSync(dir).filter(f => f.endsWith('.json'))) Object.assign(all, readJson(join(dir, f)));
  return all;
}
function figuresAll() {
  const dir = join(DATA, 'figures'), all = {};
  if (exists(dir)) for (const f of readdirSync(dir).filter(f => f.endsWith('.json'))) Object.assign(all, readJson(join(dir, f)));
  return all;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const map = loadMap();
  const published = new Set(exists(join(DATA, 'published.json')) ? readJson(join(DATA, 'published.json')).chapters || [] : []);
  const glossary = glossaryAll(), figures = figuresAll();
  const dataTopics = new Set(['lessons', 'notes', 'questions'].flatMap(d => exists(join(DATA, d)) ? readdirSync(join(DATA, d)).filter(f => !f.startsWith('.')).map(f => f.replace(/\.(json|html)$/, '')) : []));
  let failed = 0, draft = 0, total = 0;
  const pubItems = [], allItems = [], allStimuli = {};
  if (!map) console.log('Calculus content: no course map yet; checking formats that need no map.');
  const ids = only ? [only] : [...dataTopics].sort();
  for (const id of ids) {
    const topic = map && map.topicById(id);
    if (!topic) {
      const msg = `${id}: ${map ? 'FAIL: not a topic in the map' : 'skipped (no map)'}`;
      console.log(msg);
      continue;
    }
    const r = checkTopic(map, id, { glossary, figures });
    const qf = join(DATA, 'questions', `${id}.json`);
    const stims = exists(qf) ? (readJson(qf).stimuli || {}) : {};
    Object.assign(allStimuli, stims);
    r.items = r.items.map(q => q.stimulus && stims[q.stimulus] ? { ...q, ctx: stims[q.stimulus].title || '' } : q);
    total += r.items.length;
    allItems.push(...r.items);
    const isPub = published.has(topic.chapter);
    if (isPub) pubItems.push(...r.items);
    if (r.errors.length || r.warns.length || only) {
      console.log(`${id}: ${r.errors.length ? 'FAIL' : 'ok'} (${r.items.length} items${isPub ? '' : ', unpublished'})`);
      for (const e of r.errors) console.log(`  FAIL: ${e}`);
      for (const w of r.warns) console.log(`  warning: ${w}`);
    }
    if (r.errors.length) { if (isPub) failed++; else draft++; }
  }
  // Bank-wide rules: they fail on the published bank and print for the whole one.
  const ids2 = new Map();
  for (const q of allItems) { if (ids2.has(q.id)) console.log(`  FAIL: item id ${q.id} is used twice`); ids2.set(q.id, 1); }
  const bankErr = [...testWise(pubItems), ...duplicates(pubItems)];
  for (const e of bankErr) console.log(`bank: FAIL: ${e}`);
  for (const e of [...testWise(allItems), ...duplicates(allItems)]) if (!bankErr.includes(e)) console.log(`bank (with unpublished): ${e}`);
  // Written problems: fail when any of their chapters is published.
  let frqFails = 0;
  const frqDir = join(DATA, 'frq');
  for (const f of exists(frqDir) ? readdirSync(frqDir).filter(f => f.endsWith('.json')).sort() : []) {
    const fid = f.slice(0, -5), d = readJson(join(frqDir, f));
    const errs = checkFrq(fid, d, map, figures);
    if (errs.length) {
      const pub = (d.units || []).some(u => published.has(u));
      console.log(`frq ${fid}: FAIL${pub ? '' : ' (unpublished)'}`); for (const e of errs) console.log(`  FAIL: ${e}`);
      if (pub) frqFails++;
    }
  }
  // Authored meta text: descriptions and page descriptions.
  let metaFails = 0;
  const desc = exists(join(DATA, 'descriptions.json')) ? readJson(join(DATA, 'descriptions.json')) : {};
  for (const [kind, o] of Object.entries(desc)) if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) for (const p of apWords(v)) { console.log(`descriptions.json ${kind}.${k}: FAIL: ${p}`); metaFails++; }
  const pages = exists(join(DATA, 'pages.json')) ? readJson(join(DATA, 'pages.json')) : { apps: [] };
  for (const a of pages.apps || []) for (const k of ['h1', 'title', 'lede', 'card', 'desc']) for (const p of apWords(a[k])) { console.log(`pages.json ${a.slug}.${k}: FAIL: ${p}`); metaFails++; }
  for (const t of pages.tools || []) {
    const bad = m => { console.log(`pages.json tool ${t.slug}: FAIL: ${m}`); metaFails++; };
    for (const k of ['name', 'title', 'blurb', 'lede']) { if (!t[k] && k !== 'lede') bad(`"${k}" is required`); for (const p of apWords(t[k])) bad(`${k}: ${p}`); }
    if (!t.slug) bad('slug is missing');
    if (!['simulator', 'skill', 'drill'].includes(t.kind)) bad('kind must be simulator, skill or drill');
    // A tool is pre-registered (Phase 0) before it has content. Once its data
    // file exists it needs its script, its model file and its validator
    // (docs/collegecalculus-architecture.md, "Tools").
    if (exists(join(DATA, 'tools', `${t.slug}.json`))) {
      if (!exists(join(ROOT, 'collegecalculus', 'assets', 'tools', `${t.slug}.js`))) bad(`no script collegecalculus/assets/tools/${t.slug}.js`);
      if (!exists(join(ROOT, 'collegecalculus', 'assets', 'tools', 'math', `${t.slug}.js`))) bad(`no model file collegecalculus/assets/tools/math/${t.slug}.js`);
    }
    if (t.studio !== true) bad('every tool is on the Tool Studio ("studio": true)');
    if (typeof t.topic !== 'string' || (map && !map.topicById(t.topic))) bad(`"topic" must be the tool's context topic in the map (got ${JSON.stringify(t.topic)})`);
  }
  // Tools: each content file against its validator (scripts/lib/collegecalculus-tool-checks/<slug>.mjs).
  // They take minutes, so --topic skips them unless --tools asks.
  let toolFails = 0;
  const toolDir = join(DATA, 'tools');
  const runTools = !only || args.includes('--tools');
  for (const f of runTools && exists(toolDir) ? readdirSync(toolDir).filter(f => f.endsWith('.json')).sort() : []) {
    const slug = f.slice(0, -5), v = join(ROOT, 'scripts', 'lib', 'collegecalculus-tool-checks', `${slug}.mjs`);
    if (!exists(v)) { console.log(`tool ${slug}: FAIL: no validator at scripts/lib/collegecalculus-tool-checks/${slug}.mjs`); toolFails++; continue; }
    const { check } = await import(v);
    const errs = check(readJson(join(toolDir, f)), map) || [];
    if (errs.length) { toolFails++; console.log(`tool ${slug}: FAIL`); for (const e of errs) console.log(`  FAIL: ${e}`); }
  }
  const bad = failed + bankErr.length + frqFails + metaFails + toolFails;
  console.log(`Calculus content: ${ids.length} topics, ${total} items, ${failed} failing${draft ? ` (+${draft} in unpublished chapters)` : ''}; bank ${bankErr.length}, written problems ${frqFails}, meta ${metaFails}, tools ${toolFails} failing.`);
  if (args.includes('--check') && bad) process.exit(1);
}
