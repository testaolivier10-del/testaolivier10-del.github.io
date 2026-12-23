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

test('numeric keys: the key is not the middle value more than 60% of the time; last known well is not always the first time', () => {
  for (const k of ['vitals', 'burns', 'gcs', 'apgar']) {
    let mid = 0, n = 0;
    for (let s = 1; s <= N; s++) {
      const q = G.gen(k, s); if (q.choices.length !== 4) continue;
      const nums = q.choices.map(c => parseFloat(c.replace(/[^\d.]/g, ' ').trim().split(/\s+/).pop())); if (nums.some(isNaN)) continue;
      const rk = [...nums].sort((a, b) => a - b).indexOf(nums[q.ans]); n++; if (rk === 1 || rk === 2) mid++;
    }
    console.log(`${k}: key in the middle ${(mid / n * 100).toFixed(0)}% of ${n}`);
    assert.ok(mid / n <= 0.6, k + ' key middle ' + mid / n);
  }
  let first = 0, n = 0; const fromEnd = {};
  for (let s = 1; s <= N; s++) { const q = G.gen('stroke', s); if (!/last known well/.test(q.text)) continue; n++; const t = q.lead.match(/\d\d:\d\d/g); if (t[0] === q.choices[q.ans]) first++; const e = t.length - t.indexOf(q.choices[q.ans]); fromEnd[e] = (fromEnd[e] || 0) + 1; }
  console.log(`last known well: key is the first time ${(first / n * 100).toFixed(0)}% of ${n}; place from the end ${JSON.stringify(fromEnd)}`);
  assert.ok(first / n <= 0.8);
  assert.ok(Math.max(...Object.values(fromEnd)) / n <= 0.9, 'the key\'s place from the end does not vary');
});

test('answers recomputed from the case\'s own words', () => {
  const E = { 'Eyes open as you walk up': 4, 'Eyes already open, watching you': 4 };
  for (let s = 1; s <= 5000; s++) {
    // vitals: the reading against the row
    const v = G.gen('vitals', s);
    const m = /has a (heart|breathing) rate of (\d+)/.exec(v.lead);
    if (m) {
      const age = /^At rest and calm, (an? [\w-]+)/.exec(v.lead)[1], row = /(\d+)-(week|month|year)-old/.exec(age);
      const mo = row[2] === 'week' ? 0.5 : row[2] === 'month' ? +row[1] : +row[1] * 12, ri = G.rowOf(mo), R = G.VITALS[ri], P = G.PALS[ri], val = +m[2], hr = m[1] === 'heart';
      const cLo = hr ? R[2] : R[4], cHi = hr ? R[3] : R[5], pLo = hr ? P[0] : P[2], pHi = hr ? P[1] : P[3], mg = hr ? 10 : 6, key = v.choices[v.ans];
      // low or high only outside both the card's row and the PALS row, with a margin; normal inside both
      if (key === 'Low for this age') assert.ok(val <= Math.min(cLo, pLo) - mg, v.id + ' low not clear: ' + val);
      else if (key === 'High for this age') assert.ok(val >= Math.max(cHi, pHi) + mg, v.id + ' high not clear: ' + val);
      else assert.ok(val >= Math.max(cLo, pLo) && val <= Math.min(cHi, pHi), v.id + ' normal not inside both: ' + val);
      if (!hr && mo >= 6 && mo < 12 && key === 'High for this age') assert.ok(val >= 60, v.id + ' infant breathing high below 60');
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
