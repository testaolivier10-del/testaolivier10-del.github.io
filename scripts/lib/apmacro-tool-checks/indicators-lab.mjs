/* Validator for macroeconomics/data/tools/indicators-lab.json (Economic indicators lab), run by
   scripts/check-apmacro-content.mjs. OWNED BY THIS TOOL ONLY (builder T3).
   check(data, map) -> problems.

   1. The frame; each context's types and the topic each type belongs to.
   2. The GDP catalogue against this file's own answer sheet (every
      transaction's category), the explore economies' totals, the CPI basket,
      the deflator table, and the jobs events (people conserved, every rate
      recomputed here).
   3. 300 seeded problems per context and type (_drills.mjs sweep), every
      key recomputed from the problem's numbers with this file's own
      arithmetic; the kind of unemployment from this file's own answer sheet.
      No PPI calculation (CED 2.4). */
import { frame, sweep, close } from './_drills.mjs';
import { runtime } from './_shared.mjs';

export const TYPES = ['gdp-count', 'gdp-calc', 'cpi', 'real', 'unemp', 'utype', 'natural', 'irate'];
export const TOPIC = { 'gdp-count': 'gdp-circular-flow', 'gdp-calc': 'gdp-circular-flow', cpi: 'price-indices-inflation', real: 'real-nominal-gdp', unemp: 'unemployment', utype: 'unemployment', natural: 'unemployment', irate: 'nominal-real-rates' };
// The answer sheet, written independently of the model's tags.
export const SHEET = {
  fridge: 'C', haircut: 'C', rent: 'C', groceries: 'C', dentist: 'C',
  trucks: 'I', house: 'I', inventory: 'I', datacenter: 'I',
  firefighters: 'G', bridge: 'G', ship: 'G',
  soybeans: 'X', tourist: 'X', plane: 'X',
  laptops: 'CM', scanner: 'IM',
  socsec: 'none', ubenefit: 'none', stock: 'none', bond: 'none', usedcar: 'none', flour: 'none', cooking: 'none', mexico: 'none'
};
const LABEL = { C: 'Consumption (C)', I: 'Investment (I)', G: 'Government purchases (G)', X: 'Net exports (X − M)', none: 'Not counted in this year\'s US GDP' };
/* The answer sheet for who counts (tools v2 depth pass): each template's words, written here, not read from the model. */
const UNEMP = [
  [/quit a job as a .* to move to|just finished a degree in .* first job|job they disliked and is interviewing/, 'frictional'],
  [/lost a job as a .* because .* skills .* does not have/, 'structural'],
  [/^“In a recession, .* is laid off from a job at .* until spending recovers/, 'cyclical'],
  [/stopped looking for work, believing no jobs|a retired .* not looking for work|full-time .* student who is not working and not looking|stays home to care for .* not looking for paid work/, 'out'],
  [/hours a week at a .* but wants a full-time job|works full time as a .* below the skills/, 'employed']
];
const UTYPE_LABEL = { frictional: 'Frictional unemployment', structural: 'Structural unemployment', cyclical: 'Cyclical unemployment', out: 'Not unemployed: out of the labor force', employed: 'Not unemployed: employed' };
/* The answer sheet for what counts in GDP (the step's transaction words -> where it goes), and the option words. */
const GDPSHEET = [
  [/A family buys a new .* made in .* this year|You pay a .* for |pays rent on an apartment|Households buy .* at the supermarket/, 'C'],
  [/buys (three|five|six|ten) new .* built in the US this year|house that was built this year|sit unsold in its warehouse|builds a new (data center|warehouse|factory|hotel)/, 'I'],
  [/pays the salaries of its|The state builds a new|The navy buys a new/, 'G'],
  [/sells .* to a buyer in|A tourist from .* pays for a hotel stay|sells a new airplane to an airline in/, 'X'],
  [/US households buy new .* made in|A US (hospital|factory|airline) buys new .* made in/, 'M'],
  [/You buy a .* bought new .* years ago|A family buys a house built in \d{4} from its owner/, 'used'],
  [/The government sends|gives a grandchild \$\d+ for a birthday/, 'transfer'],
  [/You buy (shares|a government savings bond|a corporate bond)/, 'fin'],
  [/buys (flour|steel|cheese|wood) to make the/, 'inter'],
  [/for the family, and no one is paid for it/, 'home'],
  [/A US-owned .* in .* makes .* sold in/, 'abroad']
];
const GDPLABEL = { C: 'Consumption (C)', I: 'Investment (I)', G: 'Government purchases (G)', X: 'An export: adds to net exports', M: 'An import: in C or I, then subtracted as M',
  used: 'Not counted: a used good', transfer: 'Not counted: a transfer payment', fin: 'Not counted: a financial transaction', inter: 'Not counted: an intermediate good', home: 'Not counted: unpaid work at home', abroad: 'Not counted: made in another country' };
