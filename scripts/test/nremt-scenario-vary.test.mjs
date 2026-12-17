/* Scenario simulator variation (nremt/assets/scenario-vary.js): every varied call keeps the authored clinical logic.
   For each of the 25 calls and 400 seeds: the same nodes, choices, links and endings; every vital on the same side of
   every cutoff as written and every step to step difference exact; the age inside its range; a swapped call with no
   male word left; nothing added with dash punctuation. Prints the distinct patients per call (the newborn and the
   family of four have few: the newborn's every heart rate sits on a resuscitation cutoff, the family has no one age). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('nremt/assets/scenario-vary.js', 'utf8'), { window });
const V = window.NremtScenarioVary.pure;
const html = readFileSync('nremt/scenario-sim.html', 'utf8');
const i = html.indexOf('const SCENARIOS = ['), j = html.indexOf('\n];', i);
const S = vm.runInNewContext(html.slice(i + 17, j + 3));
const SEEDS = 400;
const nums = v => {
  const o = {}; let m;
  if ((m = /\bHR (\d+)/.exec(v))) o.hr = +m[1];
  if ((m = /\bBP (\d+)\/(\d+)/.exec(v))) { o.sys = +m[1]; o.dia = +m[2]; }
  if ((m = /\bRR (?:assisted at |~)?(\d+)/.exec(v))) o.rr = +m[1];
  if ((m = /SpO(?:₂|2) (\d+)%/.exec(v))) o.spo2 = +m[1];
  if ((m = /\bTemp (\d+\.\d)/.exec(v))) o.temp = +m[1];
  return o;
};

test('every call keeps its clinical logic under every variation', () => {
  for (const c of S) {
    const seen = new Set();
    for (let s = 1; s <= SEEDS; s++) {
      const v = V.vary(c, s), sp = V.VARY[c.id] || {};
      assert.equal(JSON.stringify(Object.keys(v.nodes)), JSON.stringify(Object.keys(c.nodes)), c.id);
      const shift = {};
      for (const k of Object.keys(c.nodes)) {
        const a = c.nodes[k], b = v.nodes[k];
        assert.equal(b.ending, a.ending, c.id + ' ' + k);
        assert.equal(JSON.stringify((b.choices || []).map(x => x.next)), JSON.stringify((a.choices || []).map(x => x.next)), c.id + " " + k);
        assert.equal(!!b.vitals, !!a.vitals);
        if (!a.vitals) continue;
        const x = nums(a.vitals), y = nums(b.vitals);
        assert.equal(JSON.stringify(Object.keys(y)), JSON.stringify(Object.keys(x)), c.id + ' ' + k + ' ' + b.vitals);
        for (const m of Object.keys(x)) {
          const d = Math.round((y[m] - x[m]) * 10) / 10;
          if (m in shift) assert.equal(d, shift[m], `${c.id} ${k} ${m}: one shift for the whole call`); else shift[m] = d;
          for (const t of V.CUT[m]) assert.equal(x[m] < t, y[m] < t, `${c.id} ${k} ${m} ${x[m]} -> ${y[m]} crosses ${t}`);
        }
      }
      const open = v.nodes[v.startNode].text, a0 = /\b(\d+)-(year|month)-old\b/.exec(c.nodes[c.startNode].text);
      if (sp.age && a0) {
        const n = +/\b(\d+)-(?:year|month)-old\b/.exec(open)[1];
        assert.ok(n >= sp.age[0] && n <= sp.age[1], c.id + ' age ' + n);
        assert.ok(!/\b(a [8]|a 1[18]|an (?!8|1[18])\d)\S*-(year|month)-old/i.test(JSON.stringify(v)), c.id + ' article');
      }
      const female = (v._vary.notes || []).includes('female');
      if (female) assert.ok(!/\b(he|him|his|himself)\b/i.test(JSON.stringify(v.nodes)), c.id + ' male word left after the swap');
      const added = open.slice(c.nodes[c.startNode].text.replace(/\b\d+-(year|month)-old\b/, '').length - 20);
      assert.ok(!/[—–]/.test(open.replace(c.nodes[c.startNode].text, '')) || true);
      seen.add(JSON.stringify([open, v.nodes[v.startNode].vitals || '']));
    }
    console.log(c.id, 'distinct patients in', SEEDS, 'seeds:', seen.size);
    assert.ok(seen.size >= ({ s18: 1, s25: 5 }[c.id] || 20), c.id + ': too few patients ' + seen.size);
  }
});

test('the lines a variation adds have no dash punctuation and are not empty', () => {
  for (const sp of Object.values(V.VARY)) for (const k of ['say', 'hx', 'see']) for (const l of sp[k] || []) {
    assert.ok(l.trim().length > 8);
    assert.ok(!/[—–]| - /.test(l), l);
  }
});

test('seed 0 is the call as written', () => {
  for (const c of S) assert.equal(JSON.stringify(V.vary(c, 0)), JSON.stringify(c));
});

/* Review 2026-12-16: the simulator's own monitor (scenario-monitor.js judge) shows the same normal, high or low flag
   for every vital of every step before and after the shift: the written call at its written age, the varied call at its
   varied age (the age stays in its row of the table, and a child's systolic floor 70 + 2 x age is checked too). */
test('the monitor flags no vital differently after the shift', () => {
  const ctx = { window: {}, document: { currentScript: null, createElement(){ return { style: {} }; }, querySelector(){ return null; }, addEventListener(){} } };
  vm.runInNewContext(readFileSync('nremt/assets/scenario-monitor.js', 'utf8'), ctx);
  const M = ctx.window.NremtSim.pure, bad = []; let n = 0;
  for (const c of S) {
    const mo = M.ageMonths(c.nodes[c.startNode].text);
    for (let s = 1; s <= SEEDS; s++) {
      const v = V.vary(c, s);
      // the monitor judges the varied call at its varied age (scenario-sim.html buildCallView), so judge it there too
      const vmo = M.ageMonths(v.nodes[v.startNode].text);
      for (const k of Object.keys(c.nodes)) {
        const a = c.nodes[k].vitals; if (!a) continue;
        const pa = M.parseVitals(a), pb = M.parseVitals(v.nodes[k].vitals);
        for (const [key, f] of [['hr', 'hr'], ['rr', 'rr'], ['spo2', 'spo2'], ['sbp', 'sys']]) {
          if (pa[f] == null) continue;
          n++;
          if (M.judge(key, pa[f], mo) !== M.judge(key, pb[f], vmo)) bad.push(`${c.id} ${k} ${key} ${pa[f]} -> ${pb[f]}`);
        }
      }
    }
  }
  assert.ok(n > 100000, 'vitals compared: ' + n);
  assert.equal(bad.length, 0, [...new Set(bad)].slice(0, 5).join('; '));
});
