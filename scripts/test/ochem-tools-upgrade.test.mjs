/* The upgraded Ochem tools (docs/tools-upgrade-notes/ochem.md), checked
   against the engines they draw from. A visual that disagrees with its own
   verdict is the failure these guard: a meter whose winning corner is the one
   it marks "blocked", a drawn product with the wrong formula. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function fakeEl(){
  const el = {
    innerHTML: '', textContent: '', value: '', hidden: false, style: {}, dataset: {},
    classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
    setAttribute(){}, getAttribute(){ return null; }, addEventListener(){}, appendChild(){},
    focus(){}, click(){}, closest(){ return null; },
    getBoundingClientRect(){ return { width: 600, height: 300, left: 0, top: 0 }; },
    querySelector(){ return fakeEl(); }, querySelectorAll(){ return []; },
  };
  return el;
}
export function load(...paths){
  const s = { console, Math, Object, Array, JSON, String, Number, Boolean, Set, Map, Date, isNaN, parseInt, parseFloat,
    URLSearchParams, setTimeout(){}, clearTimeout(){}, requestAnimationFrame(){ return 0; },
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
const CORE = ['ochem/assets/molecules.js', 'ochem/assets/chem-core.js', 'ochem/assets/mol3d.js', 'ochem/assets/mol-builder.js', 'ochem/assets/molecule-editor.js'];

function combos(R){
  const out = [];
  for(const sub of R.SUBSTRATES) for(const rgt of R.REAGENTS) for(const solvent of R.SOLVENTS)
    for(const heat of [false, true]) out.push({ sub, rgt, solvent, heat, guess: null });
  return out;
}

test('reaction predictor: the meter never marks the winner blocked, and its shares add up', () => {
  const s = load(...CORE, 'ochem/assets/tools/reaction-predictor.js');
  const R = s.OchemReactionPredictor;
  let n = 0;
  for(const c of combos(R)){
    const p = R.predict(c);
    const tag = `${c.sub.id}/${c.rgt.id}/${c.solvent.id}/${c.heat}`;
    assert.ok(!p.blocked[p.major], `${tag}: ${p.major} wins but is drawn as blocked`);
    if(p.minor) assert.ok(!p.blocked[p.minor], `${tag}: minor ${p.minor} is drawn as blocked`);
    const mix = R.mixture(c, p);
    if(mix){
      const sum = mix.slice(0, 2).reduce((t, m) => t + (m.pct || 0), 0);
      assert.equal(sum, 100, `${tag}: shares add to ${sum}`);
    }
    // Every pathway with a share has at least one factor pulling toward it.
    for(const m of (mix || []).slice(0, 2)){
      if(!m.path) continue;
      assert.ok(p.reasons.some(r => r.votes && r.votes[m.path]), `${tag}: ${m.path} has a share but no factor argues for it`);
    }
    n++;
  }
  assert.ok(n > 300);
});

test('reaction predictor: every substrate is drawn with its leaving group, class and beta hydrogens', () => {
  const s = load(...CORE, 'ochem/assets/tools/reaction-predictor.js');
  const R = s.OchemReactionPredictor;
  // every skeleton (the same skeleton with Cl, I or OTs is the same carbon framework)
  const WANT = { mebr:[0,0], prbr:[1,2], neopentyl:[1,0], bubr2:[2,5], cyhexbr:[2,4], tbubr:[3,9], mebubr:[3,8], bnbr:[1,0],
    etbr:[1,3], bubr1:[1,2], allylbr:[1,1], iprbr:[2,6], pentbr2:[2,5], pentbr3:[2,4], cypbr:[2,4], phetbr:[2,3], cyhexenbr:[2,3],
    imbbr:[2,4], tbmebr:[2,3], mepentbr:[3,7], mecyhexbr:[3,7], mecypbr:[3,7], cumbr:[3,6] };
  // no beta hydrogen a base can take: benzyl's ring CH's are aromatic, allyl's only beta H is on its double bond
  const NOELIM = { bnbr: 1, allylbr: 1 };
  assert.equal(R.SUBSTRATES.filter(s => s.lg === 'Br').length, Object.keys(WANT).length, 'a skeleton without a WANT row');
  for(const sub of R.SUBSTRATES.filter(s => s.lg === 'Br')){
    const st = R.build(R.DRAW[sub.sk], 'Br');
    assert.ok(st, `${sub.id} did not draw`);
    assert.equal(s.OchemChem.formula(st).replace(/[^\w]/g, '').length > 0, true);
    const at = R.sites(st);
    assert.ok(at, `${sub.id}: no C-Br found`);
    const [carbons, betaH] = WANT[sub.id];
    assert.equal(at.betas.length, carbons, `${sub.id}: ${at.betas.length} carbons on the alpha carbon`);
    // Benzyl's ring neighbours carry no H that can be eliminated: the ring CH's
    // are aromatic, and the tool rightly blocks E1/E2 there.
    assert.equal(at.betaH, betaH, `${sub.id}: ${at.betaH} beta hydrogens`);
    assert.equal(!!sub.zaitsev, betaH > 0 && !NOELIM[sub.id], `${sub.id}: drawing and record disagree on whether it can eliminate`);
  }
});

test('reaction predictor: the drawn product has the formula the reaction gives', () => {
  const s = load(...CORE, 'ochem/assets/tools/reaction-predictor.js');
  const R = s.OchemReactionPredictor, C = s.OchemChem;
  const count = (st) => { const n = {}; for(const k of Object.keys(st.atoms)){ const a = st.atoms[k];
    if(!a.el) continue; n[a.el] = (n[a.el] || 0) + 1; n.H = (n.H || 0) + (a.hFixed ?? a.hImplicit ?? 0); } return n; };
  const fromMol = (mol) => { const n = {}; for(const k of Object.keys(mol.atoms)){ const lab = mol.atoms[k].label;
    const m = /^([A-Z][a-z]?)(?:H([₀-₉]*))?$/.exec(lab); assert.ok(m, 'unreadable label ' + lab);
    n[m[1]] = (n[m[1]] || 0) + 1; if(lab.includes('H')) n.H = (n.H || 0) + (m[2] ? Number([...m[2]].map(d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).join('')) : 1); } return n; };
  let drawn = 0;
  for(const c of combos(R)){
    const p = R.predict(c);
    const mol = R.productDrawing(c.sub, c.rgt, p);
    if(!mol) continue;
    const sub = count(R.build(R.DRAW[c.sub.sk], 'Br'));
    const got = fromMol(mol);
    const want = { ...sub }; delete want.Br;
    if(p.major === 'E1' || p.major === 'E2'){ want.H -= 1; }
    else {
      // substitution: Br out, the nucleophile's group in
      const g = { OH:{O:1,H:1}, OCH2CH3:{O:1,C:2,H:5}, OCH3:{O:1,C:1,H:3}, 'OC(CH3)3':{O:1,C:4,H:9}, SH:{S:1,H:1}, SCH3:{S:1,C:1,H:3}, 'C#N':{C:1,N:1},
                  'N=N+=N-':{N:3}, I:{I:1}, NH2:{N:1,H:2}, OAc:{O:2,C:2,H:3}, 'C#CH':{C:2,H:1} };
      const key = { oh:'OH', h2o:'OH', oet:'OCH2CH3', etoh:'OCH2CH3', ome:'OCH3', meoh:'OCH3', otbu:'OC(CH3)3', sh:'SH', sme:'SCH3', cn:'C#N',
                    n3:'N=N+=N-', i:'I', nh3:'NH2', oac:'OAc', acoh:'OAc', acet:'C#CH' }[c.rgt.id];
      for(const [el, k] of Object.entries(g[key])) want[el] = (want[el] || 0) + k;
    }
    for(const el of new Set([...Object.keys(want), ...Object.keys(got)])){
      assert.equal(got[el] || 0, want[el] || 0, `${c.sub.id}+${c.rgt.id} (${p.major}): ${el} ${got[el]} vs ${want[el]}`);
    }
    drawn++;
  }
  assert.ok(drawn > 100, `only ${drawn} products drawn`);
});

test('acid/base: every drawn acid parses, and every tappable proton site sits on an atom with that hydrogen', () => {
  const s = load(...CORE, 'ochem/assets/tools/acid-base.js');
  const A = s.OchemAcidBase;
  for(const a of A.ACIDS){
    const st = A.parseDrawn(A.DRAWN[a.id]);
    assert.ok(st, `${a.name} does not draw`);
    const q = Object.values(st.atoms).reduce((t, x) => t + (x.charge || 0), 0);
    assert.equal(q, /⁺$/.test(a.formula) ? 1 : 0, `${a.name}: drawn charge ${q}`);
  }
  for(const m of A.MULTI){
    const d = A.MULTI_DRAWN[m.id];
    assert.ok(d, `${m.id} has no drawing`);
    const st = A.parseDrawn(d.f);
    for(const [lbl, keys] of Object.entries(d.at)){
      assert.ok(m.sites.some(x => x.label === lbl), `${m.id}: "${lbl}" is not one of its sites`);
      for(const k of keys){
        const at = st.atoms[k];
        assert.ok(at, `${m.id}: no atom ${k}`);
        const h = at.hFixed ?? at.hImplicit ?? 0;
        assert.ok(h > 0, `${m.id}: ${lbl} points at ${at.el} ${k}, which has no hydrogen`);
        const el = /S/.test(lbl) ? 'S' : /NH|N/.test(lbl) ? 'N' : /C–H|CH/.test(lbl) ? 'C' : 'O';
        assert.equal(at.el, el, `${m.id}: ${lbl} points at ${at.el}`);
      }
    }
    // the most acidic site is always tappable, so the structure can be answered
    const first = m.sites.slice().sort((x, y) => x.pKa - y.pKa)[0];
    assert.ok(d.at[first.label], `${m.id}: the right answer (${first.label}) cannot be tapped`);
  }
});

test('spectroscopy: every tabulated signal lights hydrogens that add up to its integration', () => {
  const s = load(...CORE, 'ochem/assets/spectra-predict.js', 'ochem/assets/tools/spectroscopy.js');
  const S = s.OchemSpectroscopy;
  for(const c of S.COMPOUNDS){
    assert.ok(S.NMR_ATOMS[c.id], `${c.id} has no structure map`);
    const st = s.OchemBuilder.parse(S.NMR_ATOMS[c.id].f).st;
    const sig = S.NMR_ATOMS[c.id].sig;
    assert.equal(sig.length, c.nmr.length, `${c.id}: ${sig.length} mapped signals for ${c.nmr.length}`);
    // the drawn molecule is the compound
    assert.equal(s.OchemChem.formula(st), c.formula, `${c.id}: drawn ${s.OchemChem.formula(st)}`);
    const seen = {};
    c.nmr.forEach((x, i) => {
      const keys = sig[i];
      const h = keys.reduce((t, k) => { const a = st.atoms[k]; assert.ok(a, `${c.id}: no atom ${k}`); return t + (a.hFixed ?? a.hImplicit ?? 0); }, 0);
      keys.forEach(k => { seen[k] = (seen[k] || 0) + 1; });
      // Styrene's =CH₂ is two one-H signals on one carbon (cis and trans to the ring).
      if(c.id === 'styrene' && i < 2) assert.equal(h, 2);
      else assert.equal(h, x.h, `${c.id}: signal ${x.label} is ${x.h}H, its atoms carry ${h}`);
    });
    // every hydrogen-bearing atom belongs to some signal
    for(const [k, a] of Object.entries(st.atoms)){
      if((a.hFixed ?? a.hImplicit ?? 0) > 0) assert.ok(seen[k], `${c.id}: ${a.el} ${k} has hydrogens but no signal`);
    }
  }
});

test('spectroscopy: a predicted spectrum reports which atoms make each signal', () => {
  const s = load(...CORE, 'ochem/assets/spectra-predict.js');
  for(const f of ['CH3CH2OH', 'CH3COOCH2CH3', 'toluene', 'p-xylene', 'CH3CH(OH)CH3', 'cyclohexanone']){
    const st = s.OchemBuilder.parse(f).st;
    const sigs = s.OchemSpectra.predictNMR(st);
    for(const x of sigs){
      const h = x.keys.reduce((t, k) => t + (st.atoms[k].hFixed ?? st.atoms[k].hImplicit ?? 0), 0);
      assert.equal(h, x.h, `${f}: ${x.label} ${x.h}H but its atoms carry ${h}`);
    }
  }
});

test('roadmap puzzle: decoys never react with the current group, and playing the engine route always arrives', () => {
  const s = load('ochem/assets/curriculum.js', 'ochem/assets/tools/reagent-roadmap-data.js', 'ochem/assets/tools/reagent-roadmap.js');
  const D = s.OchemRoadmap, E = s.OchemRoadmapEngine, Z = s.OchemRoadmapPuzzle;
  let played = 0;
  for(const a of D.NODES) for(const b of D.NODES){
    if(a === b) continue;
    const r = E.routes(a.id, b.id, { skeleton: true });
    if(r.length < 2 || r.length > 4) continue;
    assert.ok(Z.start(a.id, b.id));
    for(let step = 0; step < 6 && !Z.state.done; step++){
      const at = Z.state.at;
      const tray = Z.tray();
      const here = new Set(E.edgesFrom(at).flatMap(e => e.keys).concat(Z.REACTS_OFF_MAP[at] || []));
      for(const t of tray){
        if(!t.edges.length) assert.ok(!t.decoy.keys.some(k => here.has(k)), `${a.id}->${b.id} at ${at}: decoy "${t.k}" does react here`);
      }
      // the tray always offers a way forward
      const next = E.routes(at, b.id, { skeleton: true, set: Z.state.set }).shortest[0];
      assert.ok(next, `${a.id}->${b.id}: stuck at ${at}`);
      const ks = next.hops[0].map(e => e.rx.join(' / '));
      const i = tray.findIndex(t => t.edges.length && ks.includes(t.k));
      assert.ok(i >= 0, `${a.id}->${b.id} at ${at}: no tile for the next step (${ks.join(' | ')})`);
      Z.play(i);
      assert.ok(!Z.state.steps[Z.state.steps.length - 1].dead, `${a.id}->${b.id}: the route step from ${at} was called a dead end`);
    }
    assert.ok(Z.state.done, `${a.id}->${b.id} never arrived`);
    assert.equal(Z.state.steps.length, r.length, `${a.id}->${b.id}: took ${Z.state.steps.length}, shortest ${r.length}`);
    played++;
  }
  assert.ok(played > 300, `only ${played} puzzles`);
});

test('conformations: the A-values the chair meter uses are the reviewed ones', () => {
  /* Listed in docs/tools-upgrade-notes/ochem.md "For accuracy review"; a change
     here should be a deliberate edit to both. */
  const src = readFileSync('ochem/assets/tools/conformations.js', 'utf8');
  const want = { Me:1.70, Et:1.75, iPr:2.15, tBu:4.90, Ph:2.80, OH:0.87, OMe:0.75, F:0.25, Cl:0.43, Br:0.38 };
  for(const [k, a] of Object.entries(want)){
    const m = new RegExp('\\b' + k + ':\\s*\\{[^}]*\\ba:([0-9.]+)').exec(src);
    assert.ok(m, `${k} missing`);
    assert.equal(Number(m[1]), a, `${k} A-value changed`);
  }
  assert.match(src, /total \+= 1\.6;/, 'the 1,3-diaxial surcharge changed');
});

