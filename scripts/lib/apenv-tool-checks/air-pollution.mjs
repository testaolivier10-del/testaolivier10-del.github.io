/* Validator for environmental-science/data/tools/air-pollution.json (Air pollution), run
   by scripts/check-apenv-content.mjs. OWNED BY THIS TOOL ONLY (builder T3).
   check(data, map) -> problems. The frame; the smog model's science (NO
   peaks first, with the morning rush; NO2 after it; ozone in the early
   afternoon, near zero at night; less sun or fewer cars, less ozone; an
   inversion, more), the inversion profile and the rain pH; then 300 problems
   per context and type regenerated with the model the page runs
   (ApEnvMath.airPollution) with every key recomputed independently (the
   curve order from the model's peaks, 10^(pH difference), percent change
   through ApEnvCalc, the fix and the acid-rain answer from the pollutant). */
import { frame, sweep, close } from './_drills.mjs';
import { runtime } from './_shared.mjs';

export const TYPES = ['smog', 'inversion', 'ph', 'reduce', 'pct'];
const step = (p, k) => p.steps.find(s => s.key === k);
const right = s => String(s.options[s.correct]).replace(/<[^>]+>/g, ' ');
const FIX = { NOx: /catalytic converter/i, SO2: /scrubber/i, PM: /precipitator/i, VOC: /vapor recovery/i, CO: /catalytic converter/i, Pb: /unleaded/i };

export function science(model) {
  const errs = [], bad = m => errs.push(`model: ${m}`);
  const d = model.smogDay({}), pk = d.peaks;
  if (!(pk.NO.hour >= 7 && pk.NO.hour <= 9.5)) bad(`NO should peak with the morning rush, got ${pk.NO.hour}`);
  if (!(pk.NO2.hour > pk.NO.hour && pk.NO2.hour <= 11)) bad(`NO2 should peak after NO, got ${pk.NO2.hour}`);
  if (!(pk.O3.hour >= 12 && pk.O3.hour <= 16)) bad(`O3 should peak in the early afternoon, got ${pk.O3.hour}`);
  if (!(d.at('O3', 3) < pk.O3.value * 0.6)) bad('ozone should be low before dawn');
  const cl = model.smogDay({ cloudy: true }), lo = model.smogDay({ cars: 0.5 }), inv = model.smogDay({ inversion: true });
  if (!(cl.peaks.O3.value < pk.O3.value * 0.7)) bad('clouds should cut ozone');
  if (!(lo.peaks.O3.value < pk.O3.value)) bad('fewer cars should cut ozone');
  if (!(inv.peaks.O3.value > pk.O3.value * 1.3 && inv.peaks.NO2.value > pk.NO2.value)) bad('an inversion should trap more pollution');
  const P = model.inversionProfile(true), N = model.inversionProfile(false);
  if (!(N.pts.every((p, i) => !i || p[1] < N.pts[i - 1][1]))) bad('normal air cools with height');
  if (!(P.pts.some((p, i) => i && p[1] > P.pts[i - 1][1]))) bad('an inversion has a warm layer above');
  if (Math.abs(model.rainPH(0) - 5.6) > 0.01) bad('clean rain pH 5.6');
  if (!(model.rainPH(1) < 4.5 && model.rainPH(0.5) < model.rainPH(0.25))) bad('acid rain pH falls with the load');
  return errs;
}

/* The lowest pH each animal lives in (EPA, "Effects of Acid Rain: Surface Waters"; EPA's text gives frogs about 4 and
   mayflies 5.5), typed here by hand so the animal key is checked outside the model. */
