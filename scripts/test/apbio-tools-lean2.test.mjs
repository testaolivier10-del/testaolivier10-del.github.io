/* AP® Biology tools v2, lean group 2 (meiosis and nondisjunction, lac and trp operons): the review fixes of
   2026-12-22 (docs/tools-v2-reviews/bio-lean2-review-2026-12-22.md). Must fixes 1, 3 and 4, the shared slip rule
   and dropdown option, and the deeper practice kinds: every key passes the validator's independent recomputation,
   the floors on distinct problems and answer sets hold, and a planted wrong key is caught. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/apbio-tool-checks/_shared.mjs';
import { ROOT } from '../lib/apbio-build.mjs';
import * as MEI from '../lib/apbio-tool-checks/meiosis-nondisjunction.mjs';
import * as OPV from '../lib/apbio-tool-checks/operons.mjs';

const { M, P } = runtime();
const data = slug => JSON.parse(readFileSync(join(ROOT, 'bio', 'data', 'tools', `${slug}.json`), 'utf8'));
const src = f => readFileSync(join(ROOT, 'bio', 'assets', 'tools', f), 'utf8');
/* the body of a named function in a page script (balanced braces from its first "{") */
function fnSrc(code, name) {
  const i = code.indexOf('function ' + name + '('); assert.ok(i >= 0, name + ' not found');
  let j = code.indexOf('{', i), d = 0, k = j;
  for (; k < code.length; k++) { if (code[k] === '{') d++; else if (code[k] === '}' && --d === 0) break; }
  return code.slice(i, k + 1);
}
const draw = (kind, c, s) => { const r = M.rng(s * 7919 + c.id.length), x = P.generate[kind](r, c); return { x, sol: P.solve[kind](x) }; };

