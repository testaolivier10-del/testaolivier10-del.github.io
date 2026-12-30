/* Validator for intropsychology/data/tools/two-draws-lab.json (Two Draws Lab), run by check-intropsychology-content.mjs.
   check(data, map) -> problems: the frame, then 200 seeded problems of every type. Every number is worked out again here person by
   person, and every answer from the picture or from the words of the study. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 200;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—/;
export const avg = l => l.reduce((a, b) => a + b, 0) / l.length;
const CHANCE = /\b(at random|random number|by chance|by lot|the lot|drawing lots|coin|slips of paper|shuffled cards|mixes the names)\b/i;

/* the study counted again from the people in the rooms */
export function recount(P, o) {
  const at = i => P[i], inside = [...o.course, ...o.rest].map(at), c = [...o.course].map(at), r = [...o.rest].map(at), found = avg(c.map(p => p.y1)) - avg(r.map(p => p.y0)), these = avg(inside.map(p => p.y1 - p.y0)), town = avg([...P].map(p => p.y1 - p.y0));
  return { found, these, town, mIn: avg(inside.map(p => p.m)), dm: avg(c.map(p => p.m)) - avg(r.map(p => p.m)), n: new Set([...o.course, ...o.rest]).size };
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('two-draws-lab'), P = X.town(), bad = m => errs.push(`${w}: ${m}`), o = p.pic.study, q = recount(P, o), near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
  const words = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).map(o => o.t), ...(p.options || []).filter(o => o.key !== p.answer).map(o => p.whys[o.key]), ...(p.slips || []).map(s => s.w)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || POS_RE.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('skill or level');
  if (q.n !== o.n || o.course.length !== o.n / 2 || o.rest.length !== o.n / 2) bad('heads');
  if (!near(q.found, o.found) || !near(q.these, o.these) || !near(q.town, 4) || !near(o.found, o.town + o.who + o.where)) bad('the numbers of the study');
  if ((o.front === 'hat') !== p.a || (o.inner === 'hat') !== p.b) bad('the picture has other doors than the problem');
  if (p.options) {
    if (p.options.length !== 4 || new Set(p.options.map(x => x.t)).size !== 4) bad('not four different options');
    for (const x of p.options) { const g = X.check(p, x.key); if (g.ok !== (x.key === p.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${x.key}`); } if (!X.check(p, null).blank) bad('no answer is graded');
  }
  const two = (a, b) => a ? b ? 'both' : 'front' : b ? 'inner' : 'none';
  if (p.type === 'doors') { const a = Math.abs(q.mIn) < 0.2, b = Math.abs(q.dm) < 0.4; if (two(a, b) !== p.answer) bad(`the shirts say ${two(a, b)} (${q.mIn.toFixed(2)}, ${q.dm.toFixed(2)})`); }
  if (['draws', 'conclude', 'flaw', 'fix'].includes(p.type)) {
    const S = X.STUDIES.find(s => p.text.startsWith(s.v) || p.text.startsWith(s.r) || p.text.startsWith(s.r.replace(/\b\d+\b/g, '10'))); if (!S) bad('the study is not in the bank'); else {
      const cut = [S.c, S.s].find(t => p.text.includes(t)), a = CHANCE.test(p.text.split(cut)[0]), b = CHANCE.test(cut); // read from the words alone
      if (a !== p.a || b !== p.b) bad(`the words say ${a} ${b}, the problem ${p.a} ${p.b}`);
      if ((p.type === 'draws' || p.type === 'conclude') && p.answer !== two(a, b)) bad('answer');
      if (p.type === 'flaw') { const k = !a ? 'who' : !b ? 'where' : 'luck'; if (k !== p.answer || !a && !b) bad(`flaw ${p.answer}, solved ${k}`); if ((k === 'luck') !== (o.n === 10)) bad('size'); const m = /end up ([\d.]+) points apart/.exec(p.text); if (Math.abs(+m[1] - q.found) > 0.051 || Math.abs(+m[1] - 4) < 0.9) bad(`gap ${m[1]}, counted ${q.found}`); }
      if (p.type === 'fix') { const needA = /in general:|Why, we do not say/.test(p.text), needB = !/Why, we do not say/.test(p.text); if (needA !== p.needA || needB !== p.needB) bad('what the claim needs'); let n = 0; for (const f of [false, true]) for (const i of [false, true]) { const g = X.check(p, { front: f, inner: i }), want = f === (a || needA) && i === (b || needB); if (g.ok !== want) bad(`${f} ${i} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); n += g.ok; } if (n !== 1) bad(`${n} answers`); if (X.check(p, { front: a, inner: b }).ok) bad('the start already does it'); }
    }
  }
  if (p.type === 'read') {
    const t = 4, s = +q.these.toFixed(1), f = +q.found.toFixed(1), key = p.ask === 'who' ? s - t : p.ask === 'where' ? f - s : f; if (!near(key, p.key, 1e-6)) bad(`key ${p.key}, solved ${key}`);
    for (const v of [String(p.key), p.key.toFixed(1).replace('-', '−'), X.f1(p.key) + ' points']) if (!X.check(p, v).ok) bad(`${v} is graded wrong`); for (const v of ['', ' ']) if (!X.check(p, v).blank) bad('an empty box is graded'); for (const d of [0.2, -0.2]) if (X.check(p, String(p.key + d)).ok) bad('a wrong number is graded right');
    for (const z of p.slips) { const g = X.check(p, String(z.v)); if (g.ok || !g.why[0]) bad(`slip ${z.v}`); }
    for (const v of p.ask === 'found' ? [t, s - t, f - s] : [t, s, f]) if (!p.text.includes(X.f1(+v.toFixed(1)))) bad(`${v} is not in the text`);
  }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('two-draws-lab');
  if (data.slug !== 'two-draws-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  for (const s of X.STUDIES) { if (!CHANCE.test(s.r) || !CHANCE.test(s.c)) errs.push(`no word for chance: ${s.r} ${s.c}`); if (CHANCE.test(s.v) || CHANCE.test(s.s)) errs.push(`a word for chance where there is none: ${s.v} ${s.s}`); }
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
