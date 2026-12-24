/* Lab design: its model (physics/assets/tools/math/lab-design.js) and its
   validator (scripts/lib/apphys-tool-checks/lab-design.mjs). OWNED BY THIS
   TOOL ONLY. Least squares exact on a known line; seeded noise of the right
   size per instrument; the best linearization straight for every bench and
   the slope giving back the hidden value; the pendulum's period independent
   of mass and slightly longer at large angles; the slips named; planted
   mistakes caught; the shipped data passing. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apphys-tool-checks/_shared.mjs';
import { check } from '../lib/apphys-tool-checks/lab-design.mjs';
import { loadMap, ROOT } from '../lib/apphys-build.mjs';

const { M, model: LD } = runtime('lab-design');
const map = loadMap();
const data = JSON.parse(readFileSync(join(ROOT, 'physics', 'data', 'tools', 'lab-design.json'), 'utf8'));
const near = (a, b, rel = 1e-9, abs = 1e-12) => assert.ok(Math.abs(a - b) <= rel * Math.abs(b) + abs, `${a} vs ${b}`);

test('lab-design: the shipped data pass the validator (300 seeds per experiment)', () => {
  assert.deepEqual(check(data, map), []);
});

test('lab-design: the first experiment unlocks with motion-representations; each later one with its own topic', () => {
  assert.equal(data.topic, 'motion-representations');
  assert.equal(data.contexts[0].topic, 'motion-representations');
  for (const c of data.contexts) assert.equal(c.topic, LD.EXPS[c.exp].topic);
});

test('lab-design: least squares recovers an exact line', () => {
  const f = LD.fit([[0, 1], [1, 3], [2, 5], [3, 7]]);
  near(f.m, 2); near(f.b, 1); near(f.r2, 1);
  const h = LD.fit([[1, 2], [2, 3.9], [3, 6.2], [4, 7.9]]);
  near(h.m, 2, 1e-12); near(h.b, 0, 0, 1e-12); assert.ok(h.r2 < 1 && h.r2 > 0.99);
});

test('lab-design: every bench linearizes; on noise-free data the slope gives the hidden value exactly', () => {
  for (const exp of Object.values(LD.EXPS)) {
    const P = exp.params(M.rng(3)), xs = LD.settings(exp, 8), rows = xs.map(x => [x, exp.truth(P, x)]);
    const f = LD.fit(LD.linearize(exp, exp.best, rows));
    assert.ok(f.r2 > 0.9999 || exp.id === 'pendulum', `${exp.id} is straight (r² ${f.r2})`);
    // the pendulum keeps its 10° release (a 0.2% longer period), so g is 0.4% low; every other bench is exact
    near(LD.derive(exp, P, f.m, f.b), exp.target.true(P), exp.id === 'pendulum' ? 0.005 : 1e-6);
  }
});

test('lab-design: the seeded noise is the size of each instrument\'s scatter', () => {
  const r = M.rng(11), sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
  const spring = LD.EXPS.spring, P = spring.params(M.rng(1));
  const s = Array.from({ length: 2000 }, () => LD.measure(spring, P, 0.2, r) - spring.truth(P, 0.2));
  near(sd(s), 0.002, 0.08);                                     // meterstick: 2 mm
  const pend = LD.EXPS.pendulum, Pp = pend.params(M.rng(1));
  const t = Array.from({ length: 2000 }, () => LD.measure(pend, Pp, 0.8, r) - pend.truth(Pp, 0.8));
  near(sd(t), 0.1 * Math.SQRT2 / 10, 0.1);                       // two reaction times over 10 swings
  // same seed, same data
  assert.equal(JSON.stringify(LD.dataset(M.rng(5), spring, 6)), JSON.stringify(LD.dataset(M.rng(5), spring, 6)));
});

test('lab-design: a pendulum\'s period does not depend on the bob\'s mass; large angles lengthen it a little', () => {
  const pend = LD.EXPS.pendulum, P = pend.params(M.rng(1));
  near(pend.truth(P, 0.05, 'mass'), pend.truth(P, 0.5, 'mass'));
  const T0 = 2 * Math.PI * Math.sqrt(P.Lfix / P.g);
  near(pend.truth(P, 5, 'angle'), T0, 0.001);
  assert.ok(pend.truth(P, 60, 'angle') / T0 > 1.06 && pend.truth(P, 60, 'angle') / T0 < 1.08);
});

test('lab-design: the drill steps and the slips named', () => {
  const c = data.contexts.find(x => x.exp === 'pendulum'), p = LD.generate(M.rng(21), c);
  assert.equal(p.steps.map(s => s.key).join(), 'iv,inst,plot,slope,target,error');
  const tg = p.steps.find(s => s.key === 'target').cell, m = p.values.fit.m;
  assert.match(M.diagnose(tg, 2 * Math.PI / m).why, /4π²/);              // forgot to square 2π
  assert.match(M.diagnose(tg, m / (4 * Math.PI ** 2)).why, /Upside down/);
  const sl = p.steps.find(s => s.key === 'slope').cell;
  assert.ok(M.diagnose(sl, m * 1.04).ok, 'a slope read off a hand-drawn line within 4% counts');
  assert.match(M.diagnose(sl, 1 / m).why, /run \/ rise/);
});

test('lab-design: the validator catches planted mistakes', () => {
  const bad = structuredClone(data); bad.contexts[1].topic = 'motion-representations';
  assert.ok(check(bad, map).some(e => /taught in/.test(e)));
  const bad2 = structuredClone(data); bad2.contexts[0].exp = 'catapult';
  assert.ok(check(bad2, map).some(e => /unknown experiment/.test(e)));
  const e = LD.EXPS.spring.errors[0], keep = e.effect;
  try { e.effect = 0; assert.ok(check(data, map).some(x => /error "mark"/.test(x))); } finally { e.effect = keep; }
  const orig = LD.generate;
  try {
    LD.generate = (r, c) => { const p = orig(r, c); p.steps.find(s => s.key === 'target').cell.answer *= 1.2; return p; };
    assert.ok(check(data, map).some(x => /target/.test(x)));
  } finally { LD.generate = orig; }
});

/* ---------------------------------------------------------------- tools v2 depth (docs/tools-v2-builder-brief.md,
   "Depth, not just breadth"): every kind of problem draws from a deep pool on its own (floors on different problems and
   different final answers over 3000 seeds), and no choice key is given away by being the only longest option. */