const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const pct = (a, b) => a / b * 100;
const cells = html => [...String(html).matchAll(/<t[dh][^>]*>([^<]*)<\/t[dh]>/g)].map(m => m[1]);
const money = s => Number(String(s).replace(/[$,h ]|billion/g, ''));

export function exploreProblems(model, M) {
  const errs = [];
  for (const t of model.TX) {
    if (!(t.id in SHEET)) errs.push(`transaction ${t.id}: not on the validator's answer sheet`);
    else if (SHEET[t.id] !== t.cat) errs.push(`transaction ${t.id}: tagged ${t.cat}, the answer sheet says ${SHEET[t.id]}`);
  }
  for (let i = 1; i <= 60; i++) {
    const items = model.economy(M.rng(i * 31 + 5)), s = model.totals(items);
    for (const t of items) if (t.amt % 10) errs.push(`economy ${i}: ${t.id} is $${t.amt}B, not a whole number of $10B coins`);
    let C = 0, I = 0, G = 0, X = 0, Mi = 0;
    for (const t of items) { const c = SHEET[t.id]; if (c === 'C' || c === 'CM') C += t.amt; if (c === 'I' || c === 'IM') I += t.amt; if (c === 'G') G += t.amt; if (c === 'X') X += t.amt; if (c === 'CM' || c === 'IM') Mi += t.amt; }
    if (!close(s.gdp, C + I + G + X - Mi, 1e-12, 1e-9)) { errs.push(`economy ${i}: GDP ${s.gdp}, want ${C + I + G + X - Mi}`); break; }
    if (items.filter(t => SHEET[t.id] === 'none').length < 2) { errs.push(`economy ${i}: fewer than two transactions that do not count`); break; }
  }
  for (let b = 0; b < model.YEARS.length; b++) {
    const P = model.prices(b);
    const cost = model.YEARS.map((_, i) => model.BASKET.reduce((s, g) => s + g.q * g.p[i], 0));
    cost.forEach((c, i) => {
      if (!close(P.cost[i], c, 1e-12)) errs.push(`basket cost year ${i}: ${P.cost[i]}, want ${c}`);
      if (!close(P.cpi[i], c / cost[b] * 100, 1e-9)) errs.push(`CPI year ${i} base ${b}: ${P.cpi[i]}`);
      if (i && !close(P.infl[i], (c - cost[i - 1]) / cost[i - 1] * 100, 1e-9)) errs.push(`inflation year ${i} base ${b}: ${P.infl[i]} (inflation must not depend on the base year)`);
      if (!close(P.realWage[i], P.wage[i] / (c / cost[b] * 100) * 100, 1e-9)) errs.push(`real wage year ${i} base ${b}`);
    });
    if (!close(P.cpi[b], 100, 1e-12)) errs.push(`the base year's CPI is ${P.cpi[b]}, not 100`);
  }
  const R = model.realGdp();
  R.real.forEach((r, i) => { if (!close(r, R.nominal[i] / R.deflator[i] * 100, 1e-9)) errs.push(`real GDP year ${i}: ${r}`); });
  if (!R.gReal.some((g, i) => i && g < 0 && R.gNom[i] > 0)) errs.push('the deflator table should show a year when nominal GDP rose and real GDP fell');
  const rateOk = (st, w) => {
    const tot = Object.values(st).reduce((a, b) => a + b, 0);
    if (tot !== 100) errs.push(`${w}: ${tot} adults, not 100`);
    if (Object.values(st).some(v => v < 0)) errs.push(`${w}: a negative group`);
    const U = st.uF + st.uS + st.uC, lf = st.E + U, r = model.rates(st);
    if (!close(r.u, pct(U, lf), 1e-9)) errs.push(`${w}: unemployment rate ${r.u}`);
    if (!close(r.lfpr, pct(lf, 100), 1e-9)) errs.push(`${w}: participation ${r.lfpr}`);
    if (!close(r.natural, pct(st.uF + st.uS, lf), 1e-9)) errs.push(`${w}: natural rate ${r.natural}`);
    if (!close(r.cyclical, pct(st.uC, lf), 1e-9, 1e-9)) errs.push(`${w}: cyclical rate ${r.cyclical}`);
  };
  rateOk(model.JOBS0, 'start');
  const seq = ['recession', 'giveup', 'grads', 'automation', 'retire', 'recovery', 'hired', 'retrain', 'giveup'];
  for (let b = 0; b < model.YEARS.length; b++) {
    const E = model.realEcon(b), G2 = model.GOODS2;
    model.YEARS.forEach((_, t) => {
      const nom = G2.reduce((a, g) => a + g.q[t] * g.p[t], 0), real = G2.reduce((a, g) => a + g.q[t] * g.p[b], 0);
      if (!close(E.nominal[t], nom, 1e-12)) errs.push(`goods economy: nominal GDP year ${t}`);
      if (!close(E.real[t], real, 1e-12)) errs.push(`goods economy: real GDP year ${t} base ${b}`);
      if (!close(E.deflator[t], nom / real * 100, 1e-9)) errs.push(`goods economy: deflator year ${t}`);
    });
    if (!close(E.deflator[b], 100, 1e-12)) errs.push('goods economy: the base year deflator is not 100');
  }
  { const E = model.realEcon(0); if (!E.gReal.some((g, t) => t && g < 0 && E.gNom[t] > 0)) errs.push('the goods economy should have a year when nominal GDP rose and real GDP fell'); }
  { const R = model.realRate(6, 4, 2); if (R.real !== 2 || R.planned !== 4 || R.gain !== 'borrower') errs.push('realRate(6, 4, 2): real 2, planned 4, the borrower gains'); }
  let st = model.JOBS0;
  for (const id of seq) {
    const before = model.rates(st), out = model.jobEvent(st, id), after = model.rates(out.st);
    rateOk(out.st, `after ${id}`);
    if (id === 'giveup' && out.moved && !(after.u < before.u && after.lfpr < before.lfpr)) errs.push('discouraged workers leaving must lower both the unemployment rate and participation');
    if (id === 'recession' && !(after.cyclical > before.cyclical)) errs.push('a recession must raise cyclical unemployment');
    if (id === 'automation' && !(after.natural > before.natural)) errs.push('automation must raise the natural rate');
    st = out.st;
  }
  return errs;
}