test('resonance overlay: averaging every contributor conserves the charge, and equivalent forms share it evenly', () => {
  const s = load(...CORE, 'ochem/assets/tool-molecules.js', 'ochem/assets/resonance-engine.js');
  const R = s.OchemResonance, C = s.OchemChem, M = s.OchemMolecules;
  for(const id of ['acetate-ion', 'formate', 'allyl-cation', 'allyl-anion', 'enolate', 'phenoxide', 'carbonate', 'nitrate', 'benzyl-cation']){
    const st = C.fromMolecule(M.get(id));
    const forms = R.contributors(st);
    const sum = {};
    for(const f of forms) for(const k of Object.keys(f.atoms)){ if(!f.atoms[k].el || f.atoms[k].group) continue; sum[k] = (sum[k] || 0) + C.formalCharge(f, k) / forms.length; }
    const total = Object.values(sum).reduce((t, x) => t + x, 0);
    const want = Object.keys(st.atoms).reduce((t, k) => t + (st.atoms[k].el && !st.atoms[k].group ? C.formalCharge(st, k) : 0), 0);
    assert.ok(Math.abs(total - want) < 1e-9, `${id}: averaged charge ${total} vs ${want}`);
  }
  // acetate: two equivalent oxygens at -1/2 each
  const ac = C.fromMolecule(M.get('acetate-ion')), fs = R.contributors(ac);
  const os = Object.keys(ac.atoms).filter(k => ac.atoms[k].el === 'O');
  for(const k of os){
    const q = fs.reduce((t, f) => t + C.formalCharge(f, k), 0) / fs.length;
    assert.ok(Math.abs(q + 0.5) < 1e-9, `acetate O ${k}: ${q}`);
  }
});

