/* NREMT formulary, tools v2 (docs/tools-v2-nremt-formulary-brief.md): the generated Test yourself cases
   (nremt/assets/formulary-gen.js) and the Explore scenes (nremt/assets/formulary-v2.js). Depth floors per kind, one
   right answer among distinct choices, no length or wording pattern that gives the key away, ids that rebuild, the
   course's own doses on the drug cards, and every Explore finding's verdict agreeing with its cause line. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('nremt/assets/formulary-gen.js', 'utf8'), { window });
vm.runInNewContext(readFileSync('nremt/assets/formulary-v2.js', 'utf8'), { window, document: undefined });
const G = window.NremtFormularyGen, SC = window.NremtFormularyV2.SC;
const html = readFileSync('nremt/formulary.html', 'utf8');
const N = 20000;
const FLOOR = { decide: [5000, 28], dose: [3000, 9], which: [3000, 7], effect: [1000, 16] };
const stemOf = q => ((q.lead || '') + ' ' + (q.chart || []).map(r => r.join(' ')).join(' ') + ' ' + q.text);

for (const kind of Object.keys(FLOOR)) {
  test(`${kind}: depth floors, one key among distinct choices, no pattern`, () => {
    const probs = new Set(), answers = new Set(); let longest = 0, shortest = 0;
    for (let s = 1; s <= N; s++) {
      const q = G.gen(kind, s);
      assert.equal(q.choices.length, 4, q.id);
      assert.equal(new Set(q.choices).size, 4, q.id + ' distinct');
      assert.ok(q.ans >= 0 && q.ans < 4, q.id);
      probs.add(stemOf(q)); answers.add(q.choices[q.ans]);
      const L = q.choices.map(c => c.length), k = L[q.ans];
      if (k === Math.max(...L) && L.filter(x => x === k).length === 1) longest++;
      if (k === Math.min(...L) && L.filter(x => x === k).length === 1) shortest++;
      assert.ok(!stemOf(q).toLowerCase().includes(q.choices[q.ans].toLowerCase()), q.id + ' key in the stem');
      for (const t of [stemOf(q), q.why, ...q.choices]) assert.ok(!/[—–]| - /.test(t), q.id + ' dash punctuation: ' + t);
      if (s % 997 === 0) assert.equal(JSON.stringify(G.byId(q.id)), JSON.stringify(q), q.id + ' rebuilds');
    }
    console.log(`${kind}: ${probs.size} distinct problems, ${answers.size} distinct answers in ${N} seeds; key only longest ${(longest / N * 100).toFixed(0)}%, only shortest ${(shortest / N * 100).toFixed(0)}%`);
    assert.ok(probs.size >= FLOOR[kind][0], kind + ' problems ' + probs.size);
    assert.ok(answers.size >= FLOOR[kind][1], kind + ' answers ' + answers.size);
    assert.ok(longest / N <= 0.4 && shortest / N <= 0.4, kind + ' length cue');
  });
}

test('decide: the key is the outcome its finding calls for; defensible options are never offered', () => {
  const EXCL = { 'oxygen.give': ['co'], 'oxygen.copd': ['co'], 'naloxone.give': ['nose'], 'naloxone.breathing': ['wait'], 'naloxone.nose': ['give'], 'glucose.notlow': ['wait'] };
  for (let s = 1; s <= N; s++) {
    const q = G.gen('decide', s), out = G.OUT[q.drug];
    const want = q.finding === 'heart' ? 'adult' : q.finding;
    assert.equal(q.choices[q.ans], out[want], q.id);
    for (const x of EXCL[q.drug + '.' + want] || []) assert.ok(!q.choices.includes(out[x]), q.id + ' offers ' + x);
    if (q.finding === 'heart') assert.ok(q.choices.includes(out.heart), q.id + ' heart choice beside it');
  }
});

test('give or hold: picking the lone give-worded (or lone hold-worded) choice scores at most 35%; dose distractors are the same drug', () => {
  let hit = 0;
  for (let s = 1; s <= N; s++) {
    const q = G.gen('decide', s), g = q.choices.map(c => /^(Give|Assist|Ventilate)/.test(c)), ng = g.filter(Boolean).length;
    const pick = ng === 1 ? g.indexOf(true) : ng === 3 ? g.indexOf(false) : -1; hit += pick === q.ans ? 1 : pick < 0 ? 0.25 : 0;
    const t = q.choices.join(' ');
    if (q.drug === 'epi') assert.ok(!/lips and tongue swelling/i.test(JSON.stringify(q.chart)), q.id);
  }
  console.log(`give or hold: minority strategy ${(hit / N * 100).toFixed(0)}%`);
  assert.ok(hit / N <= 0.35);
  const fam = { aspirin: /mg|under the tongue/, nitro: /mg/, epi: /mg/, naloxone: /mg/, glucose: /tube/, oxygen: /L\/min/ };
  for (let s = 1; s <= N; s++) { const q = G.gen('dose', s); q.choices.forEach(c => assert.ok(fam[q.drug].test(c), q.id + ' ' + c)); if (q.drug === 'oxygen') q.choices.forEach(c => assert.ok(/L\/min/.test(c), q.id)); if (q.drug === 'nitro' || q.drug === 'aspirin') assert.ok(!q.choices.includes('One tube between cheek and gum')); }
});

test('effect: distractors are never an effect of that drug', () => {
  for (let s = 1; s <= N; s++) {
    const q = G.gen('effect', s), d = G.DRUG[q.drug];
    if (!/side effect/.test(q.text)) continue;
    const own = d.side.map(k => G.SIDE[k]);
    q.choices.forEach((c, i) => { if (i !== q.ans) assert.ok(!own.includes(c), q.id + ' ' + c); });
  }
});

test('the drug cards carry the course values the tool shows', () => {
  for (const s of ['162&ndash;325 mg, chewed', '0.4 mg sublingual, up to 3 doses', 'Adult 0.3 mg IM &middot; Child 0.15 mg IM', '4 mg intranasal, or by auto-injector', 'One tube, 15&ndash;24 g', '1 g per kg, by mouth, as ordered', 'Titrate to 94&ndash;98%'])
    assert.ok(html.includes(s), 'card: ' + s);
  assert.equal(G.DRUG.aspirin.dose, '162 to 325 mg, chewed');
  assert.equal(G.DRUG.epi.doseChild, '0.15 mg into the lateral thigh');
  assert.equal((html.match(/<div class="drug">/g) || []).length, 8, 'eight drug cards');
});

test('Explore: every finding\'s stamp agrees with its cause line, and each drug has a finding that holds it', () => {
  for (const d of G.ORDER) {
    const sc = SC[d];
    assert.ok(sc, d);
    assert.ok(/^(Give|Assist)/.test(sc.cause[2]), d + ' base gives: ' + sc.cause[2]);
    assert.ok(sc.finds.some(f => !f.give), d + ' has a hold');
    for (const f of sc.finds) {
      assert.ok(f.give ? /^(Give|Assist|Ventilate)/.test(f.cause[2]) : /^(Hold|Stop)/.test(f.cause[2]), d + '.' + f.id + ': ' + f.cause[2]);
      assert.ok(f.chip.split(/\s+/).length <= 4, d + '.' + f.id + ' chip words');
      for (const t of [f.chip, f.tag || '', ...f.cause]) assert.ok(!/[—–]| - /.test(t), t);
    }
  }
});
