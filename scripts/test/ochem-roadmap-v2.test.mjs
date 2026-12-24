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
  'ochem/assets/tools/reagent-roadmap-examples.js', 'ochem/assets/tools/reagent-roadmap.js'];
const S = load(...CORE);
const D = S.OchemRoadmap, R = S.OchemRoadmapEngine, PL = S.OchemRoadmapPools;
const SY = load(...CORE, 'ochem/assets/tools/synthesis-order.js', 'ochem/assets/tools/synthesis.js');
const E = SY.OchemSynthesisEngine, SD = SY.OchemSynthesisData;
const B = S.OchemBuilder, WAY = S.OchemRoadmapWay, ROADS = S.OchemRoadmapRoads;

/* Every structure in this file is built the way the tools build it, and counted: a drawn product that is not
   the real product of its start is the error the ochem3 review found (docs/tools-v2-reviews/ochem3-review-2026-12-23.md). */
function built(f){
  const r = typeof f === 'string' ? B.parse(f) : B.parseRing(f);
  return r && r.st ? r.st : null;
}
function carbons(f){
  const st = built(f);
  assert.ok(st, `cannot draw ${JSON.stringify(f)}`);
  return Object.keys(st.atoms).filter(k => st.atoms[k].el === 'C').length;
}
function famMol(fam, name){ return fam.mols.find(m => m.name === name) || null; }

/* ---------------------------------------------------------------- the roadmap's four practice kinds */

test('roadmap: every kind has a pool deep enough that practice does not run out', () => {
  // the floors the brief states; well under them a kind is a menu, not practice
  // way is now a written list of real regio and stereo calls (review ochem3, should fix 1): 50 at least
  const floors = { plan: 200, rx: 100, prod: 100, way: 50 };
  assert.ok(PL.plans().length >= floors.plan, `Plan a route: ${PL.plans().length} routes`);
  for(const kind of ['rx', 'prod', 'way']){
    assert.ok(PL.pool(kind).length >= floors[kind], `${kind}: ${PL.pool(kind).length} problems`);
  }
});

test('roadmap: the answers are many, so a student is not learning a short list', () => {
  const floors = { rx: 30, prod: 50, way: 40 };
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
        // a reaction that makes it, or (in a regio/stereo call) a sentence saying why nothing in the course does
        assert.ok(o.why || o.note, `${kind} ${q.id}: a wrong option is not told what it really is`);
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
  for(const kind of ['rx', 'prod']){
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
      // and the start really can take this road: its own substitution pattern passes the road's `needs`
      if(st.e.needs) assert.ok(R.through(st.e, st.set).length, `${kind} ${q.id}: ${st.mol.name} cannot take ${st.e.id}`);
    }
  }
});

/* ---------------------------------------------------------------- Which way does it go? (review ochem3, should fix 1) */

test('roadmap: Which way does it go? is a regio or stereo call, every option a real molecule of the right size', () => {
  const kinds = {};
  for(const spec of PL.pool('way')){
    const q = PL.make('way', spec), e = q.step.e;
    assert.ok(e.regio || e.stereo, `${q.id}: no regio or stereo rule on the reagent`);
    assert.ok(q.rule && q.rule.length > 20, `${q.id}: no rule sentence`);
    const start = q.step.mol;
    assert.ok(start.f || start.text, `${q.id}: the start cannot be shown`);
    const names = new Set();
    for(const o of q.options){
      assert.ok(o.mol.f || o.mol.text, `${q.id}: option "${o.text}" cannot be shown`);
      assert.ok(!names.has(o.text), `${q.id}: "${o.text}" is offered twice`);
      names.add(o.text);
      // an isomer question: every option has the carbon count the reagent leaves (addition, elimination,
      // substitution and ring opening here never change it, and the aromatic ones add nothing)
      if(o.mol.f && start.f) assert.equal(carbons(o.mol.f), carbons(q.options.find(x => x.right).mol.f),
        `${q.id}: "${o.text}" is not an isomer of the key`);
      if(!o.right) assert.ok(o.from || o.note, `${q.id}: "${o.text}" is not told what it really is`);
    }
    assert.ok(q.options.length >= 2, `${q.id}: one option`);
    kinds[q.id.replace(/^wy:/, '').split('-')[0]] = (kinds[q.id.replace(/^wy:/, '').split('-')[0]] || 0) + 1;
  }
  // and every family of call the brief promises is really in the pool
  for(const k of ['mk', 'yn', 'ct', 'sa', 'mr', 'sn', 'zh', 'ep', 'rb', 'ar'])
    assert.ok(kinds[k] >= 2, `only ${kinds[k] || 0} problems of the "${k}" kind`);
  assert.ok((kinds.mr || 0) >= 8, 'syn against anti on a chain (meso against racemic) is thin');
  assert.ok((kinds.sn || 0) >= 6, 'Sₙ2 inversion against Sₙ1 racemization is thin');
});

