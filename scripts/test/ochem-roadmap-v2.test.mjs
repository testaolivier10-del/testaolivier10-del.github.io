/* The Reagent Roadmap and the Synthesis Trainer, tools v2 (docs/tools-v2-ochem-reagent-roadmap-brief.md,
   docs/tools-v2-ochem-synthesis-brief.md).

   Both tools decide nothing themselves: every road, every product and every verdict comes from the graph in
   reagent-roadmap-data.js through the engines, which scripts/test/tool-content.test.mjs,
   scripts/test/ochem-tools-upgrade.test.mjs and scripts/test/synthesis-trainer.test.mjs already hold to known
   chemistry. What these tests add is what tools v2 asks of PRACTICE: that each kind has a pool deep enough that
   it never runs out, that every question in it is fair (exactly one right answer, the wrong ones told what they
   really give), that the key cannot be spotted by the length of the answer, and that nothing a student is shown
   is a group name where a real molecule was promised. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function fakeEl(){
  const el = {
    innerHTML: '', textContent: '', value: '', hidden: false, style: {}, dataset: {}, firstChild: null, lastChild: null,
    classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
    setAttribute(){}, getAttribute(){ return null; }, addEventListener(){}, appendChild(){}, insertBefore(){},
    focus(){}, click(){}, closest(){ return null; }, remove(){},
    getBoundingClientRect(){ return { width: 600, height: 300, left: 0, top: 0 }; },
    querySelector(){ return fakeEl(); }, querySelectorAll(){ return []; },
  };
  return el;
}
function load(...paths){
  const s = { console, Math, Object, Array, JSON, String, Number, Boolean, Set, Map, Date, isNaN, parseInt, parseFloat, Infinity,
    URLSearchParams, setTimeout(){}, clearTimeout(){}, requestAnimationFrame(){ return 0; }, cancelAnimationFrame(){},
    location: { href: 'http://x/', pathname: '/', search: '' }, history: { replaceState(){} },
    localStorage: { getItem: () => null, setItem(){}, removeItem(){} },
    matchMedia: () => ({ matches: false }) };
  s.document = { readyState: 'complete', addEventListener(){}, getElementById: () => fakeEl(),
    querySelector: () => fakeEl(), querySelectorAll: () => [], createElement: () => fakeEl(), body: fakeEl() };
  s.window = s; s.globalThis = s;
  vm.createContext(s);
  for(const p of paths) vm.runInContext(readFileSync(p, 'utf8'), s, { filename: p });
  return s;
}
const CORE = ['ochem/assets/curriculum.js', 'ochem/assets/molecules.js', 'ochem/assets/chem-core.js', 'ochem/assets/mol3d.js',
  'ochem/assets/mol-builder.js', 'ochem/assets/tools/reagent-roadmap-data.js', 'ochem/assets/tools/synthesis-data.js',
  'ochem/assets/tools/reagent-roadmap.js'];
const S = load(...CORE);
const D = S.OchemRoadmap, R = S.OchemRoadmapEngine, PL = S.OchemRoadmapPools;
const SY = load(...CORE, 'ochem/assets/tools/synthesis.js');
const E = SY.OchemSynthesisEngine, SD = SY.OchemSynthesisData;

/* ---------------------------------------------------------------- the roadmap's four practice kinds */

test('roadmap: every kind has a pool deep enough that practice does not run out', () => {
  // the floors the brief states; well under them a kind is a menu, not practice
  const floors = { plan: 200, rx: 100, prod: 100, way: 40 };
  assert.ok(PL.plans().length >= floors.plan, `Plan a route: ${PL.plans().length} routes`);
  for(const kind of ['rx', 'prod', 'way']){
    assert.ok(PL.pool(kind).length >= floors[kind], `${kind}: ${PL.pool(kind).length} problems`);
  }
});

test('roadmap: the answers are many, so a student is not learning a short list', () => {
  const floors = { rx: 30, prod: 50, way: 25 };
  for(const kind of ['rx', 'prod', 'way']){
    const answers = new Set();
    for(const spec of PL.pool(kind)){
      const q = PL.make(kind, spec);
      answers.add(q.options.find(o => o.right).text);
    }
    assert.ok(answers.size >= floors[kind], `${kind}: only ${answers.size} different right answers`);
  }
});

test('roadmap: Plan a route only offers routes that exist, 2 to 5 steps, keeping the skeleton', () => {
  for(const p of PL.plans()){
    const r = R.routes(p.from, p.to, { skeleton: true });
    assert.ok(r.shortest.length, `${p.from} to ${p.to}: no route`);
    assert.equal(r.length, p.len, `${p.from} to ${p.to}: ${r.length} steps, pool says ${p.len}`);
    assert.ok(r.length >= 2 && r.length <= 5, `${p.from} to ${p.to}: ${r.length} steps`);
  }
});

