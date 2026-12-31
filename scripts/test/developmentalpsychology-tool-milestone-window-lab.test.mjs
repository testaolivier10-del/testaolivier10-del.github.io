/* Milestone Window Lab: the WHO table, the room's counts, the words, the safety rule and its validator. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/developmentalpsychology-tool-checks/_shared.mjs';
import { check, recheck, shareOf, seedOf, WHO, WHOMO, PCTS, DIAGNOSE, UNKIND } from '../lib/developmentalpsychology-tool-checks/milestone-window-lab.mjs';
import { ROOT, loadMap } from '../lib/developmentalpsychology-build.mjs';

const { M, model: X } = runtime('milestone-window-lab'), at = f => join(ROOT, 'developmentalpsychology', f);
const data = JSON.parse(readFileSync(at('data/tools/milestone-window-lab.json'), 'utf8')), page = readFileSync(at('assets/tools/milestone-window-lab.js'), 'utf8');
const plain = t => t.replace(/\[\[\w\|([^\]]+)\]\]/g, '$1');

test('the six windows are the published ones (WHO, percentiles in days)', () => {
  for (const p of X.P) { assert.equal(p.days.join(), WHO[p.id].join(), p.id);
    assert.equal(p.days.map(d => X.mo(d)).join(), WHOMO[p.id].join(), p.id + ' months');     // the printed months, not days/30.4375
    for (let i = 1; i < 11; i++) assert.ok(p.days[i] > p.days[i - 1]); }
  assert.equal(Math.round(X.mo(X.part('walk').days[5]) * 10) / 10, 12);   // walking alone, middle 12.0 months
  assert.equal(Math.round(X.mo(X.part('walk').days[0]) * 10) / 10, 8.2);  // the notes' worked problem: 8.2 to 17.6
  assert.equal(Math.round(X.mo(X.part('walk').days[10]) * 10) / 10, 17.6);
  assert.equal(Math.round(X.mo(X.part('sit').days[0]) * 10) / 10, 3.8);
});
test('the share at every published percentile is that percentile, and nothing is read outside the window', () => {
  for (const p of X.P) { for (let i = 0; i < 11; i++) assert.equal(X.share(p, p.days[i] / X.DAY), PCTS[i], `${p.id} ${PCTS[i]}`);
    assert.equal(X.share(p, 2), 0); assert.equal(X.share(p, 40), 100); assert.equal(X.known(p, 2), false); }
  for (let m = 4; m <= 18; m += 0.5) for (const p of X.P) assert.ok(Math.abs(X.share(p, m) - shareOf(p.id, m)) < 1e-9, `${p.id} ${m}`);
});
test('the fifty babies share the published spread out exactly, and nobody walks before sitting', () => {
  for (let m = 3; m <= 19; m += 0.5) { const R = X.room(m);
    for (const p of X.P) { const want = Math.round(X.N * shareOf(p.id, m) / 100);
      if (p.id === 'crawl') assert.ok(R.counts[p.id] <= want && want - R.counts[p.id] <= 2, `${m} crawl ${R.counts[p.id]} vs ${want}`); else assert.equal(R.counts[p.id], want, `${m} ${p.id}`); }
    for (const b of R.who) assert.ok(!(b.reached.walk && !b.reached.sit)); }
  assert.equal(X.room(12).counts.walk, 25); // the middle: half of fifty
  assert.equal(X.room(X.mo(X.part('sit').days[10])).counts.sit, 50);
});
test('two of the fifty never crawl, as about 4 in 100 of the children did not', () => {
  const D = X.deal(); assert.equal(D.skip.length, Math.round(X.N * X.SKIP));
  const R = X.room(19); assert.equal(R.counts.crawl, X.N - D.skip.length);
  for (const i of D.skip) assert.ok(!R.who[i].reached.crawl && R.who[i].reached.walk);
});
test('the sentence under the picture is whole at every age and never gives a verdict', () => {
  for (let m = 3; m <= 19; m += 0.1) { const s = plain(X.line(Math.round(m * 10) / 10));
    assert.doesNotMatch(s, /undefined|NaN|[[\]|]|--|—/); assert.doesNotMatch(s, DIAGNOSE); assert.doesNotMatch(s, UNKIND); assert.ok(s.length < 360, s); }
  assert.match(X.CARE, /never a diagnosis/); assert.match(X.CARE, /nurse or doctor/); assert.match(page, /X\.CARE|CARE/);
});
test('typed counts are read forgivingly', () => {
  const p = X.generate(M.rng(515), 'share');
  for (const s of [String(p.key), 'about ' + p.key, p.key + ' babies']) assert.ok(X.check(p, s).ok, s);
  assert.equal(X.check(p, '').blank, true); assert.ok(Number.isNaN(X.readNum('half')));
});
test('how many different problems there are', () => {
  const least = { share: 250, window: 800, which: 30, order: 110, visit: 650, parent: 1000 };
  for (const t of X.TYPES) { const seen = new Set(); for (let i = 1; i <= 1500; i++) seen.add(X.generate(M.rng(seedOf(i)), t.value).text); assert.ok(seen.size >= least[t.value], `${t.value}: ${seen.size}`); }
});
test('every kind is graded the same way over 400 more seeds', () => { for (const t of X.TYPES) for (let i = 1; i <= 400; i++) { const errs = []; recheck(X.generate(M.rng(i * 104729 + 7), t.value), `${t.value} ${i}`, errs); assert.equal(errs.join(' | '), ''); } });
test('the validator passes: 300 problems of each kind', () => { assert.equal(check(data, loadMap()).join(' | '), ''); });
