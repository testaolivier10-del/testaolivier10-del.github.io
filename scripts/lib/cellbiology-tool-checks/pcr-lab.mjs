/* Validator for cellbiology/data/tools/pcr-lab.json (PCR Lab), run by check-cellbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here without the tool's
   answer code. Strands are really copied here, letter by letter, on short made up DNA (strandsOf); primers are found by looking
   for the place they pair with (sites); crossing cycles come from doubling a number until it reaches the line. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
const PAIR = { A: 'T', C: 'G', G: 'C', T: 'A' };
/* Strands are written 5' to 3'. A primer pairs where the strand holds its partner letters in the opposite direction. */
const partner = s => { let o = ''; for (let i = s.length - 1; i >= 0; i--) o += PAIR[s[i]]; return o; };
/* where a primer can start on a double strand given by its top strand: { at, grows } in top strand letters */
export function sites(top, primer) {
  const o = [], want = partner(primer), L = top.length;
  for (let i = 0; i + primer.length <= L; i++) { if (top.slice(i, i + primer.length) === want) o.push({ a: i, b: i + primer.length, on: 'top', grows: -1 }); if (top.slice(i, i + primer.length) === primer) o.push({ a: i, b: i + primer.length, on: 'bottom', grows: 1 }); }
  return o;
}
/* PCR on real letters: a list of strands 5' to 3', each with its partner, copied cycle by cycle */
export function strandsOf(top, primers, cycles) {
  let ds = [[top, partner(top)]];
  for (let c = 0; c < cycles; c++) { const next = []; for (const pair of ds) for (const t of pair) { if (!t) continue; let made = null; for (const p of primers) { const i = t.indexOf(partner(p)); if (i >= 0) made = partner(t.slice(0, i + p.length)); } next.push([t, made]); } ds = next; }
  return ds;
}
const DEMO = (() => { const F = 'GATTACAG', R = 'CCGTTGAC', inner = 'TTGCATGCCTAGGA', out = 'AACCAATTGG', end = 'TTGGTGTCCA'; return { F, R, top: out + F + inner + partner(R) + end, target: F + inner + partner(R) }; })();
const memo = {};
export function counts(n) { // by real copying up to 9 cycles, then each kind goes on as it did
  if (memo[n]) return memo[n]; if (n > 9) { const a = counts(n - 1), b = counts(n - 2); return memo[n] = { old: 2, long: a.long + (a.long - b.long), target: 2 ** (n + 1) - 2 - (a.long + (a.long - b.long)), ds: 2 ** n }; }
  const T = DEMO.target, U = partner(T), t = [DEMO.top, partner(DEMO.top)], ds = strandsOf(DEMO.top, [DEMO.F, DEMO.R], n), all = ds.flat(), ok = s => s === T || s === U;
  return memo[n] = { old: all.filter(s => t.includes(s)).length, target: all.filter(ok).length, long: all.filter(s => !ok(s) && !t.includes(s)).length, ds: ds.length, dsTarget: ds.filter(d => d.every(ok)).length };
}
const melt = s => [...s].reduce((a, c) => a + (c === 'G' || c === 'C' ? 4 : 2), 0);
const cyclesTo = (n0, line, f) => Math.log(line / n0) / Math.log(f);