const EPA_PH = { Snails: 6.0, Clams: 6.0, Bass: 5.5, Crayfish: 5.5, Mayflies: 5.5, Trout: 5.0, Salamanders: 5.0, Perch: 4.5, Frogs: 4.0 };
const FIXED = { NOx: /^Nitrogen oxides/, SO2: /^Sulfur dioxide/, PM: /^Particulate/, VOC: /^Volatile/, CO: /^Carbon monoxide/, Pb: /^Lead/ };
export function recheck(p, c, w, errs) {
  const { Calc, Expr, model, M } = runtime('air-pollution');
  const g = p.given, bad = m => errs.push(`${w}: ${m}`);
  if (!g) return bad('no givens on the problem');
  if (p.type === 'smog') {
    const d = model.smogDay({ cars: g.cars, sun: g.sun, rush: g.rush });
    const wh = step(p, 'o3'); if (!wh) return bad('no curve question');
    if (!right(wh).startsWith(`Curve ${g.order.indexOf(g.ask) + 1} `)) bad('curve key');
    if (Math.abs(g.peaks.O3 - d.peaks.O3.hour) > 1e-9) bad('peak given');
    if (!(d.peaks.NO.hour < d.peaks.NO2.hour && d.peaks.NO2.hour < d.peaks.O3.hour)) bad('peak order on a ' + g.sun + ' day');
    // the curve options name each peak at least half an hour apart once rounded
    const hrs = wh.options.map(o => /near (.+)\)/.exec(o)[1]); if (new Set(hrs).size !== hrs.length) bad('two curves peak at the same shown time');
    const k = step(p, 'secondary'); if (k && !(/SECONDARY/.test(k.label) ? /^(Ozone|Sulfuric acid|Nitric acid)/ : /^(Nitric oxide|Carbon monoxide|Sulfur dioxide|Volatile)/).test(right(k))) bad('primary or secondary key');
    if (k && k.options.filter((o, i) => i !== k.correct).some(o => (/SECONDARY/.test(k.label) ? /^(Ozone|Sulfuric acid|Nitric acid)/ : /^(Nitric oxide|Carbon monoxide|Sulfur dioxide|Volatile)/).test(o))) bad('a second right answer in the primary or secondary question');
    const f = step(p, 'first'); if (f && !/^NO,/.test(right(f))) bad('first key');
    const cs = step(p, 'cars'); if (cs && !(/^Falls/.test(right(cs)) && model.smogDay({ cars: M.round(g.cars * 0.7, 2), sun: g.sun, rush: g.rush }).peaks.O3.value < d.peaks.O3.value)) bad('fewer cars key');
    const cl = step(p, 'cloud'); if (cl && !(/^Much lower/.test(right(cl)) && model.smogDay({ cars: g.cars, sun: 0.3, rush: g.rush }).peaks.O3.value < d.peaks.O3.value * 0.7)) bad('cloud key');
  } else if (p.type === 'inversion') {
    const L = step(p, 'layer'), rows = /<tbody>([\s\S]*)<\/tbody>/.exec(p.text)[1].match(/<tr><td>(\d+) m<\/td><td>([−\-\d.]+) °C<\/td><\/tr>/g).map(r => { const m = /(\d+) m<\/td><td>([−\-\d.]+)/.exec(r); return [+m[1], +m[2].replace('−', '-')]; }).sort((a, b) => a[0] - b[0]);
    // read the table as a student would: the rows where the next row up is warmer
    const warm = rows.filter((r, i) => i < rows.length - 1 && rows[i + 1][1] > r[1] + 1e-9);
    if (g.on) {
      const lo = warm[0][0], hi = warm[warm.length - 1][0] + 100;
      if (lo !== g.base || hi !== g.top) bad(`the table warms from ${lo} to ${hi}, the givens say ${g.base} to ${g.top}`);
      if (!right(L).startsWith(`From ${lo} m to ${hi} m`)) bad('layer key');
    } else {
      if (warm.length) bad('a normal profile warms somewhere');
      if (!/^No/.test(right(L))) bad('no inversion key');
    }
    const wt = step(p, 'what'); if (wt && !/^A layer of warm air sitting on top of cooler/.test(right(wt))) bad('inversion definition key');
  } else if (p.type === 'ph') {
    const t = Calc.evaluate({ fn: 'pow', args: [10, g.b - g.a] });
    if (!close(step(p, 'times').cell.answer, t, 1e-9)) bad('times key');
    const r = Expr.evaluate(step(p, 'setup').cell.setup.answer, {}, []);
    if (!r.ok || !close(r.value, t, 1e-9)) bad('setup value');
    const cs = step(p, 'cause'); if (cs && !/^Sulfur dioxide and nitrogen oxides/.test(right(cs))) bad('cause key');
    const an = step(p, 'animal');
    if (an) {
      if (!g.lake) bad('an animal question on rain');
      if (!(EPA_PH[right(an)] < g.a)) bad(`${right(an)} cannot live at pH ${g.a}`);
      an.options.forEach((o, i) => { if (i !== an.correct && !(EPA_PH[o] > g.a)) bad(`${o} could also live at pH ${g.a}`); });
    }
    // which dies out first: the keyed animal has the highest limit of the four, and no other shares it
    const fs = step(p, 'first');
    if (fs) {
      if (!g.lake) bad('a "dies out first" question on rain');
      const k = EPA_PH[right(fs)];
      fs.options.forEach((o, i) => { if (!(o in EPA_PH)) bad(`unknown animal ${o}`); if (i !== fs.correct && !(EPA_PH[o] < k)) bad(`${o} dies out as early as ${right(fs)}`); });
    }
    if (!(g.a < 5.6)) bad('the acid water must be below 5.6');
    if (!g.lake && !(g.b <= 5.6)) bad('the comparison rain cannot be cleaner than unpolluted rain (pH 5.6)');
    if (g.lake && !(g.b >= 6 && g.b <= 7.2)) bad('a healthy lake starts between pH 6 and 7');
    if (M.diagnoseSetup(step(p, 'setup').cell, String(t)).ok) bad('a bare number is accepted as the setup');
  } else if (p.type === 'reduce') {
    const fx = step(p, 'fix');
    if (g.back) {
      if (!FIXED[g.id].test(right(fx))) bad(`pollutant key for the ${g.id} fix`);
      if (/\b(NOx|SO₂|sulfur|nitrogen|particulate|VOC|carbon monoxide|lead)\b/i.test(p.text.replace(/<[^>]+>/g, ''))) bad('the fix-first text names a pollutant');
    } else {
      if (!FIX[g.id].test(right(fx))) bad(`fix key for ${g.id}`);
      if (fx.options.filter((o, i) => i !== fx.correct && FIX[g.id].test(o)).length) bad(`a wrong option for ${g.id} names the right fix`);
    }
    // a catalytic converter cuts CO, NOx and VOCs; a scrubber also catches particulates: never two right fixes
    const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
    const ids = fx.options.map(o => Object.keys(model.POLL).find(k => cap(model.POLL[k].fix) === o) || Object.keys(FIXED).find(k => FIXED[k].test(o)));
    if (ids.some(x => !x)) bad('an option names no known fix or pollutant');
    const cat = ['NOx', 'CO', 'VOC'];
    if (cat.includes(g.id) && ids.filter(k => cat.includes(k)).length > 1) bad('two catalytic-converter pollutants offered together');
    if ((g.id === 'PM' || g.id === 'SO2') && ids.includes('PM') && ids.includes('SO2')) bad('scrubbers and particulates offered together');
    const k = step(p, 'kind'); if (g.id === 'PM' ? k : !/^Primary/.test(right(k))) bad('kind key');
    const acid = g.id === 'NOx' || g.id === 'SO2';
    if (!(acid ? /^Yes/ : /^No/).test(right(step(p, 'acid')))) bad('acid key');
  } else if (p.type === 'pct') {
    const pc = Calc.evaluate({ fn: 'percentChange', args: [g.from, g.to] });
    if (!close(step(p, 'pct').cell.numeric.answer, pc)) bad('percent key');
    const r = Expr.evaluate(step(p, 'setup').cell.setup.answer, {}, []);
    if (!r.ok || !close(r.value, pc)) bad('setup value');
    if (!/^The Clean Air Act/.test(right(step(p, 'why')))) bad('law key');
    if (!(g.to < g.from)) bad('a drop must drop');
  } else bad(`unknown type ${p.type}`);
}