export function recheckProblem(p, c, model) {
  const errs = [], v = p.values, step = k => p.steps.find(s => s.key === k), ans = k => step(k).cell.answer, opt0 = k => strip(step(k).options[0]);
  const all = [p.text, ...p.solution, ...p.steps.flatMap(s => [s.label, ...(s.options || []), ...(s.why || [])])].map(strip).join(' ');
  if (c && c.topic !== TOPIC[p.type]) errs.push(`type ${p.type} belongs to topic ${TOPIC[p.type]}, the context says ${c.topic}`);
  for (const s of p.steps) if (s.kind === 'choice' && !s.fixed && s.correct !== 0) errs.push(`step ${s.key}: the key is not option 0`);
  if (/\bPPI\b|producer price/i.test(all)) errs.push('the PPI is not calculated in this course (CED 2.4)');
  if (p.type === 'gdp-count') {
    p.steps.forEach((s, i) => {
      const hit = GDPSHEET.filter(([re]) => re.test(s.label));
      if (hit.length !== 1) { errs.push(`step ${s.key}: ${hit.length} answer sheet rows match "${s.label}"`); return; }
      const want = GDPLABEL[hit[0][1]];
      if (strip(s.options[0]) !== want) errs.push(`step ${s.key}: keyed "${strip(s.options[0])}", the answer sheet says "${want}"`);
      if (s.options.length !== 4) errs.push(`step ${s.key}: four options`);
      const out = s.options.filter(o => /^Not counted/.test(strip(o))).length;
      if (out !== 2) errs.push(`step ${s.key}: ${out} "not counted" options, not 2`);
      if ((hit[0][1] === 'M' || hit[0][1] === 'abroad') && s.options.some(o => strip(o) === GDPLABEL.M) && s.options.some(o => strip(o) === GDPLABEL.abroad)) errs.push(`step ${s.key}: an import offered beside "made in another country" (two defensible answers)`);
      if ((hit[0][1] === 'transfer' || hit[0][1] === 'fin') && s.options.some(o => strip(o) === GDPLABEL.transfer) && s.options.some(o => strip(o) === GDPLABEL.fin)) errs.push(`step ${s.key}: a transfer offered beside "a financial transaction" (two defensible answers)`);
      if (new Set(s.options.map(strip)).size !== s.options.length) errs.push(`step ${s.key}: two options read the same`);
    });
  }
  if (p.type === 'gdp-calc') {
    const t = cells(p.fig.html), val = name => money(t[t.indexOf(name) + 1]);
    const C = val('Consumption'), I = val('Investment'), G = val('Government purchases'), X = val('Exports'), Mi = val('Imports');
    if (!close(ans('nx'), X - Mi, 1e-12, 1e-9)) errs.push(`net exports ${ans('nx')}, want ${X - Mi}`);
    if (!close(ans('gdp'), C + I + G + X - Mi, 1e-12, 1e-9)) errs.push(`GDP ${ans('gdp')}, want ${C + I + G + X - Mi}`);
    if (!t.includes('Government transfer payments')) errs.push('the table should hold a transfer payment to leave out');
  }
  if (p.type === 'cpi') {
    const cost = [0, 1, 2].map(i => v.goods.reduce((s, g) => s + g.q * g.p[i], 0));
    const c1 = cost[1] / cost[0] * 100, c2 = cost[2] / cost[0] * 100;
    if (!close(ans('cost'), cost[0], 1e-9)) errs.push(`base cost ${ans('cost')}, want ${cost[0]}`);
    if (!close(ans('cpi1'), c1, 1e-9)) errs.push(`CPI ${ans('cpi1')}, want ${c1}`);
    if (!close(ans('cpi2'), c2, 1e-9)) errs.push(`CPI ${ans('cpi2')}, want ${c2}`);
    if (!close(ans('infl'), (c2 - c1) / c1 * 100, 1e-9, 1e-9)) errs.push(`inflation ${ans('infl')}, want ${(c2 - c1) / c1 * 100}`);
    const t = cells(p.fig.html);
    v.goods.forEach(g => { const i = t.indexOf(g.name); if (i < 0 || Number(t[i + 1]) !== g.q || g.p.some((x, k) => Math.abs(money(t[i + 2 + k]) - x) > 1e-9)) errs.push(`the table does not show ${g.name} as used`); });
  }
  if (p.type === 'real') {
    if (v.variant === 'deflate') {
      const r1 = v.g1 / v.d1 * 100, r2 = v.g2 / v.d2 * 100;
      if (!close(ans('r2'), r2, 1e-9)) errs.push(`real GDP ${ans('r2')}, want ${r2}`);
      if (!close(ans('gr'), (r2 - r1) / r1 * 100, 1e-9, 1e-9)) errs.push(`real growth ${ans('gr')}`);
    } else {
      const d = v.nom / v.real * 100;
      if (!close(ans('defl'), d, 1e-9)) errs.push(`deflator ${ans('defl')}, want ${d}`);
      if (!close(ans('infl'), (d - v.dPrev) / v.dPrev * 100, 1e-9, 1e-9)) errs.push(`deflator inflation ${ans('infl')}`);
    }
  }
  if (p.type === 'unemp') {
    const lf = v.E + v.U, adults = v.E + v.U + v.Ret + v.Stu + v.D;
    if (!close(ans('lf'), lf, 1e-12)) errs.push(`labor force ${ans('lf')}, want ${lf}`);
    if (!close(ans('u'), pct(v.U, lf), 1e-9)) errs.push(`unemployment rate ${ans('u')}`);
    if (!close(ans('lfpr'), pct(lf, adults), 1e-9)) errs.push(`participation ${ans('lfpr')}`);
    const t = cells(p.fig.html);
    if (![v.E, v.U, v.Ret, v.Stu, v.D].every(x => t.includes(String(x)))) errs.push('the table does not show the numbers used');
  }
  if (p.type === 'utype') {
    for (const s of p.steps) {
      const hit = UNEMP.find(([re]) => re.test(s.label));
      if (!hit) { errs.push(`step ${s.key}: a scenario not on the answer sheet`); continue; }
      if (strip(s.options[0]) !== UTYPE_LABEL[hit[1]]) errs.push(`step ${s.key}: keyed "${strip(s.options[0])}", the answer sheet says ${hit[1]}`);
    }
  }
  if (p.type === 'natural') {
    const t = cells(p.fig.html), val = name => Number(String(t[t.indexOf(name) + 1]).replace('%', ''));
    const F = val('Frictional unemployment rate'), S = val('Structural unemployment rate'), u = val('Actual unemployment rate');
    if (!close(ans('nat'), F + S, 1e-9, 1e-9)) errs.push(`natural rate ${ans('nat')}, want ${F + S}`);
    if (!close(ans('cyc'), u - F - S, 1e-9, 1e-9)) errs.push(`cyclical rate ${ans('cyc')}, want ${u - F - S}`);
    const g = step('gap'), want = u - F - S > 1e-9 ? 0 : u - F - S < -1e-9 ? 2 : 1;
    if (g.correct !== want) errs.push(`gap keyed ${g.correct}, want ${want}`);
  }
  if (p.type === 'irate') {
    const num2 = re => { const m = re.exec(strip(p.text).replace(/−/g, '-')); return m ? Number(m[1]) : NaN; };
    const pe = num2(/expects? inflation of (-?[\d.]+)%/), pi = num2(/inflation turns out to be (-?[\d.]+)%/);
    let i = num2(/nominal interest rate of (-?[\d.]+)%/);
    if (v.variant === 'set') { const rr = num2(/real return of (-?[\d.]+)%/); i = rr + pe; if (!close(ans('nom'), i, 1e-9, 1e-9)) errs.push(`nominal rate ${ans('nom')}, want ${i}`); }
    else if (!close(ans('rexp'), i - pe, 1e-9, 1e-9)) errs.push(`expected real rate ${ans('rexp')}, want ${i - pe}`);
    if (!close(ans('ract'), i - pi, 1e-9, 1e-9)) errs.push(`real rate earned ${ans('ract')}, want ${i - pi}`);
    const w = step('who'), want = pi > pe + 1e-9 ? 0 : pi < pe - 1e-9 ? 1 : 2;
    if (w.correct !== want) errs.push(`who gains keyed ${w.correct}, want ${want}`);
  }
  return errs;
}