function v2Pool(gen, ctxs, kindOf, N = 3000) {
  const by = {};
  for (let i = 1; i <= N; i++) for (const c of ctxs) for (const t of (kindOf(c))) {
    const p = gen(V2M.rng(i * 7919 + 13), c, t), k = p.type || c.id, last = p.steps[p.steps.length - 1];
    const b = by[k] || (by[k] = { probs: new Set(), ans: new Set(), long: {}, pos: {} });
    b.probs.add(p.text + JSON.stringify(p.values));
    b.ans.add(String(last.cell ? V2M.sig(last.cell.answer, 4) : last.options[last.correct]));
    for (const s of p.steps) if (s.kind === 'choice') {
      const L = s.options.map(o => String(o).replace(/<[^>]+>/g, '').length), mx = Math.max(...L), x = b.long[s.key] || (b.long[s.key] = [0, 0]);
      x[1]++; if (L.filter(v => v === mx).length === 1 && L[s.correct] === mx) x[0]++;
      if (s.fixed) (b.pos[s.key] || (b.pos[s.key] = new Set())).add(s.correct);
    }
  }
  return by;
}

const { M: V2M, model: V2 } = runtime('lab-design');
const V2D = JSON.parse(readFileSync(new URL('../../physics/data/tools/lab-design.json', import.meta.url), 'utf8'));
const V2POOL = v2Pool((r, c) => V2.generate(r, c), V2D.contexts, () => [undefined]);

