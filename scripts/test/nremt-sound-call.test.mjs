/* Sound trainer "On a call" (nremt/assets/sound-call.js): every call has four distinct choices for each question,
   no unfilled blanks for any patient, no dash punctuation, and every listen story's sounds have a real recording on
   the page (none is synthesized: the lung sounds are recordings only). Prints the pool. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('nremt/assets/sound-call.js', 'utf8'), { window, Math });
const P = window.NremtSoundCall.pure;
const html = readFileSync('nremt/sound-trainer.html', 'utf8');
const rec = id => new RegExp('id: "' + id + '",[\\s\\S]{0,120}available: true').test(html) && !new RegExp('id: "' + id + '",[\\s\\S]{0,160}synth:').test(html);

test('calls: four distinct choices, filled for any patient, no dashes', () => {
  let n = 0;
  for (const c of P.CALLS) {
    assert.ok(P.NAMES[c.s], c.s);
    assert.ok(c.whyM && c.whyM !== c.why, c.s + ': the meaning question has its own explanation');
    for (const set of [c.means, c.act]) {
      assert.equal(set.length, 4);
      assert.equal(new Set(set).size, 4);
      n++;
    }
    for (let k = 0; k < 30; k++) {
      const p = P.person(c.age[0] + Math.floor(Math.random() * (c.age[1] - c.age[0] + 1)));
      const all = [c.t, c.why, c.whyM, ...c.means, ...c.act].map(t => P.fill(t, p)).join(' ');
      assert.ok(!/[{}]/.test(all), all);
      assert.ok(!/[—–]| - /.test(all), all);
    }
  }
  for (const L of P.LISTEN) { assert.ok(L.fits.filter(rec).length >= 1, L.t); for (const f of L.fits) assert.ok(rec(f), f + ' is a recording'); }
  console.log('calls', P.CALLS.length, 'means and act questions', n, 'listen stories', P.LISTEN.length, 'x', P.LISTEN.reduce((a, L) => a + L.fits.length, 0), 'story and sound pairs');
});
