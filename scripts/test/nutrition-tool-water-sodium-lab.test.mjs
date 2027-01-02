/* Water Sodium Lab: the Edelman relation worked out a second way, the five runs, the safety rules of this tool, and the
   validator over many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/nutrition-tool-checks/_shared.mjs';
import { check, recheck } from '../lib/nutrition-tool-checks/water-sodium-lab.mjs';
import { ROOT, loadMap } from '../lib/nutrition-build.mjs';

const { M, model: X } = runtime('water-sodium-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'nutrition', 'data', 'tools', 'water-sodium-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);

test('the concentration is the sodium divided by the water, checked by hand', () => {
  // the plan's hand check: 40 L of body water at 140 mmol/L plus 3 L kept and nothing lost reads 130
  const w = 40, nak = 140 * 40;
  near(nak / (w + 3), 130.2, 0.3, 'three litres kept on top of forty');
  // and the model: at every moment, sodium times water is the sodium that is left in the body
  for (const c of X.CASES) {
    const o = X.run(c);
    for (let i = 0; i < o.t.length; i += 7) {
      const amount = o.na[i] * o.water[i];
      assert.ok(amount > 4000 && amount < 6400, `${c.id} at ${o.t[i]} h: ${Math.round(amount)} mmol in the body`);
      assert.ok(o.water[i] > 30 && o.water[i] < 52, `${c.id}: body water ${o.water[i]} L`);
    }
  }
});

test('the five runs go the way their names say, and nothing runs away to a silly number', () => {
  const end = c => X.at(X.byId(c), X.RUNNER.hours);
  assert.ok(Math.abs(end('thirst').na - X.RUNNER.na0) < 1.2, 'drinking to thirst should hold the line');
  assert.ok(end('toomuch').na < X.LOW - 3, `far too much water should fall below ${X.LOW}`);
  assert.ok(end('none').na > X.HIGH + 3, 'sweating without drinking should rise above the usual range');
  assert.ok(end('sports').na < X.LOW, 'a sports drink does not stop it');
  assert.ok(end('sports').na > end('toomuch').na, 'but it slows it down');
  assert.ok(end('salty').na < X.LOW + 1 && end('salty').gain < 0, 'salty sweat with water falls even while weight is lost');
  for (const c of X.CASES) { const o = X.at(c, X.RUNNER.hours); assert.ok(o.na > 110 && o.na < 175, `${c.id}: ${o.na}`); }
});

test('a cell swells as the blood thins, and shrinks as it concentrates', () => {
  near(X.cellSwell(140), 1, 1e-9); assert.ok(X.cellSwell(125) > 1.1 && X.cellSwell(125) < 1.15);
  assert.ok(X.cellSwell(155) < 0.92);
  for (let na = 115; na <= 165; na += 5) assert.ok(X.cellSwell(na) === X.RUNNER.na0 / na);
});

test('the sentence under the picture reads the run, and never gives a drinking target', () => {
  for (const c of X.CASES) for (const t of [0, 0.5, 2, 3.4, 4]) {
    const s = X.says(c, t).replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1'), o = X.at(c, t);
    assert.ok(s.includes(Math.round(o.na) + ' mmol/L'), s);
    assert.ok(!/undefined|NaN|you should drink|aim for|at least \d/.test(s) && s.length < 280, s);
  }
});

test('every case problem ends at the emergency line, and nothing sets a target', () => {
  for (const t of ['way', 'cause', 'osmo', 'case']) for (let i = 1; i <= 40; i++) {
    const p = X.generate(M.rng(i * 37 + 5), t);
    assert.ok(/emergency/.test(p.solution.join(' ')), `${t} ${i}: no emergency line`);
  }
  for (const t of X.TYPES) for (let i = 1; i <= 40; i++) {
    const p = X.generate(M.rng(i * 71 + 3), t.value);
    const words = [p.text, p.todo, ...p.hints, ...p.solution, ...(p.options || []).map(o => o.t), ...Object.values(p.whys || {})].join(' ');
    assert.ok(!/you should drink|drink at least|aim to drink|eight glasses/i.test(words), `${t.value} ${i}: a target`);
  }
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) { const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []);
    assert.ok(seen.size > (['osmo', 'case', 'cause'].includes(t.value) ? 60 : SEEDS * 0.6), `${t.value}: only ${seen.size} different problems`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.6, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