export function check(data, map) {
  const errs = [];
  frame(data, 'indicators-lab', 'skill', map, errs);
  const { M, model } = runtime('indicators-lab');
  if (!model || typeof model.generate !== 'function') { errs.push('the model ApMacroMath.indicatorsLab is not registered (macroeconomics/assets/tools/math/indicators-lab.js)'); return errs; }
  if (model.stub) { errs.push('the model is still the Phase 0 stub'); return errs; }
  for (const c of data.contexts || []) {
    if (!Array.isArray(c.types) || !c.types.length) { errs.push(`context ${c.id}: list its types`); continue; }
    for (const t of c.types) {
      if (!TYPES.includes(t)) errs.push(`context ${c.id}: unknown type "${t}" (one of ${TYPES.join(', ')})`);
      else if (TOPIC[t] !== c.topic) errs.push(`context ${c.id}: type ${t} belongs to topic ${TOPIC[t]}, not ${c.topic}`);
    }
  }
  errs.push(...exploreProblems(model, M));
  sweep(data, errs, (r, c, t) => model.generate(r, c, t), (p, c, w) => { for (const e of recheckProblem(p, c, model)) errs.push(`${w}: ${e}`); }, c => (c.types || []).filter(t => TYPES.includes(t)));
  return errs;
}
export function recheck(p, c) { return recheckProblem(p, c, runtime('indicators-lab').model); }
