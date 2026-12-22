/* Validator for statistics/data/tools/chi-square-lab.json (chi-square lab), run by
   scripts/check-apstat-content.mjs. OWNED BY THIS TOOL ONLY.
   check(data, map) -> problems. It regenerates 300 problems per context and
   type with the model the page runs (ApStatMath.chiSquareLab) and then
   recomputes every key independently from the problem's table (never
   through the model or chi2table): each expected count from the margins,
   the cell's component, df = (r - 1)(c - 1), χ² as the sum of components,
   the upper-tail p-value with ApStatDist.chi2Sf, the decision against
   alpha, and for the chooser (found among the context's framings by its
   story) the test that fits the design (homogeneity, independence, or a
   two-sample z test for a one sided claim), its null hypothesis and that
   test's large counts condition (for the z test from the pooled proportion
   p_c: n1 p_c, n1(1 - p_c), n2 p_c, n2(1 - p_c) each at least 10). Goodness
   of fit is not in the revised course (docs/apstat-spec.md decision 8): no
   framing and no option may name it. */
import { frame, sweep, close } from './_drills.mjs';
import { runtime } from './_shared.mjs';

const TYPES = ['expected', 'chooser'];
const step = (p, k) => p.steps.find(s => s.key === k);
const key = s => s.cell.answer;

function margins(obs) {
  const R = obs.length, C = obs[0].length, rows = obs.map(r => r.reduce((a, b) => a + b, 0)), cols = [];
  for (let j = 0; j < C; j++) { let s = 0; for (let i = 0; i < R; i++) s += obs[i][j]; cols.push(s); }
  const N = rows.reduce((a, b) => a + b, 0), E = obs.map((r, i) => r.map((_, j) => rows[i] * cols[j] / N));
  let chi2 = 0, minE = Infinity;
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { chi2 += (obs[i][j] - E[i][j]) ** 2 / E[i][j]; minE = Math.min(minE, E[i][j]); }
  return { R, C, rows, cols, N, E, chi2, minE, df: (R - 1) * (C - 1) };
}

export function recheck(p, c, w, errs) {
  const { Dist, M } = runtime();
  const d = p.data, bad = m => errs.push(`${w}: ${m}`);
  if (!d || !Array.isArray(d.obs)) return bad('no table on the problem');
  if (d.obs.some(r => r.some(x => !Number.isInteger(x) || x < 0))) bad('a count is not a whole number');
  if (p.type === 'expected') {
    if (d.obs.length !== c.rows.length || d.obs[0].length !== c.cols.length) bad('table shape does not match the labels');
    if (d.design !== c.design) bad('design');
    const m = margins(d.obs);
    const E = m.E[d.i][d.j], O = d.obs[d.i][d.j];
    if (!close(key(step(p, 'E')), E)) bad('expected count key');
    if (!close(key(step(p, 'comp')), (O - E) ** 2 / E)) bad('component key');
    if (key(step(p, 'df')) !== m.df) bad('df key');
    if (!close(key(step(p, 'chi2')), m.chi2)) bad('chi-square key');
    const pv = Dist.chi2Sf(m.chi2, m.df);
    if (!close(key(step(p, 'p')), pv, 1e-9, 1e-12)) bad('p-value key');
    if (m.minE < 5) bad('a test problem with an expected count below 5');
    if (Math.abs(pv - d.alpha) < 0.01) bad('p-value too close to alpha');
    const dk = step(p, 'decide'), ck = step(p, 'conclude'), reject = pv < d.alpha;
    if (!dk.options[dk.correct].includes(reject ? 'less' : 'greater') || !/(, reject|, fail to reject)/.test(dk.options[dk.correct]) || (reject ? /fail/.test(dk.options[dk.correct]) : !/fail/.test(dk.options[dk.correct]))) bad('decision key');
    if (!ck.options[ck.correct].startsWith(reject ? 'There is convincing' : 'There is not convincing')) bad('conclusion key');
    if (!ck.options[ck.correct].includes(c.design === 'independence' ? 'association' : 'distribution')) bad('conclusion wording does not match the design');
  } else if (p.type === 'chooser') {
    // the framing the problem came from: the context itself or one of its alt studies, found by its story
    const fr = [c, ...(c.alt || [])].find(f => p.text.includes(f.story));
    if (!fr) return bad('the story is not one of the context\'s framings');
    const design = fr.design, cols = fr.cols || c.cols;
    if (d.design !== design) bad('design');
    if (d.obs[0].length !== cols.length) bad('table shape does not match the categories');
    const t = step(p, 'test'), h = step(p, 'hyp'), co = step(p, 'cond');
    if (p.steps.some(s => [s.label, ...(s.options || []), ...(s.why || [])].some(x => /goodness of fit/i.test(x || '')))) bad('goodness of fit named in an item (decision 8)');
    if (p.solution.some(x => /goodness of fit/i.test(x))) bad('goodness of fit named in the solution (decision 8)');
    const want = { homogeneity: 'for homogeneity', independence: 'for independence', twoprop: 'difference of proportions' }[design];
    if (!t.options[t.correct].endsWith(want)) bad('test key');
    let minE;
    if (design === 'twoprop') {
      if (d.obs.length !== 2 || cols.length !== 2) bad('a two-proportion table is two groups by yes and no');
      const n1 = d.obs[0][0] + d.obs[0][1], n2 = d.obs[1][0] + d.obs[1][1], pc = (d.obs[0][0] + d.obs[1][0]) / (n1 + n2);
      minE = Math.min(n1 * pc, n1 * (1 - pc), n2 * pc, n2 * (1 - pc));
      if (!close(d.pc, pc)) bad('pooled proportion');
      if (!co.label.includes(`= ${M.fixed(pc, 3)}$`) || !co.label.includes(`is ${M.fixed(minE, 2)}.`)) bad('the condition step does not show p_c and the smallest product');
      if (!/^\$H_0\$: \$p_1 = p_2\$/.test(h.options[h.correct])) bad('hypothesis key');
      if (!/greater|more often|higher|more likely/.test(fr.story)) bad('a two-proportion story must make a one sided claim');
    } else {
      if (d.obs.length !== fr.rows.length) bad('table shape does not match the labels');
      if (fr.rows.length === 2 && cols.length === 2) bad('a 2 by 2 chi-square study also fits a z test: give it a third category');
      minE = margins(d.obs).minE;
      if (!h.options[h.correct].includes(design === 'independence' ? 'no association' : 'is the same for')) bad('hypothesis key');
    }
    if (!close(d.minE, minE)) bad('smallest expected count');
    const cut = design === 'twoprop' ? 10 : 5;
    if (!co.options[co.correct].startsWith(minE >= cut ? 'Yes' : 'No')) bad('condition key');
  } else bad(`unknown type ${p.type}`);
}