test('must fix 1: the meiosis "?" table is rebuilt on every tap and when the replay ends', () => {
  const tap = fnSrc(src('meiosis-nondisjunction.js'), 'tap');
  assert.ok(/sc\.play\([^;]*function\(\)\{[^}]*refHtml\(\)/.test(tap), 'the replay callback rebuilds "?"');
  assert.equal((tap.match(/refHtml\(\)/g) || []).length, 2, 'once at the tap, once when the replay ends');
});

test('must fix 2: Make this gamete writes what a tap did into the visible feedback line', () => {
  const say = fnSrc(src('meiosis-nondisjunction.js'), 'mSay');
  assert.ok(/mei2-mfb/.test(say) && !/tk2-sr/.test(say));
});

test('must fix 3: Which mutant? never says a repressor is made for a strain that makes none', () => {
  const EX = data('operons').explore;
  const whyOf = new Function('EX', fnSrc(src('operons.js'), 'whyOf') + '; return whyOf;')(EX);
  const lacI = whyOf(true, { I: '-', O: 'c', Z: '+' }), lacIZ = whyOf(true, { I: '-', O: 'c', Z: '-' }), trp = whyOf(false, { R: '-', O: 'c' });
  for (const t of [lacI, lacIZ, trp]) assert.ok(!/repressor is made|repressor with tryptophan cannot/.test(t), t);
  assert.ok(lacI.includes(EX.why.OcToo) && trp.includes(EX.why.trpOcToo));
  assert.ok(whyOf(true, { I: '+', O: 'c', Z: '+' }).includes(EX.why.Oc), 'Oᶜ alone keeps its own line');
});

test('must fix 4: every lacZ⁻ strain states the allolactose assumption (IPTG), in practice and in Which mutant?', () => {
  const d = data('operons');
  let seen = 0;
  for (const c0 of d.practice.contexts.filter(c => c.mode === 'lac' && c.ask !== 'time')) for (let s = 1; s <= 200; s++) {
    const { x } = draw('op', { ...c0, model: d.model }, s);
    if (x.geno.Z === '-') { seen++; assert.ok(/IPTG/.test(x.text), x.text); }
  }
  assert.ok(seen > 20);
  assert.ok(/IPTG/.test(d.explore.why.Zassume) && /EX\.why\.Zassume/.test(src('operons.js')));
});

test('should fixes: off-by-one slips survive; articles; neutral zygote hint; balanced paragraphs', () => {
  const d = data('meiosis-nondisjunction'), onion = d.practice.contexts.find(c => c.id === 'mei-onion-plant');
  for (let s = 1; s <= 300; s++) {
    const { x, sol } = draw('mei', onion, s);
    assert.ok(!/\ba onion/i.test(x.text + sol.steps.join(' ')), x.text);
    if (x.mode === 'mi') assert.ok(sol.parts.find(p => p.key === 'plus').slips.some(z => z.value === x.n), 'n for n + 1 is a slip');
    if (x.mode === 'mii') assert.ok(sol.parts.find(p => p.key === 'normal').slips.some(z => z.value === 1));
    if (x.mode === 'zygote') assert.ok(/one missing/.test(sol.parts.find(p => p.key === 'name').hint));
  }
  const o = data('operons');
  for (let s = 1; s <= 50; s++) { const { x } = draw('op', { ...o.practice.contexts[0], model: o.model }, s); assert.equal((x.text.match(/<p>/g) || []).length, (x.text.match(/<\/p>/g) || []).length); }
  // the shared dropdown words are an option: other tools keep "New numbers · Practice"
  assert.ok(/label: o\.pickLabel \|\| 'New numbers', sub: o\.pickSub != null \? o\.pickSub : 'Practice'/.test(src('bio-tools.js')));
  // the shared slip rule is unchanged for other kinds: only helpN keeps the near slips
  assert.ok(/\(near \? 1 : 2\) \* part\.tol/.test(src('bio-skill-problems.js')));
});

test('Count the chromosomes: every kind passes the independent check, with floors on problems and answer sets', () => {
  const d = data('meiosis-nondisjunction'), r = MEI.checkPractice(d, 300);
  assert.deepEqual(r.errs, []);
  for (const k in MEI.FLOORS.problems) {
    assert.ok(r.count[k] >= MEI.FLOORS.problems[k], `${k}: ${r.count[k]} problems`);
    assert.ok(r.answers[k] >= MEI.FLOORS.answers[k], `${k}: ${r.answers[k]} answer sets`);
  }
  // the old modes and step keys are still there
  const keys = {};
  for (const c of d.practice.contexts) for (let s = 1; s <= 60; s++) { const { x, sol } = draw('mei', c, s); keys[x.mode] = sol.parts.map(p => p.key).join(','); }
  assert.equal(keys.mi, 'plus,minus,normal'); assert.equal(keys.mii, 'cells,plus,normal'); assert.equal(keys.diagnose, 'when,zyg'); assert.equal(keys.zygote, 'z,name'); assert.equal(keys.lineups, 'lu');
  for (const id of ['mei-mosquito', 'mei-human', 'mei-chicken']) assert.ok(d.practice.contexts.some(c => c.id === id));
  assert.ok(!d.practice.contexts.find(c => c.id === 'mei-chicken').xy, 'birds are ZW: no XY problems');
});

test('Count the chromosomes: the science of the new kinds, spot checked by hand', () => {
  const d = data('meiosis-nondisjunction'), human = d.practice.contexts.find(c => c.id === 'mei-human');
  for (let s = 1; s <= 400; s++) {
    const { x, sol } = draw('mei', human, s), key = k => { const p = sol.parts.find(q => q.key === k); return p.type === 'num' ? p.answer : p.options[p.correct]; };
    if (x.mode === 'sex') {
      if (x.gam === 'XY') assert.equal(key('kary'), 'XXY');
      if (x.gam === 'YY') assert.equal(key('kary'), 'XYY');
      if (x.gam === 'O') assert.equal(key('kary'), 'XO');
      if (x.gam === 'XX') assert.equal(key('kary'), x.other === 'Y' ? 'XXY' : 'XXX');
      assert.equal(key('z'), x.gam === 'O' ? 45 : 47);
    }
    if (x.mode === 'named') { assert.equal(key('total'), 47); assert.equal(key('gam'), 24); assert.equal(key('many'), x.where === 'I' ? 2 : 1); }
    if (x.mode === 'stage' && x.at === 'metII' && x.where === 'II') { assert.equal(key('chr'), 23); assert.equal(key('ctd'), 46); }
    if (x.mode === 'stage' && x.at === 'metII' && x.where === 'I') assert.equal(key('ctd'), 2 * key('chr'));
    if (x.mode === 'lumat') { assert.equal(key('onein'), 2 ** 23); assert.equal(key('mixed'), 2 ** 23 - 2); }
  }
});

test('Count the chromosomes: a planted wrong key is caught', () => {
  const d = data('meiosis-nondisjunction'), solve = P.solve.mei;
  try {
    P.solve.mei = x => { const s = solve(x); if (x.mode === 'sexinv') s.parts[0].correct = (s.parts[0].correct + 1) % 4; if (x.mode === 'stage') s.parts[1].answer += 1; return s; };
    const errs = MEI.checkPractice(d, 60).errs.join('\n');
    assert.ok(/sexinv\): keys/.test(errs) && /stage\): keys/.test(errs), errs.slice(0, 300));
  } finally { P.solve.mei = solve; }
});

