/* Tools v2, Macro lean group 2 (Reserves lab, Forex lab, PPC and trade): depth and fairness of every Test yourself kind
   (docs/tools-v2-builder-brief.md "Depth, not just breadth"; briefs docs/tools-v2-apmacro-{reserves-lab,forex-lab,
   ppc-trade}-brief.md). For each context and kind, 1,500 seeds: floors on distinct problems (the problem text and its
   steps) and on distinct final answers (each step's key: a number, the keyed option, or a graph's shifts); for every
   choice step (two options or more) the key is the only longest option, or the only shortest, at most 40% of the time;
   no choice step is fixed in place with its key in one position more than 60% of the time (micro1 review M1); a
   majority-vote pick (the option sharing the most links with the others) finds the key of a written chain at most 40% of
   the time (macro1 review M1); no two options of a step read the same. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apmacro-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apmacro-build.mjs';

const N = 1500;
const plain = s => String(s).replace(/<[^>]+>/g, '');
const FLOORS = {
  'reserves-lab': { 'ample/tool': [1000, 30], 'ample/shift': [1000, 60], 'limited/tool': [1000, 120], 'limited/shift': [900, 60], 'multiplier/multiplier': [1000, 150] },
  'forex-lab': { 'axis/axis': [200, 120], 'shifts/shift': [350, 70], 'policy/shift': [280, 70], 'netexports/nx': [1000, 150], 'flows/flows': [1000, 30], 'bop/bop': [1000, 500] },
  'ppc-trade': { 'ppc/ppc-point': [1000, 120], 'ppc/ppc-oc': [400, 80], 'trade/output': [700, 1000], 'trade/input': [700, 1000], 'trade/terms': [1000, 1000] }
};
function answerOf(s) {
  if (s.kind === 'num') return String(s.cell && s.cell.answer);
  if (s.kind === 'choice') return plain(s.options[s.correct]);
  if (s.kind === 'graph') { const k = s.spec.key || {}; return JSON.stringify({ shifts: k.shifts, point: k.point }); }
  return '';
}
const dataOf = slug => JSON.parse(readFileSync(join(ROOT, 'macroeconomics', 'data', 'tools', `${slug}.json`), 'utf8'));
function measure(slug) {
  const D = dataOf(slug), { M, model } = runtime(slug), out = {};
  for (const c of D.contexts) for (const t of c.types) {
    const probs = new Set(), ans = new Set(), bias = {};
    for (let i = 0; i < N; i++) {
      const p = model.generate(M.rng(1000 + i * 7919), c, t);
      probs.add(plain(p.text) + '|' + JSON.stringify(p.steps.map(s => [s.label, s.options || null, s.spec || null])));
      ans.add(p.steps.map(answerOf).join('|'));
      for (const s of p.steps) if (s.kind === 'choice' && s.options.length >= 2) {
        assert.equal(new Set(s.options.map(plain)).size, s.options.length, `${slug} ${c.id}/${t} step ${s.key}: two options read the same`);
        const L = s.options.map(o => plain(o).length), k = L[s.correct], mx = Math.max(...L), mn = Math.min(...L);
        const b = bias[s.key] || (bias[s.key] = { n: 0, long: 0, short: 0, fixed: 0, pos: {} });
        b.n++;
        if (k === mx && L.filter(x => x === mx).length === 1) b.long++;
        if (k === mn && L.filter(x => x === mn).length === 1) b.short++;
        if (s.fixed) { b.fixed++; b.pos[s.correct] = (b.pos[s.correct] || 0) + 1; }
      }
    }
    out[`${c.id}/${t}`] = { problems: probs.size, answers: ans.size, bias };
  }
  return out;
}
for (const slug of Object.keys(FLOORS)) {
  test(`${slug}: every kind has a deep pool, varied answers and keys not told by length or place`, () => {
    const got = measure(slug);
    assert.deepEqual(Object.keys(got).sort(), Object.keys(FLOORS[slug]).sort(), 'every context and kind has a floor');
    for (const [k, [fp, fa]] of Object.entries(FLOORS[slug])) {
      const g = got[k];
      assert.ok(g.problems >= fp, `${slug} ${k}: ${g.problems} distinct problems, floor ${fp}`);
      assert.ok(g.answers >= fa, `${slug} ${k}: ${g.answers} distinct answer sets, floor ${fa}`);
      for (const [step, b] of Object.entries(g.bias)) {
        assert.ok(b.long / b.n <= 0.4, `${slug} ${k} step ${step}: the key is the only longest option ${Math.round(100 * b.long / b.n)}% of the time`);
        assert.ok(b.short / b.n <= 0.4, `${slug} ${k} step ${step}: the key is the only shortest option ${Math.round(100 * b.short / b.n)}% of the time`);
        if (b.fixed) for (const [pos, cnt] of Object.entries(b.pos)) assert.ok(cnt / b.fixed <= 0.6, `${slug} ${k} step ${step}: a fixed step keeps its key in place ${pos} ${Math.round(100 * cnt / b.fixed)}% of the time`);
      }
    }
  });
}

/* The written chains (Reserves lab's "What follows in the economy?"): the option whose links appear most often in the
   other options must not find the key (a tie between k options counts 1/k). */