test('arrow pusher challenges: every answer step applies cleanly and changes the structure', () => {
  const s = load(...CORE, 'ochem/assets/tools/arrow-pusher.js');
  const A = s.OchemArrowChallenge, C = s.OchemChem, M = s.OchemMolecules;
  assert.ok(A && A.CHALLENGES.length >= 6);
  for(const ch of A.CHALLENGES){
    let st = C.fromMolecule(M.get(ch.mol));
    for(const step of ch.steps){
      const r = C.apply(st, step.map(([from, to]) => ({ from, to })));
      const errs = r.issues.filter(i => i.level === 'error').map(i => i.text);
      assert.equal(errs.length, 0, `${ch.id}: answer arrows rejected: ${errs.join(' | ')}`);
      assert.ok(!A.sameStructure(st, r.structure), `${ch.id}: a step that changes nothing`);
      // every atom keeps an octet (or a duet for H) after the step, except a carbocation the step is about
      for(const k of Object.keys(r.structure.atoms)){
        const a = r.structure.atoms[k]; if(!a.el || a.group) continue;
        assert.ok(C.electronCount(r.structure, k) <= C.octetOf(r.structure, k) + (a.el === 'S' || a.el === 'P' ? 4 : 0), `${ch.id}: ${a.el} ${k} over its octet`);
      }
      st = r.structure;
    }
    // the same arrows in another order are the same step
    if(ch.steps[0].length > 1){
      const fwd = C.apply(C.fromMolecule(M.get(ch.mol)), ch.steps[0].map(([f, t]) => ({ from:f, to:t }))).structure;
      const rev = C.apply(C.fromMolecule(M.get(ch.mol)), ch.steps[0].slice().reverse().map(([f, t]) => ({ from:f, to:t }))).structure;
      assert.ok(A.sameStructure(fwd, rev), `${ch.id}: arrow order changed the product`);
    }
  }
});

