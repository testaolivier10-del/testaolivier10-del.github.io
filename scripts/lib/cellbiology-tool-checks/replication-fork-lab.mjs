/* Validator for cellbiology/data/tools/replication-fork-lab.json (Replication Fork Lab), run by check-cellbiology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here without the tool's
   answer code. A strand is an array of bases with its own 5' end first; pairing is done base by base, and a mark's end (5' or 3')
   is worked out from which way its strand runs beside its partner. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null/;
const arr = x => JSON.parse(JSON.stringify(x));
const D = { A: 'T', C: 'G', G: 'C', T: 'A', U: 'A' }, R = { A: 'U', C: 'G', G: 'C', T: 'A' };
/* read a drawn strand from its 3' end: that is the order in which a new strand is built 5' to 3' */
const from3 = l => l.a === 3 ? [...l.t] : [...l.t].reverse();
/* The strands at a fork that moves toward +u. New DNA is built 5' to 3', so the strand built toward +u has its 3' end there. */
const RUN = { lead: 1, leadT: -1, lag: -1, lagT: 1 }; // the direction in u of 5' to 3'
function endOf(m, s) { const right = m.on === 'lag' ? s.frags.some(q => q.x === m.x) : m.on === 'lead'; return (RUN[m.on] > 0) === right ? 3 : 5; }

