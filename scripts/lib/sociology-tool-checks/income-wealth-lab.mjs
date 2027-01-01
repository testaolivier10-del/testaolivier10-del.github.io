/* Validator for sociology/data/tools/income-wealth-lab.json (Income and Wealth Lab), run by check-sociology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from the words and the
   table of the problem alone, year by year, week by week and row by row, never with the tool's own formulas. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\[\[|\{m\}/;
const plain = x => JSON.parse(JSON.stringify(x));
const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t;
const num = s => Number(String(s).replace(/−/g, '-').replace(/[$,%]/g, ''));
const money = t => [...t.matchAll(/−?\$[\d,]+/g)].map(m => num(m[0]));

/* Year by year. */
export function years(w0, kept, rate, n) { let w = w0; for (let i = 0; i < n; i++) w = w + w * rate + kept; return w; }
/* Day by day, 300 days to a month: when is the bank money gone? */
export function days(cash, spend, help = 0, k = 0) { let c = cash, d = 0; while (c > 1e-6 && d < 1e5) { c -= (spend - (d < k * 300 ? help : 0)) / 300; d++; } return d / 300; }

function solve(p) {
  const m = money(p.text);
  if (p.type === 'net') { const [own, rest] = p.text.split(p.ask === 'net' ? ' The household owes ' : ' The net worth of the household is '), O = money(own).slice(1).reduce((a, b) => a + b, 0), r = money(rest); return p.ask === 'net' ? O - r.reduce((a, b) => a + b, 0) : O - r[0]; }
  if (p.type === 'months') {
    if (p.ask === 'plain') return days(m[2], m[1]); if (p.ask === 'house') return days(m[2], m[1]);
    if (p.ask === 'help') return days(m[1], m[0], m[2], +/first (\d+) months/.exec(p.text)[1]);
    return m[1] * +/to live ([\d.]+) months?/.exec(p.text)[1];
  }
  if (p.type === 'later') {
    const g = +(/earns ([\d.]+)%/.exec(p.text) || [0, 0])[1] / 100, n = +(/after (\d+) years?\?/.exec(p.text) || [0, 0])[1];
    if (p.ask === 'after') return years(m[0], m[1], g, n); if (p.ask === 'earned') return years(m[0], 0, g, 1) - m[0]; if (p.ask === 'gap') return years(m[1], m[0], g, n) - years(0, m[0], g, n);
    let t = 0, w = -m[0]; while (w < 0 && t < 99) { w += m[1]; t++; } return t;
  }
  const v = p.table.rows.map(r => num(r[2])), h = p.table.rows.map(r => r[1]), sum = f => v.reduce((a, x, i) => a + (f(i) ? x : 0), 0);
  return { low: () => sum(i => i < 2), high: () => sum(i => i > 2), mid: () => sum(i => i > 0 && i < 4), ratio: () => v[4] / v[0], top10: () => sum(i => i > 1), low90: () => sum(i => i < 2), times: () => v[3] / v[0], per: () => (v[3] / h[3]) / (v[0] / h[0]) }[p.ask]();
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('income-wealth-lab'), bad = m => errs.push(`${w}: ${m}`); p = plain(p);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.why)];
  const broken = words.find(t => typeof t !== 'string' || !t || BAD.test(t)); if (broken !== undefined) bad('a text is broken: ' + broken);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    if (new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.length !== 4) bad('options');
    for (const o of p.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    const key = solve(p); if (!near(p.key, key, p.unit === 'months' ? 0.01 : p.unit === 'times' ? 0.001 : 0.01)) bad(`${p.ask} ${p.key}, solved ${key}`);
    const r = p.unit === 'dollars' ? Math.round(p.key) : Math.round(p.key * 10) / 10, forms = p.unit === 'dollars' ? [String(r), r.toLocaleString('en-US'), (r < 0 ? '−$' : '$') + Math.abs(r).toLocaleString('en-US'), r + ' dollars'] : [String(r), ` ${r} `, r + ' ' + p.unit];
    for (const s of forms) if (!X.check(p, s).ok) bad(`${s} is graded wrong`);
    for (const d of [1, -1]) if (X.check(p, String(p.key + d * (3 * p.tol + 0.1))).ok) bad('a wrong number is graded right'); if (!X.check(p, '').blank || !X.check(p, 'many').blank) bad('an empty or odd box is graded');
    for (const s of p.slips) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad(`slip ${s.value} is not named`); }
  }
  if (p.type === 'sort') { const t = p.text, flow = /a month|a week|each month|last year|this year|Friday|vacation/.test(t) && !/carried over/.test(t), out = /^“(Rent of .* pays for|Groceries|Child care|A bus pass|A vacation|Interest of .* paid)/.test(t), owe = /owed|not yet|left to pay|carried over/.test(t), want = flow ? (out ? 'spend' : 'income') : owe ? 'debt' : 'wealth'; if (want !== p.answer) bad(`${t}: says ${p.answer}, read as ${want}`); }
  if (p.type === 'share') { const s = p.table.rows.reduce((a, r) => a + num(r[2]), 0), h = p.table.rows.reduce((a, r) => a + r[1], 0); if (!near(s, 100, 0.11) || h !== 100) bad(`shares add up to ${s}, households to ${h}`); const per = p.table.rows.map(r => num(r[2]) / r[1]); if (per.some((x, i) => i && x < per[i - 1])) bad('a richer group has less for each household'); }
  if (p.type === 'claim') {
    const R = Object.fromEntries(p.table.rows.map(r => [r[0], [num(r[1]), num(r[2])]])), f = i => ({ income: R['Pay a month'][i], wealth: R.Savings[i] + R['Value of the house'][i] - R.Debts[i], last: R.Savings[i] / R['Spending a month'][i], keep: R['Pay a month'][i] - R['Spending a month'][i] }), a = f(0), b = f(1);
    const truth = p.options.filter(o => { const one = o.t.startsWith('Household 1'); return one ? a[o.key] > b[o.key] : b[o.key] > a[o.key]; }).map(o => o.key); if (truth.length !== 1 || truth[0] !== p.answer) bad(`true: ${truth}, key ${p.answer}`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('income-wealth-lab');
  if (data.slug !== 'income-wealth-lab') errs.push(`slug "${data.slug}"`); if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || [])); for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before + 0 && errs.length > 12) break; }
  }
  return errs;
}
