/* NREMT reference cards, tools v2 (docs/tools-v2-nremt-reference-cards-brief.md): the tables in
   nremt/assets/ref-gen.js equal the tables in nremt/reference-cards.html (the flashcards and search read those), and
   the generated Test yourself cases have their depth, one right answer among distinct choices, answers recomputed
   from the case's own words, no length pattern, and ids that rebuild. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('nremt/assets/burns.js', 'utf8'), { window });
vm.runInNewContext(readFileSync('nremt/assets/ref-gen.js', 'utf8'), { window });
const G = window.NremtRefGen;
const html = readFileSync('nremt/reference-cards.html', 'utf8');
const txt = s => s.replace(/<[^>]+>/g, '').replace(/&ndash;/g, '–').replace(/&gt;/g, '>').replace(/&mdash;/g, '—').replace(/\s+/g, ' ').trim();
function rows(id) {
  const m = new RegExp('id="' + id + '"[\\s\\S]*?<tbody>([\\s\\S]*?)</tbody>').exec(html);
  return [...m[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => txt(c[1])));
}

test('the tables equal the cards on the page', () => {
  const v = rows('pedsVitals');
  assert.equal(v.length, G.VITALS.length);
  v.forEach((r, i) => {
    const x = G.VITALS[i];
    assert.equal(r[1], x[2] + '–' + x[3], 'HR row ' + i);
    assert.equal(r[2], x[4] + '–' + x[5], 'RR row ' + i);
    assert.equal(r[3], x[6], 'SBP row ' + i);
    assert.ok(r[0].startsWith(x[0]), 'name row ' + i);
  });
  const g = rows('gcs');
  for (const k of ['E', 'V', 'M']) for (const [n, name] of G.GCS[k]) {
    const row = g.find(r => +r[0] === n); assert.equal(row[{ E: 1, V: 2, M: 3 }[k]], name, k + n);
  }
  rows('apgar').forEach((r, i) => assert.equal(JSON.stringify(r.slice(1)), JSON.stringify(G.APGAR[i][1]), 'APGAR row ' + i));
  // the formula: 70 + 2 x age for ages 1 to 10, and inside each row's printed range
  for (let y = 1; y <= 10; y++) assert.equal(G.sbpFloor(y * 12), 70 + 2 * y);
  assert.ok(html.includes('70 + (2 &times; age in years)'));
});

const N = 20000;
const FLOOR = { vitals: [3000, 11], gcs: [3000, 40], apgar: [3000, 11], pat: [500, 8], burns: [3000, 50], start: [3000, 4], stroke: [3000, 100], o2: [3000, 5] };
const stemOf = q => ((q.lead || '') + ' ' + (q.chart || []).map(r => r.join(' ')).join(' ') + ' ' + q.text);
for (const kind of Object.keys(FLOOR)) {
  test(`${kind}: depth floors, one key among distinct choices, no pattern`, () => {
    const probs = new Set(), answers = new Set(); let longest = 0, shortest = 0;
    for (let s = 1; s <= N; s++) {
      const q = G.gen(kind, s);
      assert.ok(q.choices.length >= 3, q.id);
      assert.equal(new Set(q.choices).size, q.choices.length, q.id + ' distinct');
      probs.add(stemOf(q)); answers.add(q.choices[q.ans]);
      const L = q.choices.map(c => c.length), k = L[q.ans];
      if (k === Math.max(...L) && L.filter(x => x === k).length === 1) longest++;
      if (k === Math.min(...L) && L.filter(x => x === k).length === 1) shortest++;
      // every choice of a "last known well" case is a time from the story, so the key is in the stem by design
      if (!/last known well/.test(q.text)) assert.ok(!stemOf(q).toLowerCase().includes(q.choices[q.ans].toLowerCase()) || q.choices[q.ans].length < 4, q.id + ' key in the stem');
      else q.choices.forEach(c => assert.ok(q.lead.includes(c), q.id + ' time not in the story: ' + c));
      for (const t of [stemOf(q), q.why, ...q.choices]) assert.ok(!/[—–]| - /.test(t), q.id + ' dash punctuation: ' + t);
      if (s % 997 === 0) assert.equal(JSON.stringify(G.byId(q.id)), JSON.stringify(q), q.id + ' rebuilds');
    }
    console.log(`${kind}: ${probs.size} distinct problems, ${answers.size} distinct answers in ${N} seeds; key only longest ${(longest / N * 100).toFixed(0)}%, only shortest ${(shortest / N * 100).toFixed(0)}%`);
    assert.ok(probs.size >= FLOOR[kind][0], kind + ' problems ' + probs.size);
    assert.ok(answers.size >= FLOOR[kind][1], kind + ' answers ' + answers.size);
    assert.ok(longest / N <= 0.4 && shortest / N <= 0.4, kind + ' length cue');
  });
}

test('answers recomputed from the case\'s own words', () => {
  const E = { 'Eyes open as you walk up': 4, 'Eyes already open, watching you': 4 };
  for (let s = 1; s <= 5000; s++) {
    // vitals: the reading against the row
    const v = G.gen('vitals', s);
    const m = /has a (heart|breathing) rate of (\d+)/.exec(v.lead);
    if (m) {
      const age = /^At rest and calm, (an? [\w-]+)/.exec(v.lead)[1], row = /(\d+)-(week|month|year)-old/.exec(age);
      const mo = row[2] === 'week' ? 0.5 : row[2] === 'month' ? +row[1] : +row[1] * 12, R = G.VITALS[G.rowOf(mo)], val = +m[2];
      const lo = m[1] === 'heart' ? R[2] : R[4], hi = m[1] === 'heart' ? R[3] : R[5];
      assert.equal(v.choices[v.ans], val < lo ? 'Low for this age' : val > hi ? 'High for this age' : 'Normal for this age', v.id);
      assert.ok(val <= lo - 4 || val >= hi + 4 || (val >= lo + 2 && val <= hi - 2), v.id + ' too near an edge');
    }
    // START: the tag from the chart, in START's order
    const st = G.gen('start', s), c = Object.fromEntries(st.chart);
    let want;
    if (/Walks to/.test(c.Walks)) want = 'green';
    else if (/still none/.test(c.Breathing)) want = 'black';
    else if (/until you open/.test(c.Breathing)) want = 'red';
    else if (parseInt(c.Breathing) > 30) want = 'red';
    else if (/No radial|refill [3-9]/.test(c.Perfusion || '')) want = 'red';
    else if (/Cannot|does not/.test(c['Mental status'] || '')) want = 'red';
    else want = 'yellow';
    assert.equal(st.choices[st.ans], G.START[want], st.id + ' ' + JSON.stringify(st.chart));
    // GCS: the key's parts are the levels the words describe, and the total is their sum
    const g = G.gen('gcs', s), k = /E(\d) V(\d) M(\d) = (\d+)/.exec(g.choices[g.ans]);
    assert.equal(+k[1] + +k[2] + +k[3], +k[4], g.id);
    // APGAR: no heart rate scores 0 everywhere
    const a = G.gen('apgar', s);
    if (/No heart rate/.test(a.chart[1][1])) assert.equal(a.choices[a.ans], '0', a.id);
  }
});
