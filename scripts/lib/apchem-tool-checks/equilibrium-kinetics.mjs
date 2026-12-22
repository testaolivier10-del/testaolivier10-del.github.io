/* Validator for chem/data/tools/equilibrium-kinetics.json (the particle-level
   equilibrium and kinetics simulator).

   The reactions: K at the reference temperature reproduces the data's
   source (N2O4: Kp from ΔG° = +4.73 kJ/mol at 298.15 K; HI: Kc = 54.3 near
   703 K, Δn = 0 so Kc = Kp); ΔH° signs (N2O4 endothermic, HI exothermic);
   the catalyst lowers Ea but leaves Ea > 0; the starting mixture's exact
   equilibrium satisfies Q = Kc; rates are equal there (kr = kf/Kc); the
   stepper approaches Q = K from both sides without overshooting.

   The problems: SEEDS seeded problems per context, each step sound
   (_drills.mjs), and the keys recomputed here without the generator: K
   changes only for heat and cool, the shift from Q against the new K
   (van 't Hoff with the data's ΔH°, and Q from the concentrations after the
   stress, including (V-factor)^Δn), no shift for a catalyst or for a volume
   change when Δn = 0, and the rate change right after the stress. */
import { runtime } from './_shared.mjs';
import { frame, sweep, close } from './_drills.mjs';

