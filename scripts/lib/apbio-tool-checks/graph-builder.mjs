/* Validator for bio/data/tools/graph-builder.json. Every data set: its
   columns, the independent and dependent variable, the right graph type
   with a reason for every type, a justification consistent with the type,
   error bars that match the rows, and a reference scale that passes the same
   checks the page applies to the student (ApBioMath.graph.checkScale), so a
   full-credit graph exists.
   Tools v2 (2026-12-22, docs/tools-v2-bio-graph-builder-brief.md): the same checks on 200 tables drawn from every
   experiment template (Plot the data's new tables), the Which graph? contexts (kind gtype) drawn 300 times each with
   every key recomputed from the context's own type and variables, the floors on distinct problems and answers per
   kind of graph, and Explore's words against its data sets. */
import { runtime, base, topicOk } from './_shared.mjs';

const TYPE_REASON = { line: 0, bar: 1, scatter: 2 };
const KIND_OF = { continuous: 'line', categories: 'bar', measured: 'scatter' };
/* Floors (2026-12-22): Which graph? per kind of graph (300 draws a context); Plot the data's new tables per kind
   (200 draws a template): distinct tables, and distinct reference scales as the distinct answers. */
export const FLOORS = {
  gtype: { problems: { line: 250, bar: 300, scatter: 200 }, answers: { line: 10, bar: 9, scatter: 9 } },
  tables: { problems: { line: 1000, bar: 800, scatter: 800 }, answers: { line: 60, bar: 25, scatter: 120 } }
};
/* One data set (authored or generated): the shape and a reference scale that earns full credit. */
function checkSet(d, w, types, data, M, errs, map) {
  if (!topicOk(d.topic, map)) errs.push(`${w}: unknown topic "${d.topic}"`);
  const ci = id => d.columns.findIndex(c => c.id === id);
  if (ci(d.iv) < 0 || ci(d.dv) < 0 || d.iv === d.dv) { errs.push(`${w}: iv and dv must be two of its columns`); return; }
  if (!types.includes(d.type)) errs.push(`${w}: unknown type ${d.type}`);
  for (const t of d.alsoAccept || []) if (!types.includes(t) || t === d.type || (t === 'bar') !== (d.type === 'bar')) errs.push(`${w}: alsoAccept ${t} must be another number-axis type`);
  for (const t of types) if (!d.typeWhy || !d.typeWhy[t]) errs.push(`${w}: typeWhy.${t} is required`);
  if (d.justify?.correct !== TYPE_REASON[d.type]) errs.push(`${w}: the right justification for a ${d.type} graph is "${data.justifications[TYPE_REASON[d.type]]}"`);
  if ((d.justify?.why || []).length !== 4) errs.push(`${w}: one why per justification`);
  const xi = ci(d.iv), yi = ci(d.dv);
  const xNum = d.rows.every(r => typeof r[xi] === 'number'), yNum = d.rows.every(r => typeof r[yi] === 'number' && isFinite(r[yi]));
  if (!yNum) errs.push(`${w}: the dependent variable must be numbers`);
  if (d.type === 'bar' && xNum) errs.push(`${w}: a bar graph's x-axis variable should be categories`);
  if (d.type !== 'bar' && !xNum) errs.push(`${w}: a ${d.type} graph needs a number x-axis variable`);
  if (d.rows.some(r => r.length !== d.columns.length)) errs.push(`${w}: every row has one value per column`);
  if (d.type === 'scatter' && d.err) errs.push(`${w}: a scatter plot of individuals has no error bars`);
  if (d.err && (d.err.length !== d.rows.length || d.err.some(e => !(e >= 0)))) errs.push(`${w}: one ±2 SE (0 or more) per row`);
  // review 2026-12-22 must fix 1: a bar never reaches below what the quantity can be (0; the 6 mm disc) or above 100%
  if (d.err && d.floor != null && d.rows.some((r, k) => r[d.columns.findIndex(c => c.id === d.dv)] - d.err[k] < d.floor - 1e-9)) errs.push(`${w}: an error bar reaches below ${d.floor}`);
  if (d.err && d.ceil != null && d.rows.some((r, k) => r[d.columns.findIndex(c => c.id === d.dv)] + d.err[k] > d.ceil + 1e-9)) errs.push(`${w}: an error bar reaches above ${d.ceil}`);
  if (d.floor != null && d.type !== 'bar' && d.scale?.y && d.scale.y.min < d.floor - 1e-9) errs.push(`${w}: the reference scale starts below ${d.floor}, a value the data cannot take`);
  for (const c of d.columns) if (c.unit && (c.wrongUnits || []).includes(c.unit)) errs.push(`${w}: column ${c.id} lists its own unit as wrong`);
  if (/\{\w+\}/.test(JSON.stringify([d.title, d.text, d.caption, d.columns]))) errs.push(`${w}: a {placeholder} was left unfilled`);
  const ys = d.rows.map(r => r[yi]), all = ys.concat(d.err ? ys.map((v, k) => v + d.err[k]).concat(ys.map((v, k) => v - d.err[k])) : []);
  const fails = M.graph.checkScale(d.scale?.y || {}, all, { name: 'y-axis', bar: d.type === 'bar' }).filter(x => !x.ok);
  if (d.type !== 'bar') fails.push(...M.graph.checkScale(d.scale?.x || {}, d.rows.map(r => r[xi]), { name: 'x-axis' }).filter(x => !x.ok));
  for (const f of fails) errs.push(`${w}: reference scale fails: ${f.msg}`);
  if (d.type !== 'bar' && new Set(d.rows.map(r => r[xi])).size !== d.rows.length && d.type === 'line') errs.push(`${w}: a line graph's x values must differ`);
}
export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  base(data, 'graph-builder', map, errs, 'graph');
  const types = (data.types || []).map(t => t.id);
  if (types.join() !== 'line,bar,scatter') errs.push('types must be line, bar, scatter');
  if ((data.justifications || []).length !== 4) errs.push('four shared justifications');
  const ids = new Set();
  if ((data.datasets || []).length < 4) errs.push('at least four data sets');
  for (const d of data.datasets || []) {
    const w = `data set ${d.id}`;
    if (!d.id || ids.has(d.id)) errs.push(`${w}: missing or duplicate id`); ids.add(d.id);
    if (!d.columns) { errs.push(`${w}: no columns`); continue; }
    checkSet(d, w, types, data, M, errs, map);
    // every value lands on the grid's minor steps within the plotting tolerance
    const yi = d.columns.findIndex(c => c.id === d.dv), ys = d.rows.map(r => r[yi]), my = M.graph.minorStep(d.scale?.y?.interval || 1);
    if (ys.some(v => Math.abs(Math.round((v - d.scale.y.min) / my) * my + d.scale.y.min - v) > my / 2 + 1e-9)) errs.push(`${w}: internal error: a value cannot be placed within half a grid step`);
  }
  const tb = checkTemplates(data, 200, map);
  errs.push(...tb.errs.slice(0, 20));
  for (const k in FLOORS.tables.problems) {
    if (!(tb.count[k] >= FLOORS.tables.problems[k])) errs.push(`Plot the data too thin in ${k}: ${tb.count[k]} new tables (floor ${FLOORS.tables.problems[k]})`);
    if (!(tb.answers[k] >= FLOORS.tables.answers[k])) errs.push(`Plot the data too thin in ${k}: ${tb.answers[k]} reference scales (floor ${FLOORS.tables.answers[k]})`);
  }
  const gt = checkGtype(data, 300, map);
  errs.push(...gt.errs.slice(0, 20));
  for (const k in FLOORS.gtype.problems) {
    if (!(gt.count[k] >= FLOORS.gtype.problems[k])) errs.push(`Which graph? too thin in ${k}: ${gt.count[k]} problems (floor ${FLOORS.gtype.problems[k]})`);
    if (!(gt.answers[k] >= FLOORS.gtype.answers[k])) errs.push(`Which graph? too thin in ${k}: ${gt.answers[k]} answer sets (floor ${FLOORS.gtype.answers[k]})`);
  }
  // Explore's words: each tab's data set exists and its kind of x variable is the kind its graph type needs
  const EX = data.explore;
  if (!EX) errs.push('no "explore" block');
  else {
    for (const s of EX.sets || []) {
      const d = (data.datasets || []).find(x => x.id === s.id);
      if (!d) { errs.push(`explore: unknown data set ${s.id}`); continue; }
      if (KIND_OF[s.kind] !== d.type) errs.push(`explore ${s.id}: kind ${s.kind} does not fit a ${d.type} graph`);
      for (const t of types) if (t !== d.type && !(EX.wrong?.[s.id]?.[t])) errs.push(`explore ${s.id}: no words for drawing it as ${t}`);
    }
    if (new Set((EX.sets || []).map(s => s.kind)).size !== 3) errs.push('explore: one tab for each kind of x variable');
  }
  return errs;
}
/* Plot the data's new tables: n draws per template (bio-skill-problems.js graphData), each checked like an
   authored data set; distinct tables and distinct reference scales counted per kind of graph. */
