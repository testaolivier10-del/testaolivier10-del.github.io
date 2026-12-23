/* Validator for bio/data/tools/signal-transduction-amplification.json
   (simulator). Checks the data's shape, every stimulus question and the mini
   FRQ, then the science through the model itself (ApBioMath.signal):
   amplification at the enzyme steps and none at the binding steps, the signal
   ending after washout, each drug or toxin acting where the data says, the
   antagonist being surmountable, and every number in the stimulus tables
   recomputed from the model. */
import { runtime, base, question, frq, topicOk } from './_shared.mjs';
/* Tools v2 (2026-12-23, docs/tools-v2-bio-signal-transduction-amplification-brief.md): Follow the signal (kind sig),
   every context drawn n times. Keys recomputed here: amp as the product of the stated numbers (read back from the
   problem text), drug and off from this file's own runs of ApBioMath.signal (not the page's cached runs) with the
   class borders written out again below; a ratio near a border fails. Floors on distinct problems and answer sets. */
export const FLOORS = {
  problems: { amp: 250, drug: 200, off: 200 },
  answers: { amp: 200, drug: 20, off: 10 }
};
const CMP = ['Higher', 'About the same', 'Lower'], FALL = ['More than half of its rise is left', 'Between a twentieth and half of its rise is left', 'Less than a twentieth is left: about back to resting'];
const OFFBY = { R: 'Epinephrine leaves the receptor', G: 'The G protein breaks down its GTP to GDP', cAMP: 'Phosphodiesterase breaks cAMP down to AMP', PhK: 'Phosphatases remove the phosphate groups', GP: 'Phosphatases remove the phosphate groups' };
export function checkPractice(data, n, map) {
  const { M, P } = runtime(), errs = [], seen = {}, ans = {}, pos = {}, p = data.model, runs = {};
  const run = (L, agent, tOff) => { const k = [L, agent, tOff].join('|'); return runs[k] || (runs[k] = M.signal.simulate(p, { L, tOff: tOff == null ? 1e9 : tOff, gprotein: agent === 'on' ? 'on' : agent === 'off' ? 'off' : 'normal', antagonist: agent === 'antagonist', pde: agent === 'pde', pka: agent === 'pka' })); };
  const ids = new Set();
  for (const c of (data.practice && data.practice.contexts) || []) {
    if (!c.id || ids.has(c.id)) errs.push(`practice ${c.id}: missing or duplicate id`); ids.add(c.id);
    if (map !== undefined && !topicOk(c.topic, map)) errs.push(`practice ${c.id}: unknown topic`);
    const cx = { model: p, ...c };
    for (let s = 1; s <= n; s++) {
      const x = P.generate.sig(M.rng(s * 7919 + c.id.length * 31), cx), sol = P.solve.sig(x), pt = sol.parts, w = `practice ${c.id} draw ${s}`;
      if (/\{\w+\}|undefined|NaN/.test(x.text + pt.map(q => q.label).join(' '))) errs.push(`${w}: a placeholder, undefined or NaN in the text`);
      const key = pt.map(q => q.type === 'num' ? q.answer : q.options[q.correct]);
      if (x.ask === 'amp') {
        // every number the answer uses must be printed in the problem
        const nums = (x.text.replace(/<[^>]+>/g, '').match(/\d+(\.\d+)?/g) || []).map(Number), v = x.n;
        Object.values(v).forEach(z => { if (!nums.includes(z)) errs.push(`${w}: ${z} is used but not printed`); });
        const want = x.shape === 'top' ? [v.r * v.g, v.r * v.g * v.c * v.s] : x.shape === 'bottom' ? [v.a * v.k1 * v.k2, v.a * v.k1 * v.k2 * v.k3 * v.s] : [v.t * v.s, v.t * v.s * v.h];
        if (pt[0].answer !== want[0] || pt[1].answer !== want[1]) errs.push(`${w}: amp keys ${key}, by hand ${want}`);
      } else if (x.ask === 'drug') {
        pt.forEach(q => {
          const a = M.signal.at(run(x.L, x.agent, null), x.t)[q.key], b = M.signal.at(run(x.L, 'none', null), x.t)[q.key], r = b > 0 ? a / b : (a > 0 ? Infinity : 1);
          const cls = r >= 1.4 ? 0 : r <= 0.7 ? 2 : (r >= 0.92 && r <= 1.08) ? 1 : null;
          if (cls == null) errs.push(`${w}: ${q.key} ratio ${r.toFixed(2)} sits near a class border`);
          else if (q.options[q.correct] !== CMP[cls]) errs.push(`${w}: ${q.key} keyed ${q.options[q.correct]}, the model gives ${CMP[cls]} (ratio ${r.toFixed(2)})`);
        });
      } else if (x.ask === 'off') {
        const b = M.signal.basal(p), b0 = p.kGP * b.P, rr = run(x.L, x.agent || 'none', 120), top = M.signal.at(rr, 120).rate - b0, now = M.signal.at(rr, 120 + x.dt).rate - b0, f = now / top;
        const cls = f > 0.6 ? 0 : (f < 0.4 && f > 0.07) ? 1 : f < 0.035 ? 2 : null;
        if (cls == null) errs.push(`${w}: ${(100 * f).toFixed(1)}% left sits near a class border`);
        else if (pt[0].options[pt[0].correct] !== FALL[cls]) errs.push(`${w}: fall keyed ${pt[0].options[pt[0].correct]}, the model gives ${FALL[cls]}`);
        if (pt[1].options[pt[1].correct] !== OFFBY[x.step]) errs.push(`${w}: the off switch for ${x.step} is wrong`);
        // the figure draws the curve the key is read from: at the asked time it must give the same class
        const cv = P.sigLeftCurve(p, x.L, x.agent, 120);
        if (cv.length !== 181 || (cls != null && (cv[x.dt] > 0.6 ? 0 : (cv[x.dt] < 0.4 && cv[x.dt] > 0.07) ? 1 : cv[x.dt] < 0.035 ? 2 : null) !== cls)) errs.push(`${w}: the figure's curve does not give the key at ${x.dt} s`);
        if (x.agent === 'on' && /at time 0, together with/.test(x.text)) errs.push(`${w}: a mutant protein or toxin is added with the hormone`);
      } else errs.push(`${w}: unknown ask ${x.ask}`);
      // cholera toxin takes tens of minutes to act: its cells are treated an hour beforehand; a drug given "from the
      // start" says so before its name; nothing reads "Number of glucose"
      if (/cholera toxin/.test(x.text) && !/An hour beforehand/.test(x.text)) errs.push(`${w}: cholera toxin given without an hour's pretreatment`);
      if (/<\/b> from the start/.test(x.text) || pt.some(q => /^Number of glucose/.test(q.label))) errs.push(`${w}: drug or quantity wording`);
      pt.forEach(q => { if (q.type === 'choice') (pos[x.ask + ':' + q.key] = pos[x.ask + ':' + q.key] || new Set()).add(q.correct); });
      (seen[x.ask] = seen[x.ask] || new Set()).add(x.text + '|' + pt.map(q => q.label).join('|'));
      (ans[x.ask] = ans[x.ask] || new Set()).add(JSON.stringify(pt.map((q, i) => [q.key, key[i]])));
    }
  }
  for (const k in pos) if (pos[k].size < 2) errs.push(`practice ${k}: the key always sits in the same place`);
  const count = {}, answers = {};
  for (const k in seen) { count[k] = seen[k].size; answers[k] = ans[k].size; }
  return { errs, count, answers };
}


