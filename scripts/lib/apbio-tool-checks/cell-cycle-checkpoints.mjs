/* Validator for bio/data/tools/cell-cycle-checkpoints.json (simulator).
   Checks the data's shape, every stimulus question and the mini FRQ, then the
   science through the model itself (ApBioMath.cellCycle): a normal dish
   doubles in about a day, no growth factor sends cells to G0, Rb loss,
   cyclin D–CDK overactivity and a stuck ras-like protein each let cells
   divide without growth factor, p53 lets few damaged cells divide while its
   loss lets many through, a spindle poison holds cells in M with 4 units of
   DNA, and every number in the stimulus tables is recomputed from the model. */
import { runtime, base, question, frq, topicOk } from './_shared.mjs';
/* Tools v2 (2026-12-23, docs/tools-v2-bio-cell-cycle-checkpoints-brief.md): Predict the cells (kind cc), every context
   drawn n times, every key recomputed here by its own rule (never through the page's solver), floors on distinct
   problems and distinct answer sets per ask, the key's place spread over the options, and no problem text that states
   its own answer. */
export const FLOORS = {
  problems: { time: 400, dna: 180, arrest: 80, gene: 150 },
  answers: { time: 400, dna: 40, arrest: 10, gene: 4 }
};
// DNA as a multiple of G1, chromosomes as a multiple of 2n, chromatids as a multiple of 2n (null: not asked)
const STATE = { g0: [1, 1, 1], g1: [1, 1, 1], h1: [1, 1, 1], smid: [1.5, 1, null], g2: [2, 1, 2], h2: [2, 1, 2], pro: [2, 1, 2], meta: [2, 1, 2], spin: [2, 1, 2], ana: [2, 2, null], dau: [1, 1, 1] };
// where the cells stop, their DNA, cyclin B–CDK1, damaged cells dividing, apoptosis (option text, by scenario)
const ARREST = {
  nogf: { where: 'Resting in G0 or held in G1', dna: '2 units, like a G1 cell', mpf: 'Low' },
  gf: { where: 'Spread over the whole cycle: still dividing', dna: 'Anywhere from 2 to 4 units: cells are in every phase' },
  rb: { where: 'Spread over the whole cycle: still dividing', dna: 'Anywhere from 2 to 4 units: cells are in every phase' },
  ras: { where: 'Spread over the whole cycle: still dividing', dna: 'Anywhere from 2 to 4 units: cells are in every phase' },
  cycd: { where: 'Spread over the whole cycle: still dividing', dna: 'Anywhere from 2 to 4 units: cells are in every phase' },
  spin: { where: 'Stuck in mitosis', dna: '4 units, like a G2 cell', mpf: 'High' },
  cycb: { where: 'Stuck in mitosis', dna: '4 units, like a G2 cell', mpf: 'High' },
  cdk2: { where: 'Resting in G0 or held in G1', dna: '2 units, like a G1 cell', mpf: 'Low' },
  cdk1: { where: 'Held at the G2 checkpoint', dna: '4 units, like a G2 cell', mpf: 'Low' },
  dmg53: { dmg: 'Rarely: they are held until repaired, or they die', apo: 'It dies by apoptosis' },
  dmgno53: { dmg: 'Often: nothing holds them back', apo: 'It keeps cycling with the damage' }
};
const ACCEL = new Set(['Ras', 'Myc', 'cyclin D', 'CDK4', 'HER2']), GAIN = new Set(['on', 'amp']);
export function checkPractice(data, n, map) {
  const { M, P } = runtime(), errs = [], seen = {}, ans = {}, pos = {}, near = (a, b, t) => Math.abs(a - b) <= t;
  const ids = new Set();
  for (const c of (data.practice && data.practice.contexts) || []) {
    if (!c.id || ids.has(c.id)) errs.push(`practice ${c.id}: missing or duplicate id`); ids.add(c.id);
    if (map !== undefined && !topicOk(c.topic, map)) errs.push(`practice ${c.id}: unknown topic`);
    for (let s = 1; s <= n; s++) {
      const x = P.generate.cc(M.rng(s * 7919 + c.id.length * 31), c), sol = P.solve.cc(x), pt = sol.parts, w = `practice ${c.id} draw ${s}`;
      if (/\{\w+\}|undefined|NaN/.test(x.text + pt.map(q => q.label).join(' '))) errs.push(`${w}: a placeholder, undefined or NaN in the text`);
      const key = pt.map(q => q.type === 'num' ? q.answer : q.options[q.correct]);
      if (x.ask === 'time') {
        const N = x.N, ct = x.counts, T = x.T;
        if (x.how === 'micro') {
          const Mi = ct.a + ct.b + ct.c + ct.d;
          if (ct.I + Mi !== N || [ct.a, ct.b, ct.c, ct.d].some(v => !(v >= 1))) errs.push(`${w}: the counts do not add up to ${N} or a stage is empty`);
          if (!(Mi / N > 0.03 && Mi / N < 0.17)) errs.push(`${w}: a mitotic index of ${(100 * Mi / N).toFixed(1)}% is not plausible`);
          if (!near(pt[0].answer, 100 * Mi / N, 1e-9)) errs.push(`${w}: mitotic index key`);
          const k = { prophase: ct.a, metaphase: ct.b, anaphase: ct.c, telophase: ct.d }[x.stage];
          const want = x.stage ? 60 * T * k / N : 60 * T * Mi / N;
          if (!near(pt[1].answer, want, 1e-9)) errs.push(`${w}: minutes key ${pt[1].answer}, by hand ${want}`);
        } else {
          if (ct.g + ct.s + ct.m !== N || Math.min(ct.g, ct.s, ct.m) < 0.07 * N) errs.push(`${w}: the phase counts do not add up or one is too small`);
          const k = { G1: ct.g, S: ct.s, 'G2 or M': ct.m }[x.phase];
          if (!near(pt[0].answer, 100 * k / N, 1e-9) || !near(pt[1].answer, T * k / N, 1e-9)) errs.push(`${w}: phase keys`);
        }
      } else if (x.ask === 'dna') {
        const st = STATE[x.state], gv = STATE[x.given];
        if (!st || !gv) { errs.push(`${w}: unknown cell state`); continue; }
        if (!x.text.includes(M.fixed(x.x * gv[0], x.d) + ' pg')) errs.push(`${w}: the given amount is not the given cell's (${x.given})`);
        if (!near(pt[0].answer, x.x * st[0], 1e-9) || pt[1].answer !== x.n2 * st[1]) errs.push(`${w}: DNA or chromosome key`);
        if ((st[2] == null) !== (pt.length === 2) || (st[2] != null && pt[2].answer !== x.n2 * st[2])) errs.push(`${w}: chromatid key`);
        if (x.n2 % 2) errs.push(`${w}: 2n must be even`);
      } else if (x.ask === 'arrest') {
        const want = ARREST[x.scen];
        if (!want) { errs.push(`${w}: unknown scenario ${x.scen}`); continue; }
        pt.forEach(q => { if (q.options[q.correct] !== want[q.key]) errs.push(`${w}: ${q.key} keyed "${q.options[q.correct]}", the rule gives "${want[q.key]}"`); });
        if (pt.length !== 2) errs.push(`${w}: an arrest problem asks two questions`);
        pt.forEach(q => { if (x.text.toLowerCase().includes(q.options[q.correct].toLowerCase())) errs.push(`${w}: the situation states its answer`); });
      } else if (x.ask === 'gene') {
        const acc = ACCEL.has(x.gene), gain = GAIN.has(x.chg), push = acc ? (gain ? 0 : 2) : (gain ? 2 : 1);
        if (pt[0].correct !== (acc ? 0 : 1) || pt[1].correct !== push) errs.push(`${w}: gene keys`);
        // no copies question where the change is not toward dividing, or for gene amplification (not a change in one copy)
        if ((push === 2 || x.chg === 'amp') !== (pt.length === 2) || (pt[2] && pt[2].correct !== (push === 0 ? 0 : 1))) errs.push(`${w}: copies key`);
        // the sentence names the copy before the change, and never puts amplification "in one of its copies"
        if (/in one of its copies of the/.test(x.text) || (x.chg === 'amp' && /one of its two copies/.test(x.text))) errs.push(`${w}: the gene sentence breaks`);
      } else errs.push(`${w}: unknown ask ${x.ask}`);
      pt.forEach(q => { if (q.type === 'choice') (pos[x.ask + ':' + q.key] = pos[x.ask + ':' + q.key] || new Set()).add(q.correct); });
      (seen[x.ask] = seen[x.ask] || new Set()).add(x.text + JSON.stringify(x.counts || '') + '|' + pt.map(q => q.label).join('|'));
      (ans[x.ask] = ans[x.ask] || new Set()).add(JSON.stringify(pt.map((q, i) => [q.key, key[i]])));
    }
  }
  for (const k in pos) if (pos[k].size < 2) errs.push(`practice ${k}: the key always sits in the same place`);
  const count = {}, answers = {};
  for (const k in seen) { count[k] = seen[k].size; answers[k] = ans[k].size; }
  return { errs, count, answers };
}


