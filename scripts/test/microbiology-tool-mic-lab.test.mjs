/* MIC Lab: its model (microbiology/assets/tools/math/mic-lab.js) against a separate diffusion solver, the rules of the
   susceptibility-testing notes, and its validator (seeded problems of each type). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/microbiology-tool-checks/_shared.mjs';
import { check, recheck, zoneAgain, seedOf } from '../lib/microbiology-tool-checks/mic-lab.mjs';
import { ROOT, loadMap } from '../lib/microbiology-build.mjs';

const { M, model: X } = runtime('mic-lab'), arr = x => JSON.parse(JSON.stringify(x));
const data = JSON.parse(readFileSync(join(ROOT, 'microbiology', 'data', 'tools', 'mic-lab.json'), 'utf8'));

test('zones at every stop: they match the diffusion solver, shrink as the MIC rises, and the zone and the MIC give one report', () => {
  for (const d of X.DRUGS) { let last = 99; for (const m of X.STOPS) { const z = X.zone(d, m), e = zoneAgain(d, m); assert.ok(Math.abs(z - e) < 0.05, `${d.id} ${m}: ${z} vs ${e}`); assert.ok(z < last || z === 6); last = z; assert.ok(z <= 28);
    assert.equal(X.report(d, z), m <= d.S ? 'S' : m >= d.R ? 'R' : 'I', `${d.id} ${m}`); assert.match(X.chainPlate(d, m).at(-1).t, new RegExp(X.WORD[X.report(d, z)])); } }
});

test('the opening plate makes the point: the largest zone is not susceptible, the smallest is', () => {
  const L = arr(X.DRUGS).map(d => ({ id: d.id, z: X.mm(X.zone(d, d.mic)), r: X.report(d, X.zone(d, d.mic)) })).sort((a, b) => b.z - a.z);
  assert.deepEqual(L.map(d => [d.id, d.z, d.r]), [['A', 21, 'I'], ['B', 18, 'S'], ['C', 16, 'R'], ['D', 14, 'S']]);
});

test('tubes: the MIC read back is the MIC set, off the row says so, and the MBC is never below the MIC', () => {
  for (const d of X.DRUGS) for (const m of X.STOPS) { const L = X.tubes(X.ROW, m, d), i = X.readMic(L), b = X.readMbc(L); assert.equal(L[0].clear, false);
    if (m > 16) { assert.equal(i, 'high'); assert.equal(b, null); assert.equal(X.micWord(L), 'above 16'); } else if (m <= 0.25) { assert.equal(X.micWord(L), '0.25 or less'); assert.ok(X.chainTubes(L, {}, null).some(x => x.t === 'MIC 0.25 mg/L or less')); } else assert.equal(L[i].c, m);
    if (typeof b === 'number') { assert.ok(b >= X.firstClear(L)); assert.ok(L[b].col <= 20 && (b === X.firstClear(L) || L[b - 1].col > 20)); }
    for (const done of [{}, { 7: true }, Object.fromEntries(L.map((_, k) => [k, true]))]) for (const k of [null, 7, 1]) assert.ok(X.chainTubes(L, done, k).every(x => x.t && !/NaN|undefined/.test(x.t))); }
  const at = id => { const d = X.DRUGS.find(x => x.id === id), L = X.tubes(X.ROW, d.mic, d), b = X.readMbc(L); return b === 'high' ? b : L[b].c / d.mic; };
  assert.deepEqual(['A', 'B', 'C', 'D'].map(at), [2, 1, 4, 'high']);
});

test('the worked problem of the notes: 200,000 per mL, 150 left per mL is 99.9% dead', () => { assert.equal(X.cutoff(2e5) / X.PLATED, 200); assert.ok(X.kills(2) && X.kills(4) && !X.kills(8)); });

test('the shipped data passes: seeded problems of every type, each solved again', () => { assert.deepEqual(check(data, loadMap()), []); });

test('the same seed gives the same problem, and planted mistakes are caught', () => {
  for (const t of X.TYPES) assert.deepEqual(arr(X.generate(M.rng(77), t.value)), arr(X.generate(M.rng(77), t.value)));
  const bad = (t, f) => { const p = arr(X.generate(M.rng(seedOf(4)), t)), e = []; f(p); recheck(p, 'planted', e); assert.ok(e.length, t); };
  bad('mic', p => { p.answer++; }); bad('mbc', p => { p.answer--; }); bad('kill', p => { p.answer = p.answer === 'kills' ? 'stops' : 'kills'; });
  bad('report', p => { p.answer = p.answer === 'S' ? 'R' : 'S'; }); bad('pick', p => { p.answer = p.answer === 'A' ? 'B' : 'A'; }); bad('compare', p => { p.drugs[0].z += 5; });
  assert.ok(check({ ...data, contexts: data.contexts.slice(1) }, loadMap()).some(e => /"mic"/.test(e)));
});

test('the problems vary, and every answer of the choice types comes up', () => {
  for (const t of X.TYPES) { const L = Array.from({ length: 300 }, (_, i) => arr(X.generate(M.rng(seedOf(i + 1)), t.value))), n = {}; for (const p of L) n[p.answer] = (n[p.answer] || 0) + 1;
    assert.ok(new Set(L.map(p => JSON.stringify([p.tubes, p.drugs, p.ask]))).size > 250, t.value); assert.ok(Object.keys(n).length >= (t.value === 'kill' ? 2 : 3), t.value); assert.ok(Math.min(...Object.values(n)) >= 15, t.value + JSON.stringify(n)); }
  const first = Array.from({ length: 300 }, (_, i) => { const p = X.generate(M.rng(seedOf(i + 1)), 'kill'); return p.options.findIndex(o => o.key === p.answer); }); for (const k of [0, 1, 2, 3]) assert.ok(first.filter(x => x === k).length > 45);
});

test('the page script parses, and the tool is registered on its topic', () => {
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'microbiology', 'assets', 'tools', 'mic-lab.js'), 'utf8')));
  const t = JSON.parse(readFileSync(join(ROOT, 'microbiology', 'data', 'pages.json'), 'utf8')).tools.find(x => x.slug === 'mic-lab');
  assert.equal(t.topic, data.topic); assert.ok(t.kit2 && t.studio && t.premium === 'tools');
});