test('roadmap: every reaction drawn on a road is the real product of a start that can take it', () => {
  let table = 0, drawn = 0;
  for(const e of D.EDGES){
    if(e.from === e.to) continue;
    const x = PL.roadEx(e);
    assert.ok(!x.start.generic, `${e.id}: no molecule to draw it on`);
    assert.ok(!x.prod.generic, `${e.id}: the product is a group, not a molecule`);
    // the start is drawn, unless the course itself writes that group as text (an epoxide, a diazonium salt)
    assert.ok(x.start.f || x.start.text, `${e.id}: the start cannot be shown`);
    if(x.start.f) drawn++; else assert.match(e.from, /^(epoxide|diazonium)$/, `${e.id}: ${x.start.name} is text, not a drawing`);
    assert.ok(x.prod.f || x.prod.text, `${e.id}: the product cannot be shown`);
    // the start's own pattern passes the road
    const set = x.start.p ? [x.start.p] : R.patternsOf(e.from);
    assert.ok(R.through(e, set).length, `${e.id}: ${x.start.name} does not meet its needs`);
    if(x.table){
      table++;
      // the carbon count of a road from the table adds up: start + what the reagent brings = product(s) + what leaves
      const row = ROADS[e.id] ? ROADS[e.id][0] : null;
      if(row && x.start.f && x.prod.f){
        const made = carbons(x.prod.f) * (x.prod.two ? 2 : 1) + (x.prod.f2 ? carbons(x.prod.f2) : 0);
        assert.equal(carbons(x.start.f) + (row.rc || 0), made + (row.lost || 0),
          `${e.id}: ${x.start.name} + ${row.rc || 0} C gives ${x.prod.name}`);
      }
    } else {
      // not from the table: the family's own answer, which the graph's patterns decide
      const want = PL.inFam(x.fam, e.to, R.through(e, set), e, set);
      assert.equal(x.prod.name, want.name, `${e.id}: draws ${x.prod.name}, the family says ${want.name}`);
      assert.ok(!e.cc && !e.final, `${e.id}: a C–C or join road must come from the table`);
    }
  }
  assert.ok(table >= 50, `only ${table} roads are drawn from the table`);
  assert.ok(drawn >= D.EDGES.length - 12, `${D.EDGES.length - drawn} roads have no drawn start`);
});

