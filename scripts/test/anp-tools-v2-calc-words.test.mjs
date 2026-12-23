/* A&P Calculators and Word roots, tools v2 (docs/tools-v2-anp-calculators-brief.md, docs/tools-v2-anp-word-roots-brief.md):
   the generated Test yourself pools. Depth (owner 2026-12-16, "depth, not just breadth"): every kind, and every variant
   of a kind, has its own floor on distinct problems and distinct answers. Calculators: every answer is finite, graded
   right when typed as shown, right in the other unit the course uses (5,040 mL/min for 5.04 L/min), and the picture's
   inputs are inside what the picture can draw. Word roots: options are distinct, no distractor shares a content word
   with the key (no second defensible answer), and the key is the only longest or only shortest option at most 40% of
   the time; every body place's terms are built from its roots. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ROOT = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, ROOT), 'utf8');
function load(file, extra) {
  const window = {};
  const ctx = { window, location: { hash: '', search: '', pathname: '/' }, sessionStorage: { getItem: () => null, setItem() {} }, Math, JSON, console, ...extra };
  vm.createContext(ctx);
  vm.runInContext(read(file), ctx);
  return window;
}
const N = 4000;

test('calculators: every kind and variant is deep, finite and graded right', () => {
  const X = load('anatomy-physiology/assets/tools/calculators-explore.js').AnpCalcExplore;
  const S = Object.fromEntries(X.SCENES.map(s => [s.id, s]));
  assert.equal(X.KINDS.length, 8, 'eight kinds, one per screen');
  assert.ok(!X.KINDS.some(k => /dose/.test(k.id)) && !S.doses, 'no dosage by weight in A&P (owner decision 2026-12-23)');
  for (const k of X.KINDS) {
    const texts = new Set(), answers = new Set(), byV = {};
    for (let s = 1; s <= N; s++) {
      const p = X.gen(k.id, s);
      assert.ok(isFinite(p.ans) && p.ans > 0, `${k.id} seed ${s}: answer ${p.ans}`);
      assert.ok(X.grade(p, p.ans.toFixed(p.dp)).ok, `${k.id} seed ${s}: the shown answer grades right`);
      assert.ok(X.grade(p, p.ans.toFixed(p.dp) + ' ' + p.unit).ok, `${k.id} seed ${s}: the answer with its unit grades right`);
      assert.ok(!X.grade(p, String(p.ans * 1.2 + 1)).ok, `${k.id} seed ${s}: a wrong answer grades wrong`);
      if (p.alt && p.alt[0] && /ml\/min|l\/min/.test(p.alt[0][0])) assert.ok(X.grade(p, String(p.ans * p.alt[0][1]) + ' ' + p.alt[0][0]).ok, `${k.id}: the other unit converts`);
      assert.equal(X.gen(k.id, s).text, p.text, `${k.id}: a seed always makes the same problem`);
      texts.add(p.text); answers.add(p.ans.toFixed(p.dp));
      (byV[p.v] = byV[p.v] || { t: new Set(), a: new Set() }).t.add(p.text); byV[p.v].a.add(p.ans.toFixed(p.dp));
      // the picture can draw these values
      const v = p.vals;
      if (k.scene === 'heart') assert.ok(v.HR * v.SV / 1000 <= 30, 'heart: fits 30 bottles');
      if (k.scene === 'breath') assert.ok(v.TV * v.RR / 1000 <= 30, 'breath: fits 30 bottles');
      if (k.scene === 'oxygen') assert.ok(v.CO * 10 <= 200 && v.CV < v.CA, 'oxygen: fits the tiles, venous below arterial');
      if (k.scene === 'kidney') { const c = v.U * v.V / v.P; assert.ok(c >= 15 && c <= 180, `kidney seed ${s}: clearance ${c.toFixed(0)} mL/min is in 15 to 180`); }
      if (k.scene === 'oxygen') assert.ok(v.CO * (v.CA - v.CV) * 10 >= 150 - 1e-6, `oxygen seed ${s}: VO2 at least 150 mL/min`);
      if (k.scene === 'body') { const b = v.KG / (v.H / 100) ** 2; assert.ok(b >= 13 && b <= 45 && v.KG * 70 / 1000 <= 11, `body seed ${s}: BMI ${b.toFixed(1)} on the dial, blood in 11 bottles`); }
      if (k.scene === 'solutes') assert.ok(2 * v.NA + v.GL / 18 + v.BUN / 2.8 <= 400, 'solutes: the stacked bar fits its 0 to 400 scale');
      if (k.scene === 'units') { const sub = S.units.SUBS[v.S]; assert.ok(v.MG >= sub.lo - 0.06 && v.MG <= sub.hi + 0.06, `units seed ${s}: ${v.MG} mg/dL inside ${sub.lo} to ${sub.hi}`); }
    }
    assert.ok(texts.size >= 1000, `${k.id}: ${texts.size} distinct problems (floor 1,000)`);
    assert.ok(answers.size >= 150, `${k.id}: ${answers.size} distinct answers (floor 150)`);
    for (const [v, o] of Object.entries(byV)) {
      assert.ok(o.t.size >= 150, `${k.id} variant ${v}: ${o.t.size} distinct problems (floor 150)`);
      assert.ok(o.a.size >= 25, `${k.id} variant ${v}: ${o.a.size} distinct answers (floor 25)`);
    }
  }
});

// Review fix M3 (2026-12-23): the person named in a problem fits its numbers
const HEART_FITS = [[/resting adult/, 55, 100, 55, 100], [/older adult/, 55, 95, 50, 90], [/teenager/, 60, 100, 50, 90], [/trained runner/, 48, 60, 80, 120], [/during a race/, 140, 180, 90, 120],
  [/stress test/, 110, 180, 60, 110], [/on a monitor/, 48, 150, 40, 100], [/fast heart rhythm/, 130, 180, 40, 75], [/recovering from surgery/, 60, 120, 45, 90]];
const LUNG_FITS = [[/resting adult/, 400, 700, 10, 20], [/sleeping/, 350, 550, 8, 14], [/office worker/, 400, 650, 10, 18], [/after surgery/, 250, 450, 14, 30], [/opioid/, 250, 450, 8, 12],
  [/fever/, 400, 700, 16, 28], [/labor/, 500, 900, 14, 30], [/swimmer/, 600, 900, 18, 30], [/slow, deep/, 700, 900, 8, 14]];
test('calculators: the person in a problem fits the numbers (no resting adult at 170 beats/min, no child with adult volumes)', () => {
  const X = load('anatomy-physiology/assets/tools/calculators-explore.js').AnpCalcExplore;
  for (let s = 1; s <= N; s++) {
    const h = X.gen('cardiac-output', s), f = HEART_FITS.filter(x => x[0].test(h.text));
    assert.equal(f.length, 1, `cardiac-output seed ${s}: one known person in "${h.text}"`);
    const [, a0, a1, b0, b1] = f[0];
    assert.ok(h.vals.HR >= a0 && h.vals.HR <= a1 && h.vals.SV >= b0 && h.vals.SV <= b1, `cardiac-output seed ${s}: ${h.vals.HR}/min, ${h.vals.SV} mL fit "${h.text}"`);
    // recheck (2026-12-23): a resting, older, teenage, monitored or post-surgery heart pumps at most 8 L/min
    if (/resting adult|older adult|teenager|on a monitor|recovering from surgery/.test(h.text)) assert.ok(h.vals.HR * h.vals.SV <= 8000, `cardiac-output seed ${s}: ${h.vals.HR * h.vals.SV} mL/min is too much for "${h.text}"`);
    const b = X.gen('ventilation', s), g = LUNG_FITS.filter(x => x[0].test(b.text));
    assert.ok(!/child/i.test(b.text), `ventilation seed ${s}: no child with adult volumes`);
    assert.equal(g.length, 1, `ventilation seed ${s}: one known person in "${b.text}"`);
    const [, c0, c1, d0, d1] = g[0];
    assert.ok(b.vals.TV >= c0 && b.vals.TV <= c1 && b.vals.RR >= d0 && b.vals.RR <= d1, `ventilation seed ${s}: ${b.vals.TV} mL, ${b.vals.RR}/min fit "${b.text}"`);
  }
});

test('calculators: the formulas agree with the course', () => {
  const X = load('anatomy-physiology/assets/tools/calculators-explore.js').AnpCalcExplore;
  const S = Object.fromEntries(X.SCENES.map(s => [s.id, s]));
  assert.equal(S.heart.derive({ HR: 72, SV: 70 }).co, 5.04);
  assert.equal(S.oxygen.derive({ CO: 5, CV: 15 }).vo2, 250);
  assert.equal(Math.round(S.pressure.derive({ SBP: 120, DBP: 80 }).map), 93);
  const b = S.breath.derive({ TV: 500, RR: 12 }); assert.equal(b.ve, 6); assert.equal(b.va, 4.2);
  assert.equal(S.kidney.derive({ U: 120, V: 1 }).c, 120);
  assert.equal(S.body.derive({ KG: 70, H: 175 }).bmi.toFixed(1), '22.9');
  assert.equal(S.body.derive({ KG: 70, H: 175 }).bv, 4.9);
  assert.equal(Math.round(S.solutes.derive({ NA: 140, GL: 90 }).osm), 290);
  const ca = S.units.derive({ S: 0, X: 0.5 }); assert.equal(ca.mg, 10); assert.equal(ca.mm, 2.5); assert.equal(ca.eq, 5);
  const gl = S.units.derive({ S: 2, MG: 90 }); assert.equal(gl.mm, 5); assert.equal(gl.eq, 0);
  assert.equal(+S.units.derive({ S: 1, MG: 2 }).mm.toFixed(2), 0.82);
});

test('word roots: every kind is deep, options are fair and have one defensible answer', () => {
  const data = JSON.parse(read('anatomy-physiology/assets/tool-data/word-roots.json'));
  const W = load('anatomy-physiology/assets/tools/word-roots-explore.js').AnpWordExplore;
  const M = W.make(data);
  assert.equal(M.KINDS.length, 5);
  const floors = { 'prefix-meaning': [300, 60], 'root-meaning': [600, 250], 'suffix-meaning': [600, 60], 'term-meaning': [800, 800], 'body-place': [150, 20] };
  for (const k of M.KINDS) {
    const qs = new Set(), answers = new Set();
    let n = 0, longest = 0, shortest = 0;
    for (let s = 1; s <= N; s++) {
      const q = M.gen(k.id, s);
      qs.add(q.key);
      if (q.options) {
        const key = q.options[q.answer];
        answers.add(key);
        assert.equal(new Set(q.options.map(o => o.toLowerCase())).size, q.options.length, `${k.id}: options are distinct`);
        assert.ok(q.options.length >= 3, `${k.id} seed ${s}: at least three options`);
        if (k.id !== 'term-meaning') q.options.forEach((o, i) => { if (i !== q.answer) assert.ok(!W.shares(o, key), `${k.id} seed ${s}: "${o}" shares a word with the key "${key}"`); });
        const L = q.options.map(o => o.length), mx = Math.max(...L), mn = Math.min(...L);
        n++;
        if (L[q.answer] === mx && L.filter(x => x === mx).length === 1) longest++;
        if (L[q.answer] === mn && L.filter(x => x === mn).length === 1) shortest++;
      } else answers.add(q.place);
    }
    const [fq, fa] = floors[k.id];
    assert.ok(qs.size >= fq, `${k.id}: ${qs.size} distinct questions (floor ${fq})`);
    assert.ok(answers.size >= fa, `${k.id}: ${answers.size} distinct answers (floor ${fa})`);
    if (n) {
      assert.ok(longest / n <= 0.4, `${k.id}: the key is the only longest option ${(longest / n * 100).toFixed(0)}% of the time`);
      assert.ok(shortest / n <= 0.4, `${k.id}: the key is the only shortest option ${(shortest / n * 100).toFixed(0)}% of the time`);
    }
  }
});

test('word roots: the body places name real roots and only terms about them', () => {
  const data = JSON.parse(read('anatomy-physiology/assets/tool-data/word-roots.json'));
  const parts = new Map(data.parts.map(p => [p.id, p])), terms = new Map(data.terms.map(t => [t.id, t]));
  assert.ok(data.body.length >= 25, 'at least 25 places on the body');
  for (const pl of data.body) {
    for (const r of pl.roots) assert.equal(parts.get(r)?.type, 'root', `${pl.id}: ${r} is a root`);
    for (const id of pl.terms) assert.ok(terms.get(id)?.segs.some(s => pl.roots.includes(s[1])), `${pl.id}: ${id} is built from its roots`);
  }
  // per part type, dozens to hundreds of real terms
  const per = { prefix: new Set(), root: new Set(), suffix: new Set() };
  data.terms.forEach(t => t.segs.forEach(s => { if (s[1] && parts.has(s[1])) per[parts.get(s[1]).type].add(t.id); }));
  assert.ok(per.prefix.size >= 300 && per.root.size >= 800 && per.suffix.size >= 800, JSON.stringify(Object.fromEntries(Object.entries(per).map(([k, v]) => [k, v.size]))));
});

// Review fixes M4 to M6 (2026-12-23, docs/tools-v2-reviews/anp2-review-2026-12-23.md)
test('word roots: Find it on the body accepts every place one of the term\'s roots names, and says so', () => {
  const data = JSON.parse(read('anatomy-physiology/assets/tool-data/word-roots.json'));
  const W = load('anatomy-physiology/assets/tools/word-roots-explore.js').AnpWordExplore;
  const M = W.make(data), B = M.B;
  const kind = M.KINDS.find(k => k.id === 'body-place');
  const seen = new Set();
  for (let s = 1; s <= N; s++) {
    const q = M.gen(kind, s);
    if (seen.has(q.term.id)) continue; seen.add(q.term.id);
    for (const pl of B.body) {
      const root = q.term._parts.find(id => pl.roots.includes(id));
      if (root) assert.ok(q.places.includes(pl.id), `${q.term.term}: ${B.form(root)} names ${pl.name}, so ${pl.name} is accepted`);
      else assert.ok(!q.places.includes(pl.id), `${q.term.term}: no root names ${pl.name}`);
    }
    if (q.places.length > 1) assert.ok(/Either place is right/.test(q.why), `${q.term.term}: the feedback says either place is right`);
    else assert.ok(q.text.includes(B.form(q.ask)), `${q.term.term}: the question names its root ${B.form(q.ask)}`);
    assert.ok(!/means (\w+): the \1\b/i.test(q.why), `${q.term.term}: the why does not repeat itself ("${q.why}")`);
  }
  for (const id of ['nasolacrimal', 'myocardium', 'osteoarthritis', 'gastroenterology', 'iliocostalis']) if (B.term[id]) {
    const hits = M.placesOf(B.term[id]); assert.ok(hits.length >= 2, `${id}: two places (${hits.map(h => h.pl.id)})`);
  }
  assert.ok(seen.size >= 150, `${seen.size} distinct terms asked`);
});

test('word roots: no distractor means the same as the key by the synonym groups, nor is a same-spelled part', () => {
  const data = JSON.parse(read('anatomy-physiology/assets/tool-data/word-roots.json'));
  const W = load('anatomy-physiology/assets/tools/word-roots-explore.js').AnpWordExplore;
  const M = W.make(data), B = M.B;
  // the review's pairs are synonyms by the groups
  [['upon, over', 'above'], ['above', 'above, more than normal'], ['small', 'little'], ['a condition', 'a state or quality'], ['a condition or process', 'a state or act of'],
   ['a process or condition', 'a state or quality'], ['making, origin', 'making, production'], ['producing', 'making, production'], ['stomach', 'belly'], ['in', 'within'], ['one', 'one, single']]
    .forEach(([a, b]) => assert.ok(W.shares(a, b), `"${a}" and "${b}" are one meaning`));
  const byForm = {};
  data.parts.forEach(p => { (byForm[B.form(p.id)] = byForm[B.form(p.id)] || []).push(p); });
  for (const k of M.KINDS.filter(k => /^(prefix|root|suffix)-meaning$/.test(k.id))) {
    for (let s = 1; s <= N; s++) {
      const q = M.gen(k, s), key = q.options[q.answer];
      const twins = (byForm[B.form(q.ask)] || []).filter(p => p.id !== q.ask).map(p => p.meaning);
      q.options.forEach((o, i) => {
        if (i === q.answer) return;
        assert.ok(!W.shares(o, key), `${k.id} seed ${s}: "${o}" means the same as "${key}"`);
        assert.ok(!twins.includes(o), `${k.id} seed ${s} (${q.term.term}): "${o}" is the meaning of another ${B.form(q.ask)}`);
      });
    }
  }
});

test('word roots: synonym terms never sit in each other\'s options', () => {
  const data = JSON.parse(read('anatomy-physiology/assets/tool-data/word-roots.json'));
  const W = load('anatomy-physiology/assets/tools/word-roots-explore.js').AnpWordExplore;
  const M = W.make(data), B = M.B;
  const byMeaning = new Map(data.terms.map(t => [t.meaning, t]));
  const pairs = [['tetraplegia', 'quadriplegia'], ['unipolar', 'pseudounipolar'], ['hemolysis', 'hemolytic'], ['osteogenesis', 'ossification'], ['autorhythmic', 'autorhythmicity']];
  pairs.forEach(([a, b]) => { if (B.term[a] && B.term[b]) assert.ok(W.synTerms(B.term[a], B.term[b]), `${a} and ${b} are synonyms`); });
  const kind = M.KINDS.find(k => k.id === 'term-meaning');
  for (const [a, b] of pairs) for (const [x, y] of [[a, b], [b, a]]) if (B.term[x] && B.term[y]) {
    for (let s = 1; s <= 300; s++) { const q = M.gen(kind, s, B.term[x]); assert.ok(!q.options.includes(B.term[y].meaning), `${x}: ${y}'s meaning is not an option`); }
  }
  for (let s = 1; s <= 20000; s++) {
    const q = M.gen(kind, s);
    q.options.forEach((o, i) => { if (i !== q.answer) { const d = byMeaning.get(o); assert.ok(!d || !W.synTerms(q.term, d), `seed ${s}: ${q.term.term} with its synonym ${d && d.term}`); } });
  }
});

// Recheck (2026-12-23): every distractor a part question can ever draw, for every part (the whole pool, not seeds)
test('word roots: no part\'s distractor pool holds a synonym of its meaning', () => {
  const data = JSON.parse(read('anatomy-physiology/assets/tool-data/word-roots.json'));
  const W = load('anatomy-physiology/assets/tools/word-roots-explore.js').AnpWordExplore;
  const M = W.make(data), B = M.B;
  // the recheck's pairs, by part id (key part, distractor part), checked independently of the groups
  const PAIRS = [['-oid', '-form'], ['-oid', '-ate'], ['bil/i', 'chol/e'], ['neur/o', 'nerv/o'], ['sacchar/o', 'gluc/o'], ['sucr/o', 'gluc/o'], ['atri/o', 'vestibul/o'],
    ['synapt/o', 'junct/o'], ['synapt/o', 'zyg/o'], ['mol/o', 'myl/o'], ['fibr/o', 'fil/i'], ['fibr/o', 'mit/o'], ['phas/o', 'phen/o'], ['ur/o', 'mictur/o'], ['dipl/o', 'gemin/o'],
    ['dipl/o', 'didym/o'], ['orchid/o', 'didym/o'], ['recept/o', 'cept/o'], ['regul/o', 'modul/o'], ['regul/o', 'nom/o'], ['lip/o', 'seb/o'], ['adip/o', 'seb/o'],
    ['lat/o', 'dilat/o'], ['cnem/o', 'tibi/o'], ['epi-', 'supra-'], ['-ole', '-ellum'], ['-ia', '-ity'], ['gastr/o', 'gastr/o-belly']];
  for (const id of M.asked()) {
    const key = B.parts[id].meaning, cand = M.candidates(id);
    assert.ok(cand.length >= 3, `${id}: only ${cand.length} distractors left`);
    for (const c of cand) assert.ok(!W.shares(c, key), `${id} "${key}": distractor "${c}" shares a content word or a synonym group`);
    for (const [a, b] of PAIRS) for (const [x, y] of [[a, b], [b, a]]) if (x === id && B.parts[y] && B.type(y) === B.type(x)) assert.ok(!cand.includes(B.parts[y].meaning), `${x} "${key}": "${B.parts[y].meaning}" (${y}) is a synonym`);
  }
  if (B.term.subcutaneous && B.term.hypodermic) assert.ok(W.synTerms(B.term.subcutaneous, B.term.hypodermic), 'subcutaneous and hypodermic are synonyms');
});