test('Predict the cell: time course, crp⁻ and cya⁻ pass the independent check, with floors', () => {
  const d = data('operons'), r = OPV.checkPractice(d, 300);
  assert.deepEqual(r.errs, []);
  for (const k in OPV.FLOORS.problems) {
    assert.ok(r.count[k] >= OPV.FLOORS.problems[k], `${k}: ${r.count[k]} problems`);
    assert.ok(r.answers[k] >= OPV.FLOORS.answers[k], `${k}: ${r.answers[k]} answer sets`);
  }
  for (const id of ['op-lac', 'op-lac2', 'op-trp']) assert.ok(d.practice.contexts.some(c => c.id === id));
});

test('Predict the cell: the model additions are optional and the science holds', () => {
  const p = data('operons').model, O = M.operon, W = { I: '+', O: '+', Z: '+' };
  const st = c => O.state(p, { mode: 'lac', copies: [W], ...c });
  // without the new fields: the old rule
  assert.equal(st({ glucose: false, lactose: true }).m, p.full); assert.equal(st({ glucose: true, lactose: true }).m, p.noCap);
  // crp⁻: never CAP, even with cAMP; cya⁻: CAP only with cAMP added
  assert.equal(st({ glucose: false, lactose: true, crp: '-' }).m, p.noCap);
  assert.equal(st({ glucose: false, lactose: true, crp: '-', camp: true }).m, p.noCap);
  assert.equal(st({ glucose: false, lactose: true, cya: '-' }).m, p.noCap);
  assert.equal(st({ glucose: false, lactose: true, cya: '-', camp: true }).m, p.full);
  // the time course: mRNA moves within minutes, the enzyme over doublings
  const co = O.course(p, { mode: 'lac', glucose: false, lactose: true, copies: [W] }, { mode: 'lac', glucose: false, lactose: false, copies: [W] });
  assert.ok(O.at(co, 10).m < 5 && O.at(co, 10).e > 80, 'after lactose is gone the mRNA falls at once, the enzyme lingers');
  assert.ok(Math.abs(O.at(co, 80).e - (1 + 99 * 0.25)) < 3, 'two doublings leave about a quarter of the enzyme');
});

test('Predict the cell: a planted wrong key is caught', () => {
  const d = data('operons'), solve = P.solve.op;
  try {
    P.solve.op = x => { const s = solve(x); if (x.ask === 'time') { const q = s.parts.find(z => z.key === 'enow'); q.correct = (q.correct + 1) % 3; } if (x.ask === 'cap') s.parts[1].correct = 1 - s.parts[1].correct; return s; };
    const errs = OPV.checkPractice(d, 40).errs.join('\n');
    assert.ok(/op-lac-time seed \d+: keys/.test(errs) && /op-lac-cap seed \d+: keys/.test(errs), errs.slice(0, 300));
  } finally { P.solve.op = solve; }
});