test('roadmap: a route walks on one real molecule, and every intermediate is what that step really gives', () => {
  let walked = 0, full = 0, pairs = 0;
  for(const skeleton of [true, false]){
    for(const a of D.NODES) for(const b of D.NODES){
      if(a.id === b.id) continue;
      const res = R.routes(a.id, b.id, { skeleton });
      if(!res.shortest.length) continue;
      pairs++;
      for(const r of res.shortest.slice(0, 40)){
        const w = PL.routeMols(r);
        assert.equal(w.mols.length, r.nodes.length, `${a.id}>${b.id}: the walk is not as long as the route`);
        if(w.full) full++;
        walked++;
        let cur = { fam: w.fam, m: w.mols[0], set: w.mols[0].p ? [w.mols[0].p] : R.patternsOf(r.nodes[0]) };
        for(let i = 0; i < w.edges.length; i++){
          const want = w.mols[i + 1];
          assert.equal(want.g || r.nodes[i + 1], r.nodes[i + 1], `${a.id}>${b.id}: step ${i + 1} lands at the wrong group`);
          if(want.generic){ cur = null; }
          if(!cur) continue;
          // the engine's own answer for this molecule and this step
          const got = PL.stepMol(cur.fam, cur.m, cur.set, w.edges[i]);
          assert.ok(got, `${a.id}>${b.id}: step ${i + 1} (${w.edges[i].id}) cannot act on ${cur.m.name}`);
          assert.equal(want.name, got.m.name, `${a.id}>${b.id}: step ${i + 1} draws ${want.name}, the engine says ${got.m.name}`);
          cur = { fam: got.fam, m: got.m, set: got.set };
        }
      }
    }
  }
  assert.ok(walked > 1000, `only ${walked} routes walked`);
  // most routes are walked all the way on one molecule; the rest name their groups (no family has a molecule
  // at every group of them: a 2° halide and a 3° halide are not the same skeleton)
  assert.ok(full / walked >= 0.6, `only ${(100 * full / walked).toFixed(0)}% of routes walk on a real molecule`);
});

/* ---------------------------------------------------------------- amides, mixtures (review ochem3, M3, M5, M7) */

test('both tools: acylating an amine gives the N-substituted amide, never the 1° amide of that acid', () => {
  /* A step that fastens a second molecule on makes only a molecule its family entry names for it: so no family
     answers "propanamide" for propan-1-amine + CH₃COCl. The roads table has the real product. */
  for(const id of Object.keys(SD.FAMILIES)){
    const fam = SD.FAMILIES[id];
    for(const e of D.EDGES){
      if(!e.final) continue;
      for(const m of fam.mols){
        if(m.g !== e.from) continue;
        const set = m.p ? [m.p] : R.patternsOf(m.g);
        const p = PL.famLookup(fam, e.to, R.through(e, set), e, set);
        if(!p) continue;
        assert.ok((p.join || p.via || []).some(v => v === e.id || v === E.base(e.id)),
          `${id}: ${e.id} on ${m.name} answers ${p.name}, which no entry names for it`);
      }
    }
  }
  // and the road itself draws the N-substituted amide
  const x = PL.roadEx(D.edge('amn-acyl'));
  assert.match(x.prod.name, /^N-/, `amn-acyl draws ${x.prod.name}`);
  assert.equal(carbons(x.prod.f), carbons(x.start.f) + 2, 'the acetyl group brings two carbons');
  // acylation is written as NH₃ first, so the amide a family draws really is RCONH₂
  for(const id of ['acl-amide', 'est-amide', 'ald-redam', 'ket-redam'])
    assert.match(D.edge(id).rx[0], /^NH₃/, `${id} should lead with NH₃, since the product drawn is the 1° one`);
});

test('both tools: only a 1° amide is dehydrated to a nitrile, in any route either tool walks', () => {
  const sub = /^N-|anilide/;
  for(const e of D.EDGES){
    if(E.base(e.id) !== 'amd-dehydrate') continue;
    assert.match(e.sub || '', /1° amide/, 'the road should say it needs a 1° amide');
    const x = PL.roadEx(e);
    assert.ok(!sub.test(x.start.name), `amd-dehydrate is drawn on ${x.start.name}`);
  }
  // every route of the map, and every generated synthesis problem, keeps to that
  for(const skeleton of [true, false]){
    for(const a of D.NODES) for(const b of D.NODES){
      if(a.id === b.id) continue;
      const res = R.routes(a.id, b.id, { skeleton });
      for(const r of res.shortest.slice(0, 20)){
        const w = PL.routeMols(r);
        w.edges.forEach((e, i) => {
          if(E.base(e.id) !== 'amd-dehydrate') return;
          assert.ok(!sub.test(w.mols[i].name), `${a.id}>${b.id}: dehydrates ${w.mols[i].name}`);
        });
      }
    }
  }
  for(const spec of E.genPool()){
    const P = E.genProblem(spec), route = E.shortest(P, P.start) || [];
    let cur = P.start;
    for(const m of route){
      if(E.base(m.e.id) === 'amd-dehydrate') assert.ok(!sub.test(cur.mol.name), `${P.id}: dehydrates ${cur.mol.name}`);
      cur = m.next;
    }
  }
});