test('reaction predictor: a substrate with one possible alkene is not labelled Zaitsev or Hofmann', () => {
  /* Accuracy review 2026-10: KOtBu on 1-bromopropane was tagged "Zaitsev"
     with a note that the base was "small enough to choose". */
  const s = load(...CORE, 'ochem/assets/tools/reaction-predictor.js');
  const R = s.OchemReactionPredictor;
  for(const c of combos(R)){
    const p = R.predict(c);
    if(!/E/.test(p.major || '') || !c.sub.zaitsev) continue;
    const tag = `${c.sub.id}/${c.rgt.id}`;
    // an E1 after a 1,2-shift makes the alkene of the rearranged cation: not called Zaitsev or Hofmann of the substrate
    if(c.sub.shift && p.major === 'E1'){ assert.equal(p.alkene, null, tag); continue; }
    if(c.sub.zaitsev === c.sub.hofmann){
      assert.equal(p.alkene, null, `${tag}: one alkene, labelled ${p.alkene}`);
      assert.doesNotMatch(p.productNote, /small enough/, `${tag}`);
    } else {
      assert.equal(p.alkene, p.major === 'E2' && c.rgt.hofmann ? 'Hofmann' : 'Zaitsev', tag);
    }
  }
});

/* Reaction Predictor v2 (docs/tools-v2-reaction-predictor-brief.md): the 3D sketch the picture plays. Every frame of
   every flask is a real structure (each atom's drawn charge is its formal charge from its bonds, lone pairs and the
   hydrogens in its label), the path played is the one predict() names, the bonds that break and form are the
   mechanism's, and no two balls sit on each other in the view the page uses. */