test('tools v2: every experiment draws from a deep pool (3000 seeds)', () => {
  for (const c of V2D.contexts) {
    const b = V2POOL[c.exp]; assert.ok(b, c.exp);
    assert.ok(b.probs.size >= 2500, `${c.exp}: ${b.probs.size} different problems`);
    assert.equal(b.ans.size, 3, `${c.exp}: the slip question keys all three effects`);
    const ex = V2.EXPS[c.exp]; assert.ok(ex.errors.length >= 6, `${c.exp}: ${ex.errors.length} slips`);
    assert.deepEqual([...new Set(ex.errors.map(e => e.effect))].sort(), [0, 1, 2], `${c.exp}: slips of all three effects`);
    // the quantity from the slope differs from problem to problem (the data scatter as real data do)
    const q = new Set(); for (let i = 1; i <= 600; i++) q.add(V2M.sig(V2.generate(V2M.rng(i * 31 + 7), c).values.target, 4));
    assert.ok(q.size >= 300, `${c.exp}: ${q.size} different results from the slope (of 600)`);
  }
});

test('tools v2 Explore bench: readings scatter like real data, the straight pairs give back the hidden value, every slip moves the result the way it says', () => {
  const B = V2.bench;
  for (const [id, b] of Object.entries(B.BENCH)) {
    const r = V2M.rng(17), xs = B.spread(b, 8);
    // two readings at one setting differ by a few ms, and always print to 1 ms
    const a = B.reading(b, xs[3], r), c2 = B.reading(b, xs[3], r);
    assert.ok(Math.abs(a - c2) < 0.02, `${id}: repeat readings ${a} and ${c2}`);
    assert.equal(Math.round(a * 1000) / 1000, a);
    const rows = xs.map(x => [x, B.reading(b, x, r)]);
    for (const key of Object.keys(b.lines)) {
      const [xid, yid] = key.split('|'), xi = b.xs.findIndex(o => o.id === xid), yi = b.ys.findIndex(o => o.id === yid);
      const A = B.analyse(b, rows, xi, yi);
      assert.ok(A.fit.r2 > 0.999, `${id} ${key}: straight (r² ${A.fit.r2})`);
      // a pair with a cleaner twin (spring T against √m) is allowed its known few percent; the rest within 3%
      assert.ok(Math.abs(A.q - b.truth(b.P)) / b.truth(b.P) < (b.lines[key].ref ? 0.08 : 0.03), `${id} ${key}: ${A.q} for ${b.truth(b.P)}`);
    }
    // a curved pair is never called a line
    for (let xi = 0; xi < b.xs.length; xi++) for (let yi = 0; yi < b.ys.length; yi++) if (!B.lineOf(b, xi, yi)) assert.equal(B.analyse(b, rows, xi, yi).fit, null);
    const k0 = Object.keys(b.lines)[0].split('|'), xi0 = b.xs.findIndex(o => o.id === k0[0]), yi0 = b.ys.findIndex(o => o.id === k0[1]);
    const base = B.analyse(b, rows, xi0, yi0).q;
    for (const mk of b.mistakes) {
      const q = B.withMistake(b, rows, mk, xi0, yi0).q, d = (q - base) / base;
      const got = Math.abs(d) < 0.002 ? 'same' : d > 0 ? 'larger' : 'smaller';
      assert.equal(got, mk.effect, `${id} ${mk.id}: ${base} → ${q}`);
      assert.ok(mk.chip.split(' ').length <= 3, `${id} ${mk.id}: chip "${mk.chip}" is 1 to 3 words`);
    }
  }
});

test('tools v2: no choice key is the only longest option most of the time, and a fixed order never pins the key', () => {
  for (const [k, b] of Object.entries(V2POOL)) {
    for (const [s, x] of Object.entries(b.long)) assert.ok(x[0] / x[1] <= 0.5, `${k} ${s}: the key is the only longest option in ${x[0]} of ${x[1]}`);
    for (const [s, set] of Object.entries(b.pos)) assert.ok(set.size > 1, `${k} ${s}: a fixed order always keys the same position`);
  }
});

