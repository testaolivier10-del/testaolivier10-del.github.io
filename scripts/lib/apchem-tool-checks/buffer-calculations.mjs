/* Validator for chem/data/tools/buffer-calculations.json (tools v2, docs/tools-v2-chem-buffer-drills-brief.md).
   300 seeded problems per context and kind from ApChemMath.bufcalc.generate (_drills.mjs: every key graded right,
   the key rounded as shown graded right, no mistake graded right), and here, without the generator, every key is
   recomputed from the numbers printed in the problem: pKa from Ka (or 14 − pKb), Henderson-Hasselbalch on the
   amounts, moles from M × L, the moles after a strong acid or base reacts, the leftover over the total volume, the
   equivalence and half-equivalence volumes, the pair nearest the target pH and the mix. Each pair's K must match the
   Buffers drill (chem/data/tools/buffer-drills.json) wherever both list it, and the Explore states (every particle
   count in the Ratio, Moles first and Titration screens, every target on the shelf) are checked against the exact pH. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from './_shared.mjs';
import { frame, sweep, close } from './_drills.mjs';
import { ROOT } from '../apchem-build.mjs';

const TYPES = ['hh', 'add', 'capacity', 'half', 'choose'];
const num = s => Number(String(s).replace(/−/g, '-'));

export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  const B = M.bufcalc;
  frame(data, 'buffer-calculations', 'drill', map, errs);
  let drillCtx = [];
  try { drillCtx = JSON.parse(readFileSync(join(ROOT, 'chem', 'data', 'tools', 'buffer-drills.json'), 'utf8')).contexts || []; } catch (e) { errs.push('cannot read buffer-drills.json to compare K values'); }
  for (const c of data.contexts || []) {
    if (!!c.acid === !!c.base) errs.push(`context ${c.id}: give an acid or a base, not both`);
    if (!Array.isArray(c.types) || c.types.some(t => !TYPES.includes(t))) errs.push(`context ${c.id}: types must come from ${TYPES.join(', ')}`);
    const K = c.acid ? c.acid.Ka : c.base && c.base.Kb;
    if (!(K > 0 && K < 1)) errs.push(`context ${c.id}: K must be between 0 and 1`);
    if (K && Number(K.toPrecision(2)) !== K) errs.push(`context ${c.id}: K is given to two significant figures (unit8-values)`);
    // an acid form that is also a base (H₂PO₄⁻, HCO₃⁻) takes extra H₃O⁺ itself, and its solution alone is not a weak acid:
    // no capacity past the limit and no titration from it
    if (c.amphiprotic && (c.types || []).some(t => t === 'capacity' || t === 'half')) errs.push(`context ${c.id}: an amphiprotic acid form cannot have capacity or half problems`);
    if (!c.amphiprotic && c.acid && /^H.*[⁻]$/.test(c.acid.HA)) errs.push(`context ${c.id}: ${c.acid.HA} is an anion with an H to give: mark it amphiprotic`);
    const d = drillCtx.find(x => x.id === c.id);
    if (d) {
      const dk = d.acid ? d.acid.Ka : d.base.Kb, names = d.acid ? [d.acid.HA, d.acid.A] : [d.base.BH, d.base.B], mine = c.acid ? [c.acid.HA, c.acid.A] : [c.base.BH, c.base.B];
      if (dk !== K || names.join() !== mine.join()) errs.push(`context ${c.id}: differs from the Buffers drill's context (K or formulas)`);
    }
  }
  const pool = data.contexts || [];
  sweep(data, errs, (r, c, t) => B.generate(r, c, t, pool), (p, c, w) => recheck(M, B, p, c, w, errs, pool), c => c.types);
  exploreCheck(data, M, errs);
  return errs;
}

function recheck(M, B, p, c, w, errs, pool) {
  const P = B.pair(c), v = p.values, step = k => p.steps.find(x => x.key === k);
  const pKa = c.acid ? -Math.log10(c.acid.Ka) : 14 + Math.log10(c.base.Kb);
  const ans = k => step(k).cell.answer;
  const shows = (x, n) => { if (!p.text.includes(M.fmt(x, n))) errs.push(`${w}: the text does not show ${M.fmt(x, n)}`); };
  if (!close(P.pKa, pKa, 1e-9)) errs.push(`${w}: pKa ${P.pKa}, recomputed ${pKa}`);
  if (step('pKa') && !(p.type === 'hh' && p.variant === 'ka') && !close(ans('pKa'), pKa, 1e-9)) errs.push(`${w}: the pKa step disagrees`);
  if (p.type === 'hh') {
    if (p.variant === 'conc') { shows(v.cH, 3); shows(v.cA, 3); if (!close(ans('pH'), pKa + Math.log10(v.cA / v.cH), 1e-9)) errs.push(`${w}: pH disagrees with Henderson-Hasselbalch`); }
    if (p.variant === 'mol') { shows(v.nH, 3); shows(v.nA, 3); if (!close(ans('ratio'), v.nA / v.nH, 1e-9) || !close(ans('pH'), pKa + Math.log10(v.nA / v.nH), 1e-9)) errs.push(`${w}: ratio or pH disagrees`); }
    if (p.variant === 'mix') {
      const m = /([\d.]+) mL of ([\d.]+) M [^]*? with ([\d.]+) mL of ([\d.]+) M/.exec(p.text.replace(/<[^>]+>/g, ''));
      if (!m) errs.push(`${w}: cannot read the mixture`);
      else { const n1 = num(m[1]) * num(m[2]) / 1000, n2 = num(m[3]) * num(m[4]) / 1000;
        if (!close(ans('nHA'), n1, 1e-9) || !close(ans('nA'), n2, 1e-9)) errs.push(`${w}: moles from M × L disagree`);
        if (!close(ans('pH'), pKa + Math.log10(n2 / n1), 1e-9)) errs.push(`${w}: the mixture's pH disagrees`); }
    }
    if (p.variant === 'target') {
      if (!p.text.includes(M.fixed(v.target, 2))) errs.push(`${w}: the text does not show the target pH`);
      if (!close(ans('ratio'), 10 ** (v.target - pKa), 1e-9)) errs.push(`${w}: the ratio disagrees with 10^(pH − pKa)`);
    }
    if (p.variant === 'ka') {
      shows(v.cH, 3); shows(v.cA, 3);
      const pk = v.meas - Math.log10(v.cA / v.cH), K = c.base ? 10 ** -(14 - pk) : 10 ** -pk, Ktrue = c.acid ? c.acid.Ka : c.base.Kb;
      if (!close(ans('pKa'), pk, 1e-9) || !close(ans('K'), K, 1e-9)) errs.push(`${w}: pKa or K from the measured pH disagree`);
      if (Math.abs(K / Ktrue - 1) > 0.03) errs.push(`${w}: the measured pH implies K ${K}, far from the pair's ${Ktrue}`);
      if (Math.abs(v.meas - (pKa + Math.log10(v.cA / v.cH))) > 0.0051) errs.push(`${w}: the measured pH is not this buffer's pH`);
    }
  }
  if (p.type === 'add' || p.type === 'capacity') {
    const b = v.B, L = b.VmL / 1000, acid = v.acid;
    if (b.asConc) { shows(b.cH, 3); shows(b.cA, 3); } else { shows(b.nH, 3); shows(b.nA, 3); }
    if (!p.text.includes(M.fixed(b.VmL, 1) + ' mL')) errs.push(`${w}: the buffer volume is not shown`);
    const nH = b.asConc ? b.cH * L : b.nH, nA = b.asConc ? b.cA * L : b.nA;
    if (!/HCl|HNO₃|NaOH|KOH/.test(p.text) || acid !== /HCl|HNO₃/.test(p.text)) errs.push(`${w}: the text names the wrong strong acid or base`);
    const n = v.Vadd ? v.Cadd * v.Vadd / 1000 : v.n;
    if (!close(n, v.n, 1e-9)) errs.push(`${w}: moles added disagree with M × L`);
    if (v.Vadd) { shows(v.Vadd, 3); shows(v.Cadd, 3); }
    const cap = acid ? nA : nH, A2 = acid ? nA - Math.min(n, nA) : nA + Math.min(n, nH), H2 = acid ? nH + Math.min(n, nA) : nH - Math.min(n, nH), left = Math.max(0, n - cap), Vt = L + (v.Vadd || 0) / 1000;
    if (p.type === 'add') {
      if (!(A2 > 0 && H2 > 0)) errs.push(`${w}: the addition exhausts the buffer`);
      if (!close(ans('nA'), A2, 1e-9) || !close(ans('nHA'), H2, 1e-9)) errs.push(`${w}: moles after the reaction disagree`);
      const pH = pKa + Math.log10(A2 / H2), pH0 = pKa + Math.log10(nA / nH);
      if (!close(ans('pH'), pH, 1e-9)) errs.push(`${w}: the new pH disagrees`);
      if (acid ? pH >= pH0 : pH <= pH0) errs.push(`${w}: the pH moves the wrong way`);
      const ex = M.bufferState({ Ka: P.Ka, nHA: nH, nA: nA, V: Vt, b: acid ? -n : n }).pH;
      if (Math.abs(ex - pH) > 0.02) errs.push(`${w}: Henderson-Hasselbalch is ${Math.abs(ex - pH).toFixed(3)} from the exact pH`);
    } else {
      if (!close(ans('cap'), cap, 1e-9)) errs.push(`${w}: capacity disagrees`);
      if (Math.abs(ans('left') - left) > 1e-9 * (cap + 1)) errs.push(`${w}: leftover disagrees`);
      if (v.held !== (n < cap)) errs.push(`${w}: held/exceeded disagrees`);
      if (Math.abs(n / cap - 1) < 0.1) errs.push(`${w}: the addition is within 10% of the capacity (two readings defensible)`);
      const pH = n < cap ? pKa + Math.log10(A2 / H2) : acid ? -Math.log10(left / Vt) : 14 + Math.log10(left / Vt);
      if (!close(ans('pH'), pH, 1e-9)) errs.push(`${w}: pH after the addition disagrees`);
      const ex = M.bufferState({ Ka: P.Ka, nHA: nH, nA: nA, V: Vt, b: acid ? -n : n }).pH;
      if (Math.abs(ex - pH) > 0.02) errs.push(`${w}: the method's pH is ${Math.abs(ex - pH).toFixed(3)} from the exact pH`);
    }
  }
  if (p.type === 'half') {
    shows(v.Va, 3); shows(v.Ca, 3); shows(v.Ct, 3);
    const Veq = v.Ca * v.Va / v.Ct;
    if (!close(ans('veq'), Veq, 1e-9) || !close(ans('vhalf'), Veq / 2, 1e-9)) errs.push(`${w}: equivalence volumes disagree`);
    const sys = B.sysOf(P, v.Va, v.Ca, v.Ct), ph = M.titration.pH(sys, Veq / 2);
    if (Math.abs(ph - pKa) > 0.03) errs.push(`${w}: at half-equivalence the curve is ${ph.toFixed(3)}, pKa ${pKa.toFixed(3)}`);
    if (v.read) {
      const row = v.rows.find(x => Math.abs(x[0] - Veq / 2) < 0.006);
      if (!row) errs.push(`${w}: no reading at the half-equivalence volume`);
      else {
        if (!close(row[1], M.round(M.titration.pH(sys, row[0]), 2), 1e-9)) errs.push(`${w}: the half-equivalence reading is not the curve's pH`);
        if (Math.abs(row[1] - pKa) > 0.03) errs.push(`${w}: the half-equivalence reading is ${row[1]}, pKa ${pKa.toFixed(3)}`);
        if (!close(ans('pka'), row[1], 1e-9)) errs.push(`${w}: pKa is not the reading`);
        const K = c.base ? 10 ** -(14 - row[1]) : 10 ** -row[1];
        if (!close(ans('K'), K, 1e-9)) errs.push(`${w}: K from the reading disagrees`);
        if (Math.abs(K / (c.acid ? c.acid.Ka : c.base.Kb) - 1) > 0.1) errs.push(`${w}: K read off the curve is far from the pair's value`);
      }
      v.rows.forEach(x => { if (!p.text.includes(M.fixed(x[1], 2))) errs.push(`${w}: a reading is missing from the text`); });
      if (new Set(v.rows.map(x => x[0])).size !== v.rows.length) errs.push(`${w}: two readings at one volume`);
    } else {
      if (!close(ans('phhalf'), pKa, 1e-9)) errs.push(`${w}: pH at half-equivalence is not pKa`);
      if (!p.steps.find(x => x.key === 'phx').label.includes(M.fmt(v.Vx, 3) + ' mL')) errs.push(`${w}: the volume asked is not shown`);
      const q = c.base ? (Veq - v.Vx) / v.Vx : v.Vx / (Veq - v.Vx), phx = pKa + Math.log10(q);
      if (!close(ans('phx'), phx, 1e-9)) errs.push(`${w}: the pH at ${v.Vx} mL disagrees with the ratio of volumes`);
      if (Math.abs(M.titration.pH(sys, v.Vx) - phx) > 0.02) errs.push(`${w}: the pH at ${v.Vx} mL is off the exact curve`);
    }
  }
  if (p.type === 'choose') {
    const s = step('pick'), cands = v.cands.map(id => B.pair(pool.find(x => x.id === id)));
    const dist = cands.map(q => Math.abs(q.pKa - v.target)), best = dist.indexOf(Math.min(...dist));
    if (best !== s.correct) errs.push(`${w}: the key is not the pair nearest the target`);
    const second = Math.min(...dist.filter((d, i) => i !== best));
    if (second - dist[best] < 0.5) errs.push(`${w}: a second pair is within 0.5 of the best (two defensible answers)`);
    if (dist[best] > 0.9) errs.push(`${w}: the best pair is not within its useful range`);
    cands.forEach(q => { if (!p.text.includes(q.name + ': ' + q.kText)) errs.push(`${w}: ${q.name} or its K is not in the text`); });
    const rat = 10 ** (v.target - pKa), VA = 100 * rat / (1 + rat);
    if (!close(ans('ratio'), rat, 1e-9) || !close(ans('vol'), VA, 1e-9)) errs.push(`${w}: ratio or volume disagrees`);
    if (!close(ans('pKa'), pKa, 1e-9)) errs.push(`${w}: the pKa step disagrees`);
  }
}

/* Explore: every state the screens can draw. */
function exploreCheck(data, M, errs) {
  const X = data.explore, B = M.bufcalc;
  if (!X) { errs.push('explore: missing'); return; }
  const ctxOf = id => (data.contexts || []).find(c => c.id === id);
  for (const id of X.buffers.concat(X.shelf)) if (!ctxOf(id)) errs.push(`explore: ${id} is not a context`);
  for (const id of X.buffers) if (ctxOf(id) && ctxOf(id).amphiprotic) errs.push(`explore: ${id} is amphiprotic and cannot go past capacity or be titrated in Explore`);
  for (const id of X.buffers) {
    const c = ctxOf(id); if (!c) continue;
    const P = B.pair(c), w = `explore ${id}`;
    // Ratio: total particles of 1 mmol in V mL, nA from 2 to total − 2 (ratio 0.1 to 10)
    const T = X.ratio.total, V = X.ratio.V / 1000;
    if (T !== 22) errs.push(`${w}: the ratio screen is built for 22 particles (2 : 20 is 1 : 10)`);
    for (let a = 2; a <= T - 2; a++) {
      const m = B.method({ Ka: P.Ka, nHA: (T - a) / 1000, nA: a / 1000, V });
      if (m.how !== 'hh') errs.push(`${w} ratio ${a}: method ${m.how}`);
      if (Math.abs(m.pH - m.exact) > 0.02) errs.push(`${w} ratio ${a}: Henderson-Hasselbalch ${m.pH.toFixed(3)} vs exact ${m.exact.toFixed(3)}`);
    }
    // Moles first: n mmol of each, ±(n + extra) mmol of 1.00 M strong acid or base, each 1.00 mL
    for (const n of X.add.amounts) {
      let prev = null;
      for (let k = -(n + X.add.extra); k <= n + X.add.extra; k++) {
        const R = B.react({ nHA: n, nA: n, add: k }), Vt = (X.add.V + Math.abs(k) / X.add.M) / 1000;
        const m = B.method({ Ka: P.Ka, nHA: R.nHA / 1000, nA: R.nA / 1000, exOH: R.exOH / 1000, exH: R.exH / 1000, V: Vt });
        if (Math.abs(m.pH - m.exact) > 0.03) errs.push(`${w} add ${n} mmol, ${k}: ${m.how} ${m.pH.toFixed(3)} vs exact ${m.exact.toFixed(3)}`);
        if (prev != null && m.pH <= prev) errs.push(`${w} add ${n} mmol, ${k}: the pH does not rise with added base`);
        prev = m.pH;
        if (k === 0 && Math.abs(m.pH - P.pK2) > 1e-9) errs.push(`${w}: equal amounts do not read pKa as written`);
      }
    }
    // Titration: n particles of Ca × Va / n mmol; titrant steps of one particle
    const t = X.titr, per = t.Ca * t.Va / t.n, dv = per / t.Ct;
    if (Math.abs(t.n * dv - t.Ca * t.Va / t.Ct) > 1e-9) errs.push(`${w}: the titration steps do not land on equivalence`);
    let prev = null;
    for (let k = 0; k <= t.steps; k++) {
      const R = B.react({ nHA: P.isB ? 0 : t.n, nA: P.isB ? t.n : 0, add: P.isB ? -k : k }), Vt = (t.Va + k * dv) / 1000;
      const m = B.method({ Ka: P.Ka, nHA: R.nHA * per / 1000, nA: R.nA * per / 1000, exOH: R.exOH * per / 1000, exH: R.exH * per / 1000, V: Vt });
      if (Math.abs(m.pH - m.exact) > 0.03) errs.push(`${w} titration step ${k}: ${m.how} ${m.pH.toFixed(3)} vs exact ${m.exact.toFixed(3)}`);
      const sys = B.sysOf(P, t.Va, t.Ca, t.Ct), cur = M.titration.pH(sys, k * dv);
      if (Math.abs(cur - m.exact) > 0.005) errs.push(`${w} titration step ${k}: the curve and the flask disagree`);
      if (prev != null && (P.isB ? m.pH >= prev : m.pH <= prev)) errs.push(`${w} titration step ${k}: the pH does not move the right way`);
      prev = m.pH;
      if (k === t.n / 2 && Math.abs(m.pH - P.pK2) > 1e-9) errs.push(`${w}: half-equivalence does not read pKa`);
    }
  }
  // Choose: every target on the knob: the nearest pKa, and the mix of two 0.100 M solutions gives the target
  const shelf = X.shelf.map(id => ctxOf(id)).filter(Boolean).map(c => B.pair(c)), C = X.choose;
  for (let i = 0; C.min + i * C.step <= C.max + 1e-9; i++) {
    const tg = M.round(C.min + i * C.step, 2), d = shelf.map(q => Math.abs(q.pKa - tg)), b = d.indexOf(Math.min(...d)), q = shelf[b];
    if (d[b] > 1) continue;
    const rat = 10 ** (tg - q.pK2), VA = M.round(C.V * rat / (1 + rat), 1), VH = M.round(C.V - VA, 1);
    const ph = q.pK2 + Math.log10(VA / VH);
    if (Math.abs(ph - tg) > 0.006) errs.push(`explore choose ${tg}: the mix ${VA} + ${VH} mL gives pH ${ph.toFixed(3)}`);
    if (!M.bufcalc.hhOk(q.Ka, VA * C.c / 1000, VH * C.c / 1000, C.V / 1000)) errs.push(`explore choose ${tg}: Henderson-Hasselbalch is not within 0.02 of the exact pH for the mix`);
  }
}