test('reaction predictor v2: every frame of every flask is a real structure, and the path is the verdict', () => {
  const s = load(...CORE, 'ochem/assets/tools/reaction-predictor.js');
  const R = s.OchemReactionPredictor;
  const VAL = { C: 4, N: 5, O: 6, S: 6, Cl: 7, Br: 7, I: 7, H: 1 };
  const nH = (lab) => { const m = /^CH([₁-₃]?)$/.exec(lab); return m ? (m[1] ? '₀₁₂₃'.indexOf(m[1]) : 1) : 0; };
  const RAD = { C: 1, O: 0.95, N: 0.95, S: 1.12, H: 0.6, Cl: 1.08, Br: 1.18, I: 1.28 };
  const proj = (p0, v) => { const w = v[3], p = [p0[0], p0[1] * w, p0[2] * w], y = v[0] * Math.PI / 180, q = v[1] * Math.PI / 180;
    const x = p[0] * Math.cos(y) + p[2] * Math.sin(y), z = -p[0] * Math.sin(y) + p[2] * Math.cos(y), yy = p[1] * Math.cos(q) - z * Math.sin(q), z2 = p[1] * Math.sin(q) + z * Math.cos(q), k = 1 / (1 - z2 * 0.07);
    return [x * k, yy * k, k]; };
  let n = 0, worst = 9, worstAt = '';
  for (const c of combos(R)) {
    const p = R.predict(c);
    for (const [path, face] of [p.major, p.minor].filter(Boolean).flatMap(m => m === 'SN1' ? [[m, -1], [m, 1]] : [[m, 0]])) {
      const S = R.sequence(c.sub, c.rgt, c.solvent, path, p, null, null, face);
      const tag = `${c.sub.id}/${c.rgt.id}/${c.solvent.id}/${c.heat}: ${path}${face ? ' face ' + face : ''}`;
      assert.equal(S.path, path, tag);
      const m = S.m, last = S.frames[S.frames.length - 1], k2 = (a, b) => a < b ? a + '|' + b : b + '|' + a;
      S.frames.forEach((F, fi) => {
        for (const a of m.atoms) {
          if (a.el === 'G' || !F.O[a.id]) continue;
          const nb = m.bonds.filter(b => (b.a === a.id || b.b === a.id) && F.B[k2(b.a, b.b)] > 0);
          if (nb.some(b => m.by[b.a === a.id ? b.b : b.a].el === 'G' && a.el === 'N')) continue;   // DBU's N is drawn bonded to one ball
          const bonds = nb.reduce((t, b) => t + F.B[k2(b.a, b.b)], 0) + (a.el === 'C' ? nH(a.lab) : 0);
          const fc = VAL[a.el] - 2 * (F.LP[a.id] || 0) - bonds;
          assert.equal(fc, F.Q[a.id] || 0, `${tag}, frame ${fi}: ${a.id} (${a.lab}) has formal charge ${fc} but is drawn ${F.Q[a.id] || 0}`);
        }
        // no two balls on each other, in the page's own view (frames where the atoms are settled)
        const P = m.atoms.filter(a => F.O[a.id] > 0.5).map(a => { const q = proj(F.P[a.id], S.view); return { id: a.id, x: q[0], y: q[1], r: (a.R || RAD[a.el] || 1) * 0.25 * q[2] }; });
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++){ const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y) - P[i].r - P[j].r; if (d < worst){ worst = d; worstAt = tag + ' ' + P[i].id + '/' + P[j].id; } }
      });
      const brOn = last.B[k2('a', 'lg')] > 0;
      if (path === 'No reaction') { assert.ok(brOn, tag + ': bromine left in a flask that does not react'); continue; }
      assert.ok(!brOn && last.Q.lg === -1, tag + ': bromide did not leave');
      // after a 1,2-shift the nucleophile bonds to the carbon the cation moved to (S.site), not to alpha
      if (path === 'SN1' || path === 'SN2') assert.equal(last.B[k2(S.site, 'r0')], 1, tag + ': the nucleophile is not bonded to the cation carbon');
      if (S.shift) assert.ok(path === 'SN1' || path === 'E1', tag + ': a shift outside SN1 or E1');
      if (c.sub.shift && (path === 'SN1' || path === 'E1')) assert.ok(S.shift && S.site !== 'a', tag + ': the cation did not shift');
      // the umbrella turns each branch rigidly: a drawn beta H keeps its tetrahedral angle to the alpha carbon (recheck 1)
      if ((path === 'SN1' || path === 'SN2') && !S.m.fixed && !S.shift) { for (const b of ['b1', 'b2']) { const be = S.m.beta[b]; if (!be) continue;
        const u = [0, 1, 2].map(i => last.P[be.h][i] - last.P[be.c][i]), v = [0, 1, 2].map(i => last.P.a[i] - last.P[be.c][i]);
        const deg = Math.acos((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI;
        assert.ok(Math.abs(deg - 109.47) < 3, `${tag}: H–C–C at the beta carbon ends at ${deg.toFixed(1)}°`); } } else if (path === 'SN1' || path === 'SN2') { /* the ring: no branch turns */ }
      else {
        assert.equal(last.B[k2('a', S.beta.c)], 2, tag + ': no double bond to the beta carbon');
        const pr = R.productOf(c.sub, c.rgt, path);
        if (path === p.major && p.alkene) assert.equal(pr.kind, p.alkene, tag + ': the tray alkene is not the verdict alkene');
        if (path === 'E2' && c.rgt.hofmann && S.m.beta.b2) assert.equal(S.beta, S.m.beta.b2, tag + ': tert-butoxide took the inner hydrogen');
      }
      n++;
    }
  }
  assert.ok(n > 300, `only ${n} flasks played`);
  assert.ok(worst > -0.03, `two balls overlap by ${worst.toFixed(3)} bond lengths in some frame (${worstAt})`);
});