test('roadmap: every question has exactly one right answer, and no option is offered twice', () => {
  for(const kind of ['rx', 'prod', 'way']){
    for(const spec of PL.pool(kind)){
      const q = PL.make(kind, spec);
      const right = q.options.filter(o => o.right);
      assert.equal(right.length, 1, `${kind} ${q.id}: ${right.length} right answers`);
      // a regio or stereo call is a choice between two real products; the other kinds offer three or four
      assert.ok(q.options.length >= (kind === 'way' ? 2 : 3), `${kind} ${q.id}: only ${q.options.length} options`);
      const texts = q.options.map(o => o.text);
      assert.equal(new Set(texts).size, texts.length, `${kind} ${q.id}: an option is repeated (${texts.join(' | ')})`);
    }
  }
});

test('roadmap: a wrong reagent is never also right (nothing it shares a reagent with makes the key)', () => {
  for(const spec of PL.pool('rx')){
    const q = PL.make('rx', spec);
    const key = q.step.e;
    for(const o of q.options.filter(x => !x.right)){
      const e = D.edge(o.id);
      assert.ok(e, `${q.id}: option ${o.id} is not a reaction`);
      assert.notEqual(o.gives, q.step.prod.name, `${q.id}: "${o.text}" also gives ${o.gives}`);
      assert.ok(!e.keys.some(k => key.keys.includes(k)), `${q.id}: "${o.text}" shares a reagent with the key`);
    }
  }
});

test('roadmap: every wrong option says what it really gives, and that molecule is the family\'s own', () => {
  for(const kind of ['rx', 'prod', 'way']){
    for(const spec of PL.pool(kind)){
      const q = PL.make(kind, spec);
      for(const o of q.options.filter(x => !x.right)){
        const told = kind === 'rx' ? o.gives : o.text;
        assert.ok(told && !/^an? /.test(told), `${kind} ${q.id}: a wrong option gives "${told}"`);
        assert.ok(o.why, `${kind} ${q.id}: a wrong option has no reaction name`);
      }
    }
  }
});

test('roadmap: the key is the only longest or only shortest option well under half the time', () => {
  for(const kind of ['rx', 'prod', 'way']){
    let stands = 0, n = 0;
    for(const spec of PL.pool(kind)){
      const q = PL.make(kind, spec);
      const lens = q.options.map(o => (o.text || '').length), r = (q.options.find(o => o.right).text || '').length;
      const mx = Math.max(...lens), mn = Math.min(...lens);
      if((r === mx && lens.filter(l => l === mx).length === 1) || (r === mn && lens.filter(l => l === mn).length === 1)) stands++;
      n++;
    }
    assert.ok(stands / n <= 0.4, `${kind}: the key stands out by its length in ${(100 * stands / n).toFixed(0)}% of problems`);
  }
});

test('roadmap: the molecule in a question is a real named molecule, and the product is the one the graph makes', () => {
  for(const kind of ['rx', 'prod', 'way']){
    for(const spec of PL.pool(kind)){
      const q = PL.make(kind, spec), st = q.step;
      assert.ok(st.mol.f, `${kind} ${q.id}: the starting molecule is not drawable`);
      assert.ok(!st.mol.generic && !/^an? /.test(st.mol.name), `${kind} ${q.id}: start "${st.mol.name}"`);
      assert.ok(!st.prod.generic, `${kind} ${q.id}: the product is a group, not a molecule`);
      // the product is what the family says this group is, once the reaction's patterns are applied
      const ns = R.through(st.e, st.set);
      assert.ok(ns.length, `${kind} ${q.id}: ${st.e.id} cannot act on ${st.mol.name}`);
      const want = PL.inFam(st.fam, st.e.to, ns, st.e, st.set);
      assert.equal(st.prod.name, want.name, `${kind} ${q.id}: product ${st.prod.name} but the family says ${want.name}`);
    }
  }
});

test('roadmap: Which way does it go? always turns on a regiochemistry or stereochemistry rule', () => {
  for(const spec of PL.pool('way')){
    const q = PL.make('way', spec), e = q.step.e;
    const rivals = q.options.filter(o => !o.right).map(o => D.edge(o.id)).filter(Boolean);
    const rule = e.regio || e.stereo || e.spec || rivals.some(d => d.regio || d.stereo || d.spec);
    assert.ok(rule, `${q.id}: no regio or stereo rule decides it`);
    // at least one rival lands at the same oxidation level: that is the regio or stereo partner, the one the
    // rule really decides between (a third option may sit elsewhere, so the key is not the odd one out by length)
    const band = D.node(e.to).band;
    assert.ok(rivals.some(d => D.node(d.to).band === band), `${q.id}: no rival at the same oxidation level`);
  }
});

