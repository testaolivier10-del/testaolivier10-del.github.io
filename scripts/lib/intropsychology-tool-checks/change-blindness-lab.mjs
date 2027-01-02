/* Validator for intropsychology/data/tools/change-blindness-lab.json (Change Blindness Lab), run by check-intropsychology-content.mjs.
   check(data, map) -> problems: the frame, the safety of every cover, then 200 seeded problems of every type. Published numbers are written down here
   again, apart from the model, and every number asked for is worked out from them. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\$|\bN\b|\[\[/;
const PAPER = { beck: [83, 38], told: [71, 78], levin: [83, 11], flicker: [0.9, 4.7, 10.9] };

/* the cover sampled 200 times a second for `s` seconds: flashes (cover up and down again) in the worst second, and the shortest clear view */
export function flashes(X, cover, s = 60) {
  const ups = [], clear = []; let up = false, t0 = 0;
  for (let i = 0; i <= s * 200; i++) { const t = i / 200, v = X.now(cover, t, 0.5).veil; if (v >= 0.05 && !up) { up = true; ups.push(t); clear.push(t - t0); } if (v < 0.05 && up) { up = false; t0 = t; } }
  let worst = 0; for (const a of ups) worst = Math.max(worst, ups.filter(b => b >= a && b < a + 1).length); return { worst, n: ups.length, clear: Math.min(...clear, 99) };
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('change-blindness-lab'), bad = m => errs.push(`${w}: ${m}`);
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (p.options) {
    if (new Set(p.options.map(x => x.t)).size !== (p.type === 'faster' ? 3 : 4)) bad('options repeat');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  for (const id of p.spots || []) if (!X.SPOTS[id]) bad(`no such thing: ${id}`);
  if (p.type === 'which') { // read from the words alone
    const t = p.text, un = /cinema|bat calls|night without|other side, somebody/.test(t), us = /no longer|feeling is gone|feels fine/.test(t) && !un, ch = /door between them|cuts to another angle|goes dark for a moment|looks down to write|bends down|looks away|bus passes|flipping between/.test(t), k = un ? 'unseen' : us ? 'used' : ch ? 'change' : 'inatt'; if (k !== p.answer) bad(`reads as ${k}, answer ${p.answer}: ${t}`);
  }
  if (p.type === 'faster') { // a rank for each case: the smaller, the sooner
    const rank = t => /told nothing about a change/.test(t) ? 9 : /look for it$/.test(t) ? 1 : /plain sight, slowly/.test(t) ? 5 : /plain sight/.test(t) ? 0 : /told to watch/.test(t) ? 1 : /in the background/.test(t) ? 10.9 : /where the action is/.test(t) ? 4.7 : 7;
    const [a, b] = ['a', 'b'].map(k => rank(p.options.find(o => o.key === k).t)), k = a === b ? 'same' : a < b ? 'a' : 'b'; if (k !== p.answer) bad(`ranks ${a} ${b}, answer ${p.answer}`);
  }
  if (p.type === 'chart') {
    const D = PAPER[p.data], shown = p.board.bars.map(b => b.v); if (shown.join() !== D.join()) bad(`the board shows ${shown}`); let key;
    if (p.data === 'flicker') { const v = s => /nothing hiding/.test(s) ? D[0] : /main things/.test(s) ? D[1] : D[2], [x, y] = p.text.split(/ than | as with | as (?=with)/).length > 1 ? [p.text.slice(0, p.text.search(/ than with| as with/)), p.text.slice(p.text.search(/ than with| as with/))] : [p.text, '']; key = p.unit === 'seconds' ? v(x) - v(y) : v(x) / v(y); key = Math.round(key * 10) / 10; }
    else key = { gap: Math.abs(D[0] - D[1]), count: D[1] * p.n / 100, miss: (100 - D[1]) * p.n / 100, more: Math.abs(D[0] - D[1]) * p.n / 100 }[p.ask];
    if (Math.abs(key - p.key) > 1e-6) bad(`key ${p.key}, solved ${key}: ${p.text}`); if (p.unit === 'people' && !Number.isInteger(+p.key.toFixed(6))) bad(`${p.key} people`);
    for (const v of [String(p.key), p.key + ' ' + p.unit]) if (!X.check(p, v).ok) bad(`${v} is graded wrong`); if (!X.check(p, ' ').blank) bad('an empty box is graded'); for (const s of p.slips) { const g = X.check(p, String(s.v)); if (g.ok || !g.why[0]) bad(`slip ${s.v}`); }
    if (p.unit === 'people' && !p.text.includes(String(p.n))) bad('the number of people is not in the text');
  }
  if (p.type === 'help' && !X.HELP.some(h => p.text.startsWith(h[0]) && p.options.find(o => o.key === 'ok').t === h[1])) bad('not in the bank');
  if (p.type === 'claim') { const far = p.options.filter(o => X.FAR.some(f => f[0] === o.t)); if (far.length !== 1 || far[0].key !== p.answer || p.options.some(o => o.key !== 'far' && !X.FINE.includes(o.t))) bad('claims'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('change-blindness-lab');
  if (data.slug !== 'change-blindness-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  if (!/no bright flashes/.test(data.intro || '')) errs.push('the intro has to say what the picture does');
  for (const c of X.COVERS) { const f = flashes(X, c.value); if (f.worst > 1) errs.push(`${c.value}: ${f.worst} flashes in one second`); if (f.n && f.clear < 1) errs.push(`${c.value}: a view of only ${f.clear.toFixed(2)} s`); }
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`; if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`); recheck(p, w, errs); if (errs.length > before + 3) break; }
  }
  return errs;
}