/* Depth (owner 2026-12-16, docs/tools-v2-builder-brief.md): every path a student is asked to call has its own deep
   pool, drawn over every leaving group and many skeletons, so practising one path never repeats the same few. */
test('reaction predictor depth: every path has a deep pool over every leaving group, and practice does not repeat', () => {
  const s = load(...CORE, 'ochem/assets/tools/reaction-predictor.js');
  const R = s.OchemReactionPredictor, P = R.pool();
  const MIN = { SN1: 200, SN2: 500, E1: 200, E2: 500, 'No reaction': 100 };
  for (const [path, min] of Object.entries(MIN)) {
    const list = P[path];
    assert.ok(list.length >= min, `${path}: only ${list.length} flasks`);
    assert.equal(new Set(list.map(c => c.id)).size, list.length, `${path}: a flask twice`);
    assert.ok(new Set(list.map(c => c.sub.sk)).size >= 12, `${path}: too few skeletons`);
    for (const lg of ['Cl', 'Br', 'I', 'OTs']) assert.ok(list.some(c => c.sub.lg === lg), `${path}: no ${lg}`);
    for (const c of list) {
      const p = R.predict(c);
      assert.equal(p.major, path, c.id);
      assert.ok(!p.contested, c.id + ' is contested');
      if (path === 'SN1' || path === 'E1') assert.equal(c.solvent.id, 'protic', c.id + ': an ionization graded in an aprotic solvent');
      if (path !== 'No reaction') assert.ok(R.productOf(c.sub, c.rgt, path), c.id + ': no product drawn');
    }
  }
  // review 2026-12-16: forcing neopentyl solvolysis and an allylic secondary halide with an alkoxide are not graded
  for (const c of [].concat(...Object.values(P))) {
    assert.ok(!(c.sub.sk === 'neopentyl' && c.rgt.nu <= 1 && c.rgt.base <= 1 && c.heat), c.id + ': forcing neopentyl solvolysis graded');
    assert.ok(!(c.sub.sk === 'cyhexenbr' && c.rgt.base >= 3 && !c.rgt.bulky && R.predict(c).major !== 'No reaction'), c.id + ': allylic secondary + alkoxide graded');
  }
  // the ring bonus for every leaving group on cyclohexyl
  const rg = id => R.REAGENTS.find(r => r.id === id), aprot = R.SOLVENTS.find(x => x.id === 'aprotic');
  for (const lg of ['', '.cl', '.i', '.ots']) { const c = { sub: R.findSub('cyhexbr' + lg), rgt: rg('ome'), solvent: aprot, heat: false }; assert.equal(R.mixture(c, R.predict(c))[0].pct, 95, 'cyhexbr' + lg); }
  // the rearranging skeletons are in the SN1 and E1 pools, with their rearranged products
  for (const path of ['SN1', 'E1']) for (const sk of ['imbbr', 'tbmebr']) {
    const c = P[path].find(x => x.sub.sk === sk); assert.ok(c, `${sk} not in ${path}`);
    assert.ok(R.productOf(c.sub, c.rgt, path).rearranged, `${sk} ${path}: product not rearranged`);
  }
  // 300 draws with the page's memory of 40: no repeat inside the window, and all five answers come up
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const recent = [], seen = {};
  for (let i = 0; i < 300; i++) {
    const f = R.drawFlask(recent, null, rnd);
    assert.ok(!recent.includes(f.id), `repeat inside 40: ${f.id}`);
    assert.ok(f.sname, f.id + ': no solvent named');
    // a strong base is never named in acetone or acetonitrile, DBU never in water or methanol
    if (f.rgt.base >= 3) assert.ok(!/acetone|acetonitrile/.test(f.sname), f.id + ' in ' + f.sname);
    if (f.rgt.id === 'dbu') assert.ok(!/water|methanol/.test(f.sname), f.id + ' in ' + f.sname);
    recent.push(f.id); if (recent.length > 40) recent.shift();
    seen[R.predict(f).major] = (seen[R.predict(f).major] || 0) + 1;
  }
  for (const path of Object.keys(MIN)) assert.ok(seen[path] > 10, `${path} drawn ${seen[path] || 0} times in 300`);
});
