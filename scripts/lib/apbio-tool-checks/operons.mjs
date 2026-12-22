/* Validator for bio/data/tools/operons.json (simulator).
   Checks the data's shape, every stimulus question and the mini FRQ, then the
   science through the model itself (ApBioMath.operon): the lac operon is on
   only with lactose, and fully only without glucose (CAP–cAMP); lacI⁻ and Oᶜ
   make it constitutive, lacIˢ makes it uninducible, lacZ⁻ keeps the mRNA but
   loses the enzyme; in the merodiploid lacI⁺ is dominant over lacI⁻ (trans),
   lacIˢ is dominant over lacI⁺, and Oᶜ acts only on its own copy (cis); the
   trp operon is off with tryptophan unless trpR⁻ or its operator is Oᶜ; the
   mRNA changes faster than the stable enzyme. Every number in the stimulus
   tables and the numeric answer is recomputed from the model. */
import { runtime, base, question, frq } from './_shared.mjs';

/* The validator's own rules for one copy (review fixes, 2026-12-22, written apart from ApBioMath.operon): the rate a
   strain transcribes at in a medium. lac: repressor on when lacI makes one, O⁺, and not pulled off (lactose and not
   lacIˢ); CAP when crp⁺ and cAMP (cAMP added, or cya⁺ and no glucose); blocked basal, free full with CAP, noCap
   without. trp: blocked when trpR⁺, O⁺ and tryptophan; else trpOn. Working enzyme only from lacZ⁺. */
function rules(p, lac, g, m) {
  if (lac) {
    const rep = g.I !== '-' && g.O === '+' && !(m.lactose && g.I !== 's');
    const cap = g.crp !== '-' && (!!m.camp || (g.cya !== '-' && !m.glucose));
    const rate = rep ? p.basal : cap ? p.full : p.noCap;
    return { rep, cap, rate, mr: rep ? 0 : cap ? 2 : 1, enz: g.Z === '-' ? 0 : rate };
  }
  const rep = g.R !== '-' && g.O === '+' && !!m.trp;
  return { rep, rate: rep ? p.basal : p.trpOn, enz: rep ? p.basal : p.trpOn };
}
/* The time course by small Euler steps (dm/dt = ln2/mHalf (rate − m), de/dt = ln2/eDouble (mZ − e)), from the steady
   state before the change: independent of the closed form in ApBioMath.operon.course. */
function euler(p, r0, r1, z0, z1, t) {
  const a = Math.LN2 / p.mHalf, b = Math.LN2 / p.eDouble, dt = 0.0005;
  let m = r0, e = z0, mz = z0;
  for (let s = 0; s < t / dt - 1e-9; s++) { m += a * (r1 - m) * dt; mz += a * (z1 - mz) * dt; e += b * (mz - e) * dt; }
  return { m, e };
}

/* Predict the cell (practice depth, 2026-12-21; deepened 2026-12-22): problems drawn as the page draws them
   (ApBioProblems kind "op"); every key recomputed here by rules() and euler() above, never through the solver or
   ApBioMath.operon. Distinct problems and distinct answer sets counted per context kind (lac, trp, lac-time, trp-time,
   lac-cap). */