test('both tools: where a name says two molecules, two molecules are drawn', () => {
  let mixes = 0;
  // every family molecule whose name is a mixture or a pair carries a second structure
  for(const id of Object.keys(SD.FAMILIES)) for(const m of SD.FAMILIES[id].mols){
    if(!/ and |mixture/.test(m.name)) continue;
    mixes++;
    assert.ok(m.f && m.f2, `${id}: "${m.name}" draws ${m.f2 ? 'two' : 'one'} structure`);
    assert.ok(SY.OchemSynthesisEngine.structSvg(m, m.name).includes('sy-mix'), `${id}: "${m.name}" is not drawn as two`);
  }
  assert.ok(mixes >= 1, 'no mixture in the families (the C5yne ketone should be one)');
  // and so does every product of a road
  for(const e of D.EDGES){
    const x = PL.roadEx(e);
    if(!/ and |mixture|two molecules/.test(x.prod.name)) continue;
    mixes++;
    assert.ok(x.prod.f2 || x.prod.two, `${e.id}: "${x.prod.name}" draws one structure`);
    assert.ok(PL.molHtml(x.prod).includes('rr-mix'), `${e.id}: "${x.prod.name}" is not drawn as two`);
  }
  // the ozonolysis roads are the ones this is really about
  for(const id of ['ene-o3-ald', 'ene-o3-acid']){
    const x = PL.roadEx(D.edge(id));
    assert.ok(x.prod.two, `${id}: ${x.prod.name} should be two molecules of the same thing`);
    assert.equal(carbons(x.prod.f) * 2, carbons(PL.roadEx(D.edge(id)).start.f), `${id}: the two halves do not add up`);
  }
  assert.ok(mixes >= 6, `only ${mixes} names that say two molecules`);
});

/* ---------------------------------------------------------------- the chemistry recheck (ochem3, 2026-12-23) */

const VAL = { C: 4, N: 3, O: 2, S: 6, Br: 1, Cl: 1, I: 1, F: 1, H: 1, P: 5 };
function overValent(f){
  const st = built(f);
  if(!st) return 'does not draw';
  const sum = {};
  st.bonds.forEach(b => { sum[b.a] = (sum[b.a] || 0) + b.order; sum[b.b] = (sum[b.b] || 0) + b.order; });
  for(const k of Object.keys(st.atoms)){
    const a = st.atoms[k];
    if(!a.el || a.group || VAL[a.el] === undefined) continue;
    const h = a.hFixed !== undefined ? a.hFixed : (a.hExplicit || 0);
    if((sum[k] || 0) + h > VAL[a.el] + Math.abs(a.charge || 0)) return a.el + ' with ' + ((sum[k] || 0) + h) + ' bonds';
  }
  return null;
}