test('reserves-lab chains: a majority-vote pick finds the key at most 40% of the time', () => {
  const D = dataOf('reserves-lab'), { M, model } = runtime('reserves-lab');
  for (const c of D.contexts.filter(x => x.framework)) for (const t of c.types) {
    let n = 0, hit = 0;
    for (let i = 0; i < N; i++) {
      const p = model.generate(M.rng(1000 + i * 7919), c, t);
      for (const s of p.steps) {
        if (s.kind !== 'choice' || !plain(s.options[0]).includes(' → ')) continue;
        const P = s.options.map(o => plain(o).replace(/\.$/, '').toLowerCase().split(' → '));
        const score = P.map((a, k) => a.reduce((acc, part) => acc + P.filter((b, j) => j !== k && b.includes(part)).length, 0));
        const mx = Math.max(...score), top = score.filter(x => x === mx).length;
        n++; if (score[s.correct] === mx) hit += 1 / top;
      }
    }
    assert.ok(n >= 800, `${c.id} ${t}: ${n} chains scanned`);
    if (process.env.SHOW) console.log(c.id, t, Math.round(100 * hit / n) + '%');
    assert.ok(hit / n <= 0.4, `${c.id} ${t}: the majority pick finds the key ${Math.round(100 * hit / n)}% of the time`);
  }
});

test('forex-lab balance of payments: the current account adds up and the financial account mirrors it', () => {
  const D = dataOf('forex-lab'), { M, model } = runtime('forex-lab'), c = D.contexts.find(x => x.id === 'bop');
  const accounts = new Set();
  for (let i = 0; i < N; i++) {
    const p = model.generate(M.rng(1000 + i * 7919), c, 'bop'), a = p.answer, ca = a.ex - a.im + a.serv + a.inc + a.trf;
    assert.notEqual(ca, 0);
    assert.equal(p.steps.find(s => s.key === 'ca').cell.answer, ca);
    assert.equal(p.steps.find(s => s.key === 'fa').cell.answer, -ca);
    accounts.add(a.acc + a.dir);
  }
  assert.deepEqual([...accounts].sort(), ['ca-1', 'ca1', 'fa-1', 'fa1']);
});

test('ppc-trade gains from trade: the exporter gets q × the terms, and the point is beyond, on or inside its PPC as keyed', () => {
  const D = dataOf('ppc-trade'), { M, model } = runtime('ppc-trade'), c = D.contexts.find(x => x.id === 'trade'), seen = {};
  for (let i = 0; i < 1500; i++) {
    const p = model.generate(M.rng(1000 + i * 7919), c, 'terms'), v = p.values, b = p.steps.find(s => s.key === 'beyond');
    assert.ok(Math.abs(p.steps.find(s => s.key === 'get').cell.answer - v.q * v.tt) < 1e-9);
    const where = v.tt > v.lo + 1e-9 ? 'out' : v.tt < v.lo - 1e-9 ? 'in' : 'on';
    assert.match(plain(b.options[b.correct]), { out: /^(Outside|Beyond)/, on: /^On its/, in: /^Inside/ }[where]);
    seen[where] = (seen[where] || 0) + 1;
  }
  // review S5: the answer varies, beyond the PPC most often
  for (const w of ['out', 'on', 'in']) assert.ok(seen[w] >= 150, `the gains step keys "${w}" ${seen[w] || 0} times in 1,500`);
  assert.ok(seen.out / 1500 <= 0.7, `"beyond" is the key ${Math.round(100 * seen.out / 1500)}% of the time`);
});

/* Review M3: among the four numbers of "Which terms of trade make both better off?", the key's rank (smallest first)
   varies, no rank more than 40% of the time, and every wrong term is outside the band (or on its edge). */