export function checkTemplates(data, n, map) {
  const { M, P } = runtime(), errs = [], seen = {}, scales = {}, types = (data.types || []).map(t => t.id);
  for (const t of data.templates || []) {
    if (!t.id || !types.includes(t.type)) { errs.push(`template ${t.id}: id and a known type are required`); continue; }
    for (let s = 1; s <= n; s++) {
      let d;
      try { d = P.graphData(M.rng(s * 7919 + t.id.length), t); } catch (e) { errs.push(`template ${t.id}: ${e.message}`); break; }
      if (!d.scale.y || (d.type !== 'bar' && !d.scale.x)) { errs.push(`template ${t.id} draw ${s}: no full-credit scale found`); continue; }
      // the template's bounds travel with the table for checkSet: floor (0 for bars unless set) and ceiling
      const e = []; checkSet({ ...d, floor: t.floor ?? (t.type === 'bar' ? 0 : null), ceil: t.ceil ?? null }, `template ${t.id} draw ${s}`, types, data, M, e, map); errs.push(...e);
      (seen[t.type] = seen[t.type] || new Set()).add(t.id + JSON.stringify(d.rows));
      (scales[t.type] = scales[t.type] || new Set()).add(JSON.stringify(d.scale) + d.columns[1].name);
    }
  }
  const count = {}, answers = {};
  for (const k in seen) { count[k] = seen[k].size; answers[k] = scales[k].size; }
  return { errs, count, answers };
}
/* Which graph?: every key recomputed from the context (the iv on the x-axis, the context's type, its reason). */
export function checkGtype(data, n, map) {
  const { M, P } = runtime(), errs = [], seen = {}, ans = {}, ids = new Set(), pos = {};
  for (const c of (data.practice && data.practice.contexts) || []) {
    if (!c.id || ids.has(c.id)) errs.push(`Which graph? ${c.id}: missing or duplicate id`); ids.add(c.id);
    if (!topicOk(c.topic, map)) errs.push(`Which graph? ${c.id}: unknown topic`);
    if (!['line', 'bar', 'scatter'].includes(c.type)) { errs.push(`Which graph? ${c.id}: type must be line, bar or scatter`); continue; }
    for (let s = 1; s <= n; s++) {
      const x = P.generate.gtype(M.rng(s * 7919 + c.id.length), c), sol = P.solve.gtype(x);
      if (/\{\w+\}/.test(x.text + x.iv + x.dv)) errs.push(`Which graph? ${c.id}: a {placeholder} was left unfilled`);
      const [px, pt, pw] = sol.parts;
      if (px.options[px.correct].toLowerCase() !== x.iv.toLowerCase()) errs.push(`Which graph? ${c.id}: the x-axis key is not the independent variable`);
      if (['line', 'bar', 'scatter'][pt.correct] !== c.type) errs.push(`Which graph? ${c.id}: the graph key is not the context's type`);
      if (pw.options[pw.correct] !== data.justifications[TYPE_REASON[c.type]]) errs.push(`Which graph? ${c.id}: the reason key does not fit the type`);
      for (const q of sol.parts) for (const sl of q.slips || []) if (sl.value === q.correct) errs.push(`Which graph? ${c.id}: a slip names the right option`);
      (pos[c.type] = pos[c.type] || new Set()).add(pw.correct);
      (seen[c.type] = seen[c.type] || new Set()).add(x.text + '|' + x.order.join('|'));
      (ans[c.type] = ans[c.type] || new Set()).add(JSON.stringify([x.iv, x.dv, c.type]));
    }
  }
  // the reason's place must not follow from the kind (review 2026-12-22 should fix 1): every place is used for every kind
  for (const k in pos) if (pos[k].size < 4) errs.push(`Which graph? the reason for a ${k} graph sits in only ${pos[k].size} of the 4 places`);
  const count = {}, answers = {};
  for (const k in seen) { count[k] = seen[k].size; answers[k] = ans[k].size; }
  return { errs, count, answers };
}