export function check(data, map) {
  const errs = [];
  frame(data, 'air-pollution', 'simulator', map, errs);
  const { model } = runtime('air-pollution');
  if (!model || typeof model.generate !== 'function' || model.stub) { errs.push('environmental-science/assets/tools/math/air-pollution.js does not register ApEnvMath.airPollution with a generate()'); return errs; }
  errs.push(...science(model));
  for (const c of data.contexts || []) {
    if (!Array.isArray(c.types) || !c.types.length || c.types.some(t => !TYPES.includes(t))) errs.push(`context ${c.id}: types must be some of ${TYPES.join(', ')}`);
    if (c.types && c.types.includes('pct')) {
      if (!(c.series || []).length) errs.push(`context ${c.id}: pct needs a series`);
      for (const s of c.series || []) if (!(s.from > 0 && s.to >= 0) || !s.source || !s.what || !s.unit) errs.push(`context ${c.id}: a series needs what, unit, from, to and a source (a public source or "invented data for practice")`);
    }
    if (c.types && c.types.includes('inversion')) for (const x of c.cities || []) if (!x.name || !x.where) errs.push(`context ${c.id}: a city needs name and where`);
  }
  if (errs.length) return errs;
  sweep(data, errs, model.generate, (p, c, w) => recheck(p, c, w, errs), c => c.types);
  return errs;
}