export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  const E = M.eqk;
  frame(data, 'equilibrium-kinetics', 'simulator', map, errs);
  const R = 8.314, RL = 0.08206;
  const rxOf = id => (data.reactions || []).find(r => r.id === id);
  for (const rx of (data.reactions || []).filter(x => !x.drill)) {
    const w = `reaction ${rx.id}`, dn = rx.species.reduce((n, s) => n + s.nu, 0);
    if (rx.id === 'n2o4') {
      const KpRef = Math.exp(-4.73e3 / (R * 298.15)) / 1.01325;
      if (!close(rx.Kp, KpRef, 0.005)) errs.push(`${w}: Kp ${rx.Kp} vs ${KpRef.toFixed(4)} from ΔG°`);
      if (!(rx.dH > 0)) errs.push(`${w}: N2O4 dissociation is endothermic`);
    }
    if (rx.id === 'hi') {
      if (dn !== 0) errs.push(`${w}: Δn must be 0`);
      if (!close(rx.Kp, 54.3, 0.01) || Math.abs(rx.Tref - 703.15) > 5) errs.push(`${w}: K = 54.3 near 703 K`);
      if (!(rx.dH < 0)) errs.push(`${w}: HI formation from I2(g) is exothermic`);
    }
    for (const T of [rx.T[0], rx.T[2], rx.T[1]]) {
      const Kc = E.Kc(rx, T), Kref = rx.Kp * Math.exp(-rx.dH * 1000 / R * (1 / T - 1 / rx.Tref)) / Math.pow(RL * T, dn);
      if (!close(Kc, Kref, 1e-9)) errs.push(`${w}: Kc at ${T} K`);
      const c = E.equilibrium(rx, rx.start, T), q = rx.species.reduce((x, s, i) => x * c[i] ** s.nu, 1);
      if (!close(q, Kc, 1e-6)) errs.push(`${w}: equilibrium at ${T} K gives Q ${q} vs K ${Kc}`);
      if (c.some(x => !(x > 0))) errs.push(`${w}: a species runs out at ${T} K`);
      const r = E.rates(rx, c, T, false);
      if (!close(r.f, r.r, 1e-5)) errs.push(`${w}: rates unequal at equilibrium (${r.f} vs ${r.r})`);
      const rc = E.rates(rx, c, T, true);
      if (!close(rc.f / r.f, Math.exp(rx.catDrop * 1000 / (R * T)), 1e-9) || !close(rc.r / r.r, rc.f / r.f, 1e-9)) errs.push(`${w}: the catalyst must speed both directions by e^(ΔEa/RT)`);
      // From far below and far above K: Q moves monotonically to K.
      for (const start of [rx.start, rx.species.map((s, i) => (s.nu > 0 ? 0.3 : 0.02))]) {
        let x = start.slice(), side = null, ok = true;
        for (let i = 0; i < 3000; i++) {
          x = E.step(rx, x, T, false, 0.05).c;
          const lq = Math.log(rx.species.reduce((p, s, j) => p * Math.max(x[j], 1e-300) ** s.nu, 1) / Kc);
          const sg = Math.sign(lq);
          if (side === null && Math.abs(lq) > 1e-6) side = sg;
          if (side !== null && sg === -side && Math.abs(lq) > 1e-6) { ok = false; break; }
        }
        if (!ok) errs.push(`${w}: overshoots K at ${T} K`);
      }
    }
    if (!(rx.catDrop > 0 && rx.catDrop < rx.Ea)) errs.push(`${w}: catalyst drop`);
    // The reverse barrier (Ea − ΔH°) stays positive with the catalyst.
    if (!(rx.Ea - rx.dH - rx.catDrop > 0)) errs.push(`${w}: the catalyst would make the reverse activation energy ${rx.Ea - rx.dH - rx.catDrop} kJ/mol`);
    // Counting the drawn molecules at the starting temperature gives Q within 5% of K.
    if (!Array.isArray(rx.counts) || rx.counts.length !== rx.species.length) errs.push(`${w}: counts`);
    else {
      const q = rx.species.reduce((x, s, i) => x * (rx.counts[i] * rx.per) ** s.nu, 1), K = E.Kc(rx, rx.T[2]);
      if (Math.abs(q / K - 1) > 0.05) errs.push(`${w}: drawn counts give Q ${q.toFixed(3)}, K ${K.toFixed(3)} at ${rx.T[2]} K`);
      if (rx.counts.some((n, i) => Math.abs(n * rx.per - rx.start[i]) > 1e-9)) errs.push(`${w}: start must equal counts × per`);
    }
    // Maxwell-Boltzmann: normalized, and the tail matches the integral.
    const T = rx.T[2]; let area = 0, tail = 0; const de = 0.01;
    for (let e = de / 2; e < 400; e += de) { const f = E.mb(e, T); area += f * de; if (e >= rx.Ea) tail += f * de; }
    if (Math.abs(area - 1) > 1e-3) errs.push(`${w}: MB area ${area}`);
    if (!close(E.mbAbove(rx.Ea, T), tail, 0.02, 1e-14)) errs.push(`${w}: MB tail ${E.mbAbove(rx.Ea, T)} vs ${tail}`);
  }
  // The Explore reactions carry the model (Kp, Tref, Ea ...); the drill-only ones carry ΔH° and their species.
  const NBS = { nh3: -92.22, so3: -197.78, pcl5: 87.9, no: 180.5, wgs: -41.16, caco3: 178.32, meoh: -90.13 };
  for (const rx of (data.reactions || []).filter(x => x.drill)) {
    if (!(rx.id in NBS) || !close(rx.dH, NBS[rx.id], 1e-6)) errs.push(`reaction ${rx.id}: ΔH° ${rx.dH} is not the NBS value`);
    const atoms = {};
    for (const s of rx.species) for (const [el, n] of Object.entries(formula(s.html))) atoms[el] = (atoms[el] || 0) + n * s.nu;
    if (Object.values(atoms).some(v => v !== 0)) errs.push(`reaction ${rx.id}: not balanced ${JSON.stringify(atoms)}`);
  }
  const seen = new Set(), gas = s => s.phase !== 's' && s.phase !== 'l';
  const Qof = (sp, c) => sp.reduce((x, s, i) => (gas(s) ? x * c[i] ** s.nu : x), 1);
  const kindOf = c => (c.types || ['shift'])[0];
  sweep(data, errs, (r, c) => E.generate(r, c, rxOf(c.reaction)), (p, c, w) => {
    const step = k => p.steps.find(s => s.key === k);
    if (kindOf(c) === 'energy') return checkEnergy(p, c, w, step, errs);
    if (kindOf(c) === 'collide') return checkCollide(p, c, w, step, errs, E);
    const rx = rxOf(c.reaction), sp = rx.species, st = p.stress, dn = sp.reduce((n, s) => n + (gas(s) ? s.nu : 0), 0);
    seen.add(c.id + ':' + st);
    if (p.type !== 'shift') errs.push(`${w}: type ${p.type}`);
    // the shown concentrations (three figures) are the problem: K is Q of them, or the model's K at the named T
    const q0 = Qof(sp, p.c0);
    if (c.namedT) { if (!close(q0, E.Kc(rx, p.T), 0.0085)) errs.push(`${w}: the shown mixture is not at equilibrium at ${p.T} K (Q ${q0}, K ${E.Kc(rx, p.T)})`);
      if (!close(p.K, q0, 1e-12)) errs.push(`${w}: the stated K ${p.K} is not Q of the printed mixture ${q0}`); }
    else if (!close(q0, p.K, 1e-9)) errs.push(`${w}: K is not Q of the shown concentrations`);
    const shownC = [...p.text.matchAll(/\[([^\]]+)\] = ([0-9.]+(?: × 10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)?) M/g)];
    // independent recomputation of the state right after
    let c2 = p.c0.slice();
    if (/^(add|remove)[RP]$/.test(st)) { const m = p.text.match(/from ([0-9.]+) M to ([0-9.]+) M/); if (!m) errs.push(`${w}: the amount change is not stated`); else { if (Math.abs(+m[1] - p.c0[p.who]) > 1e-9) errs.push(`${w}: "from" is not the shown amount`); c2[p.who] = +m[2]; }
      const side = /R$/.test(st) ? -1 : 1; if (!(sp[p.who].nu * side > 0) || !gas(sp[p.who])) errs.push(`${w}: ${st} changed ${sp[p.who].html}`); }
    const combo = st === 'heatCompress' || st === 'coolExpand', volSt = st === 'compress' || st === 'expand' || st === 'inertP';
    if (combo && dn !== 0) errs.push(`${w}: ${st} offered with Δn ${dn}`);
    if (volSt || combo) { const f = /halved/.test(p.text) ? 2 : /one third/.test(p.text) ? 3 : /two thirds/.test(p.text) ? 1.5 : /doubled/.test(p.text) ? 0.5 : /tripled/.test(p.text) ? 1 / 3 : /1\.5 times/.test(p.text) ? 2 / 3 : NaN; if (!(f > 0)) errs.push(`${w}: volume factor not stated`); c2 = p.c0.map((x, i) => (gas(sp[i]) ? x * f : 0));
      if ((st === 'compress' || st === 'heatCompress') !== f > 1) errs.push(`${w}: ${st} with factor ${f}`);
      if (st === 'inertP' && !/constant total pressure/.test(p.text)) errs.push(`${w}: argon at constant pressure not stated`); }
    const hot = st === 'heat' || st === 'heatCompress', heat = hot || st === 'cool' || st === 'coolExpand';
    const Q2 = Qof(sp, c2);
    const qChanges = /^(add|remove)[RP]$/.test(st) || (volSt && dn !== 0);
    const what = heat ? 0 : qChanges ? 1 : 2;
    if (step('qk').correct !== what) errs.push(`${w}: what changes keyed wrong for ${st} (Δn ${dn})`);
    const qn = step('qnew');
    if ((qChanges || volSt || combo) !== !!qn) errs.push(`${w}: a Q step when Q changes or every concentration is scaled`);
    if (qn && !close(qn.cell.answer, Q2, 1e-9)) errs.push(`${w}: Q after ${qn.cell.answer} vs ${Q2}`);
    const dir = heat ? ((hot === (rx.dH > 0)) ? 0 : 1) : qChanges ? (Q2 < q0 ? 0 : 1) : 2;
    if (step('dir').correct !== dir) errs.push(`${w}: ${st} keyed ${step('dir').options[step('dir').correct]}, recomputed ${['forward', 'reverse', 'none'][dir]}`);
    // Le Chatelier as stated in the book, independently of Q and K:
    const amt = { addR: 0, removeP: 0, addP: 1, removeR: 1 };
    const lc = heat ? ((hot === (rx.dH > 0)) ? 0 : 1) : st in amt ? amt[st] : st === 'compress' ? (dn === 0 ? 2 : dn > 0 ? 1 : 0) : (st === 'expand' || st === 'inertP') ? (dn === 0 ? 2 : dn > 0 ? 0 : 1) : 2;
    // named temperature, heated or cooled: Q ÷ K with the new K printed in the step
    const rt = step('ratio');
    if (c.namedT && heat) { const K2 = E.Kc(rx, p.after.T); if (!rt) errs.push(`${w}: no Q ÷ K step`); else { if (!close(rt.cell.answer, Q2 / K2, 1e-9)) errs.push(`${w}: Q ÷ K ${rt.cell.answer} vs ${Q2 / K2}`); if (!rt.label.includes(M.fmt(K2, 3))) errs.push(`${w}: the new K is not printed`); if ((rt.cell.answer < 1) !== (dir === 0)) errs.push(`${w}: Q ÷ K disagrees with the direction`); } }
    else if (rt) errs.push(`${w}: a Q ÷ K step without a named temperature change`);
    if (lc !== dir) errs.push(`${w}: ${st}: Q-vs-K and Le Chatelier disagree`);
    // the "why" of the direction names the right comparison and its numbers
    const dw = step('dir').why[dir];
    if (qChanges && !dw.includes(M.fmt(Q2, 3))) errs.push(`${w}: the direction's reason does not quote Q = ${M.fmt(Q2, 3)}`);
    if (qChanges && !dw.includes(dir === 0 ? (dw.includes(' < ') ? ' < ' : 'less than') : (dw.includes(' > ') ? ' > ' : 'greater than'))) errs.push(`${w}: the direction's reason compares Q and K the wrong way`);
    if (heat && !dw.includes(rx.dH > 0 ? 'endothermic' : 'exothermic')) errs.push(`${w}: the heat reason names the wrong sign of ΔH`);
    // rates right after (collision reasoning)
    const rs = step('rate');
    if (/Solid$/.test(st)) { if (rs) errs.push(`${w}: no rate step for a solid`); }
    else {
      const fG = sp.some(s => gas(s) && s.nu < 0), rG = sp.some(s => gas(s) && s.nu > 0);
      const want = { heat: 0, cool: 1, heatCompress: 0, coolExpand: 1, catalyst: 0, inert: 6, addR: 2, removeR: 4, addP: 3, removeP: 5, compress: fG && rG ? 0 : fG ? 2 : 3, expand: fG && rG ? 1 : fG ? 4 : 5, inertP: fG && rG ? 1 : fG ? 4 : 5 }[st];
      const key = rs && rs.options[rs.correct];
      if (key !== E.RATE_OPTS[want]) errs.push(`${w}: rate after ${st} keyed "${key}", want "${E.RATE_OPTS[want]}"`);
    }
    if (shownC.length !== sp.filter(gas).length) errs.push(`${w}: the text shows ${shownC.length} concentrations`);
    if (p.newEq) { const Kt = heat ? p.after.K : what === 2 ? q0 : p.K; const qe = Qof(sp, p.newEq); if (!close(qe, Kt, 1e-6)) errs.push(`${w}: the new equilibrium has Q ${qe} vs K ${Kt}`); if (p.newEq.some((x, i) => gas(sp[i]) && !(x > 0))) errs.push(`${w}: a gas runs out at the new equilibrium`);
      if (dir === 0 && sp.some((s, i) => gas(s) && s.nu > 0 && !(p.newEq[i] > c2[i]))) errs.push(`${w}: forward shift but a product did not rise`);
      if (dir === 1 && sp.some((s, i) => gas(s) && s.nu < 0 && !(p.newEq[i] > c2[i]))) errs.push(`${w}: reverse shift but a reactant did not rise`); }
  });
  for (const c of data.contexts || []) if (kindOf(c) === 'shift') for (const s of c.stresses) if (!seen.has(c.id + ':' + s)) errs.push(`context ${c.id}: stress ${s} never generated`);
  return errs;
}