/* ---------------------------------------------------------------- review fixes (docs/tools-v2-reviews/phys3-review-2026-12-23.md) */
test('review fix 1: the Atwood tilt slip is keyed by the real physics (too large), and the validator simulates it, not an offset', () => {
  const at = LD.EXPS.atwood, tilt = at.errors.find(e => e.id === 'tilt');
  assert.equal(tilt.effect, 0, 'the tilt makes M_total too large');
  assert.match(tilt.text, /2°/);
  assert.match(tilt.why, /\(M_total − m\)g sin 2°/);
  // simulate by hand: masses move from the cart (M_total − m) to the hanger (m) on a track tilted 2° toward the pulley
  const s2 = Math.sin(2 * Math.PI / 180), xs = LD.settings(at, 8);
  for (const Mt of [0.5, 0.8, 1.2]) {
    const pts = xs.map(m => [m, (m * 9.8 + (Mt - m) * 9.8 * s2) / Mt]), f = LD.fit(pts), got = 9.8 / f.m;
    near(got, Mt / (1 - s2), 1e-9);
    assert.ok(got > Mt * 1.03 && got < Mt * 1.04, `M_total ${got} for ${Mt}: about 3.6% too large`);
  }
  // the validator catches the old key (unchanged) because it now simulates the physics
  const keep = tilt.effect;
  try { tilt.effect = 2; assert.ok(check(data, map).some(x => /error "tilt" says unchanged, the simulation gives too large/.test(x))); } finally { tilt.effect = keep; }
});

test('review fix 2: the spring bench draws T against √m as a line; k from it is a little high, with the T² against m result from the same readings', () => {
  const B = LD.bench, b = B.BENCH.spring, xi = b.xs.findIndex(o => o.id === 'sqrtm'), yi = b.ys.findIndex(o => o.id === 'T');
  assert.ok(B.lineOf(b, xi, yi), 'T against √m is a straight pair');
  for (const seed of [3, 17, 41, 99]) {
    const r = M.rng(seed), rows = B.spread(b, 6).map(x => [x, B.reading(b, x, r)]), A = B.analyse(b, rows, xi, yi);
    // every number shown comes from the plotted data: the slope is the fit of (√m, T), k = (2π/slope)²
    const pts = rows.map(([m, T]) => [Math.sqrt(m), T]), f = LD.fit(pts);
    near(A.slope, f.m); near(A.q, (2 * Math.PI / f.m) ** 2);
    // the twin is T² against m on the same rows
    const f2 = LD.fit(rows.map(([m, T]) => [m, T * T]));
    near(A.ref.q, 4 * Math.PI ** 2 / f2.m);
    assert.equal(A.refLabel, 'T² against m');
    // a little high: a few percent above both the truth and the cleaner pair's result
    assert.ok(A.q > A.ref.q && A.q / b.P.k > 1.02 && A.q / b.P.k < 1.08, `k ${A.q} (T² against m ${A.ref.q}) for ${b.P.k}`);
  }
  // on noise-free data the √m line is straight to well within the bench's 2 ms scatter
  const clean = B.spread(b, 6).map(x => [Math.sqrt(x), b.time(b.P, x)]), fc = LD.fit(clean);
  assert.ok(Math.max(...clean.map(([X, Y]) => Math.abs(Y - (fc.m * X + fc.b)))) < 0.002);
  // the page says so in words, and no longer says the points curve on that pair
  const js = readFileSync(join(ROOT, 'physics', 'assets', 'tools', 'lab-design.js'), 'utf8');
  assert.match(js, /a little high/);
  assert.match(js, /'sqrtm\|T': 'T against √m is nearly straight/);
});

test('review fixes: the pendulum\'s g varies with where the lab is, so Test yourself answers are not all 9.8', () => {
  const c = data.contexts.find(x => x.exp === 'pendulum'), gs = new Set(), t = new Set();
  for (let i = 1; i <= 600; i++) { const p = LD.generate(M.rng(i * 13 + 5), c); gs.add(p.values.P.g); t.add(M.sig(p.values.target, 3)); assert.doesNotMatch(p.text, /g = 9\.8/); }
  assert.ok(gs.size >= 40, `${gs.size} different g`);
  assert.ok(t.size >= 250, `${t.size} different answers at 3 significant figures (of 600)`);
});
