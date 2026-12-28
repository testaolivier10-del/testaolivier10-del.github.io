/* Signaling Lab: its model (cellbiology/assets/tools/math/signaling-lab.js) against the two paths of Chapter 13 written as plain
   logic, a solver that lists every straight path that fits a set of dishes, the worked problems of the notes, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/cellbiology-tool-checks/_shared.mjs';
import { check, recheck, last, solve, grow, ins, GROW, TARGET, seedOf } from '../lib/cellbiology-tool-checks/signaling-lab.mjs';
import { ROOT, loadMap } from '../lib/cellbiology-build.mjs';

const { M, model: X } = runtime('signaling-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'tools', 'signaling-lab.json'), 'utf8'));
const arr = x => JSON.parse(JSON.stringify(x));
function* sets(p) { const ids = arr(p.nodes); const go = function* (i, s) { if (i === ids.length) { yield s; return; } yield* go(i + 1, s); yield* go(i + 1, { ...s, [ids[i].id]: 'off' }); if (!ids[i].side && p.kind === 'signal') yield* go(i + 1, { ...s, [ids[i].id]: 'on' }); }; yield* go(0, {}); }

test('every set-up of both signals gives the state of every step that plain logic gives; the cause line ends with the truth', () => {
  let n = 0;
  for (const [id, f] of [['grow', grow], ['ins', ins]]) for (const s of sets(X.PATHS[id])) for (const g of [false, true]) {
    const a = arr(X.run(X.PATHS[id], s, g)), b = f(s, g); assert.equal(a.out, b.out); for (const k in a.act) assert.equal(a.act[k], b[k], `${id} ${JSON.stringify(s)} ${k}`);
    const c = arr(X.chain(X.PATHS[id], s, g)); assert.equal(c.at(-1).t, id === 'grow' ? `growth genes ${b.out ? 'on' : 'off'}` : `protein making ${b.out ? 'fast' : 'slow'}`);
    for (const x of c) { const m = /^(.*) (on|off)$/.exec(x.t); if (m && !/stuck|genes|held|turns/.test(x.t)) for (const w of m[1].split(/, | and /)) { const k = X.PATHS[id].nodes.find(q => q.name === w)?.id; if (k) assert.equal(b[k], m[2] === 'on', `${x.t} ${JSON.stringify(s)}`); } } n++;
  }
  assert.equal(n, 2 * (243 + 486));
});

test('two changes: the pair looks like the later step for switches, the earlier block for enzymes, and a tie is called a tie', () => {
  for (const id of ['grow', 'ins']) { const p = X.PATHS[id], o = arr(p.nodes).map(n => n.id); for (const s of sets(p)) { const c = Object.keys(s); if (c.length !== 2) continue; const v = X.pair(p, s), f = q => [false, true].map(g => (id === 'grow' ? grow : ins)(q, g).out).join(), A = f({ [v.a]: s[v.a] }), B = f({ [v.b]: s[v.b] }), W = f(s);
    if (A === B) { assert.equal(v.like, null); assert.match(v.t, /cannot show/); } else { assert.equal(v.like, W === A ? v.a : v.b); const later = o.indexOf(v.a) > o.indexOf(v.b) ? v.a : v.b; if (!(v.a === 'PI3K' && v.b === 'PTEN')) { assert.equal(v.like, later); assert.match(v.t, /LATER/); } else assert.match(v.t, /nothing to erase/); } } }
  for (const s of sets(X.PATHS.enz)) { const i = arr(X.PATHS.enz.nodes).findIndex(n => s[n.id]); assert.equal(X.flow(X.PATHS.enz, s).pile, i < 0 ? 3 : i); }
});

test('the worked problems of the notes come out the same', () => {
  // F and H: loss of F always closed, loss of H always open, both closed: humid air blocks H, H blocks F, F opens
  const a = solve(['F', 'H'], [{ set: {}, look: [0, 1] }, { set: { F: 'off' }, look: [0, 0] }, { set: { H: 'off' }, look: [1, 1] }, { set: { F: 'off', H: 'off' }, look: [0, 0] }]); assert.deepEqual(a, [{ order: ['H', 'F'], signs: [-1, -1, 1] }]);
  assert.deepEqual(arr(X.fits(['F', 'H'], [{ set: {}, look: [false, true] }, { set: { F: 'off' }, look: [false, false] }, { set: { H: 'off' }, look: [true, true] }, { set: { F: 'off', H: 'off' }, look: [false, false] }])), a);
  // stuck Ras ignores a receptor blocker, obeys a MEK blocker; loss of PTEN obeys a PI3K blocker; no PTEN: P-Akt and P-S6K high
  assert.equal(X.cls(X.look(X.PATHS.grow, { Ras: 'on', R: 'off' })), 'on'); assert.equal(X.cls(X.look(X.PATHS.grow, { Ras: 'on', MEK: 'off' })), 'off'); assert.equal(X.cls(X.look(X.PATHS.ins, { PTEN: 'off', PI3K: 'off' })), 'off'); assert.ok(X.run(X.PATHS.ins, { PTEN: 'off' }, false).act.Akt);
  // rapamycin: P-Akt high, P-S6K low
  const r = X.run(X.PATHS.ins, { mTOR: 'off' }, true); assert.ok(r.act.Akt && !r.act.mTOR);
});

test('the page and the solver agree on every straight path of three genes, whatever is changed', () => {
  for (const h of arr(X.all(['F', 'H', 'J']))) { const p = X.mk(h.order, h.signs); for (const s of sets(p)) assert.deepEqual(arr(X.look(p, s)).map(Boolean), last(h.order, h.signs, s)); }
  assert.equal(X.all(['F', 'H', 'J']).length, 6 * 8);
});

test('each drug is given to the step it really blocks', () => { for (const l of Object.values(arr(X.DRUGS))) for (const [d, id] of l) assert.equal(TARGET[d], id); assert.equal(GROW.length, 5); });

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  for (const t of ['tell', 'double', 'settle', 'fault']) bad(t, p => { p.answer = p.options.find(o => o.key !== p.answer).key; });
  bad('order', p => { p.rows.pop(); }); bad('order', p => { p.truth.order.reverse(); }); bad('make', p => { p.goal = p.goal === 'on' ? 'off' : 'on'; });
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /order/.test(e)));
});

test('the problems vary, and every answer comes up', () => {
  const all = t => Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t)));
  for (const [t, least] of [['order', 280], ['tell', 200], ['double', 180], ['settle', 280], ['fault', 40], ['make', 40]]) assert.ok(new Set(all(t).map(p => p.text + JSON.stringify([p.rows, p.blot, p.path, p.two]))).size >= least, t);
  const no = all('tell').filter(p => p.answer === 'no').length; assert.ok(no > 75 && no < 190, String(no));
  const L = all('order'); assert.ok(L.filter(p => p.truth.signs.includes(-1)).length > 200); assert.ok(L.filter(p => p.genes.length === 4).length > 40);
  const D = {}; for (const p of all('double')) if (!/^\d$/.test(p.answer)) D[p.answer] = (D[p.answer] || 0) + 1; assert.ok(D.on > 40 && D.off > 40, JSON.stringify(D));
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'cellbiology', 'assets', 'tools', 'signaling-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'cellbiology', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'signaling-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio); assert.equal(t.premium, 'tools');
});
