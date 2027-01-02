/* Validator for collegephysics/data/tools/lens-lab.json (Lens Lab), run by check-collegephysics-content.mjs.
   check(data, map) -> problems: the frame, then 300 seeded problems of every type, each solved again here by following two rays
   through the lens and finding where they cross, never with the tool's own equation, and the free lens area by counting. */
import { runtime, topicOk, SKILLS, LEVELS, POS_RE } from './_shared.mjs';

export const SEEDS = 300;
export const seedOf = i => i * 7919 + 13;
export const arr = x => JSON.parse(JSON.stringify(x));
const BAD = /NaN|undefined|Infinity|\[object|null/;
const near = (a, b, rel = 1e-6) => Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b)) + 1e-9;
/* Two rays from a point h above the axis, d in front: the one through the middle goes straight on; the one that arrives
   parallel to the axis leaves through the far focal point. Where the two lines cross is the image. */
export function trace(f, d, h = 1) { const s1 = -h / d, s2 = -h / f, x = h / (s1 - s2); return { di: x, hi: s1 * x, m: s1 * x / h, real: x > 0 }; }
/* The free part of a lens of radius L, by a fine grid. */
export function area(c, L, X, n = 700) { let all = 0, free = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const y = L * (2 * (i + 0.5) / n - 1), z = L * (2 * (j + 0.5) / n - 1); if (y * y + z * z > L * L) continue; all++; const u = y - c.y; let ok = true; if (c.k === 'card') ok = Math.abs(u) > (c.h || X.LR); if (c.k === 'coin') ok = Math.hypot(u, z) > X.COIN; if (c.k === 'hole') ok = Math.hypot(u, z) < X.HOLE; if (ok) free++; } return free / all; }
const WORDS = { 'a quarter': 1 / 4, 'a third': 1 / 3, half: 1 / 2, 'two thirds': 2 / 3, 'three quarters': 3 / 4 };

