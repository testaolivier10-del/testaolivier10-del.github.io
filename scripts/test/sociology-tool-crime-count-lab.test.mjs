/* Crime Count Lab: its model against thefts walked through the town one by one, its sentence and headline, and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/sociology-tool-checks/_shared.mjs';
import { check, walk, seedOf } from '../lib/sociology-tool-checks/crime-count-lab.mjs';
import { ROOT, loadMap } from '../lib/sociology-build.mjs';

const { M, model: X } = runtime('crime-count-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'sociology', 'data', 'tools', 'crime-count-lab.json'), 'utf8'));
const years = []; for (let T = 60; T <= 200; T += 20) for (let r = 10; r <= 80; r += 5) for (let k = 50; k <= 100; k += 10) years.push({ T, r, k });

test('every setting: each theft walked through the town gives the counts on the picture', () => {
  for (const y of years) { const t = X.town(y), q = walk(y); assert.equal(t.called, q.called); assert.equal(t.log, q.log); assert.equal(t.silent + t.lost + t.log, y.T); assert.equal(t.dark, y.T - t.log); }
});

test('the cases of the plan', () => {
  const log = (T, r, k = 100) => X.town({ T, r, k }).log; assert.deepEqual([log(120, 25), log(120, 40), log(160, 25), log(100, 45), log(120, 25, 60), log(120, 75)], [30, 48, 40, 45, 18, 90]);
  assert.equal(X.change(30, 45), 50); assert.equal(X.change(120, 100), -17); assert.equal(X.change(30, 40), X.change(120, 160));
});

test('the sentence and the headline say what the counts say, for every setting against last year', () => {
  const a = { T: 120, r: 25, k: 100 };
  for (const b of years) {
    const la = walk(a).log, lb = walk(b).log, p = Math.round((lb - la) / la * 100), q = Math.round((b.T - 120) / 120 * 100), t = X.plain(X.line(a, b)), h = X.headline(a, b); assert.doesNotMatch(t + h, /NaN|undefined|\[/);
    if (b.T === 120 && b.r === 25 && b.k === 100) { assert.match(t, /^Both years are alike/); continue; }
    assert.match(t, p === 0 ? /^The log did not move/ : new RegExp(`^The log is ${p > 0 ? 'up' : 'down'} ${Math.abs(p)}%, because `)); assert.match(t, q === 0 ? /Thefts did not change\.$/ : new RegExp(`Thefts really went ${q > 0 ? 'up' : 'down'} ${Math.abs(q)}%\\.$`));
    if (p) { const [why, but] = t.split('because ')[1].split('.')[0].split(', although '); if (but) { if (p > 0) assert.doesNotMatch(but, /more/); else assert.doesNotMatch(but, /fewer|less/); } if (p > 0) assert.doesNotMatch(why, /fewer|less/); else assert.doesNotMatch(why, /more/); assert.ok(why.trim().length > 5, t); } assert.match(h, p === 0 ? /NO CHANGE/ : new RegExp(`${p > 0 ? 'UP' : 'DOWN'} ${Math.abs(p)}%`));
  }
});

test('numbers are read forgivingly', () => { for (const [s, v] of [['48', 48], ['48 thefts', 48], ['+60%', 60], ['up 60 percent', 60], ['−17%', -17], ['down 17%', -17], ['17% lower', -17], ['about 160', 160]]) assert.equal(X.readNum(s), v, s); assert.equal(X.readNum(' '), null); assert.ok(Number.isNaN(X.readNum('a lot'))); });

test('depth: over a thousand different problems of five kinds, eleven cases for the sources', () => {
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) { const p = X.generate(M.rng(seedOf(i)), t.value); seen.add(p.text + JSON.stringify([p.a, p.b])); } assert.ok(seen.size >= (t.value === 'source' ? 150 : 1000), `${t.value}: ${seen.size}`); }
});

test('the validator passes: 300 problems of each type', () => { assert.deepEqual(check(data, loadMap()), []); });
