/* Validator for biostatistics/data/tools/survival-lab.json (Survival Curve Lab), run by check-biostatistics-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every kind. Every curve is worked out again here the long way
   (walk the months one by one, count heads) and every answer from the people in the picture. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—/;

/* the curve again, month by month: who is still on the path, who has the event now, who leaves after it */
export function walk(list, T) {
  let on = [...list], s = 1; const S = [1], steps = [];
  for (let t = 1; t <= T; t++) { const n = on.length, d = on.filter(p => p.e && p.t === t).length; if (d) { s *= 1 - d / n; steps.push({ t, n, d, S: s }); } on = on.filter(p => p.t > t); S.push(Math.abs(s) < 1e-12 ? 0 : s); }
  return { S, steps };
}
const half = S => { const i = S.findIndex(s => s <= 0.5 + 1e-9); return i < 0 ? null : i; };
const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;

export function recheck(p, w, errs) {
  const { model: X } = runtime('survival-lab'), bad = m => errs.push(`${w}: ${m}`), L = [...p.pic.L], T = p.pic.T, K = walk(L, T), at = +(/(?:month|week|day) (\d+)/.exec(p.text) || [])[1];
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (L.length !== (p.pic.two ? 12 : 10) || L.some(q => !Number.isInteger(q.t) || q.t < 1 || q.t > T)) bad('the people');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(x => x.t + x.key)).size !== 4) bad('not four different options');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  } else {
    if (!X.check(p, String(p.key)).ok || X.check(p, String(p.key + p.tol * 1.5 + 0.02)).ok) bad('the key is graded wrong'); for (const v of ['', ' ']) if (!X.check(p, v).blank) bad('an empty box is graded');
    for (const z of p.slips) { const g = X.check(p, String(z.v)); if (g.ok || !g.why[0]) bad(`slip ${z.v}`); }
    if (['step', 'read'].includes(p.type) && !X.check(p, `${(p.key * 100).toFixed(1)}%`).ok) bad('a percent is graded wrong');
  }
  if (p.type === 'risk') { const n = L.filter(q => q.t >= at).length, st = K.steps.find(s => s.t === at); if (n !== p.key || !st || st.n !== n) bad(`at risk ${p.key}, counted ${n}`); if (p.pic.now >= at) bad('the picture shows the answer'); }
  if (p.type === 'step') { const i = K.steps.findIndex(s => s.t === at), st = K.steps[i]; if (!st || !near(st.S, p.key)) bad(`step ${p.key}`); if (!near(+/stands at (0\.\d{3})/.exec(p.text)[1], K.steps[i - 1].S, 0.00051)) bad('where the curve stands'); if (p.pic.now >= at) bad('the picture shows the answer'); if (/(\d+) people/.exec(p.text)?.[1] ? +/(\d+) people/.exec(p.text)[1] !== st.d : st.d !== 1) bad('how many'); }
  if (p.type === 'read') { const t = p.at, S = K.S[t], key = /has had the event/.test(p.text) ? 1 - S : S; if (!p.text.includes(` ${t}?`) || !near(key, p.key)) bad(`share ${p.key}, solved ${key}`); if (K.steps.some(s => s.t === t)) bad('read on a step'); }
  if (p.type === 'median') { const m = half(K.S), k = m === null ? 'none' : 'm' + m; if (k !== p.answer) bad(`median ${p.answer}, solved ${k}`); }
  if (p.type === 'change') {
    const N = L.map((q, i) => i === p.who ? { t: p.to, e: false } : q), B = walk(N, T), a = K.S[T], b = B.S[T], k = B.S.every((s, i) => near(s, K.S[i])) ? 'none' : b > a ? 'up' : 'down'; if (L[p.who].e || L[p.who].t !== p.from) bad('who left'); if (k !== p.answer) bad(`change ${p.answer}, solved ${k}`);
    const named = /at (?:month|week|day)s? ([\d, and]+?) get/.exec(p.options[0].t)[1].match(/\d+/g).map(Number), moved = K.steps.filter(s => { const o = B.steps.find(x => x.t === s.t); return o && o.n !== s.n; }).map(s => s.t); if (k !== 'none' && named.join() !== moved.join()) bad(`steps ${named}, moved ${moved}`);
  }
  if (p.type === 'shortcut') {
    const t = p.at, ev = L.filter(q => q.e), V = { km: K.S[t], drop: ev.filter(q => q.t > t).length / ev.length, never: 1 - ev.filter(q => q.t <= t).length / 10, gone: L.filter(q => q.t > t).length / 10 }, said = +/that (\d+)% are/.exec(p.text)[1] / 100;
    if (Object.keys(V).filter(k => Math.abs(V[k] - said) <= 0.0051).join() !== p.answer) bad(`shortcut ${p.answer}: ${JSON.stringify(V)}`); if (!(V.drop < V.km && V.gone < V.km && V.never > V.km)) bad('too high and too low');
  }
  if (p.type === 'match') { const ok = p.options.filter(o => [...o.S].every((s, i) => near(s, K.S[i]))); if (ok.length !== 1 || ok[0].key !== p.answer) bad('which curve'); if (p.pic.now !== 0) bad('the picture shows the answer'); }
  if (p.type === 'share') {
    const a = L.slice(0, 6), b = L.slice(6), first = p.text.lastIndexOf(`“${p.c.g}”`) > p.text.lastIndexOf(`“${p.c.h}”`), E = t => { const na = a.filter(q => q.t >= t).length, nb = b.filter(q => q.t >= t).length, d = L.filter(q => q.e && q.t === t).length; return d * (first ? na : nb) / (na + nb); };
    if (p.tot) { const ts = [...new Set(L.filter(q => q.e).map(q => q.t))]; if (!near(ts.reduce((s, t) => s + E(t), 0), p.key, 0.0051)) bad('expected in all'); } else if (!near(E(at), p.key)) bad(`share ${p.key}, solved ${E(at)}`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('survival-lab');
  if (data.slug !== 'survival-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`);
      if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs);
      if (errs.length > before + 3) break;
    }
  }
  return errs;
}