export function checkPractice(data, n = 400) {
  const errs = [], count = {}, answers = {};
  const { M, P } = runtime();
  const pr = data.practice, p = data.model;
  if (!pr) return { errs, count, answers };
  if (!P.generate.op || !P.solve.op) return { errs: ['ApBioProblems has no "op" kind'], count, answers };
  const seen = {}, ans = {};
  const cls = f => f < 0.2 ? 0 : f > 0.85 ? 2 : 1;
  for (const c0 of pr.contexts || []) {
    if (!c0.id || !c0.topic || !['lac', 'trp'].includes(c0.mode) || (c0.ask && !['time', 'cap'].includes(c0.ask)) || (c0.ask === 'cap' && c0.mode !== 'lac')) { errs.push(`practice context ${c0.id}: id, topic, mode lac or trp, ask time or cap (lac)`); continue; }
    const c = { ...c0, model: data.model }, kk = c.mode + (c.ask ? '-' + c.ask : '');
    for (let s = 1; s <= n; s++) {
      const r = M.rng(s * 7919 + c.id.length), x = P.generate.op(r, c), sol = P.solve.op(x), g = x.geno, m = x.medium, w = `practice ${c.id} seed ${s}`, lac = c.mode === 'lac';
      const key = k => { const q = sol.parts.find(z => z.key === k); return q ? (q.type === 'num' ? q.answer : q.correct) : undefined; };
      if (c.ask === 'time') {
        const R0 = rules(p, lac, g, x.before), R1 = rules(p, lac, g, m), at = euler(p, R0.rate, R1.rate, R0.enz, R1.enz, x.t);
        const fm = (at.m - R0.rate) / (R1.rate - R0.rate), fe = (at.e - R0.enz) / (R1.enz - R0.enz);
        if (Math.abs(R1.rate - R0.rate) < 1e-9) errs.push(`${w}: the change must change the transcription rate`);
        for (const f of [fm, fe]) if (Math.abs(f - 0.2) < 0.04 || Math.abs(f - 0.85) < 0.04) errs.push(`${w}: a level sits on a class border (${f.toFixed(3)} at ${x.t} min)`);
        if (key('rep') !== (R1.rep ? 0 : 1) || key('mnow') !== cls(fm) || key('enow') !== cls(fe)) errs.push(`${w}: keys (${x.scen} ${x.t} min: ${fm.toFixed(3)} ${fe.toFixed(3)})`);
        const fall = R1.rate < R0.rate;
        const ml = key('mleft'), el = key('eleft');
        if (fall && x.t <= 10 ? Math.abs(ml - 100 * 2 ** (-x.t / p.mHalf)) > 1e-6 : ml !== undefined) errs.push(`${w}: mRNA left`);
        if (fall && x.t >= 20 ? Math.abs(el - 100 * 2 ** (-x.t / p.eDouble)) > 1e-6 : el !== undefined) errs.push(`${w}: enzyme left`);
        if (x.t > p.tEnd) errs.push(`${w}: time past the model's end`);
      } else if (lac) {
        if (c.ask === 'cap' && !(g.crp === '-' || g.cya === '-')) errs.push(`${w}: a cap problem needs crp⁻ or cya⁻`);
        if (m.camp && m.glucose) errs.push(`${w}: cAMP is added only without glucose (inducer exclusion left out)`);
        const R = rules(p, true, g, m);
        if (key('rep') !== (R.rep ? 0 : 1) || key('cap') !== (R.cap ? 0 : 1) || key('mrna') !== R.mr || key('enz') !== (R.enz > p.basal ? 0 : 1)) errs.push(`${w}: keys (${JSON.stringify(g)} ${m.id})`);
        if (g.Z === '-' && !/IPTG/.test(x.text)) errs.push(`${w}: a lacZ⁻ strain must state the allolactose assumption`);
      } else {
        const R = rules(p, false, g, m);
        if (key('rep') !== (R.rep ? 0 : 1) || key('mrna') !== (R.rep ? 0 : 1)) errs.push(`${w}: keys (${JSON.stringify(g)} ${m.id})`);
      }
      if (!x.text || !sol.steps.length) errs.push(`${w}: text and steps are required`);
      if (/ - |—/.test(x.text)) errs.push(`${w}: a dash used as punctuation`);
      if ((x.text.match(/<p>/g) || []).length !== (x.text.match(/<\/p>/g) || []).length) errs.push(`${w}: unbalanced paragraphs`);
      for (const q of sol.parts) for (const sl of q.slips || []) if (q.type === 'num' && Math.abs(sl.value - q.answer) <= q.tol) errs.push(`${w}: a slip is graded right in ${q.key}`);
      (seen[kk] = seen[kk] || new Set()).add(JSON.stringify([g, m.id, x.scen, x.t]));
      (ans[kk] = ans[kk] || new Set()).add(JSON.stringify(sol.parts.map(q => q.type === 'num' ? q.answer : q.correct)));
    }
  }
  for (const k in seen){ count[k] = seen[k].size; answers[k] = ans[k].size; }
  return { errs, count, answers };
}
/* Floors (300 draws per context in check(); 2026-12-22): lac and trp are the whole single copy space. */
export const FLOORS = {
  problems: { lac: 48, trp: 8, 'lac-time': 26, 'trp-time': 14, 'lac-cap': 36 },
  answers: { lac: 6, trp: 2, 'lac-time': 12, 'trp-time': 8, 'lac-cap': 6 }
};

const SLUG = 'operons';
const WT_LAC = { I: '+', O: '+', Z: '+' }, WT_TRP = { R: '+', O: '+' };

/* The rows a table's "check" spec gives (also used to write the tables). */
export function expectedRows(ck, data, M) {
  const O = M.operon, p = data.model;
  if (ck.x === 'steady') return ck.strains.map(s => [s.label, ...ck.conds.map(c => O.state(p, { mode: ck.mode, ...c, copies: s.copies })[ck.field].toFixed(ck.d))]);
  if (ck.x === 'course') {
    const co = O.course(p, { mode: ck.mode, ...ck.before, copies: ck.copies }, { mode: ck.mode, ...ck.after, copies: ck.copies });
    return ck.times.map(t => { const a = O.at(co, t); return [String(t), a.m.toFixed(ck.d), a.e.toFixed(ck.d)]; });
  }
  throw new Error(`unknown check x "${ck.x}"`);
}