test('both tools: no drawn formula breaks a valence rule', () => {
  // the check itself: the tert-butyl methyl ether the recheck found, written the way the builder misreads it
  assert.ok(overValent('(CH3)3COCH3'), 'the valence check should catch (CH3)3COCH3');
  const fs = [];
  const take = (m, where) => { if(!m) return; if(m.f) fs.push([m.f, where + ': ' + m.name]); if(m.f2) fs.push([m.f2, where + ': ' + m.name]); };
  for(const id of Object.keys(SD.FAMILIES)) SD.FAMILIES[id].mols.forEach(m => take(m, id));
  for(const id of Object.keys(ROADS)) ROADS[id].forEach(x => { if(!x.s.fam) take(x.s, id); take(x.p, id); });
  for(const it of WAY.items){
    const w = x => typeof x === 'string' ? WAY.mol(x) : x;
    take(w(it.s), it.id); take(w(it.key), it.id); it.rivals.forEach(r => take(w(r[0]), it.id));
  }
  for(const p of SY.OchemSynthesisOrder) ['start', 'target', 'mid', 'wmid', 'wend'].forEach(k => take(p[k], p.id));
  assert.ok(fs.length > 800, `only ${fs.length} formulas checked`);
  const bad = fs.map(([f, w]) => [overValent(f), w]).filter(x => x[0]);
  assert.equal(bad.length, 0, bad.map(x => x[1] + ' (' + x[0] + ')').join('; '));
});

test('roadmap: a route never shows a real molecule followed by a step it cannot take', () => {
  for(const skeleton of [true, false]){
    for(const a of D.NODES) for(const b of D.NODES){
      if(a.id === b.id) continue;
      for(const r of R.routes(a.id, b.id, { skeleton }).shortest.slice(0, 40)){
        const w = PL.routeMols(r), gen = w.mols.map(m => !!m.generic);
        // either every molecule is real (the walk went all the way) or every one is named by its group
        assert.ok(gen.every(x => x) || gen.every(x => !x),
          `${a.id}>${b.id}: ${w.mols.map(m => m.name).join(' -> ')}`);
        assert.equal(w.full, !gen[0], `${a.id}>${b.id}: the walk says full=${w.full}`);
      }
    }
  }
});

test('roadmap: a rival is never told "no reagent gives it" when a reagent of the course does', () => {
  const NONE = /^No reagent in this course gives it/;
  // what each start molecule is shown to make anywhere in the list: if a reagent makes it there, it makes it
  const made = {};
  for(const spec of PL.pool('way')){
    const q = PL.make('way', spec), s = q.step.mol.name;
    (made[s] = made[s] || new Set()).add(q.step.prod.name);
    q.options.filter(o => !o.right && o.from).forEach(o => made[s].add(o.text));
  }
  for(const spec of PL.pool('way')){
    const q = PL.make('way', spec), s = q.step.mol.name, rxId = WAY.items[spec.w].rx;
    for(const o of q.options.filter(x => !x.right)){
      if(o.from || !NONE.test(o.note)) continue;
      assert.ok(!made[s].has(o.text), `${q.id}: "${o.text}" is said to come from no reagent, but one makes it from ${s}`);
    }
    // the two regio partners the recheck named: Markovnikov HX against HBr, ROOR, and a small base against a bulky one
    if(/^hx3?$/.test(rxId)) q.options.filter(o => !o.right).forEach(o =>
      assert.ok(o.from, `${q.id}: "${o.text}" is the radical (ROOR) product and should say so`));
    if(rxId === 'eto') q.options.filter(o => !o.right).forEach(o =>
      assert.ok(o.from, `${q.id}: "${o.text}" is what KOC(CH₃)₃ shifts toward and should say so`));
  }
});

