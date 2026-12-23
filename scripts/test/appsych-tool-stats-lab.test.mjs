/* Stats lab: its model (psychology/assets/tools/math/stats-lab.js) and
   its validator (scripts/lib/appsych-tool-checks/stats-lab.mjs). OWNED BY
   THIS TOOL ONLY (builder T3). The frame; the shipped data passing (300
   problems per context and type, every key recomputed with ApPsychStats);
   same seed, same problem; planted mistakes caught; the slips named; and the
   model's numbers equal their ApPsychStats recipes (the explore pane shows
   exactly these). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runtime } from '../lib/appsych-tool-checks/_shared.mjs';
import { check, recheck } from '../lib/appsych-tool-checks/stats-lab.mjs';
import { loadMap, ROOT } from '../lib/appsych-build.mjs';

const { M, Stats, model: SL } = runtime('stats-lab');
const data = JSON.parse(readFileSync(join(ROOT, 'psychology', 'data', 'tools', 'stats-lab.json'), 'utf8'));
const ctx = id => data.contexts.find(c => c.id === id);
const E = (fn, ...args) => Stats.evaluate({ fn, args });

test('stats-lab: registers, the page script parses, it is registered, the frame is checked', () => {
  assert.ok(SL && typeof SL.generate === 'function' && !SL.stub);
  assert.doesNotThrow(() => new Function(readFileSync(join(ROOT, 'psychology', 'assets', 'tools', 'stats-lab.js'), 'utf8')));
  const pages = JSON.parse(readFileSync(join(ROOT, 'psychology', 'data', 'pages.json'), 'utf8'));
  const entry = pages.tools.find(t => t.slug === 'stats-lab');
  assert.ok(entry && entry.studio === true);
  assert.equal(entry.topic, 'stats-normal');
  assert.equal(entry.premium, 'tools');
  const map = loadMap();
  const ok = { slug: 'stats-lab', kind: 'simulator', topic: 'stats-normal', intro: '<p>x</p>', howItWorks: '<p>x</p>', contexts: [{ id: 'c1', topic: 'stats-normal', types: ['rule'], lead: 'A test.', scale: { mean: 100, sd: 15 } }] };
  assert.deepEqual(check(ok, map), []);
  assert.ok(check({ ...ok, slug: 'nope' }, map).some(e => /slug/.test(e)));
  assert.ok(check({ ...ok, contexts: [{ ...ok.contexts[0], types: ['nope'] }] }, map).some(e => /unknown type/.test(e)));
});

test('stats-lab: the shipped data passes (300 problems per context and type, every key rechecked)', () => {
  assert.deepEqual(check(data, loadMap()), []);
});

test('stats-lab: the same seed gives the same problem, for every type', () => {
  for (const c of data.contexts) for (const t of c.types) {
    const a = SL.generate(M.rng(31337), c, t), b = SL.generate(M.rng(31337), c, t);
    assert.equal(JSON.stringify(a), JSON.stringify(b), `${c.id} ${t}`);
    assert.equal(a.type, t);
  }
});

test('stats-lab: planted mistakes are caught', () => {
  const plant = (id, t, seed, f, re) => {
    const p = SL.generate(M.rng(seed), ctx(id), t), e = [];
    f(p); recheck(p, ctx(id), 'planted', e);
    assert.ok(e.some(x => re.test(x)), `${id} ${t}: ${e.join('; ') || 'nothing caught'}`);
  };
  plant('iq-test', 'rule', 3, p => { p.steps.find(s => s.key === 'below').cell.answer = 68; }, /below key/);
  plant('iq-test', 'rule', 4, p => { p.steps.find(s => s.key === 'z').cell.answer *= -1 || 1; p.steps.find(s => s.key === 'z').cell.answer += 0.5; }, /z key/);
  plant('entrance-test', 'between', 5, p => { p.steps.find(s => s.key === 'pct').cell.answer += 34; }, /pct key/);
  plant('two-tests', 'zcompare', 6, p => { const s = p.steps.find(x => x.key === 'better'); s.correct = 1; }, /better key/);
  plant('texts', 'center', 7, p => { const s = p.steps.find(x => x.key === 'median'); s.cell.answer = E('mean', p.given.data) + 0.5; }, /median key/);
  plant('sleep-onset', 'outlier', 8, p => { p.steps.find(x => x.key === 'newmean').cell.answer = E('mean', p.given.data); }, /newmean key/);
  plant('quiz-scores', 'outlier', 9, p => { const s = p.steps.find(x => x.key === 'skew'); s.correct = 1; }, /skew key/);
  plant('study-scores', 'scatter', 10, p => { p.given.points = p.given.points.map(q => [q[0], -q[1]]); }, /drawn r|far from/);
});

test('stats-lab: the drill feedback names the slips', () => {
  const p = SL.generate(M.rng(21), ctx('iq-test'), 'rule');
  const below = p.steps.find(s => s.key === 'below'), k = Math.round(p.given.x - 100) / 15;
  if (Math.abs(k) !== 0) assert.match(M.diagnose(below.cell, E('rulePct', -Math.abs(k), Math.abs(k))).why, /both sides/);
  assert.match(M.diagnose(below.cell, 100 - below.cell.answer).why, /above/);
  const z = p.steps.find(s => s.key === 'z');
  assert.match(M.diagnose(z.cell, -z.cell.answer).why, /sign/);
  assert.match(M.diagnose(z.cell, p.given.x - 100).why, /standard deviation/);
  const c = SL.generate(M.rng(22), ctx('texts'), 'center');
  const mean = c.steps.find(s => s.key === 'mean');
  assert.match(M.diagnose(mean.cell, E('sum', c.given.data)).why, /sum/);
  const o = SL.generate(M.rng(23), ctx('texts'), 'outlier');
  const nm = o.steps.find(s => s.key === 'newmean');
  assert.match(M.diagnose(nm.cell, E('div', E('sum', o.given.data.concat([o.given.out])), o.given.data.length)).why, /there are now/);
  let s = null; for (let k = 24; k < 400 && !(s && s.steps.find(x => x.key === 'cause').label === ctx('screens-sleep').claim); k++) s = SL.generate(M.rng(k), ctx('screens-sleep'), 'scatter');
  const r = s.steps.find(x => x.key === 'r');
  assert.ok(r.why.some((w, i) => i !== r.correct && /sign/.test(w)), 'the opposite-sign r is offered and its slip named');
  const cause = s.steps.find(x => x.key === 'cause');
  assert.ok(cause.why.some((w, i) => i !== cause.correct && /Sample size is not the problem/.test(w)), 'generalizing from sample size is named');
});

test('stats-lab: the model\'s numbers are their ApPsychStats recipes', () => {
  for (const b of SL.SCALES) for (let k = -3; k <= 3; k++) {
    const x = b.mean + k * b.sd, n = SL.normalAt(x, b.mean, b.sd);
    assert.equal(n.z, E('z', x, b.mean, b.sd));
    assert.ok(n.whole);
    assert.equal(n.rule, E('percentileRule', k));
    assert.equal(n.pct, E('percentile', x, b.mean, b.sd));
  }
  // The rule's bands add up as the exam teaches them.
  assert.equal(E('rulePct', -1, 1), 68); assert.equal(E('rulePct', -2, 2), 95); assert.equal(E('rulePct', -3, 3), 99.7);
  assert.equal(SL.ruleSum(1), '50 + 34'); assert.equal(SL.ruleSum(-2), '0.15 + 2.35'); assert.equal(SL.bandList(-1, 2), '34 + 34 + 13.5');
  assert.equal(SL.normalAt(107, 100, 15).whole, false);
  for (const s of SL.SETS) {
    const c = SL.center(s.values);
    for (const k of ['mean', 'median', 'mode', 'range', 'sd']) assert.equal(c[k], E(k, s.values), `${s.k} ${k}`);
    // An outlier pulls the mean, not the median.
    const far = s.values.slice(); far[far.length - 1] = s.hi;
    const d = SL.center(far);
    assert.ok(d.mean - c.mean > Math.abs(d.median - c.median), `${s.k}: the mean moves more than the median`);
  }
  // corrPoints lands near the aim; the r shown is always recomputed.
  for (const t of [-0.9, -0.5, 0, 0.5, 0.9]) for (const pair of SL.PAIRS) {
    const pts = SL.corrPoints(t, 20, 7, pair), r = E('r', pts);
    assert.ok(Math.abs(r - t) < 0.25, `aim ${t} got ${r}`);
    assert.ok(pts.every(q => q[0] >= pair.xs[0] && q[0] <= pair.xs[1] && q[1] >= pair.ys[0] && q[1] <= pair.ys[1]));
  }
});

test('stats-lab: the tools v2 kinds (spread, skew, significance) are sound and caught when planted', () => {
  const plant = (id, t, seed, f, re) => {
    const p = SL.generate(M.rng(seed), ctx(id), t), e = [];
    f(p); recheck(p, ctx(id), 'planted', e);
    assert.ok(e.some(x => re.test(x)), `${id} ${t}: ${e.join('; ') || 'nothing caught'}`);
  };
  plant('two-classes', 'spread', 5, p => { p.steps.find(s => s.key === 'rangeA').cell.answer += 1; }, /range key/);
  plant('two-classes', 'spread', 6, p => { const s = p.steps.find(x => x.key === 'sd'); s.correct = (s.correct + 1) % 4; }, /SD key/);
  plant('reaction-times', 'skew', 7, p => { const s = p.steps.find(x => x.key === 'shape'); s.correct = (s.correct + 1) % 4; }, /shape key/);
  plant('music-recall', 'signif', 8, p => { const s = p.steps.find(x => x.key === 'sig'); s.correct = (s.correct + 1) % 4; }, /significance key/);
  plant('music-recall', 'signif', 9, p => { const s = p.steps.find(x => x.key === 'size'); s.correct = (s.correct + 1) % 4; }, /size key/);
  // the science behind the keys
  const st = SL.sigStats(4, 20, 10); assert.ok(Math.abs(st.se - 10 * Math.sqrt(0.1)) < 1e-12 && st.p > 0.05, 'a 4-point gap with 20 a group is not significant');
  assert.ok(SL.sigStats(4, 80, 10).p < 0.05, 'the same gap with 80 a group is');
  const r = SL.skewValues(1, 40, 50, 10, 5), l = SL.skewValues(-1, 40, 50, 10, 5), n0 = SL.skewValues(0, 40, 50, 10, 5);
  assert.ok(E('mean', r) > E('median', r) && E('mean', l) < E('median', l) && Math.abs(E('mean', n0) - E('median', n0)) < 1, 'the tail pulls the mean');
  for (const t of [-0.9, -0.3, 0, 0.6, 1]) assert.ok(Math.abs(E('r', SL.corrRaw(t, 20, 9, SL.PAIRS[0])) - t) < 1e-9, 'Explore\'s points have exactly the r they show');
  const g = SL.sigGroups(40, 3); assert.ok(Math.abs(E('mean', g.a)) < 1e-9 && Math.abs(E('sd', g.a) - 1) < 1e-9, 'the groups are exact standard scores');
  const tok = SL.tokens(200); assert.equal(tok.filter(z => z < 1).length, 168); assert.equal(tok.filter(z => z < 0).length, 100); assert.equal(tok.filter(z => z < -2).length, 5);
});

/* ---------------------------------------------------------------- review 2026-12-23 (M5, S11, S12, S14) */
test('M5: the third-variable step appears only when r is clearly nonzero, and its key fits the sign', () => {
  let seen = 0;
  for (const c of data.contexts.filter(c => (c.types || []).includes('scatter'))) for (let s = 1; s <= 3000; s++) {
    const p = SL.generate(M.rng(s), c, 'scatter'), st = p.steps.find(x => x.key === 'cause');
    if (!/third variable/.test(st.label)) continue;
    seen++;
    const t = p.given.target, key = st.options[st.correct], th = c.thirds.find(x => x[0] === key);
    assert.ok(Math.abs(t) >= 0.3, `${c.id} seed ${s}: a third variable asked with r = ${t}`);
    assert.ok(th, `${c.id} seed ${s}: the key is not one of the context's third variables`);
    assert.ok(!th[2] || th[2] === Math.sign(t), `${c.id} seed ${s}: "${key}" runs the wrong way for r = ${t}`);
    st.options.forEach((o, i) => { if (i !== st.correct) assert.ok(c.notThird.some(x => x[0] === o), `${c.id} seed ${s}: a distractor that is not a one-sided variable`); });
  }
  assert.ok(seen > 500, 'the variant is still asked');
  // every third variable says its direction; adults' shoe size never leans on a mixed sample of children
  for (const c of data.contexts.filter(c => c.thirds)) for (const t of c.thirds) assert.ok([-1, 0, 1].includes(t[2]), `${c.id}: "${t[0]}" has no direction`);
  assert.ok(!JSON.stringify(ctx('shoe-memory').thirds).includes('children'), 'shoe-memory is an adult sample');
});

