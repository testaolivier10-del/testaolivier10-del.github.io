/* Validator for ecology/data/tools/food-web-routes-lab.json (Food Web Routes Lab), run by check-ecology-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here from the drawn arrows alone
   with separate code: routes by breadth first search, signs from who eats whom, and random strengths solved by simulation in time. */
import { runtime, topicOk, SKILLS, LEVELS } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
const BAD = /NaN|undefined|Infinity|\[object|null|--|—|\bis (otters|mice)\b/;
const plain = x => JSON.parse(JSON.stringify(x));

/* the arrows as the student sees them: sign[a][b] is what more of a does to b, directly */
export function arrows(web) {
  const s = {}; for (const k of web.sp) s[k] = {};
  for (const [food, eater, , , rival] of web.links) { if (rival) { s[food][eater] = -1; s[eater][food] = -1; } else { s[food][eater] = 1; s[eater][food] = -1; } }
  return s;
}
export function allRoutes(web, from, to) { // breadth first, by name
  const s = arrows(web), out = []; let open = [[from]];
  while (open.length) { const next = []; for (const p of open) for (const k of Object.keys(s[p.at(-1)])) { if (p.includes(k)) continue; const q = [...p, k]; if (k === to) out.push(q); else next.push(q); } open = next; }
  return out;
}
export const signOf = (web, p) => { const s = arrows(web); let x = 1; for (let i = 1; i < p.length; i++) x *= s[p[i - 1]][p[i]]; return x; };
export const net = (web, a, b) => { const v = new Set(allRoutes(web, a, b).map(p => signOf(web, p))); return v.size === 2 ? 'both' : v.size ? [...v][0] : 0; };
/* where the web settles when species s is held at d: small steps in time, no matrix */
export function settle(e, s, d, steps = 6000, dt = 0.02) {
  const n = e.length, x = Array(n).fill(0); x[s] = d;
  for (let t = 0; t < steps; t++) { const v = x.slice(); for (let i = 0; i < n; i++) if (i !== s) { let f = -v[i]; for (let j = 0; j < n; j++) f += e[i][j] * v[j]; x[i] = v[i] + dt * f; } }
  return x;
}

export function recheck(p, w, errs) {
  const { model: X } = runtime('food-web-routes-lab'), bad = m => errs.push(`${w}: ${m}`), q = plain(p), W = q.web, name = i => W.sp[i];
  const words = [q.text, q.todo, ...q.solution, ...q.hints, ...(q.options || []).map(o => o.t), ...(Array.isArray(q.whys) ? q.whys : Object.values(q.whys || {})), ...(q.slips || []).map(s => s.why)];
  for (const t of words) if (typeof t !== 'string' || !t || BAD.test(t) || /(fewer|many|few) (grass|clover)\b|(less|much|little) (?!grass|clover)(mice|foxes|deer|frogs)/.test(t)) bad('a text is broken: ' + t);
  if (!SKILLS.has(q.practice) || !LEVELS.includes(q.level)) bad('skill or level');
  if (W.sp.length < 4 || W.sp.length > 6 || new Set(W.sp).size !== W.sp.length) bad('web size');
  for (const k of W.sp) if (!/grass|clover|berries/.test(k) && !W.links.some(l => l[1] === k && !l[4])) bad(`${k} has no food`);
  if (q.type === 'chain') {
    let x = q.d; const s = arrows(W), key = []; for (let i = 1; i < q.path.length; i++) { const v = s[name(q.path[i - 1])][name(q.path[i])]; if (!v) bad('a step without a rope'); x *= v; key.push(x); }
    if (key.join() !== q.key.join()) bad(`key ${q.key}, solved ${key}`); if (!X.check(p, key).ok) bad('right steps graded wrong'); if (!X.check(p, []).blank) bad('blank graded');
    key.forEach((k, i) => { const a = key.slice(); a[i] = -k; const g = X.check(p, a); if (g.ok || g.at !== i || !g.why[0] || BAD.test(g.why[0])) bad('a wrong step is not named'); });
  } else if (q.type === 'routes') {
    const r = allRoutes(W, name(q.s), name(q.to)).map(z => z.map(k => W.sp.indexOf(k)).join('-')).sort(); if (r.join('|') !== q.key.join('|')) bad(`routes ${q.key}, found ${r}`);
    if (!X.check(p, r.slice().reverse()).ok) bad('order matters'); if (!X.check(p, []).blank) bad('blank graded'); if (r.length > 1) { const g = X.check(p, r.slice(1)); if (g.ok || !g.why[0]) bad('a missing route is not named'); }
  } else if (q.type === 'net') {
    const v = net(W, name(q.s), name(q.to)), key = v === 'both' ? 'both' : v * q.d > 0 ? 'more' : 'less'; if (q.answer !== key) bad(`key ${q.answer}, solved ${key}`); if (allRoutes(W, name(q.s), name(q.to)).length < 2) bad('only one route');
  } else if (q.type === 'decide') {
    const r = allRoutes(W, name(q.s), name(q.to)), up = q.up.map(name), dn = q.dn.map(name); if (r.length !== 2) bad('not two routes'); if (signOf(W, up) * q.d !== 1 || signOf(W, dn) * q.d !== -1) bad('a route pushes the other way');
    const key = q.N * q.a / q.b; if (key !== q.key || key % 1) bad(`key ${q.key}, solved ${key}`); for (const t of [String(key), key + ' wolves', '= ' + key]) if (!X.check(p, t).ok) bad(`${t} graded wrong`); if (!X.check(p, ' ').blank) bad('blank graded'); for (const s of q.slips) { const g = X.check(p, String(s.value)); if (g.ok || g.why[0] !== s.why) bad(`slip ${s.value}`); }
  } else if (q.type === 'help') {
    const val = k => { const [s, d] = k.split(':').map(Number), v = net(W, name(s), name(q.to)); return v === 'both' ? 'both' : v * d; }, good = q.options.filter(o => val(o.key) === 1); if (good.length !== 1 || good[0].key !== q.answer) bad('not exactly one sure change');
  } else if (q.type === 'type') {
    const [a, m, b] = q.path.map(name), eats = (x, y) => W.links.some(l => !l[4] && l[0] === y && l[1] === x), k = eats(a, m) && eats(m, b) ? 'cascade' : eats(m, a) && eats(m, b) ? 'apparent' : eats(a, m) && eats(b, m) ? 'food' : eats(a, m) ? 'help' : '?'; if (k !== q.answer) bad(`key ${q.answer}, solved ${k}`);
  } else bad('unknown type');
  if (q.options) { if (new Set(q.options.map(o => o.t)).size !== q.options.length) bad('options repeat'); for (const o of q.options) { const g = X.check(p, o.key); if (g.ok !== (o.key === q.answer)) bad('graded wrong'); if (!g.ok && !g.why[0]) bad(`no reason for ${o.key}`); } if (!X.check(p, null).blank) bad('no answer is graded'); }
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('food-web-routes-lab');
  if (data.slug !== 'food-web-routes-lab') errs.push(`slug "${data.slug}"`);
  if (data.kind !== 'simulator') errs.push('kind must be "simulator"');
  if (!topicOk(data.topic, map)) errs.push(`topic "${data.topic}" is not a topic of the map`);
  for (const k of ['intro', 'howItWorks']) if (!data[k] || typeof data[k] !== 'string') errs.push(`"${k}" (HTML) is required`);
  const have = new Set((data.contexts || []).flatMap(c => c.types || []));
  for (const c of data.contexts || []) if (!topicOk(c.topic, map)) errs.push(`context ${c.id}: unknown topic "${c.topic}"`);
  for (const t of X.TYPES) {
    if (!have.has(t.value)) errs.push(`no context for the type "${t.value}"`);
    for (let i = 1; i <= SEEDS; i++) {
      const p = X.generate(M.rng(seedOf(i)), t.value), before = errs.length, w = `${t.value} seed ${seedOf(i)}`;
      if (p.type !== t.value) errs.push(`${w}: got ${p.type}`); if (!topicOk(p.topic, map)) errs.push(`${w}: unknown topic ${p.topic}`);
      recheck(p, w, errs); if (errs.length > before) break;
    }
  }
  return errs;
}