test('ppc-trade terms of trade: the key is not found by its rank among the numbers', () => {
  const D = dataOf('ppc-trade'), { M, model } = runtime('ppc-trade'), c = D.contexts.find(x => x.id === 'trade'), rank = {};
  for (let i = 0; i < N; i++) {
    const p = model.generate(M.rng(1000 + i * 7919), c, 'terms'), v = p.values, s = p.steps.find(x => x.key === 'tot');
    const nums = s.options.map(o => Number(plain(o).match(/for ([\d.]+) /)[1])), k = nums[s.correct];
    assert.ok(k > v.lo && k < v.hi, 'the key is inside the band');
    nums.forEach((x, j) => { if (j !== s.correct) assert.ok(x <= v.lo || x >= v.hi, `wrong term ${x} inside (${v.lo}, ${v.hi})`); });
    assert.equal(new Set(nums).size, 4, 'four different numbers');
    const r = nums.filter(x => x < k).length; rank[r] = (rank[r] || 0) + 1;
  }
  for (const [r, cnt] of Object.entries(rank)) assert.ok(cnt / N <= 0.4, `the key is number ${+r + 1} of 4 by size ${Math.round(100 * cnt / N)}% of the time`);
  assert.ok(Object.keys(rank).length >= 3, 'the key takes at least three ranks');
});

/* Review M2: a relative price-level change moves both sides of the market (Explore's "Prices rise faster" moves both
   curves), so the two-curve answer is graded right as well as the named buyers' one curve; the other curve alone, or
   the right curve the wrong way, is still wrong. */
test('forex-lab price levels: the two-curve answer is accepted', () => {
  const D = dataOf('forex-lab'), { M, model, Grade, Graph } = runtime('forex-lab'), c = D.contexts.find(x => x.id === 'shifts');
  const g = (spec, sh) => Grade.graph(spec, { shifts: sh, eq: Graph.eq(spec, sh), labels: {}, point: null }).correct;
  const seen = new Set();
  for (let i = 0; i < N && seen.size < 2 * 60; i++) {
    const p = model.generate(M.rng(1000 + i * 7919), c, 'shift');
    if (!/^prices-/.test(p.shock)) continue;
    const spec = p.steps[0].spec, { curve, dir } = p.answer, other = curve === 'D' ? 'S' : 'D';
    assert.ok(g(spec, { [curve]: dir }), `${p.shock}: the one-curve key`);
    assert.ok(g(spec, { [curve]: dir, [other]: -dir }), `${p.shock}: both curves (${curve} ${dir}, ${other} ${-dir}) graded wrong`);
    assert.ok(!g(spec, { [other]: dir }), `${p.shock}: the other curve the wrong way is graded right`);
    assert.ok(!g(spec, { [curve]: -dir }), `${p.shock}: the wrong direction is graded right`);
    assert.ok(!g(spec, { [curve]: dir, [other]: dir }), `${p.shock}: two shifts that pull apart are graded right`);
    seen.add(p.shock + i);
  }
  assert.ok(seen.size >= 40, `${seen.size} price-level problems checked`);
});

/* Review S6: net exports start from a cause (a capital-flow change), so the student works out the direction first. */
test('forex-lab net exports: at least 40 different stems, each from a capital-flow cause', () => {
  const D = dataOf('forex-lab'), { M, model } = runtime('forex-lab'), c = D.contexts.find(x => x.id === 'netexports');
  const stems = new Set(), causes = new Set();
  for (let i = 0; i < N; i++) {
    const p = model.generate(M.rng(1000 + i * 7919), c, 'nx');
    stems.add(plain(p.text)); causes.add(p.shock);
    assert.doesNotMatch(plain(p.text), /appreciates|depreciates/, 'the stem does not give the direction');
    assert.equal(p.steps[0].key, 'value', 'the value of the currency is asked first');
  }
  assert.ok(stems.size >= 40, `${stems.size} stems`);
  assert.ok(causes.size >= 8, `${causes.size} causes`);
});

/* Review M4: a sale of bonds or a repayment of discount loans (and the multiplier kind's sale) leaves banks short of
   required reserves; no worked line, hint or mistake text calls the loss "excess reserves". */
test('reserves-lab: a fall in reserves is never called excess reserves', () => {
  const D = dataOf('reserves-lab'), { M, model } = runtime('reserves-lab');
  let n = 0;
  for (const c of D.contexts) for (const t of c.types) for (let i = 0; i < 600; i++) {
    const p = model.generate(M.rng(1000 + i * 7919), c, t), g = p.given || {};
    const fall = t === 'multiplier' ? g.sell : g.fw === 'limited' && g.stance > 0 && (g.tool === 'omo' || g.tool === 'discount');
    if (!fall) continue;
    n++;
    const s = p.steps.find(x => x.key === 'amount' || x.key === 'max');
    const words = [s.label, s.hint || '', ...((s.cell && s.cell.mistakes) || []).map(m => m.why), ...p.solution.filter(l => !/^It is a maximum/.test(plain(l)))].map(plain);
    for (const w of words) assert.doesNotMatch(w, /excess reserves/i, `${c.id}/${t}: "${w}"`);
  }
  assert.ok(n >= 300, `${n} falls checked`);
});