export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  base(data, SLUG, map, errs, 'simulator');
  const O = M.operon, p = data.model;
  if (!p) { errs.push('no "model" parameters'); return errs; }
  for (const k of ['basal', 'full', 'noCap', 'trpOn', 'mHalf', 'eDouble', 'tStart', 'tEnd', 'dt'])
    if (typeof p[k] !== 'number') errs.push(`model.${k} must be a number`);
  if (!(p.basal < p.noCap && p.noCap < p.full)) errs.push('the lac rates must order basal < no CAP < full');
  for (const k of ['lacGenes', 'trpGenes', 'lacStarts', 'trpStarts']) if (!Array.isArray(data[k]) || !data[k].length) errs.push(`"${k}" is required`);
  const lac = (copies, c) => O.state(p, { mode: 'lac', ...c, copies });
  const trp = (copies, c) => O.state(p, { mode: 'trp', ...c, copies });
  const GL = { glucose: true, lactose: false }, GLL = { glucose: true, lactose: true }, NL = { glucose: false, lactose: false }, ON = { glucose: false, lactose: true };
  const wt = [WT_LAC];
  // wild type: Table 16.2's pattern
  if (!(lac(wt, GL).m === p.basal && lac(wt, NL).m === p.basal)) errs.push('without lactose the repressor must hold the lac operon at the basal rate');
  if (!(lac(wt, ON).m === p.full && lac(wt, GLL).m === p.noCap)) errs.push('with lactose the lac operon must be fully on without glucose and low with glucose');
  if (lac(wt, NL).cap !== true || lac(wt, GL).cap !== false) errs.push('CAP–cAMP must bind only without glucose');
  // single mutations
  const mut = k => [{ ...WT_LAC, ...k }];
  if (!(lac(mut({ I: '-' }), NL).m === p.full && lac(mut({ I: '-' }), GL).m === p.noCap)) errs.push('lacI⁻ must make the operon constitutive');
  if (!(lac(mut({ O: 'c' }), NL).m === p.full)) errs.push('Oᶜ must make the operon constitutive');
  if (lac(mut({ I: 's' }), ON).m !== p.basal) errs.push('lacIˢ must keep the operon off even with lactose');
  if (!(lac(mut({ Z: '-' }), ON).m === p.full && lac(mut({ Z: '-' }), ON).e === 0)) errs.push('lacZ⁻ must keep the mRNA and lose the enzyme');
  // merodiploids: trans and cis
  const md = (a, b) => [{ ...WT_LAC, ...a }, { ...WT_LAC, ...b }];
  if (lac(md({ I: '-' }, {}), NL).m !== 2 * p.basal) errs.push('lacI⁻ / F′ lacI⁺: the F′ repressor must act on both operators (trans)');
  if (lac(md({ I: 's' }, {}), ON).m !== 2 * p.basal) errs.push('lacIˢ must be dominant over lacI⁺');
  const cis = lac(md({ O: 'c', Z: '-' }, {}), NL);
  if (!(cis.m === p.full + p.basal && cis.e === p.basal)) errs.push('Oᶜ lacZ⁻ / F′ O⁺ lacZ⁺: Oᶜ must free only its own copy (cis)');
  // trp
  if (!(trp([WT_TRP], { trp: true }).m === p.basal && trp([WT_TRP], { trp: false }).m === p.trpOn)) errs.push('the trp operon must be off with tryptophan and on without it');
  if (trp([{ ...WT_TRP, R: '-' }], { trp: true }).m !== p.trpOn || trp([{ ...WT_TRP, O: 'c' }], { trp: true }).m !== p.trpOn) errs.push('trpR⁻ and a trp Oᶜ operator must keep the trp operon on');
  // dynamics: mRNA settles faster than the enzyme; steady state before 0 min
  const co = O.course(p, { mode: 'lac', ...GL, copies: wt }, { mode: 'lac', ...ON, copies: wt });
  const at = t => O.at(co, t);
  if (at(p.tStart).m !== p.basal || at(0).e !== p.basal) errs.push('the time course must start at the steady state of the starting condition');
  if (!(at(10).m > 0.9 * p.full && at(10).e < 0.25 * p.full)) errs.push('after induction the mRNA must rise within minutes and the enzyme more slowly');
  if (!(at(p.tEnd).e > at(30).e && at(p.tEnd).e < p.full)) errs.push('the enzyme must still be rising toward steady state at the end');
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
  // the numeric item: the enzyme's rate of increase between 20 and 40 min in Table 2
  const q3 = (data.questions || []).find(q => q.id === `${SLUG}:lac:3`);
  if (q3) {
    const rows = data.stimuli['op-s1'].tables[1].rows, v = t => Number(rows.find(r => r[0] === String(t))[2]);
    const want = Math.round((v(40) - v(20)) / 20 * 10) / 10;
    if (Math.abs(q3.numeric.answer - want) > 1e-9) errs.push(`${SLUG}:lac:3: answer ${q3.numeric.answer}, Table 2 gives ${want}`);
  }
  if (!data.frq) errs.push('a simulator ends with a mini FRQ'); else frq(data.frq, SLUG, map, errs);
  const pr = checkPractice(data, 300);
  errs.push(...pr.errs.slice(0, 20));
  if (data.practice) for (const k in FLOORS.problems) {
    if (!(pr.count[k] >= FLOORS.problems[k])) errs.push(`Predict the cell too thin in ${k}: ${pr.count[k]} problems (floor ${FLOORS.problems[k]})`);
    if (!(pr.answers[k] >= FLOORS.answers[k])) errs.push(`Predict the cell too thin in ${k}: ${pr.answers[k]} answer sets (floor ${FLOORS.answers[k]})`);
  }
  return errs;
}