export function recheck(p, w, errs) {
  const { model: X } = runtime('pcr-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.slips || []).map(s => s.why), JSON.stringify(p.table || '')].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const no = (a, m) => { const g = X.check(p, a); if (g.ok || g.blank || !g.why[0] || BAD.test(g.why.join())) bad(m); };
  if (p.options) {
    if (p.options.length < 3 || new Set(p.options.map(o => o.key)).size !== p.options.length || new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.filter(o => o.key === p.answer).length !== 1) bad('options');
    for (const o of p.options) if (o.key === p.answer) { if (!X.check(p, o.key).ok) bad('the key is graded wrong'); } else { if (!o.why) bad(`${o.key} has no reason`); no(o.key, `${o.key} graded right`); }
    if (!X.check(p, null).blank) bad('blank is graded');
  }
  const G = p.gene && X.GENES[p.gene].s; if (p.fig && p.fig.t && G && !G.includes(p.fig.t)) bad('the strand is not in the gene');
  /* primers: the right one must be found once in the piece, at the right end, pointing in */
  const fits = (primer, side) => { const s = sites(p.fig.t, primer), n = primer.length; return s.length === 1 && (side === 'F' ? s[0].a === 0 && s[0].grows === 1 : s[0].b === p.fig.t.length && s[0].grows === -1); };
  if (p.sub === 'fwd' || p.sub === 'rev') {
    if (!fits(p.key, p.sub === 'fwd' ? 'F' : 'R')) bad(`primer ${p.key} does not do the job`); if (p.slips.length < 4) bad('slips');
    for (const x of p.slips) { if (fits(x.v, p.sub === 'fwd' ? 'F' : 'R')) bad(`the slip ${x.v} works`); no(x.v, 'a slip is graded right'); }
    const back = [...p.key].reverse().join(''); for (const t of [p.key, p.key.toLowerCase(), [...p.key].join(' '), `5'-${p.key}-3'`, `5′ ${p.key} 3′`, `3'-${back}-5'`]) if (!X.check(p, t).ok) bad(`"${t}" graded wrong`);
    no(p.key.slice(1), 'too short graded right'); for (const t of ['', 'xyz', '12']) if (!X.check(p, t).blank) bad('blank or text is graded');
  }
  if (p.sub === 'pick') for (const o of p.options) if (fits(o.t, 'R') !== (o.key === p.answer)) bad(`option ${o.t}`);
  if (p.sub === 'pair') for (const m of p.fig.rows) { const [f, fd] = m.F, [r, rd] = m.R, ok = fd === 1 && rd === -1 && f === p.fig.a && r === p.fig.b; if (ok !== (m.l === p.answer)) bad(`pair ${m.l}`); }
  if (p.sub === 'fault') { const a = sites(p.seq, p.f), b = sites(p.seq, p.v); const key = !b.length ? 'comp' : a.length !== 1 || b.length !== 1 ? 'chance' : a[0].on === 'bottom' && b[0].on === 'bottom' ? 'same' : a[0].grows === -1 && b[0].grows === 1 ? 'away' : a[0].grows === 1 && b[0].grows === -1 && a[0].a < b[0].a ? 'ok' : '?'; if (key !== p.answer) bad(`the pair is ${key}`); }
  if (p.sub === 'twin') for (const o of p.options) { const b = X.GENES.HBB.s, d = X.GENES.HBD.s, i = b.indexOf(o.t), t = d.slice(i, i + o.t.length), diff = [...o.t].filter((c, j) => c !== t[j]).length, end = o.t.at(-1) !== t.at(-1); if (i < 0) bad('not in beta-globin'); if ((o.key === p.answer) !== (diff >= 3 && end)) bad(`twin ${o.t}`); if (o.key !== p.answer && diff > 1) bad('a wrong option would also do'); if (o.sub !== [...t].map((c, j) => c === o.t[j] ? '·' : c).join('')) bad('the letters below'); }
  if (p.sub === 'diag') { const { T, t } = p.given; if (p.answer !== (t > T ? 'down' : 'up') || Math.abs(t - T) < 8) bad('diag'); }
  if (p.sub === 'first') { let n = 0; for (;;) { const c = counts(n); if (p.ask === 'ss' ? c.target : c.dsTarget) break; n++; } if (String(n) !== p.answer) bad(`first in cycle ${n}`); }
  if (p.sub === 'which') { const { a, b } = p.fig.w, t = arr(X.tree(2, p.fig.w)); for (const m of p.fig.marks) { const q = t[m.row][m.side], k = q.a === 0 && q.b === 1000 ? 'old' : q.a === a && q.b === b ? 'target' : 'long'; if ((k === (/target length/.test(p.text) ? 'target' : 'old')) !== (m.l === p.answer)) bad(`strand ${m.l} is ${k}`); } }
  if (p.sub === 'grow') { const m = p.fig.marks.find(x => x.l === p.answer); if (m.end !== 3 || (/bottom strand\?/.test(p.text) ? m.row !== 1 || m.side !== 'top' : m.row !== 0 || m.side !== 'bot')) bad('grow'); }
  if (p.sub === 'read') { const c = p.fig.cts, k = c.indexOf(p.ask === 'most' ? Math.min(...c) : Math.max(...c)); if ('ABCD'[k] !== p.answer) bad('read'); }
  if (p.sub === 'end' && !(p.answer === 'ok' && p.fig.cts[0] < p.fig.cts[1] - 5)) bad('end');
  if (p.sub === 'load') { const [a, b] = p.table.rows.map(r => +r[1] - +r[2]); if (Math.abs(a - b) > 0.01) bad('load'); }
  if (p.sub === 'control') { const x = p.table.rows.map(r => /no/.test(r[1]) ? null : +r[1]), key = p.table.rows[1][0].startsWith('Water') ? x[1] != null ? 'ntc' : x[2] == null ? 'pos' : '?' : x[1] != null && x[2] == null ? 'nort' : '?'; if (key !== p.answer) bad(`control says ${key}`); }
  if (p.key != null && !p.options && !p.dna) {
    const g = p.given, F = { size: () => { let n = 0; for (let i = g.a; i <= g.b; i++) n++; return n; }, tm: () => melt(g.s), anneal: () => Math.min(melt(g.a), melt(g.b)) - 5, longer: () => { let t = g.T, n = 0; while (t < g.T + g.up) { t += g.k; n++; } return t === g.T + g.up && g.T === melt(g.s) ? n : NaN; },
      copies: () => { let x = g.n0; for (let i = 0; i < g.n; i++) x += x; return x; }, need: () => { let x = g.a, n = 0; while (x < g.b) { x *= 2; n++; } return n; }, ds: () => counts(g.n).dsTarget, long: () => counts(g.n).long, one: () => { const n = Math.min(g.n, 8), a = strandsOf(DEMO.top, [DEMO.F], n).flat().filter(Boolean).length - 2; return a / n * g.n * g.n0; },
      fold: () => { const [a, b] = p.fig.cts; return 2 ** Math.abs(a - b); }, dilute: () => cyclesTo(1e6 / g.k, 1e6 * 2 ** g.a, 2), std: () => { const r = p.table.rows.map(x => [+x[0].replace(/,/g, ''), +x[1]]), m = (r[2][1] - r[0][1]) / 2; return r[0][0] * 10 ** ((r[0][1] - g.u) / m); }, eff: () => Math.exp(Math.LN10 / g.s),
      ddct: () => { const [[, c, a], [, t, b]] = p.table.rows; return 2 ** a * 2 ** t > 0 ? (2 ** -t / 2 ** -b) / (2 ** -c / 2 ** -a) : NaN; }, ref: () => { const [c, a, t, b] = p.fig.cts, corr = 2 ** ((c - a) - (t - b)); if (Math.abs(corr - g.f) > 1e-6) bad('the curves do not show the stated fold'); return 2 ** (c - t); } }[p.sub], key = F && F();
    if (key == null || !(Math.abs(key - p.key) <= Math.max(p.rel * Math.abs(p.key), p.abs || 0) * 0.7 + 1e-9)) bad(`key ${p.key}, solved ${key}`);
    const tol = Math.max(p.rel * p.key, p.abs || 0); for (const x of [p.key, p.key + tol * 0.9, p.key - tol * 0.9]) if (!X.check(p, String(x)).ok) bad(`${x} graded wrong`); if (!X.check(p, X.answerText(p)).ok) bad(`its own answer "${X.answerText(p)}" graded wrong`);
    for (const f of [1.4, 0.6, 2.7, 10, 0.1]) no(String(p.key * f), `${f} graded right`); for (const x of p.slips) no(String(x.v), `the slip ${x.v} is graded right`); if (!p.slips.length) bad('no slips'); for (const t of ['', 'long']) if (!X.check(p, t).blank) bad('blank or text is graded');
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('pcr-lab');
  if (data.slug !== 'pcr-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value}/${p.sub} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before + 3) break;
    }
  }
  return errs;
}