export function recheck(p, w, errs, fine) {
  const { model: X } = runtime('lens-lab'), bad = m => errs.push(`${w}: ${m}`); p = arr(p); const st = p.st, t = trace(st.f, st.d);
  const all = [p.text, p.todo, ...p.solution, ...p.hints, ...(p.options || []).flatMap(o => [o.t, o.why || '']), ...(p.slips || []).map(s => s.why), ...(p.num ? p.num.cell.mistakes.map(s => s.why) : [])].join(' ');
  if (BAD.test(all)) bad('a text prints NaN, undefined or null'); if (p.options && POS_RE.test(all)) bad('names an option by place'); if (p.solution.length < 2 || p.hints.length < 2) bad('solution or hints too short'); if (!SKILLS.has(p.practice) || !LEVELS.includes(p.level)) bad('practice or level');
  const drag = (key, tol) => { for (const [k, want] of [[0, true], [0.95, true], [-0.95, true], [1.1, false], [-1.1, false], [4, false]]) { const g = X.check(p, key + k * tol); if (g.ok !== want) bad(`${k} tolerances off graded ${g.ok}`); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); } for (const s of p.slips) if (Math.abs(s.v - key) > 1.6 * tol && X.check(p, s.v).ok) bad('a slip is graded right'); if (!X.check(p, null).blank) bad('blank graded'); };
  const numeric = key => {
    if (!near(p.key, key, 1e-3)) bad(`key ${p.key}, solved ${key}`);
    for (const [v, want] of [[key, true], [+key.toPrecision(3), true], [key * 1.08, false], [-key, false], [key * 7, false], [0, false]]) { const g = X.check(p, String(v)); if (g.ok !== want) bad(`${v} graded ${g.ok}, key ${key}`); if (!g.ok && (!g.why[0] || BAD.test(g.why[0]))) bad('no reason'); }
    if (!X.check(p, (key < 0 ? '−' : '+') + Math.abs(key).toFixed(4) + ' ' + p.num.unit).ok) bad('a real minus and a unit are not read'); if (p.num.unit === 'cm' && !X.check(p, `${key * 10} mm`).ok) bad('mm not read'); if (!X.check(p, '').blank || !X.check(p, 'abc').blank) bad('blank or text graded');
    for (const s of p.num.cell.mistakes) { const g = X.check(p, String(s.value)); if (g.ok || !g.why[0]) bad('a slip is graded right'); }
  };
  if (p.type === 'cover') {
    const a = p.after, right = p.options.filter(o => X.check(p, o.key).ok); if (p.options.length !== 4 || new Set(p.options.map(o => o.t)).size !== 4 || right.length !== 1) bad('options'); for (const o of p.options) { const g = X.check(p, o.key); if (!g.ok && !g.why[0]) bad('no reason'); } if (!t.real || !near(st.s, t.di)) bad('the screen does not start sharp'); if (X.share(st.c, st.L) < 0.999) bad('the lens does not start open');
    const s = right[0].t, L = a.L || X.LR, part = X.share(a.c, L); if (fine && Math.abs(part - area(a.c, L, X)) > 0.004) bad(`free part ${part}`); const light = part * L * L / X.LR / X.LR;
    if (p.kind === 'card') { const wd = (/with (.+) of the light/.exec(s) || [])[1]; if (!(wd in WORDS) || !near(WORDS[wd], light, 1e-3) || !/whole image/.test(s)) bad(`${wd} for ${light}`); const top = /covers the top/.test(p.text); if ((a.c.y > 0) !== top) bad('top and bottom'); }
    else if (p.kind === 'combo') { const n = +(/with ([\d.]+) times/.exec(s) || [])[1]; if (!(Math.abs(n / light - 1) <= 0.006)) bad(`${n} for ${light}`); if ((a.c.y > 0) !== /covers the top/.test(p.text)) bad('top and bottom'); }
    else if (p.kind === 'coin') { if (Math.abs(part - 0.84) > 0.005) bad('coin'); } else if (p.kind === 'hole') { if (Math.abs(part - 0.09) > 0.005) bad('hole'); }
    else if (p.kind === 'near' || p.kind === 'far') { if ((a.s < t.di) !== (p.kind === 'near') || /met yet/.test(s) !== (p.kind === 'near') || X.sharp(a)) bad('screen'); }
    else if (p.kind === 'object') { const top = /covers the top half of the object/.test(p.text); if ((a.mask > 0) !== top || /^The bottom half/.test(s) !== top || t.m > 0) bad('object half'); }
    else if (p.kind === 'both') { const wd = (/blurred and has (.+) of the light/.exec(s) || [])[1]; if (!(wd in WORDS) || !near(WORDS[wd], light, 1e-3)) bad(`${wd} for ${light}`); if ((a.c.y > 0) !== /covers the top/.test(p.text)) bad('top and bottom'); if (X.sharp(a) || (a.s < t.di) !== /closer to/.test(p.text)) bad('screen'); }
    else if (p.kind === 'refocus') { const k = trace(a.f, a.d); if (!k.real || !near(a.s, k.di)) bad('not sharp again'); if (/closer to/.test(s) !== k.di < t.di || /larger/.test(s) !== Math.abs(k.m) > Math.abs(t.m)) bad(`${s}: ${t.di} to ${k.di}`); }
    else if (p.kind === 'turn') { if (JSON.stringify({ ...a }) !== JSON.stringify({ ...st }) || s !== 'Nothing changes') bad('turned lens'); }
    else if (p.kind === 'gone') { if (!a.gone) bad('gone'); }
    else { const say = { '4 times the light': 4, '2.25 times the light': 2.25, 'a quarter of the light': 0.25, 'about half of the light': 0.49 }[s.replace('The image has the same size and ', '')]; if (!near(say, light, 1e-3)) bad(`${s}: ${light}`); }
  } else if (p.type === 'sharp') { if (!near(p.key, t.di) || !t.real || p.key > 44) bad(`key ${p.key}, solved ${t.di}`); if (Math.abs(st.s - p.key) <= p.tol) bad('starts on the answer'); drag(t.di, p.tol); }
  else if (p.type === 'aim') { const k = trace(st.f, p.key); if (!near(k.m, p.m) || /a real/.test(p.text) !== k.real) bad(`m ${k.m}, asked ${p.m}`); if (Math.abs(st.d - p.key) <= p.tol) bad('starts on the answer'); if (p.key > 5.6 * st.f) bad('off the bench'); drag(p.key, p.tol); }
  else if (p.type === 'kind') { const K = { a: t.real ? 'real' : 'virtual', b: t.m > 0 ? 'upright' : 'upside down', c: Math.abs(t.m) > 1 ? 'larger' : 'smaller' }; for (const a of ['real', 'virtual']) for (const b of ['upright', 'upside down']) for (const c of ['larger', 'smaller']) { const g = X.check(p, { a, b, c }), want = a === K.a && b === K.b && c === K.c; if (g.ok !== want) bad(`${a} ${b} ${c} graded ${g.ok}`); if (!g.ok && !g.why[0]) bad('no reason'); } if (!X.check(p, { a: 'real' }).blank) bad('blank graded'); }
  else if (p.type === 'image') numeric(t.di);
  else if (p.type === 'height') numeric(t.m * p.ho);
  else if (p.type === 'lens') { const di = p.from === 'di' ? (/falls on a screen ([\d.]+)/.exec(p.text) ? +/falls on a screen ([\d.]+)/.exec(p.text)[1] : -/image is ([\d.]+) cm/.exec(p.text)[1]) : -(/an upright/.test(p.text) ? 1 : -1) * +/that is ([\d.]+) times/.exec(p.text)[1] * st.d, f = 1 / (1 / st.d + 1 / di); if (!near(trace(st.f, st.d).di, di, 1e-6)) bad('the lens drawn'); numeric(p.ask === 'f' ? f : 100 / f); }
  else bad('unknown type');
}

export function check(data, map) {
  const errs = [], { M, model: X } = runtime('lens-lab'); if (!X) return ['no model'];
  if (data.slug !== 'lens-lab') errs.push('slug'); if (!topicOk(data.topic, map)) errs.push(`unknown topic ${data.topic}`);
  for (const t of X.TYPES) { const c = (data.contexts || []).find(z => z.types.includes(t.value)); if (!c) { errs.push(`no context for ${t.value}`); continue; } if (!topicOk(c.topic, map)) errs.push(`${c.id}: unknown topic`);
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); if (p.topic !== c.topic) errs.push(`${t.value}: topic ${p.topic}`); recheck(p, `${t.value} ${seedOf(i)}`, errs, i <= 20); } }
  return errs.slice(0, 40);
}