const SLUG = 'cell-cycle-checkpoints';
const NORMAL = { gf: 1, damage: 0, p53: true, rb: false, cycd: false, ras: false, spindle: false };

/* The rows a table's "check" spec gives (also used to write the tables). */
export function expectedRows(ck, data, M) {
  const C = M.cellCycle, p = data.model, at = c => C.at(C.simulate(p, { ...NORMAL, ...c }), ck.t);
  if (ck.x === 'cond') return ck.conds.map((c, i) => { const a = at(c); return [ck.labels[i], ...ck.cols.map(([k, d]) => a[k].toFixed(d))]; });
  if (ck.x === 'hist') { const as = ck.conds.map(at); return data.histBins.map((b, i) => [b, ...as.map(a => (100 * a.hist[i] / a.N).toFixed(1))]); }
  throw new Error(`unknown check x "${ck.x}"`);
}

export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  base(data, SLUG, map, errs, 'simulator');
  const C = M.cellCycle, p = data.model;
  if (!p) { errs.push('no "model" parameters'); return errs; }
  for (const k of ['dt', 'G1', 'G1min', 'G1fast', 'S', 'G2', 'M', 'kre', 'repair', 'apoptosis', 'escape', 'warm', 'N0', 'tEnd'])
    if (typeof p[k] !== 'number') errs.push(`model.${k} must be a number`);
  if (Math.abs(p.G1 + p.S + p.G2 + p.M - 24) > 1e-9) errs.push('the phase lengths must add up to the 24-hour cycle the data describes');
  if ((data.histBins || []).length !== 6) errs.push('histBins needs 6 labels (2, four S classes, 4)');
  const at = (c, t = 48) => C.at(C.simulate(p, { ...NORMAL, ...c }), t);
  const n0 = at({}, 0), n24 = at({}, 24), n48 = at({});
  if (Math.abs(n0.N - p.N0) > 1e-6) errs.push(`the dish must start with ${p.N0} cells`);
  if (!(n24.N / n0.N > 1.9 && n24.N / n0.N < 2.1)) errs.push(`a normal dish must about double in 24 h (${(n24.N / n0.N).toFixed(2)})`);
  const sum = n48.pctG1 + n48.pctS + n48.pctG2M;
  if (Math.abs(sum - 100) > 1e-6) errs.push('the phase percentages must add up to 100');
  if (Math.abs(n48.hist.reduce((a, b) => a + b, 0) - n48.N) > 1e-6) errs.push('the DNA histogram must count every cell');
  // growth factor and the G1 checkpoint
  const noGF = at({ gf: 0 });
  if (!(noGF.divRate < 0.01 && noGF.G0 / noGF.N > 0.95)) errs.push('without growth factor normal cells must stop in G0');
  for (const k of ['rb', 'cycd', 'ras']) {
    const m = at({ gf: 0, [k]: true });
    if (!(m.divRate > 0.8 * n48.divRate)) errs.push(`${k}: the mutation must let cells keep dividing without growth factor`);
  }
  const half = at({ gf: 0.5 });
  if (!(half.divRate > noGF.divRate && half.divRate < n48.divRate)) errs.push('half the growth factor must give an in-between division rate');
  if (!(at({ cycd: true }, 72).N > at({}, 72).N)) errs.push('cyclin D–CDK overactivity must make the population grow faster');
  // damage and p53
  const dam = at({ damage: 0.02 }), lost = at({ damage: 0.02, p53: false });
  if (!(dam.pctDivDam < 3 && lost.pctDivDam > 10 * dam.pctDivDam)) errs.push('with working p53 few damaged cells may divide; losing p53 must let many more through');
  if (!(dam.cumDied > 0 && lost.cumDied === 0)) errs.push('apoptosis needs working p53');
  if (at({ p53: false }).N !== n48.N) errs.push('without damage, losing p53 must change nothing');
  // the spindle checkpoint
  const sp = at({ spindle: true }, 24);
  if (!(sp.div === 0 && sp.hist[5] / sp.N > 0.95)) errs.push('a spindle poison must stop division and hold cells with 4 units of DNA');
  // the stimulus tables, recomputed from the model
  for (const [sid, s] of Object.entries(data.stimuli || {})) for (const t of s.tables || []) {
    if (!t.check) { errs.push(`${sid}: every table needs a "check" spec`); continue; }
    let want;
    try { want = expectedRows(t.check, data, M); } catch (e) { errs.push(`${sid}: ${e.message}`); continue; }
    if (t.rows.length !== want.length) { errs.push(`${sid} "${t.caption}": ${t.rows.length} rows, the check gives ${want.length}`); continue; }
    want.forEach((row, i) => row.forEach((v, j) => {
      if (t.rows[i][j] !== v) errs.push(`${sid} "${t.caption}": row ${i + 1} column ${j + 1} says ${t.rows[i][j]}, the model gives ${v}`);
    }));
  }
  const qids = new Set();
  for (const q of data.questions || []) question(q, SLUG, map, data.stimuli, errs, qids);
  const n = (data.questions || []).length;
  if (n < 3 || n > 5) errs.push(`a simulator has 3-5 stimulus questions (${n})`);
  // the numeric item: the ratio of the two damaged-division percentages in Table 1
  const q3 = (data.questions || []).find(q => q.id === `${SLUG}:dish:3`);
  if (q3) {
    const t1 = data.stimuli['cc-s1'].tables[0].rows, want = Math.round(Number(t1[2][5]) / Number(t1[1][5]));
    if (q3.numeric.answer !== want) errs.push(`${SLUG}:dish:3: answer ${q3.numeric.answer}, Table 1 gives ${want}`);
  }
  if (!data.frq) errs.push('a simulator ends with a mini FRQ'); else frq(data.frq, SLUG, map, errs);
  // tools v2: Predict the cells and Explore's words
  const pr = checkPractice(data, 300, map);
  errs.push(...pr.errs);
  if (!data.practice) errs.push('no "practice" block (Predict the cells)');
  else for (const k in FLOORS.problems) {
    if (!(pr.count[k] >= FLOORS.problems[k])) errs.push(`Predict the cells too thin in ${k}: ${pr.count[k]} problems (floor ${FLOORS.problems[k]})`);
    if (!(pr.answers[k] >= FLOORS.answers[k])) errs.push(`Predict the cells too thin in ${k}: ${pr.answers[k]} answer sets (floor ${FLOORS.answers[k]})`);
  }
  const EX = data.explore;
  if (!EX) errs.push('no "explore" block');
  else for (const k of ['cyclins', 'damage', 'growth']) if (!EX.purpose?.[k] || !EX.cue?.[k] || !EX.takeaway?.[k]) errs.push(`explore: tab ${k} needs a purpose line, a cue and a takeaway`);
  return errs;
}