export function recheck(p, w, errs) {
  const { model: X } = runtime('replication-fork-lab'), K = X.K, bad = m => errs.push(`${w}: ${m}`); p = arr(p);
  if (BAD.test([p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why]), ...(p.slips || []).map(s => s.why), JSON.stringify(p.table || '')].join(' '))) bad('a text prints NaN, undefined or null');
  if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short');
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const no = (a, m) => { const g = X.check(p, a); if (g.ok || g.blank || !g.why[0] || BAD.test(g.why.join())) bad(m); };
  if (p.options) {
    if (p.options.length < 3 || new Set(p.options.map(o => o.key)).size !== p.options.length || new Set(p.options.map(o => o.t)).size !== p.options.length || p.options.filter(o => o.key === p.answer).length !== 1) bad('options');
    for (const o of p.options) if (o.key === p.answer) { if (!X.check(p, o.key).ok) bad('the key is graded wrong'); } else { if (!o.why) bad(`${o.key} has no reason`); no(o.key, `${o.key} graded right`); }
    if (!X.check(p, null).blank) bad('blank is graded');
  }
  const m = l => p.fig.marks.find(x => x.l === l), s = p.fig && p.fig.view === 'fork' ? arr(X.state(p.fig.t, p.fig.out, p.fig.at)) : null;
  if (p.sub === 'three') { const key = p.fig.marks.filter(x => endOf(x, s) === 3).map(x => x.l).join(''); if (key !== p.answer) bad(`3' ends ${key}`); }
  if (p.sub === 'side') { const lag = p.fig.marks.find(x => RUN[x.on] > 0).l, lead = p.fig.marks.find(x => RUN[x.on] < 0).l; if (p.answer !== (/in pieces\?/.test(p.text) ? lag : lead)) bad('side'); }
  if (p.sub === 'add') { const q = s.frags.at(-1), a = m(p.answer); if (/lagging/.test(p.text) ? a.on !== 'lag' || a.x !== q.tip : a.on !== 'lead' || a.x !== s.lead.tip) bad('add'); if (q.done || q.tip <= q.end) bad('the newest piece is not growing'); }
  if (p.type === 'fork' && p.sub === 'primer') { const a = m(p.answer), q = s.frags.at(-1); if (a.on !== 'lagT' || a.x <= q.x || a.x >= s.f) bad('the primer place is not bare template'); if (q.done) bad('the last piece is not growing'); for (const o of p.fig.marks) if (o.l !== p.answer && o.on === 'ahead' && o.x <= s.f) bad('ahead is behind'); }
  if (p.sub === 'order') { const xs = p.fig.marks.map(o => o.x), a = m(p.answer); if (a.x !== (/last\?/.test(p.text) ? Math.max(...xs) : Math.min(...xs))) bad('order'); }
  if (p.sub === 'seal') { const a = m(p.answer), open = s.joins.filter(j => !j.sealed && j.swap >= 1); if (open.length !== 1 || Math.abs(open[0].x - K.P - a.x) > 1e-6) bad('seal'); }
  if (p.sub === 'picture') { // what is on the picture must fit one protein only
    const see = [s.turns > 40 && 'topo', s.fold === 1 && 'ssb', s.frags.at(-1).x < s.f - 2 * K.F && 'primase', s.joins.some(j => j.swap === 0 && j.from + K.SWAP < p.fig.t) && 'pol1', s.joins.filter(j => j.open).length > 1 && 'ligase'].filter(Boolean); if (!see.length && s.f <= p.fig.at) see.push('helicase'); if (see.join() !== p.answer) bad(`the picture shows ${see}`); }
  if (p.sub === 'pulse') { const [up, short, later] = p.m, rna = /still start with a few RNA/.test(p.text), key = up < 20 ? 'topo' : short < 10 ? 'primase' : later > 30 ? (rna ? 'pol1' : 'ligase') : 'none'; if (key !== p.answer) bad(`data say ${key}`); if (up < 20 !== /relaxes twisted DNA/.test(p.text)) bad('the twist line'); if (p.table.rows.length !== 3) bad('table'); }
  if (p.type === 'bases') {
    const T = from3(p.strands[0]); let key;
    if (p.sub === 'next') { const g = p.strands[1], have = g.a === 5 ? [...g.t] : [...g.t].reverse(); have.forEach((b, i) => { if (D[T[i]] !== b) bad('the new strand does not pair'); }); key = T.slice(have.length).map(b => D[b]).join(''); }
    else key = T.map(b => (p.sub === 'primer' ? R : D)[b]).join('');
    if (key !== p.key) bad(`key ${p.key}, solved ${key}`);
    const back = [...key].reverse().join(''); for (const t of [key, key.toLowerCase(), [...key].join(' '), `5'-${key}-3'`, `5′ ${key} 3′`, `3'-${back}-5'`]) if (!X.check(p, t).ok) bad(`"${t}" graded wrong`);
    no(back === key ? 'A' : back, 'backward graded right'); no(key.slice(1), 'too short graded right'); for (const x of p.slips) no(x.v, 'a slip is graded right'); for (const t of ['', 'xyz', '12']) if (!X.check(p, t).blank) bad('blank or text is graded');
  }
  if (p.key != null && !p.options && p.type !== 'bases') {
    const g = p.given; let key = null;
    if (p.sub === 'pieces' || p.sub === 'human') { let n = 0, left = g.kb * 1000; while (left > 0.5) { left -= g.f; n++; } key = n; } if (p.sub === 'circle') key = 2 * (g.mb / 2 * 1e6 / g.f); if (p.sub === 'time') key = g.mb * 1e6 / (2 * g.v * 60); if (p.sub === 'twist') key = g.bp * 2 / 21; if (p.sub === 'second') key = g.s * g.v / g.f;
    if (p.sub === 'left') { let n = 0, t = g.a; while (t > g.stop) { t -= g.loss; n++; } key = n; } if (p.sub === 'after') { let t = g.a; for (let i = 0; i < g.n; i++) t -= g.loss; key = t / 1000; } if (p.sub === 'rate') key = (g.a - g.b) / (g.d2 - g.d1);
    if (key == null || Math.abs(key / p.key - 1) > 0.012) bad(`key ${p.key}, solved ${key}`);
    for (const f of [1, 1 + p.rel * 0.9, 1 - p.rel * 0.9]) if (!X.check(p, String(p.key * f)).ok) bad(`${f} graded wrong`); if (!X.check(p, X.answerText(p)).ok) bad(`its own answer "${X.answerText(p)}" graded wrong`);
    for (const f of [1.2, 0.8, 2.3, 10, 0.1]) no(String(p.key * f), `${f} graded right`); for (const x of p.slips) no(String(x.v), 'a slip is graded right'); for (const t of ['', 'long']) if (!X.check(p, t).blank) bad('blank or text is graded');
  }
  if (p.sub === 'where') { const e = arr(X.endState(p.fig.s, false)), a = m(p.answer); if (!e.gap || e.lagEnd !== K.E - K.RP) bad('no gap'); if (/too short/.test(p.text) ? a.on !== 'lag' : a.on !== 'lagT') bad('where'); }
  if (p.sub === 'read') { const d = [0, 1, 2].map(i => p.y[i] - p.y[i + 1]), key = d.every(x => x >= 800) ? 'off' : d[0] >= 800 && d[1] >= 800 && Math.abs(d[2]) <= 200 ? 'late' : d.every(x => Math.abs(x) <= 200) ? 'on' : 'none'; if (key !== p.answer) bad(`data say ${key}: ${p.y}`); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('replication-fork-lab');
  if (data.slug !== 'replication-fork-lab') errs.push(`slug "${data.slug}"`);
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