test('roadmap: the help sheet counts what the tool really holds', () => {
  const src = readFileSync('ochem/assets/tools/reagent-roadmap.js', 'utf8');
  assert.match(src, /D\.NODES\.length[^\n]*groups[^\n]*D\.EDGES\.length[^\n]*reactions/,
    'the "What the tool knows" line should count the data, never a written number');
});

/* ---------------------------------------------------------------- the trainer's pools */

test('synthesis: the generated pool covers every skeleton and does not run out', () => {
  const pool = E.genPool();
  assert.ok(pool.length >= 500, `${pool.length} generated problems`);
  const fams = new Set(pool.map(p => p.fam));
  assert.ok(fams.size >= 7, `only ${fams.size} skeletons`);
  const byLen = {};
  for(const p of pool) byLen[p.steps] = (byLen[p.steps] || 0) + 1;
  for(const n of [2, 3, 4]) assert.ok(byLen[n] >= 50, `only ${byLen[n] || 0} problems of ${n} steps`);
});

test('synthesis: every generated problem is solvable, and its start and target are real drawn molecules', () => {
  for(const spec of E.genPool()){
    const P = E.genProblem(spec);
    assert.ok(P, `${spec.fam} ${spec.a}->${spec.b}: cannot be prepared`);
    const d = E.dist(P, P.start);
    assert.equal(d, spec.steps, `${P.id}: ${d} steps, pool says ${spec.steps}`);
    assert.ok(d >= 2 && d <= 5, `${P.id}: ${d} steps`);
    assert.ok(!P.start.mol.generic && !P.targetMol.m.generic, `${P.id}: a group where a molecule was promised`);
    assert.ok(P.start.mol.f || P.start.mol.text, `${P.id}: the start cannot be drawn`);
    const route = E.shortest(P, P.start);
    assert.equal(route.length, d, `${P.id}: the walk and the distance disagree`);
    assert.ok(E.isGoal(P, route[route.length - 1].next), `${P.id}: the shortest route does not arrive`);
  }
});

test('synthesis: Which order? only asks where the order really matters, and knows what the other way gives', () => {
  const pool = E.orderPool();
  assert.ok(pool.length >= 100, `${pool.length} order problems`);
  const firsts = new Set();
  for(const spec of pool){
    const q = E.orderProblem(spec);
    assert.ok(q, `${spec.fam}: no order problem`);
    assert.notEqual(q.first.e.id, q.second.e.id, 'the two steps are the same reaction');
    // the right order works
    const a = E.apply(q.P, q.P.start, q.first.e);
    assert.equal(a.kind, 'ok', `${q.P.id}: the first step does not apply`);
    assert.equal(E.dist(q.P, a.next), 1, `${q.P.id}: the first step does not leave one step to go`);
    // the other order does not
    const b = E.apply(q.P, q.P.start, q.second.e);
    assert.ok(b.kind !== 'ok' || E.dist(q.P, b.next) !== 1, `${q.P.id}: both orders work`);
    if(b.kind !== 'ok') assert.ok(q.why && q.why.length > 8, `${q.P.id}: no reason for the wrong order`);
    firsts.add(q.first.e.id);
  }
  assert.ok(firsts.size >= 20, `only ${firsts.size} different first steps`);
});

test('synthesis: the bench offers only moves the engine allows, and draws the molecule it really makes', () => {
  // the bench is free play on one skeleton: walk every family three steps deep, by the first move each time
  const fams = Object.keys(SD.FAMILIES);
  let walked = 0;
  for(const id of fams){
    const fam = SD.FAMILIES[id];
    const start = fam.mols.find(m => m.f && !m.via && !m.after);
    if(!start) continue;
    const P = E.prepare({ id: 'bench~' + id, fam, start: { g: start.g, p: start.p }, target: { g: start.g, p: start.p } });
    let s = P.start;
    for(let i = 0; i < 3; i++){
      const moves = E.movesFrom(P, s);
      for(const m of moves){
        assert.ok(!m.next.mol.generic, `${id}: ${m.e.id} offers a group, not a molecule`);
        assert.equal(E.apply(P, s, m.e).kind, 'ok', `${id}: ${m.e.id} is offered but does not apply`);
      }
      if(!moves.length) break;
      s = moves[0].next;
      walked++;
    }
  }
  assert.ok(walked >= 20, `only ${walked} bench steps walked`);
});