const SLUG = 'signal-transduction-amplification';
const NONE = { L: 0, tOff: 120, antagonist: false, gprotein: 'normal', pde: false, pka: false };

/* The rows a table's "check" spec gives (also used to write the tables). */
export function expectedRows(ck, data, M) {
  const S = M.signal, p = data.model, cond = o => ({ ...NONE, ...ck.base, ...o });
  if (ck.x === 'stage') {
    const a = S.at(S.simulate(p, cond({})), ck.t);
    return ck.stages.map(id => [data.stages.find(s => s.id === id).name, S.fmt(a[id])]);
  }
  const val = (c, t) => (S.at(S.simulate(p, c), t)[ck.stage] / (ck.scale || 1)).toFixed(ck.d);
  if (ck.x === 't') {
    const sims = ck.series.map(o => S.simulate(p, cond(o)));
    return ck.at.map(t => [String(t), ...sims.map(s => (S.at(s, t)[ck.stage] / (ck.scale || 1)).toFixed(ck.d))]);
  }
  if (ck.x === 'L') return ck.at.map(L => [String(L), ...ck.series.map(o => val(cond({ ...o, L }), ck.t))]);
  throw new Error(`unknown check x "${ck.x}"`);
}

export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  base(data, SLUG, map, errs, 'simulator');
  const S = M.signal, p = data.model;
  if (!p) { errs.push('no "model" parameters'); return errs; }
  for (const k of ['dt', 'sample', 'tEnd', 'Rtot', 'Kd', 'kR', 'antag', 'Gtot', 'kAct', 'kBasal', 'kHyd', 'ACtot', 'KG', 'kAC', 'kPDE', 'pdeLeft', 'n', 'Kc', 'PKAtot', 'pkaBlock', 'Ktot', 'k1', 'kp1', 'Ptot', 'k2', 'kp2', 'kGP'])
    if (typeof p[k] !== 'number') errs.push(`model.${k} must be a number`);
  const ids = (data.stages || []).map(s => s.id);
  if (ids.join() !== S.STAGES.join()) errs.push(`stages must be ${S.STAGES.join(', ')} in pathway order`);
  const at = (c, t) => S.at(S.simulate(p, { ...NONE, ...c }), t);
  const on = at({ L: 10 }, 60), rest = at({}, 60);
  // the "amplifies" flags match the model's counts at 10 nM, 60 s
  (data.stages || []).forEach((s, i) => {
    if (!i) return;
    const ratio = on[s.id] / on[ids[i - 1]];
    if (s.amplifies && !(ratio > 2)) errs.push(`stage ${s.id} is marked as amplifying, but the model gives ${ratio.toFixed(2)} per ${ids[i - 1]}`);
    if (!s.amplifies && !(ratio < 1)) errs.push(`stage ${s.id} is marked as not amplifying, but the model gives ${ratio.toFixed(2)} per ${ids[i - 1]}`);
  });
  if (!(on.rate / on.R > 1000)) errs.push('the overall amplification (glucose per second per bound receptor) must be large');
  if (!(rest.rate < 0.01 * on.rate)) errs.push('a resting cell must release little glucose');
  if (Math.abs(on.R / p.Rtot - 10 / (10 + p.Kd)) > 0.01) errs.push('receptor occupancy must reach L/(L + Kd)');
  // termination after washout
  const off = at({ L: 10, tOff: 120 }, 240);
  if (!(off.rate < 0.02 * on.rate && off.G < 2 * rest.G)) errs.push('the signal must end within 2 minutes of washout');
  // each block acts at its step
  const pde = at({ L: 10, tOff: 120, pde: true }, 240), lockOn = at({ tOff: 120, L: 10, gprotein: 'on' }, 240);
  if (!(pde.rate > 0.5 * on.rate && pde.cAMP > 10 * rest.cAMP)) errs.push('a phosphodiesterase inhibitor must keep cAMP and the response up after washout');
  if (!(lockOn.G > 0.9 * p.Gtot)) errs.push('a locked-on G protein must stay active after washout');
  const lockOff = at({ L: 100, gprotein: 'off' }, 60);
  if (!(lockOff.R > 0.8 * p.Rtot && lockOff.G < 1 && lockOff.rate < 0.001 * on.rate)) errs.push('a locked-off G protein must stop the signal after the receptor');
  const pka = at({ L: 10, pka: true }, 60);
  if (Math.abs(pka.cAMP / on.cAMP - 1) > 1e-9 || pka.PKA !== 0 || !(pka.rate < 0.001 * on.rate)) errs.push('a PKA inhibitor must leave cAMP unchanged and stop every step after PKA');
  const a10 = at({ L: 10, antagonist: true }, 60), a200 = at({ L: 200, antagonist: true }, 60), n200 = at({ L: 200 }, 60);
  if (!(a10.rate < 0.2 * on.rate && a200.rate > 0.8 * n200.rate)) errs.push('the antagonist must block at 10 nM and be overcome at 200 nM (competitive)');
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
  // the numeric item: cAMP per bound receptor from Table 1's rounded values
  const q2 = (data.questions || []).find(q => q.id === `${SLUG}:liver:2`);
  if (q2) {
    const t1 = data.stimuli['sig-s1'].tables[0].rows, num = r => Number(r[1].replace(/,/g, ''));
    const want = num(t1[3]) / num(t1[0]);
    if (Math.abs(q2.numeric.answer - want) > 0.5) errs.push(`${SLUG}:liver:2: answer ${q2.numeric.answer}, Table 1 gives ${want}`);
  }
  if (!data.frq) errs.push('a simulator ends with a mini FRQ'); else frq(data.frq, SLUG, map, errs);
  // tools v2: Follow the signal and Explore's words
  const pr = checkPractice(data, 300, map);
  errs.push(...pr.errs);
  if (!data.practice) errs.push('no "practice" block (Follow the signal)');
  else for (const k in FLOORS.problems) {
    if (!(pr.count[k] >= FLOORS.problems[k])) errs.push(`Follow the signal too thin in ${k}: ${pr.count[k]} problems (floor ${FLOORS.problems[k]})`);
    if (!(pr.answers[k] >= FLOORS.answers[k])) errs.push(`Follow the signal too thin in ${k}: ${pr.answers[k]} answer sets (floor ${FLOORS.answers[k]})`);
  }
  const EX = data.explore;
  if (!EX) errs.push('no "explore" block');
  else for (const k of ['amplify', 'off']) if (!EX.purpose?.[k] || !EX.cue?.[k] || !EX.takeaway?.[k]) errs.push(`explore: tab ${k} needs a purpose line, a cue and a takeaway`);
  return errs;
}