export function check(data, map) {
  const errs = [];
  frame(data, 'chi-square-lab', 'simulator', map, errs);
  const { model } = runtime('chi-square-lab');
  if (!model || typeof model.generate !== 'function') { errs.push('statistics/assets/tools/math/chi-square-lab.js does not register ApStatMath.chiSquareLab with a generate()'); return errs; }
  for (const c of data.contexts || []) {
    for (const t of c.types || []) if (!TYPES.includes(t)) errs.push(`context ${c.id}: unknown type ${t}`);
    if (!['homogeneity', 'independence'].includes(c.design)) errs.push(`context ${c.id}: design must be homogeneity or independence`);
    for (const a of c.alt || []) {
      const w = `context ${c.id} framing ${a.design}`;
      if (!['homogeneity', 'independence', 'twoprop'].includes(a.design)) errs.push(`${w}: unknown design${a.design === 'gof' ? ' (goodness of fit is not in the revised course, decision 8)' : ''}`);
      if (!a.story) errs.push(`${w}: a story is required`);
      if (a.design === 'twoprop' && (!a.ps || a.ps.length !== 2 || !a.rows || a.rows.length !== 2 || !a.groups || !a.success || !a.rowNs || !a.cols || a.cols.length !== 2)) errs.push(`${w}: two rows, two groups, two columns, ps, rowNs and success are required`);
      if ((a.design === 'homogeneity' || a.design === 'independence') && (!a.rows || !a.base || a.base.length !== (a.cols || c.cols).length || !a.rowVar)) errs.push(`${w}: rows, rowVar and base (one per category) are required`);
    }
    if (new Set([c.story, ...(c.alt || []).map(a => a.story)]).size !== 1 + (c.alt || []).length) errs.push(`context ${c.id}: two framings share a story`);
    if (c.base && c.base.length !== c.cols.length) errs.push(`context ${c.id}: base has ${c.base.length} proportions for ${c.cols.length} columns`);
  }
  for (const s of (data.explore && data.explore.studies) || []) {
    if (s.obs.length !== s.rows.length || s.obs.some(r => r.length !== s.cols.length)) errs.push(`study ${s.id}: table shape does not match the labels`);
    else if (margins(s.obs).minE < 5) errs.push(`study ${s.id}: an expected count below 5`);
  }
  sweep(data, errs, model.generate, (p, c, w) => recheck(p, c, w, errs), c => c.types || [undefined]);
  return errs;
}