test('S12: the wrong third variables are variables of the people (no dot colors, fonts or printing days)', () => {
  for (const c of data.contexts.filter(c => c.notThird)) for (const [o] of c.notThird) assert.ok(!/\b(dots?|font|printed|scatterplot|graph|axis|paper)\b/i.test(o), `${c.id}: "${o}"`);
});

test('S11: significance leads give n per group, and the size feedback says "under 0.5"', () => {
  for (const c of data.contexts.filter(c => (c.types || []).includes('signif'))) {
    assert.match(c.lead, /\{n\} per group/, c.id);
    for (let s = 1; s <= 200; s++) { const p = SL.generate(M.rng(s), c, 'signif'); assert.ok(!/about 0\.2\)/.test(p.steps.find(x => x.key === 'size').why.join(' ')), `${c.id} seed ${s}`); }
  }
});

test('S14: most skew contexts give more than one shape, so the story does not give the answer', () => {
  const ctxs = data.contexts.filter(c => (c.types || []).includes('skew')), mixed = ctxs.filter(c => (c.shapes || []).length >= 2);
  assert.ok(mixed.length >= 3, `${mixed.length} of ${ctxs.length} skew contexts mix shapes`);
  for (const c of mixed) { const seen = new Set(); for (let s = 1; s <= 300; s++) seen.add(SL.generate(M.rng(s), c, 'skew').given.shape); assert.equal(seen.size, c.shapes.length, `${c.id} draws each of its shapes`); }
});

