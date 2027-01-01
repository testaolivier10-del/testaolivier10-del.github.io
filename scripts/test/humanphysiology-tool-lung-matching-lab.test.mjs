/* Lung Matching Lab: the curve and the ventilation-perfusion relation solved a second way, the course's own worked problems and its
   standing lung, what mixing can and cannot do, and the validator over many problems of every kind. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/humanphysiology-tool-checks/_shared.mjs';
import { check, recheck, sat, content, alveolar, fromContent } from '../lib/humanphysiology-tool-checks/lung-matching-lab.mjs';
import { ROOT, loadMap } from '../lib/humanphysiology-build.mjs';

const { M, model: X } = runtime('lung-matching-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'humanphysiology', 'data', 'tools', 'lung-matching-lab.json'), 'utf8'));
const SEEDS = +(process.env.N || 400), near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ''} ${a} vs ${b}`);
const plain = s => s.replace(/\[\[\w+\|([^\]]+)\]\]/g, '$1');

test('the curve and the content equation are the notes\u2019 own', () => {
  near(X.po2(0.5), 27, 0.6, 'P50');                                   // the notes: about 27 mmHg
  near(X.sat(100) * 100, 97.7, 0.6, 'saturation at 100 mmHg');        // the notes: about 97%
  near(X.sat(40) * 100, 75, 1.5, 'saturation at 40 mmHg');            // the notes' mixed venous blood
  // the notes' worked problem: Hb 13, 97% at 95 mmHg and 75% at 40 give 17.2 and 13.2 mL/dL
  near(1.34 * 13 * 0.97 + 0.003 * 95, 17.2, 0.05, 'arterial');
  near(1.34 * 13 * 0.75 + 0.003 * 40, 13.2, 0.05, 'venous');
  near(X.content(95, 13), 1.34 * 13 * X.sat(95) + 0.003 * 95, 1e-9, 'the model uses the same equation');
});

test('each half lands where the notes say, and the model and a second solver agree', () => {
  const m = X.alveolus(X.B.VA / X.B.Q);
  near(m.PO2, 101, 2, 'a matched lung');                              // the notes: about 100 mmHg
  near(m.PCO2, 40, 2, 'a matched lung');
  const top = X.alveolus(3), bot = X.alveolus(0.6);                   // the notes' standing lung: about 130/28 at the top, 90/42 at the bottom
  near(top.PO2, 130, 8, 'the top'); near(top.PCO2, 28, 3, 'the top');
  near(bot.PO2, 90, 6, 'the bottom'); near(bot.PCO2, 42, 3, 'the bottom');
  const r = M.rng(7);
  for (let i = 0; i < 600; i++) {
    const v = r.between(0.02, 12, 3), a = X.alveolus(v), b = alveolar(v);
    near(a.PO2, b.PO2, Math.max(0.02, b.PO2 * 0.004), `V/Q ${v}`);
    near(a.C, b.C, 0.02, `V/Q ${v} content`);
    assert.ok(a.PO2 > 40 && a.PO2 < X.B.PIO2 + 0.01, `V/Q ${v}: alveolar PO2 ${a.PO2}`);
  }
  assert.ok(X.alveolus(0.3).PO2 < X.alveolus(0.84).PO2 && X.alveolus(0.84).PO2 < X.alveolus(3).PO2, 'more air per unit of blood means a higher alveolar PO2');
});

test('the two streams mix by content, and the good half cannot make up for the bad one', () => {
  const st = X.state({ v: 0.1, q: 0.5 }), o = X.blood(st);
  const Cmix = (o.L.Qf * o.L.C + o.R.Qf * o.R.C) / (o.L.Qf + o.R.Qf);
  near(o.C, Cmix, 1e-9, 'the mixture is the weighted content');
  near(o.PO2, fromContent(Cmix), 0.05, 'the arterial PO2 comes back off the curve');
  // the notes' own worked mixing problem: 20.2 and 16.4 mL/dL mix to 18.3, and that is not the average of the pressures
  near((20.2 + 16.4) / 2, 18.3, 0.01, 'the notes\u2019 mixing');
  const Pavg = (fromContent(20.2) + fromContent(16.4)) / 2;
  assert.ok(fromContent(18.3) < Pavg - 10, `mixing the pressures would give ${Pavg.toFixed(0)}, the contents give ${fromContent(18.3).toFixed(0)}`);
  assert.ok(o.PO2 < o.ideal.PO2 - 10, 'a mismatched lung must do worse than a matched one');
  // more air to the half that is already good buys almost nothing
  const a = X.blood(X.state({ v: 0.1, q: 0.5 })).C, b = X.blood(X.state({ v: 0.04, q: 0.5 })).C;
  assert.ok(a > b, 'taking the last air away from the poor half costs content');
  const rich = X.blood(X.state({ v: 0.5, q: 0.5 })).C, richer = X.blood(X.state({ v: 0.5, q: 0.5, o2: 1 })).C;
  assert.ok(richer - rich < 2.3, `pure oxygen on a matched lung adds ${((richer - rich)).toFixed(1)} mL/dL, which should be small`);
});

test('a shunt is the one that oxygen hardly helps', () => {
  const air = X.blood(X.state({ v: 0, q: 0.5 })), o2 = X.blood(X.state({ v: 0, q: 0.5, o2: 1 }));
  assert.ok(o2.PO2 - air.PO2 < 20, `pure oxygen moved a half shunt from ${air.PO2.toFixed(0)} to ${o2.PO2.toFixed(0)} mmHg`);
  near(air.shunt, 0.5, 0.02, 'half the blood is shunted');
  const low = X.blood(X.state({ v: 0.08, q: 0.5 })), lowO2 = X.blood(X.state({ v: 0.08, q: 0.5, o2: 1 }));
  assert.ok(lowO2.PO2 - low.PO2 > 60, `pure oxygen should rescue a low V/Q, but it moved ${low.PO2.toFixed(0)} to ${lowO2.PO2.toFixed(0)}`);
  // dead space: no blood passes that half, so nothing poor is added to the mixture
  const dead = X.blood(X.state({ v: 0.5, q: 1 }));
  near(dead.shunt, 0, 1e-6, 'dead space is not a shunt');
  assert.ok(dead.R.dead && dead.C === dead.L.C, 'all the blood comes from the one half that has blood');
});

test('the sentence reads the state and gives no advice', () => {
  const r = M.rng(5);
  for (let i = 0; i < 600; i++) {
    const st = X.state({ v: r.between(0, 0.95, 3), q: r.between(0, 1, 3), o2: r() < 0.3 ? 1 : 0 });
    const say = plain(X.says(st)), o = X.blood(st);
    assert.ok(!/undefined|NaN|  |\.\./.test(say) && say.length < 520, `${say.length}: ${say}`);
    assert.ok(say.includes(X.num(o.PO2) + ' mmHg'), say);
    assert.ok(!/you should|your lungs|see a doctor/i.test(say), say);
    assert.ok(/invented/.test(say), say);
  }
});

test('problems of each kind, solved again; every kind is deep and no key is lopsided', () => {
  for (const t of X.TYPES) {
    const errs = [], seen = new Set(), keys = {};
    for (let i = 1; i <= SEEDS; i++) { const p = X.generate(M.rng(i * 104729 + 7), t.value); recheck(X, p, `${t.value} ${i}`, errs); seen.add(p.text); if (p.options) keys[p.answer] = (keys[p.answer] || 0) + 1; }
    assert.deepEqual(errs.slice(0, 5), []);
    assert.ok(seen.size > SEEDS * 0.5, `${t.value}: only ${seen.size} different problems of ${SEEDS}`);
    for (const k in keys) assert.ok(keys[k] / SEEDS < 0.7, `${t.value}: ${k} is right ${keys[k]} times of ${SEEDS}`);
  }
});

test('the grader takes a share as a fraction or a percentage, and refuses words', () => {
  const p = X.generate(M.rng(9), 'shunt');
  assert.ok(X.check(p, String(p.key)).ok);
  if (p.unit === '%') assert.ok(X.check(p, String(+(p.key / 100).toFixed(3))).ok, 'a share written as a fraction');
  assert.ok(X.check(p, '').blank); assert.ok(X.check(p, 'a lot').blank);
  assert.ok(!X.check(p, String(p.key * 2 + 9)).ok);
});

test('the validator passes', () => { assert.deepEqual(check(data, loadMap()), []); });