// Element counts of a formula written with subscript digits (N₂O₄, CH₃OH, CaCO₃).
function formula(html) {
  const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };
  const t = html.replace(/[₀-₉]/g, c => String(SUB[c])), out = {};
  for (const m of t.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[m[1]] = (out[m[1]] || 0) + (m[2] ? +m[2] : 1);
  return out;
}
// Energy diagrams: every key from the drawn levels.
function checkEnergy(p, c, w, step, errs) {
  const f = p.fig;
  if (f.kind === 'energy') {
    const want = { eaF: f.T - f.R, dH: f.P - f.R, eaR: f.T - f.P };
    for (const [k, v] of Object.entries(want)) if (step(k).cell.answer !== v) errs.push(`${w}: ${k} ${step(k).cell.answer} vs ${v}`);
    const ec = step('eaCat'), rev = /reverse/.test(ec.label);
    if (ec.cell.answer !== f.Tc - (rev ? f.P : f.R)) errs.push(`${w}: catalyzed Ea`);
    if (!(f.Tc < f.T && f.Tc > Math.max(f.R, f.P))) errs.push(`${w}: the catalyzed peak must sit below the peak and above both ends`);
    if (step('eaR').cell.answer !== step('eaF').cell.answer - step('dH').cell.answer) errs.push(`${w}: Ea,r ≠ Ea,f − ΔH`);
    if (step('catWhat').correct !== 0 || !/same amount/.test(step('catWhat').options[0])) errs.push(`${w}: catalyst key`);
  } else {
    const ea1 = f.T1 - f.R, ea2 = f.T2 - f.I;
    if (step('ea1').cell.answer !== ea1 || step('ea2').cell.answer !== ea2) errs.push(`${w}: step Ea`);
    if (step('dH').cell.answer !== f.P - f.R) errs.push(`${w}: overall ΔH`);
    const slow = ea1 > ea2 ? 0 : 1;
    if (step('rds').correct !== slow) errs.push(`${w}: rate-determining step`);
    if ((f.T1 > f.T2 ? 0 : 1) !== slow) errs.push(`${w}: the highest peak and the largest Ea must agree`);
  }
  if ([f.R, f.P, f.I].some(v => v != null && v < 0)) errs.push(`${w}: an energy below zero`);
}
// Collision energies: the histograms are the Maxwell-Boltzmann shares of N, whole, summing to N; counts from the bars.
function checkCollide(p, c, w, step, errs, E) {
  const f = p.fig, sum = a => a.reduce((x, y) => x + y, 0);
  for (const [h, T] of [[f.h1, f.T1], [f.h2, f.T2]]) {
    if (sum(h) !== f.N) errs.push(`${w}: a histogram adds to ${sum(h)}, not ${f.N}`);
    h.forEach((n, i) => { const share = (i === h.length - 1 ? E.mbAbove(i * f.w, T) : E.mbAbove(i * f.w, T) - E.mbAbove((i + 1) * f.w, T)) * f.N; if (Math.abs(n - share) > 1) errs.push(`${w}: bar ${i} is ${n}, the distribution gives ${share.toFixed(2)}`); });
  }
  const n1 = sum(f.h1.slice(f.Ea / f.w)), n2 = sum(f.h2.slice(f.Ea2 / f.w));
  if (step('n1').cell.answer !== n1 || step('n2').cell.answer !== n2) errs.push(`${w}: counts past Ea`);
  if (!close(step('ratio').cell.answer, n2 / n1, 1e-12)) errs.push(`${w}: ratio`);
  if (f.cat ? !(f.T1 === f.T2 && f.Ea2 < f.Ea) : !(f.T2 > f.T1 && f.Ea2 === f.Ea)) errs.push(`${w}: the variant changes the wrong thing`);
  if (step('why').correct !== 0) errs.push(`${w}: why key`);
}