test('no option\'s verdict, template or form picks out the key in any stats choice step (odd one out at most 40%)', () => {
  const ABS = /\b(every|never|always|no one|only|completely|exactly|entirely|fully|none|all|any)\b/i;
  const feats = { 'first word': o => o.replace(/<[^>]+>/g, '').split(/[\s,:]+/)[0].toLowerCase(), 'absolute word': o => ABS.test(o), 'because': o => /\bbecause\b/i.test(o) };
  const types = [...new Set(data.contexts.flatMap(c => c.types || []))];
  for (const t of types) {
    const odd = {}, n = {};
    for (const c of data.contexts.filter(c => (c.types || []).includes(t))) for (let s = 1; s <= 300; s++) for (const st of SL.generate(M.rng(s), c, t).steps.filter(x => x.kind === 'choice')) {
      n[st.key] = (n[st.key] || 0) + 1;
      for (const [f, fn] of Object.entries(feats)) { const v = st.options.map(fn), o = v.filter((_, i) => i !== st.correct); if (o.length >= 2 && o.every(x => x === o[0]) && v[st.correct] !== o[0]) { const k = st.key + ' / ' + f; odd[k] = (odd[k] || 0) + 1; } }
    }
    for (const [k, c] of Object.entries(odd)) assert.ok(c / n[k.split(' / ')[0]] <= 0.4, `${t} step ${k}: the key is the odd one out ${Math.round(100 * c / n[k.split(' / ')[0]])}% of the time`);
  }
});

test('recheck: the Age third variable for adults\' shoe size runs positive (younger adults taller and better at recall)', () => {
  const age = ctx('shoe-memory').thirds.find(t => /^Age/.test(t[0]));
  assert.ok(age && age[2] === 1 && /positive/.test(age[1]), 'Age is keyed +1');
  assert.ok(!ctx('shoe-memory').thirds.some(t => t[2] === -1), 'no negative third variable for shoe size');
  assert.ok(!JSON.stringify(ctx('study-scores')).includes('Prior knowledge') && /interest or motivation/.test(ctx('study-scores').rightWhy));
});