test('both tools: no SNAr on a ring without an electron-withdrawing group', () => {
  const snar = D.edge('arx-snar');
  assert.equal(R.through(snar, ['ar']).length, 0, 'SNAr should not take a bare aryl halide');
  assert.ok(R.through(snar, ['ewg']).length, 'SNAr should take a nitro-activated aryl halide');
  for(const e of D.EDGES) if(e.to === 'aryl-halide')
    assert.ok(!R.through(e, R.patternsOf(e.from)).includes('ewg'), `${e.id} makes an aryl halide SNAr could take`);
  assert.match(PL.roadEx(snar).start.name, /nitro/, 'the SNAr road is drawn on a ring with no NO₂');
  // the routes from the plain ring go through the diazonium salt
  for(const to of ['phenol', 'ether']){
    const r = R.routes('arene', to, { skeleton: true });
    assert.ok(r.shortest.length, `no route from benzene to ${to}`);
    for(const x of r.shortest) assert.ok(!x.hops.some(h => h.some(e => e.id === 'arx-snar')), `arene>${to} goes through SNAr`);
    assert.equal(r.shortest[0].hops.map(h => h[0].id).slice(0, 4).join(','), 'ar-nitrate,nitro-reduce,anl-diazotize,dz-oh',
      `arene>${to} is keyed ${r.shortest[0].hops.map(h => h[0].id).join(', ')}`);
  }
  // and no Synthesis Trainer bench or problem offers it on bromobenzene
  const P = E.prepare({ id: 'x', fam: SD.FAMILIES.benz, start: { g: 'aryl-halide' }, target: { g: 'phenol' } });
  assert.notEqual(E.apply(P, P.start, snar).kind, 'ok', 'the trainer lets bromobenzene do SNAr');
});

test('synthesis: no bench opens on a molecule nothing works on', () => {
  for(const id of Object.keys(SD.FAMILIES)){
    const P = E.benchOf(id);
    if(!P) continue;
    assert.ok(E.movesFrom(P, P.start).length > 0, `${id}: the bench opens on ${P.start.mol.name} with an empty shelf`);
  }
  assert.equal(E.benchOf('C5yne').start.mol.name, 'pent-2-yne');
  assert.equal(E.benchOf('C6yne').start.mol.name, 'hex-3-yne');
});

test('roadmap: the amine reagent leads with NH₃ on the map pill too', () => {
  for(const id of ['acl-amide', 'est-amide', 'ald-redam', 'ket-redam']){
    const e = D.edge(id), names = e.keys.map(k => D.reagent(k).name).join(', ');
    assert.match(names, /NH₃/, `${id}: the pill reads "${names}"`);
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

test('synthesis: Which order? is a real ordering problem, both orders possible and only one right', () => {
  const pool = E.orderPool();
  assert.ok(pool.length >= 100, `${pool.length} order problems`);
  const firsts = new Set(), ids = new Set();
  for(const spec of pool){
    const q = E.orderProblem(spec);
    assert.ok(q, `${spec.id}: no order problem`);
    assert.ok(!ids.has(q.id), `${q.id}: twice in the pool`);
    ids.add(q.id);
    // both reagents are real steps, and they are different reagents
    assert.notEqual(E.rxText(q.first.e), E.rxText(q.second.e), `${q.id}: the two steps are the same reagent`);
    assert.ok(q.why && q.why.length > 40, `${q.id}: no reason the order matters`);
    // four molecules, all drawn, all on the same carbon skeleton as the start plus what the reagents add
    for(const m of [q.start, q.target, q.first.next.mol, q.wrong.mid, q.wrong.end]){
      assert.ok(m && m.name, `${q.id}: a molecule with no name`);
      assert.ok(SY.OchemSynthesisEngine.structSvg(m, m.name), `${q.id}: ${m.name} does not draw`);
    }
    // the wrong order really ends somewhere else
    assert.notEqual(q.wrong.end.name, q.target.name, `${q.id}: both orders reach the target`);
    assert.notEqual(q.first.next.mol.name, q.wrong.mid.name, `${q.id}: both orders make the same thing first`);
    // each order's first step is a real step on the start: that is what makes it an ORDERING question and not a
    // "which reagent reacts" one (review ochem3, should fix 2)
    assert.ok(q.wrong.mid.name !== q.start.name, `${q.id}: the wrong first reagent does nothing to the start`);
    firsts.add(E.rxText(q.first.e));
  }
  assert.ok(firsts.size >= 8, `only ${firsts.size} different first reagents`);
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
