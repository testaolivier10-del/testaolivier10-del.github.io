/* Mnemonics "Use it on a patient" (nremt/assets/mnemonic-apply.js): every apply item points at a real row of a real
   card, every question has its answer among distinct choices, and the pool is printed by kind. The cards are read
   from nremt/mnemonics.html here with the same rule the page uses (letter, then the bold name). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('nremt/assets/mnemonic-apply.js', 'utf8'), { window });
const A = window.NremtMnemonicApply.pure;
const html = readFileSync('nremt/mnemonics.html', 'utf8');
const C = {};
for (const m of html.matchAll(/<div class="card" id="(m-[\w-]+)"[^>]*>([\s\S]*?)\n  <\/div>\n/g)) {
  const rows = [...m[2].matchAll(/<span class="letter">([^<]*)<\/span><span>(?:<b>([^<]*)<\/b>)?([^<]*)/g)]
    .map(r => ({ letter: r[1].trim(), name: (r[2] || r[3]).replace(/\s+/g, ' ').trim() })).filter(r => r.letter && r.name);
  if (rows.length < 3) continue;
  const name = (/<span class="letters">([^<]*)<\/span>/.exec(m[2]) || [])[1];
  C[m[1]] = { id: m[1], name, rows, dup: rows.some((r, i) => rows.some((x, j) => j !== i && x.letter === r.letter)) };
}

test('apply items point at real rows, and say nothing with dash punctuation', () => {
  for (const [card, row, text] of A.APPLY) {
    assert.ok(C[card], 'card ' + card);
    assert.ok(C[card].rows[row], card + ' row ' + row);
    assert.ok(!/[—–]| - /.test(text), text);
  }
});

test('every question has one right answer among distinct choices', () => {
  const P = A.pool(C), by = {};
  for (const q of P) {
    by[q.kind] = (by[q.kind] || 0) + 1;
    for (let k = 0; k < 20; k++) {
      const ch = A.choices(C, q);
      assert.ok(ch.includes(q.ans), q.id);
      assert.ok(!(q.not || []).some(i => ch.includes(i)), q.id + ' offers a row it must not');
      const lab = ch.map(i => q.kind === 'reverse' ? C[q.card].rows[i].letter : C[q.card].rows[i].letter + C[q.card].rows[i].name);
      assert.equal(new Set(lab).size, ch.length, q.id + ' distinct choices');
      assert.ok(ch.length >= 3, q.id + ' at least three choices');
    }
  }
  console.log('pool by kind:', JSON.stringify(by), 'total', P.length, 'cards', Object.keys(C).length);
  assert.ok(P.length >= 150);
});
