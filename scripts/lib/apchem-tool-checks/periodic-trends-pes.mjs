/* Validator for chem/data/tools/periodic-trends-pes.json (the periodic
   trends and photoelectron spectra explorer).

   The data: 118 elements in order with group, period and a ground-state
   configuration whose electrons add up to Z; every photoelectron spectrum
   (H to Kr) has one peak per occupied subshell of that configuration, the
   right electron counts, binding energies that fall from 1s outward within
   a shell, a lowest peak equal to the first ionization energy (MJ/mol vs
   kJ/mol to 3 significant figures), and 1s peaks that rise with Z (more
   protons, same distance); radii, ionization energies and electronegativities
   inside physical bounds; ionic radii with the right charges.

   The problems: SEEDS seeded problems per context, each step sound
   (_drills.mjs), and every keyed answer recomputed here from the raw data
   without the generator: the larger value of the pair, the larger ion, the
   element whose peaks add up to the electron count, the subshell of the
   asked peak, the higher 1s peak. The trend pairs must agree with the
   across/down rule (the reasoning the key states), and the key's text must
   name both atoms. */
import { runtime } from './_shared.mjs';
import { frame, sweep } from './_drills.mjs';

export function check(data, map) {
  const errs = [];
  const { M } = runtime();
  const T = M.trends;
  frame(data, 'periodic-trends-pes', 'simulator', map, errs);
  const els = data.elements || [];
  if (els.length !== 118) errs.push(`expected 118 elements, found ${els.length}`);
  const byZ = {}, bySym = {};
  els.forEach((e, i) => {
    byZ[e.z] = e; bySym[e.s] = e;
    const w = `element ${e.s || i}`;
    if (e.z !== i + 1) errs.push(`${w}: out of order (z ${e.z} at ${i + 1})`);
    if (!(e.p >= 1 && e.p <= 7)) errs.push(`${w}: period ${e.p}`);
    if (e.conf && T.electrons(e) !== e.z) errs.push(`${w}: configuration ${e.conf} has ${T.electrons(e)} electrons, not ${e.z}`);
    if (e.r != null && !(e.r >= 25 && e.r <= 300 && (e.rk === 'm' || e.rk === 'c'))) errs.push(`${w}: radius ${e.r} or kind ${e.rk}`);
    if (e.g === 18 && e.r != null) errs.push(`${w}: a noble gas has no comparable bonded radius`);
    if (e.ie != null && !(e.ie > 350 && e.ie < 2400)) errs.push(`${w}: first ionization energy ${e.ie} kJ/mol`);
    if (e.en != null && !(e.en >= 0.7 && e.en <= 4.0)) errs.push(`${w}: electronegativity ${e.en}`);
    if (e.ea != null && !(e.ea > 0 && e.ea < 360)) errs.push(`${w}: electron affinity ${e.ea}`);
    if (e.pes) {
      const conf = T.parseConf(e.conf).map(x => x[0]).sort().join(' '), pk = e.pes.map(x => x[0]).sort().join(' ');
      if (conf !== pk) errs.push(`${w}: PES subshells ${pk} differ from the configuration ${conf}`);
      const cnt = Object.fromEntries(T.parseConf(e.conf));
      e.pes.forEach(([s, be, n]) => { if (cnt[s] !== n) errs.push(`${w}: ${s} peak height ${n}, configuration ${cnt[s]}`); if (!(be > 0)) errs.push(`${w}: ${s} binding energy ${be}`); });
      for (const sh of ['1', '2', '3', '4']) {
        const s = e.pes.find(x => x[0] === sh + 's'), p = e.pes.find(x => x[0] === sh + 'p');
        if (s && p && !(s[1] > p[1])) errs.push(`${w}: ${sh}s (${s[1]}) must be above ${sh}p (${p[1]})`);
      }
      const lo = Math.min(...e.pes.map(x => x[1]));
      if (Math.abs(lo - e.ie / 1000) > 0.006 * e.ie / 1000 + 0.0005) errs.push(`${w}: lowest peak ${lo} MJ/mol is not the first ionization energy ${e.ie} kJ/mol`);
      const prev = byZ[e.z - 1];
      if (prev && prev.pes && !(e.pes[0][1] > prev.pes[0][1])) errs.push(`${w}: 1s peak must rise with Z`);
    }
  });
  // Neighbors in one period of the main groups follow the across rule for
  // radius and electronegativity (no known exception in periods 2 to 5,
  // with the noble gases left out); ionization energy has its four dips.
  const DIP = new Set(['4-5', '12-13', '7-8', '15-16', '20-31', '30-31', '33-34', '38-49', '51-52']);
  for (const a of els) {
    const b = els.find(x => x.p === a.p && x.g != null && a.g != null && x.g > a.g && T.mainGroup(x) && T.mainGroup(a) && x.g !== 18 && T.coreCount(x) === T.coreCount(a) && els.every(y => !(y.p === a.p && y.g > a.g && y.g < x.g && T.mainGroup(y))));
    if (!b || !T.mainGroup(a) || a.p < 2 || a.p > 5) continue;
    // Covalent radii of neighboring nonmetals can tie or invert by a picometer
    // or two (As 119 → Se 120, Te 138 → I 139 pm; Cordero 2008): a bonded
    // radius depends on the bond. Explore's cause line names these as
    // exceptions (ApChemMath.trends.exploreCause); quiz pairs need a 3% gap.
    const slack = a.rk === 'c' && b.rk === 'c' ? 2 : 0;
    // Metallic radii of the heavy p-block metals depend on their unusual
    // crystal packings: In → Sn and Tl → Pb rise. Real, and explained on the
    // page (periodic-trends-pes.js exception()); never in a quiz pair.
    const IRREG = new Set(['49-50', '81-82']);
    if (a.r != null && b.r != null && !IRREG.has(`${a.z}-${b.z}`) && !(b.r < a.r + slack)) errs.push(`${a.s} → ${b.s}: radius must fall across the period (${a.r}, ${b.r})`);
    if (a.en != null && b.en != null && !(b.en > a.en)) errs.push(`${a.s} → ${b.s}: electronegativity must rise across the period`);
    if (!DIP.has(`${a.z}-${b.z}`) && a.ie != null && b.ie != null && !(b.ie > a.ie)) errs.push(`${a.s} → ${b.s}: ionization energy must rise (not a known dip)`);
  }
  for (let z = 1; z <= 36; z++) if (!(byZ[z] && byZ[z].pes)) errs.push(`no spectrum for Z = ${z}`);
  for (const x of data.ions || []) {
    const e = bySym[x.el];
    if (!e) { errs.push(`ion ${x.s}: unknown element`); continue; }
    if (x.q > 0 ? !(x.r < e.r) : !(x.r > e.r)) errs.push(`ion ${x.s}: a ${x.q > 0 ? 'cation' : 'anion'} must be ${x.q > 0 ? 'smaller' : 'larger'} than its atom (${x.r} vs ${e.r})`);
  }
  const kinds = new Set();
  sweep(data, errs, (r, c) => T.generate(r, c, els, data.ions), (p, c, w) => {
    kinds.add(c.kind);
    const pick = p.steps[0], right = pick.options[pick.correct];
    if (c.kind === 'radius' || c.kind === 'ie' || c.kind === 'en') {
      const [a, b] = p.pair.map(z => byZ[z]), key = { radius: 'r', ie: 'ie', en: 'en' }[c.kind];
      const big = a[key] > b[key] ? a : b;
      if (!right.includes(`(${big.s})`)) errs.push(`${w}: keyed ${right}, data say ${big.s}`);
      if (T.ruleSays(a, b, key) !== big) errs.push(`${w}: ${a.s}/${b.s} breaks the across/down rule the explanation states`);
      if (a.p === b.p && T.coreCount(a) !== T.coreCount(b)) errs.push(`${w}: ${a.s} and ${b.s} do not share a core`);
      const good = p.steps[1].options[p.steps[1].correct];
      if (!good.includes(a.s) || !good.includes(b.s)) errs.push(`${w}: the explanation does not name both atoms`);
      if (/want|disorder|molar mass/i.test(good)) errs.push(`${w}: the explanation uses a rejected argument`);
    } else if (c.kind === 'ie-dip') {
      const [a, b] = p.pair.map(z => byZ[z]);
      const next = els.filter(e => e.p === a.p && e.z > a.z && T.mainGroup(e)).sort((x, y) => x.z - y.z)[0];
      if (!(a.ie > b.ie && next === b)) errs.push(`${w}: ${a.s} ${a.ie} vs ${b.s} ${b.ie} is not a dip of main-group neighbours`);
      if (p.tri) { const want = p.tri.map(z => byZ[z]).sort((x, y) => x.ie - y.ie).map(e => e.s).join(' < '); if (pick.options[pick.correct] !== want) errs.push(`${w}: rank keyed ${pick.options[pick.correct]}, data say ${want}`); }
      if (p.form === 'spec') { const sub = b.p + 'p', pa = a.pes.find(x => x[0] === sub), pb = b.pes.find(x => x[0] === sub); if (!(pb[1] < pa[1])) errs.push(`${w}: ${b.s}'s ${sub} peak is not right of ${a.s}'s`); }
    } else if (c.kind === 'ion') {
      const ion = s => (data.ions || []).find(x => x.s === s), r = s => (ion(s) ? ion(s).r : bySym[s].r);
      const [x, y] = p.ions, big = r(x) > r(y) ? x : y;
      if (p.answer !== big) errs.push(`${w}: keyed ${p.answer}, radii say ${big}`);
      if (!right.includes(big)) errs.push(`${w}: the right option does not name ${big}`);
    } else if (c.kind === 'pes-id') {
      const e = byZ[p.el], tot = e.pes.reduce((n, x) => n + x[2], 0);
      if (tot !== e.z || !right.includes(`(${e.s})`)) errs.push(`${w}: peaks add up to ${tot}, keyed ${right}`);
      const q = p.steps[1], m = /peak at ([\d.]+) MJ/.exec(q.label), pk = e.pes.find(x => String(x[1]) === m[1]);
      if (!pk || q.options[q.correct] !== pk[0]) errs.push(`${w}: the asked peak is not keyed to its subshell`);
    } else if (c.kind === 'pes-cmp') {
      const [a, b] = p.pair.map(z => byZ[z]), E = e => (e.pes.find(x => x[0] === p.sub) || [])[1], hi = E(a) > E(b) ? a : b;
      if (E(a) == null || E(b) == null) errs.push(`${w}: no ${p.sub} peak for both atoms`);
      if ([a, b].some(e => T.outerShell(e) <= +p.sub[0])) errs.push(`${w}: ${p.sub} is a valence subshell of one atom (the reasoning needs an inner peak)`);
      if (hi.z !== Math.max(a.z, b.z) || !right.includes(`(${hi.s})`)) errs.push(`${w}: ${p.sub} comparison keyed ${right}`);
    }
  });
  for (const k of ['radius', 'ie', 'ie-dip', 'en', 'ion', 'pes-id', 'pes-cmp']) if (!kinds.has(k)) errs.push(`no context of kind ${k}`);
  return errs;
}
