/* Validator for immunology/data/tools/flow-gating-lab.json (Flow Gating Lab), run by check-immunology-content.mjs.
   check(data, map) -> problems: the frame, then the model against the ranges and rules its "?" sheet cites, then 300
   seeded problems of every type, each solved again here from the question's own numbers or dots. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const near = (a, b, tol) => Math.abs(a - b) <= tol;
// the measured reference ranges on "?" (PubMed 1712687), percent of lymphocytes
const RANGE = { CD3: [61, 85], CD4: [28, 58], CD8: [19, 48], CD19: [7, 23], CD56: [6, 29] };

export function modelErrs() {
  const { model: X } = runtime('flow-gating-lab');
  const errs = [], say = m => errs.push(m), P = X.P;
  const share = (l, m) => 100 * l.filter(c => c[m] >= P.CUT).length / l.length;
  const H = X.gated(X.cells('healthy'), X.LGATE);
  for (const m of X.MARKERS) { const v = share(H, m); if (v < RANGE[m][0] || v > RANGE[m][1]) say(`healthy ${m} is ${v.toFixed(1)}%, outside ${RANGE[m]}`); }
  // the figures printed on "?"
  for (const [m, v] of [['CD3', 79], ['CD4', 52], ['CD8', 31], ['CD19', 12], ['CD56', 9]]) if (!near(share(H, m), v, 0.6)) say(`"?" says ${v}% ${m}, the dots give ${share(H, m).toFixed(1)}`);
  if (H.filter(c => c.kind === 'lymph').length / H.length < 0.98) say('the lymphocyte gate must hold lymphocytes');
  if (share(X.gated(X.cells('lowcd4'), X.LGATE), 'CD4') > 20) say('the sample with few CD4 cells must fall far below the range');
  // no lymphocyte gate counts more than it was given, and the four corners add up
  for (const id of X.ORDER) { const l = X.cells(id); if (l.length !== P.N) say(`${id} has ${l.length} cells`); const q = X.quads(X.gated(l, X.LGATE), 'CD4', 'CD8', P.CUT); if (q.nn + q.xn + q.ny + q.xy !== q.n) say(`${id}: the corners do not add up`); }
  // the line sits above both controls
  const iso = X.cells('control', 'isotype'), un = X.cells('control', 'unstained');
  if (share(iso, 'CD4') > 3 || share(un, 'CD4') > 0.5) say('the positive line must lie above nearly every control cell');
  if (!(X.median(iso, 'CD4') > X.median(un, 'CD4') * 1.5)) say('the isotype control must sit above the unstained cells');
  // spill makes a false double positive group, and compensation removes it
  const S = X.gated(X.cells('spill'), X.LGATE), on = X.quads(S, 'CD4', 'CD8', P.CUT, true).xyP, off = X.quads(S, 'CD4', 'CD8', P.CUT, false).xyP;
  if (!(on > 25 && off < 2)) say(`spill ${on.toFixed(1)}%, compensated ${off.toFixed(1)}%`);
  // doublets: area against height, and both markers
  for (const c of X.cells('doublet')) { const ratio = c.fsc / c.fscH; if (c.kind === 'doublet' ? ratio < 1.7 || ratio > 2.1 : ratio > 1.1) { say(`${c.pop}: area over height ${ratio}`); break; } }
  const D = X.cells('doublet').filter(c => c.kind === 'doublet'); if (D.filter(c => c.CD4 >= P.CUT && c.CD19 >= P.CUT).length / D.length < 0.95) say('doublets must be bright for both markers');
  return errs;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('flow-gating-lab');
  const bad = m => errs.push(`${w}: ${m}`);
  const text = [p.text, p.todo, ...(p.hints || []), ...(p.solution || []), ...((p.options || []).map(o => o.t + ' ' + (o.why || '')))].join(' ');
  if (BAD.test(text)) bad('a text has a hole in it');
  if (POS_RE.test(text)) bad('a text names an option by its position');
  if (/[\u2013\u2014]/.test(text)) bad('a dash in a text');
  if (/\b(colour|behaviour|analyse|recognise|labelled|per cent)\b/i.test(text)) bad('a British spelling');
  if (!p.text || !p.todo) bad('no question or no instruction');
  if ((p.solution || []).length < 3 || (p.hints || []).length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  if (!X.grade(p, null).blank) bad('no answer is graded');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4) bad('not four different options');
    if (p.options.filter(o => o.ok).length !== 1 || p.options.find(o => o.ok).id !== p.answer) bad('not one right option');
    for (const o of p.options) { const g = X.grade(p, o.id); if (g.ok !== (o.id === p.answer) || (!g.ok && (!g.why[0] || g.why[0] === 'Not that one.'))) bad(`${o.id} graded ${g.ok}, ${g.why[0]}`); }
  } else {
    if (!(p.key > 0)) bad('a typed question with no answer');
    for (const v of [p.key, +p.key.toFixed(1), Math.round(p.key * 10) / 10]) if (!X.grade(p, { v }).ok) bad(`its own answer ${v} is graded wrong`);
    if (X.grade(p, { v: p.key * 3 }).ok) bad('three times the answer is graded right');
  }
  const right = p.options ? p.options.find(o => o.ok).t : '', num = t => t.match(/[\d,]+/g).map(s => +s.replace(/,/g, ''));
  if (p.type === 'parent') {
    const all = +/Of ([\d,]+) recorded/.exec(p.text)[1].replace(/,/g, ''), [a, b] = p.text.match(/\d+(?=%)/g).map(Number);
    const n = all * a * b / 1e4, key = /How many/.test(p.text) ? n : 100 * n / all;
    if (!near(key, p.key, 1e-6)) bad(`key ${p.key}, by hand ${key}`);
  } else if (p.type === 'read') {
    const n = X.cells(p.id).filter(c => c.fsc >= p.g.x0 && c.fsc <= p.g.x1 && c.ssc >= p.g.y0 && c.ssc <= p.g.y1).length;
    if (n !== p.in) bad(`${p.in} said, ${n} dots in the gate`);
    if (!near(p.key, p.ask === 'pc' ? 100 * n / 1200 : n, 1e-6)) bad('key and dots disagree');
    if (p.ask === 'n' && !X.grade(p, { v: Math.round(1200 * +/holds ([\d.]+)%/.exec(p.text)[1] / 100) }).ok) bad('the answer from the rounded percentage is refused');
  } else if (p.type === 'perul') {
    const blood = num(/gives ([\d,]+) lymph/.exec(p.text)[0])[0], s = +/and (\d+)% of those/.exec(p.text)[1];
    if (!near(p.key, blood * s / 100, 1e-6)) bad(`key ${p.key}, by hand ${blood * s / 100}`);
  } else if (p.type === 'which') {
    // read each plot from its dots alone
    const cls = l => { const q = X.quads(l, p.ch[0], p.ch[1], X.P.CUT), x = q.xnP + q.xyP > 2.5, y = q.nyP + q.xyP > 2.5; return p.set === 'tb' ? (x && y ? 'all' : y ? 'noT' : x ? 'noB' : 'nk') : (x && y ? (q.xnP > q.nyP ? 'norm' : 'low4') : x ? 'no8' : 'dark'); };
    p.plots.forEach((l, i) => { if (cls(l) !== p.ids[i]) bad(`plot ${i + 1} reads as ${cls(l)}, not ${p.ids[i]}`); });
    const want = { healthy: ['all', 'norm'], 'IL-7': ['noT'], 'B cells stop': ['noB'], RAG: ['nk'], falling: ['low4'], 'class I': ['no8'], 'no antibody': ['dark'] };
    const k = Object.keys(want).find(z => p.text.includes(z)); if (!k || !want[k].includes(p.right)) bad(`the story and ${p.right} disagree`);
    if (right !== 'Plot ' + (p.ids.indexOf(p.right) + 1)) bad('the key names another plot');
  } else if (p.type === 'pos' && p.which === 'cells') {
    const line = num(/lie below ([\d,]+)/.exec(p.text)[0])[0], up = p.options.filter(o => num(o.t)[0] > line);
    if (up.length !== 1 || !up[0].ok) bad('not exactly one cell above the control');
  } else if (p.type === 'what') {
    const few = p.b.s < p.a.s, dim = p.b.m < p.a.m, want = few && dim ? /^Fewer.*less/ : few ? /^Fewer.*as much/ : dim ? /^As many/ : /^Nothing/;
    if (!want.test(right)) bad(`${JSON.stringify([p.a, p.b])}: ${right}`);
    if (dim && p.a.m / p.b.m < 3) bad('the shift is too small to see');
  } else if (p.type === 'scatter' && p.which === 'cell') {
    const L = [['A lymphocyte', 300, 150], ['A monocyte', 560, 330], ['A neutrophil', 600, 720], ['Debris', 70, 80]].sort((a, b) => Math.hypot(a[1] - p.f, a[2] - p.s) - Math.hypot(b[1] - p.f, b[2] - p.s));
    if (L[0][0] !== right) bad(`nearest cloud is ${L[0][0]}, key ${right}`);
  } else if (p.type === 'doublet' && p.which === 'pulse') {
    const two = p.options.filter(o => { const [a, h] = num(o.t); return a / h > 1.6; }); if (two.length !== 1 || !two[0].ok) bad('not exactly one event with twice the area');
  }
}

export function check(data, map) {
  const errs = modelErrs(), { M, model: X } = runtime('flow-gating-lab');
  if (data.slug !== 'flow-gating-lab') errs.push(`slug "${data.slug}" must be "flow-gating-lab"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before) break;
    }
  }
  return errs;
}
