/* Arrow Pusher's mechanism library (tools v2 range, docs/tools-v2-arrow-pusher-brief.md "Range").

   Arrow pushing is learned by drawing the same few moves on many molecules, so the tool needs practice that does not
   run out. This file holds one TEMPLATE per mechanism type an Organic Chemistry 1 and 2 course draws with two electron
   curved arrows. A template draws the reacting core at fixed places and fills its slots from its own tables (alkyl
   groups, leaving groups, nucleophiles, bases, acids, carbonyls, rings); every combination that is real chemistry is a
   problem. A problem is: a molecule (registered in OchemMolecules under the problem's id, so the board, the links and
   the steps row treat it like any other), the textbook arrows of each step ([from, to, end]; end is the atom of a bond
   that makes the new bond when the bond attacks an outside atom), the name of each state, the atoms to label (roles),
   and, where a state needs it, where its atoms are drawn.

   Nothing here is an answer key the engine does not check. chem-core applies the arrows; every state is what they
   make. scripts/test/tool-content.test.mjs runs every problem: each step applies with no error and changes the
   structure, no atom is past its octet, the first arrow of a concerted step is held, every formula in a name matches a
   species drawn, no two atoms overlap. What the engine cannot check (which carbon is attacked, which H a base takes) is
   the template's choice, each with its source in the brief's Accuracy list.

   Coordinates are molecule units (a C–C bond 56, a bond to H 40), y down; angles in degrees, 0 to the right, 90 down. */
(function(){
  var Mol = window.OchemMolecules, C = window.OchemChem;
  if(!Mol || !C) return;
  var LB = 56, LH = 40, RAD = Math.PI / 180;

  /* ---- drawing a molecule -------------------------------------------------- */
  function glyph(q){ return !q ? undefined : q === -1 ? '⁻' : q === 1 ? '⁺' : q < 0 ? '²⁻' : '²⁺'; }
  function rad(lab){ return lab === 'H' ? 10 : /^(Br|Cl|I|S)$/.test(lab) ? 17 : lab.length > 2 ? 17 : 16; }
  function Sk(){ this.atoms = {}; this.bonds = []; }
  Sk.prototype.a = function(k, lab, x, y, o){
    o = o || {};
    this.atoms[k] = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r: rad(lab), label: lab, lp: o.lp || 0, charge: glyph(o.q) };
    return this;
  };
  Sk.prototype.b = function(a, b, n){ this.bonds.push({ a: a, b: b, order: n || 1 }); return this; };
  // an atom k placed from k0 at an angle, bonded to it
  Sk.prototype.t = function(k0, k, lab, ang, o){
    o = o || {};
    var p = this.atoms[k0], d = (o.d || ((lab === 'H' || p.label === 'H') ? LH : LB)) * (o.s || 1);
    this.a(k, lab, p.x + Math.cos(ang * RAD) * d, p.y + Math.sin(ang * RAD) * d, o);
    return this.b(k0, k, o.n || 1);
  };
  /* A substituent on k0: '' or 'H' (hydrogens are implicit), 'Me', 'Et' (a zigzag, turning by bend), 'iPr', 'tBu'
     (drawn as one group). Its keys are k, k + '2', ... */
  Sk.prototype.R = function(k0, k, spec, ang, bend){
    if(!spec || spec === 'H') return this;
    if(spec === 'tBu' || spec === 'iPr') return this.t(k0, k, spec, ang);
    this.t(k0, k, 'C', ang);
    if(spec === 'Et') this.t(k, k + '2', 'C', ang + (bend == null ? 60 : bend));
    return this;
  };
  Sk.prototype.mol = function(name, caption){
    return { name: name, formula: name, atoms: this.atoms, bonds: this.bonds, caption: caption || name };
  };

  /* ---- reagents: each draws its reacting atom at (x, y) under key k, its other atoms turned by `turn` -------- */
  var NU = {
    'HO⁻':    { right: 'OH',      draw: function(s, k, x, y){ s.a(k, 'O', x, y, { lp: 3, q: -1 }); } },
    'CH₃O⁻':  { right: 'OCH₃',    left: 'CH₃O',  conj: 'CH₃OH', draw: function(s, k, x, y, t){ s.a(k, 'O', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'C', 210 + (t || 0)); } },
    'CH₃CH₂O⁻': { right: 'OCH₂CH₃', conj: 'CH₃CH₂OH', draw: function(s, k, x, y, t){ s.a(k, 'O', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'C', 210 + (t || 0)).t(k + 'c', k + 'd', 'C', 150 + (t || 0)); } },
    '(CH₃)₃CO⁻': { right: 'OC(CH₃)₃', conj: '(CH₃)₃COH', draw: function(s, k, x, y, t){ s.a(k, 'O', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'tBu', 210 + (t || 0)); } },
    'CN⁻':    { right: 'CN',      draw: function(s, k, x, y, t){ s.a(k, 'C', x, y, { lp: 1, q: -1 }).t(k, k + 'n', 'N', 180 + (t || 0), { lp: 1, n: 3 }); } },
    'I⁻':     { right: 'I',       draw: function(s, k, x, y){ s.a(k, 'I', x, y, { lp: 4, q: -1 }); } },
    'HS⁻':    { right: 'SH',      draw: function(s, k, x, y){ s.a(k, 'S', x, y, { lp: 3, q: -1 }); } },
    'CH₃S⁻':  { right: 'SCH₃',    draw: function(s, k, x, y, t){ s.a(k, 'S', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'C', 210 + (t || 0)); } },
    'N₃⁻':    { right: 'N₃',      draw: function(s, k, x, y, t){ s.a(k, 'N', x, y, { lp: 2, q: -1 }).t(k, k + 'n', 'N', 180 + (t || 0), { n: 2, q: 1 }).t(k + 'n', k + 'm', 'N', 180 + (t || 0), { n: 2, lp: 2, q: -1 }); } }
  };

  /* ---- the library -------------------------------------------------------------------------------------------- */
  var TYPES = [], PROBLEMS = {}, ORDER = [];
  var TAGS = function(n){ var t = ['start']; for(var i = 1; i < n; i++) t.push('intermediate'); t.push('product'); return t; };
  function arrows(list){ return list; }
  /* A type: id, label, group, goal (Test yourself), hints (per step: the idea, then the move), take (two lines on a
     phone), long ("?"), lead (ids of mechanisms the tool already has, shown first). */
  function type(t){ t.examples = (t.lead || []).slice(); TYPES.push(t); return t; }
  function add(t, p){
    p.type = t.id;
    if(PROBLEMS[p.id]) throw new Error('arrow library: duplicate problem ' + p.id);
    p.tags = p.tags || TAGS(p.steps.length);
    if(p.names.length !== p.steps.length + 1) throw new Error('arrow library: ' + p.id + ' needs a name per state');
    var rec = {}; rec[p.id] = p.mol; Mol.register(rec);
    delete p.mol;
    PROBLEMS[p.id] = p; t.examples.push(p.id); ORDER.push(p.id);
  }
  /* A fixed shuffle (the same order on every visit), so "New molecule" changes substrate and reagent together. */
  function mix(list, seed){
    var s = seed || 7, out = list.slice();
    for(var i = out.length - 1; i > 0; i--){ s = (s * 9301 + 49297) % 233280; var j = Math.floor(s / 233280 * (i + 1)); var x = out[i]; out[i] = out[j]; out[j] = x; }
    return out;
  }
  function each(a, b, f){ var out = []; a.forEach(function(x){ b.forEach(function(y){ if(f) { var r = f(x, y); if(r) out.push(r); } else out.push([x, y]); }); }); return out; }

  /* ======================================================================== */
  /* Acids and bases                                                            */
  /* ======================================================================== */
  var proton = type({ id: 'proton', label: 'Proton transfer', group: 'Acids and bases', lead: ['acetic-acid-hydroxide'],
    goal: 'The base takes the acidic proton.',
    hints: [[ 'A base uses a lone pair to take a proton (H⁺).', 'Lone pair of the base to the H; the old bond to H breaks, and its pair stays on the atom the H leaves.' ]],
    take: 'A pair takes the H; the old bond’s pair stays behind.',
    long: 'Every proton transfer is two arrows: a lone pair of the base makes the new bond to H, and the old bond’s pair stays on the atom the proton leaves, which becomes the conjugate base. The reaction runs toward the weaker acid and the weaker base.' });
  /* base: drawn at (60, 100) reaching left; acid: its H at (150, 100), the atom it leaves at 40 to the right */
  var BASES = {
    'HO⁻':  { conj: 'H₂O', draw: function(s){ s.a('b', 'O', 60, 100, { lp: 3, q: -1 }); } },
    'NH₃':  { conj: 'NH₄⁺', draw: function(s){ s.a('b', 'N', 60, 100, { lp: 1 }); } },
    'H₂O':  { conj: 'H₃O⁺', draw: function(s){ s.a('b', 'O', 60, 100, { lp: 2 }); } },
    'NH₂⁻': { conj: 'NH₃', draw: function(s){ s.a('b', 'N', 60, 100, { lp: 2, q: -1 }); } },
    'CH₃NH₂': { conj: 'CH₃NH₃⁺', draw: function(s){ s.a('b', 'N', 60, 100, { lp: 1 }).t('b', 'bc', 'C', 215); } },
    'CH₃COO⁻': { conj: 'CH₃COOH', draw: function(s){ s.a('b', 'O', 70, 100, { lp: 3, q: -1 }).t('b', 'bc', 'C', 210).t('bc', 'bo', 'O', 270, { n: 2, lp: 2 }).t('bc', 'bm', 'C', 150); } }
  };
  var ACIDS = {
    'HCl':   { conj: 'Cl⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'Cl', 0, { lp: 3 }); } },
    'HBr':   { conj: 'Br⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'Br', 0, { lp: 3 }); } },
    'H₃O⁺':  { conj: 'H₂O', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 1, q: 1 }); } },
    'NH₄⁺':  { conj: 'NH₃', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'N', 0, { q: 1 }); } },
    'H₂O':   { conj: 'HO⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 2 }); } },
    'CH₃OH': { conj: 'CH₃O⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 2 }).t('a', 'ac', 'C', -30); } },
    'HC≡CH': { conj: 'HC≡C⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'C', 0).t('a', 'a2', 'C', 0, { n: 3 }); } },
    'CH₃COOH': { conj: 'CH₃COO⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 2 }).t('a', 'ac', 'C', -30).t('ac', 'ao', 'O', -90, { n: 2, lp: 2 }).t('ac', 'am', 'C', 30); } },
    'CH₃CH₂SH': { conj: 'CH₃CH₂S⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'S', 0, { lp: 2 }).t('a', 'ac', 'C', -30).t('ac', 'am', 'C', 30); } }
  };
  /* Each pair runs toward the weaker acid (pKa of the acid on the left lower than that of the acid it makes). */
  [['NH₃', 'HCl'], ['H₂O', 'HBr'], ['NH₂⁻', 'HC≡CH'], ['CH₃NH₂', 'CH₃COOH'], ['HO⁻', 'CH₃CH₂SH'], ['CH₃COO⁻', 'HCl'],
   ['NH₃', 'H₃O⁺'], ['HO⁻', 'NH₄⁺'], ['NH₂⁻', 'H₂O'], ['NH₂⁻', 'CH₃OH']].forEach(function(pr, i){
    var b = BASES[pr[0]], a = ACIDS[pr[1]], s = new Sk();
    b.draw(s); a.draw(s);
    add(proton, { id: 'pt-' + (i + 1), mol: s.mol(pr[0] + ' + ' + pr[1]),
      names: [pr[0] + ' + ' + pr[1], b.conj + ' + ' + a.conj], roles: { b: 'Base', h: 'Acidic H' },
      steps: [[['b', 'h'], ['bond:h-a', 'a']]] });
  });

  /* ======================================================================== */
  /* Substitution and elimination                                               */
  /* ======================================================================== */
  /* SN2: the carbon at (180, 100), the leaving group lower right, the nucleophile on the far side (left). */
  var sn2 = type({ id: 'sn2', label: 'SN2', group: 'Substitution and elimination', lead: ['sn2-bromoethane'],
    goal: 'Draw the SN2: the nucleophile bonds to carbon as the leaving group goes, in one step.',
    hints: [[ 'The nucleophile is the species with the negative charge and lone pairs to give.', 'Its lone pair to the carbon that holds the leaving group; in the same step that C–X bond breaks onto X.' ]],
    take: 'SN2 is one step: a bond forms as the old one breaks.',
    long: 'SN2 is one step: the nucleophile’s pair makes the new bond to carbon while the C–X bond’s pair leaves with the leaving group, so both arrows are drawn together. It works at methyl and primary carbons; the nucleophile comes in from the side opposite the leaving group (not drawn here).' });
  var SN2_SUBS = [
    { r: 'CH₃', x: 'Br', R: '' }, { r: 'CH₃', x: 'I', R: '' }, { r: 'CH₃CH₂', x: 'Br', R: 'Me' }, { r: 'CH₃CH₂', x: 'I', R: 'Me' },
    { r: 'CH₃CH₂CH₂', x: 'Cl', R: 'Et' }, { r: 'CH₃CH₂CH₂', x: 'Br', R: 'Et' }
  ];
  mix(each(SN2_SUBS, Object.keys(NU), function(sb, nu){ return nu === sb.x + '⁻' ? null : [sb, nu]; }), 11).forEach(function(c, i){
    var sb = c[0], nu = c[1], s = new Sk();
    s.a('c', 'C', 180, 100).t('c', 'x', sb.x, 50, { lp: 3 }).R('c', 'r', sb.R, -35, 60);
    NU[nu].draw(s, 'nu', 82, 86, 0);
    add(sn2, { id: 'sn2-' + (i + 1), mol: s.mol(sb.r + sb.x + ' + ' + nu),
      names: [sb.r + sb.x + ' + ' + nu, sb.r + NU[nu].right + ' + ' + sb.x + '⁻'],
      roles: { nu: 'Nucleophile', c: 'Electrophile', x: 'Leaving group' },
      steps: [[['nu', 'c'], ['bond:c-x', 'x']]] });
  });

  /* SN1 and E1 share a tertiary carbon at (190, 84): R1 left, R2 right, R3 up, X down. */
  var TERT = [
    { r: '(CH₃)₃C', cat: '(CH₃)₃C⁺', R1: 'Me', R2: 'Me', R3: 'Me', alk: '(CH₃)₂C=CH₂' },
    { r: 'CH₃CH₂C(CH₃)₂', cat: 'CH₃CH₂C⁺(CH₃)₂', R1: 'Et', R2: 'Me', R3: 'Me', alk: '(CH₃)₂C=CHCH₃' }
  ];
  function tert(s, t, xk, xl, xo){
    s.a('c', 'C', 190, 84);
    if(t.R1 === 'Et') s.t('c', 'r1', 'C', 180).t('r1', 'r1b', 'C', 135); else s.R('c', 'r1', t.R1, 180);
    s.R('c', 'r2', t.R2, 0).R('c', 'r3', t.R3, -90);
    s.t('c', xk, xl, 90, xo);
  }
  var SOLV = {
    'H₂O':   { name: 'H₂O', on: 'OH₂⁺', prod: 'OH', conj: 'H₃O⁺', draw: function(s, k, x, y, hk){ s.a(k, 'O', x, y, { lp: 2 }).t(k, hk, 'H', 200); } },
    'CH₃OH': { name: 'CH₃OH', on: 'O(H)CH₃⁺', prod: 'OCH₃', conj: 'CH₃OH₂⁺', draw: function(s, k, x, y, hk){ s.a(k, 'O', x, y, { lp: 2 }).t(k, hk, 'H', 200).t(k, k + 'c', 'C', 120); } }
  };
  var sn1 = type({ id: 'sn1', label: 'SN1', group: 'Substitution and elimination', lead: ['sn1-secondary'],
    goal: 'Draw the SN1: the leaving group goes first, then the solvent adds and loses its proton.',
    hints: [[ 'Nothing attacks in the first step.', 'The C–X bond breaks on its own; both electrons leave with X.' ],
            [ 'The carbocation is the electrophile now.', 'A lone pair of the solvent’s oxygen to the positive carbon.' ],
            [ 'The oxygen that just bonded is positive and carries an H.', 'A second solvent molecule’s lone pair takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'SN1: the leaving group goes, then the nucleophile comes.',
    long: 'In SN1 the leaving group goes first, on its own: the C–X bond’s pair leaves with X⁻ and a carbocation is left. A solvent molecule adds to the carbocation, and a second one takes the extra proton. Tertiary carbocations are stable enough for this; methyl and primary ones are not.' });
  mix(each([TERT[0], TERT[1], { r: '(CH₃)₃C', cat: '(CH₃)₃C⁺', R1: 'Me', R2: 'Me', R3: 'Me', x: 'Cl' }], ['H₂O', 'CH₃OH']), 3).forEach(function(c, i){
    var t = c[0], x = t.x || 'Br', sv = SOLV[c[1]], s = new Sk();
    tert(s, t, 'x', x, { lp: 3 });
    sv.draw(s, 'ow', 106, 150, 'hn');
    sv.draw(s, 'ob', 74, 44, 'hb');
    var on = t.r + sv.on, prod = t.r + sv.prod;
    add(sn1, { id: 'sn1-' + (i + 1), mol: s.mol(t.r + x + ' + 2 ' + sv.name),
      names: [t.r + x + ' + 2 ' + sv.name, t.cat + ' + ' + x + '⁻', on + ' + ' + x + '⁻', prod + ' + ' + sv.conj + ' + ' + x + '⁻'],
      roles: { x: 'Leaving group', ow: 'Nucleophile', ob: 'Base' },
      steps: [[['bond:c-x', 'x']], [['ow', 'c']], [['ob', 'hn'], ['bond:ow-hn', 'ow']]] });
  });

  /* E2: Cβ at (140, 104) with the H the base takes down left, Cα at (196, 74) with X up right (anti, as a zigzag). */
  var e2 = type({ id: 'e2', label: 'E2', group: 'Substitution and elimination',
    goal: 'Draw the E2: in one step the base takes a β hydrogen, the C–H pair makes the π bond, and X leaves.',
    hints: [[ 'Three things happen at once: a proton goes to the base, a π bond forms, the leaving group leaves.', 'Base lone pair to the β H; that C–H bond’s pair into the C–C bond; the C–X bond onto X.' ]],
    take: 'E2: base takes H, π bond forms, X leaves, all at once.',
    long: 'E2 is one step with three arrows: the base takes a hydrogen on the carbon next to the one holding the leaving group (a β hydrogen), that C–H bond’s pair becomes the new π bond, and the C–X bond’s pair leaves with X. The H and X are anti to each other (not drawn here). A small base gives the more substituted alkene (Zaitsev); a bulky base such as tert-butoxide takes the easiest H to reach and gives the less substituted one (Hofmann).' });
  /* sub: Cα's groups (a1 up, a2 down), Cβ's groups (b1 up left, b2 down), the alkane's and alkene's names */
  var E2_SUBS = [
    { n: 'CH₃CH₂Br', x: 'Br', a1: '', a2: '', b1: '', b2: '', alk: 'CH₂=CH₂', bulky: true },
    { n: '(CH₃)₂CHBr', x: 'Br', a1: 'Me', a2: '', b1: '', b2: '', alk: 'CH₂=CHCH₃' },
    { n: '(CH₃)₂CHCl', x: 'Cl', a1: 'Me', a2: '', b1: '', b2: '', alk: 'CH₂=CHCH₃' },
    { n: '(CH₃)₃CBr', x: 'Br', a1: 'Me', a2: 'Me', b1: '', b2: '', alk: 'CH₂=C(CH₃)₂' },
    { n: 'CH₃CH₂CHBrCH₃', x: 'Br', a1: 'Me', a2: '', b1: '', b2: 'Me', alk: 'CH₃CH=CHCH₃', small: true },
    { n: 'CH₃CH₂CHBrCH₃', x: 'Br', a1: 'Et', a2: '', b1: '', b2: '', alk: 'CH₂=CHCH₂CH₃', bulky: true },
    { n: 'CH₃CH₂C(CH₃)₂Br', x: 'Br', a1: 'Me', a2: 'Me', b1: '', b2: 'Me', alk: '(CH₃)₂C=CHCH₃', small: true },
    { n: 'CH₃CH₂C(CH₃)₂Br', x: 'Br', a1: 'Et', a2: 'Me', b1: '', b2: '', alk: 'CH₂=C(CH₃)CH₂CH₃', bulky: true }
  ];
  var E2_BASES = { 'HO⁻': 'H₂O', 'CH₃O⁻': 'CH₃OH', 'CH₃CH₂O⁻': 'CH₃CH₂OH', '(CH₃)₃CO⁻': '(CH₃)₃COH' };
  var e2c = [];
  E2_SUBS.forEach(function(sb){
    var bases = sb.bulky ? ['(CH₃)₃CO⁻'] : sb.small ? ['CH₃CH₂O⁻', 'CH₃O⁻'] : ['HO⁻', 'CH₃O⁻', 'CH₃CH₂O⁻'];
    bases.forEach(function(bs){ e2c.push([sb, bs]); });
  });
  mix(e2c, 5).forEach(function(c, i){
    var sb = c[0], bs = c[1], s = new Sk();
    s.a('cb', 'C', 140, 104).t('cb', 'ca', 'C', -28).t('cb', 'h', 'H', 150).t('ca', 'x', sb.x, -30, { lp: 3 });
    s.R('ca', 'a1', sb.a1, -100, 50).R('ca', 'a2', sb.a2, 70).R('cb', 'b1', sb.b1, -110).R('cb', 'b2', sb.b2, 80, -50);
    NU[bs].draw(s, 'b', 54, 154, -30);
    var take = sb.bulky && bs === '(CH₃)₃CO⁻' && sb.n !== 'CH₃CH₂Br' ? 'A bulky base takes the easiest H: the less substituted alkene.' :
      sb.small ? 'A small base gives the more substituted alkene (Zaitsev).' : null;
    add(e2, { id: 'e2-' + (i + 1), mol: s.mol(sb.n + ' + ' + bs), take: take,
      names: [sb.n + ' + ' + bs, sb.alk + ' + ' + E2_BASES[bs] + ' + ' + sb.x + '⁻'],
      roles: { b: 'Base', h: 'β H', x: 'Leaving group' },
      steps: [[['b', 'h'], ['bond:cb-h', 'bond:cb-ca'], ['bond:ca-x', 'x']]] });
  });

  /* E1: the tertiary carbon as in SN1, a β H on R1 (up left) and a solvent molecule above it as the base. */
  var e1 = type({ id: 'e1', label: 'E1', group: 'Substitution and elimination',
    goal: 'Draw the E1: the leaving group goes, then a solvent molecule takes a β hydrogen.',
    hints: [[ 'Nothing attacks in the first step.', 'The C–X bond breaks on its own; both electrons leave with X.' ],
            [ 'The carbocation needs electrons; a C–H bond next to it can give them.', 'Solvent lone pair to the β H; that C–H bond’s pair into the bond to the positive carbon.' ]],
    take: 'E1: X leaves first, then a β H goes and the π bond forms.',
    long: 'E1 starts like SN1: the leaving group goes on its own and leaves a carbocation. Then a weak base (here the solvent) takes a hydrogen from a carbon next to the positive one, and that C–H bond’s pair becomes the π bond. The more substituted alkene is the main product (Zaitsev).' });
  mix([[TERT[0], 'H₂O', 'Br'], [TERT[0], 'CH₃OH', 'Cl'], [TERT[1], 'H₂O', 'Br'], [TERT[1], 'CH₃OH', 'Cl']], 4).forEach(function(c, i){
    var t = c[0], sv = SOLV[c[1]], x = c[2], s = new Sk();
    tert(s, t, 'x', x, { lp: 3 });
    s.t('r1', 'h', 'H', t.R1 === 'Et' ? -100 : -150);
    sv.draw(s, 'ob', t.R1 === 'Et' ? 112 : 70, t.R1 === 'Et' ? 0 : 30, 'hb');
    add(e1, { id: 'e1-' + (i + 1), mol: s.mol(t.r + x + ' + ' + sv.name),
      names: [t.r + x + ' + ' + sv.name, t.cat + ' + ' + x + '⁻', t.alk + ' + ' + sv.conj + ' + ' + x + '⁻'],
      roles: { x: 'Leaving group', ob: 'Base', h: 'β H' },
      steps: [[['bond:c-x', 'x']], [['ob', 'h'], ['bond:r1-h', 'bond:r1-c']]] });
  });

  /* Alcohol dehydration (acid): the tertiary carbon as in SN1 with OH down; H₃O⁺ below left; a β H up left. */
  var dehy = type({ id: 'dehydration', label: 'Dehydration', group: 'Substitution and elimination',
    goal: 'Draw the acid catalyzed dehydration: protonate the OH, let water leave, then remove a β hydrogen.',
    hints: [[ 'OH is a poor leaving group; water is a good one.', 'A lone pair of the OH oxygen takes the H of H₃O⁺; that H–O bond’s pair stays on the water.' ],
            [ 'Now the leaving group can go on its own.', 'The C–O bond breaks; its pair leaves with the water.' ],
            [ 'A C–H bond next to the positive carbon can give its pair.', 'A water’s lone pair takes the β H; the C–H bond’s pair moves into the bond to the positive carbon.' ]],
    take: 'Protonate OH, water leaves, a β H goes: an alkene.',
    long: 'Acid turns OH (a poor leaving group) into OH₂⁺ (a good one). Water leaves and a carbocation is left (E1); a water molecule takes a β hydrogen and its pair makes the π bond. H₃O⁺ comes back at the end: the acid is a catalyst. The more substituted alkene is the main product (Zaitsev).' });
  var DEHY = [
    { R1: 'Me', R2: 'Me', R3: 'Me', roh: '(CH₃)₃COH', oh2: '(CH₃)₃COH₂⁺', cat: '(CH₃)₃C⁺', alk: '(CH₃)₂C=CH₂' },
    { R1: 'Et', R2: 'Me', R3: 'Me', roh: 'CH₃CH₂C(CH₃)₂OH', oh2: 'CH₃CH₂C(CH₃)₂OH₂⁺', cat: 'CH₃CH₂C⁺(CH₃)₂', alk: '(CH₃)₂C=CHCH₃' },
    { R1: 'Et', R2: 'Et', R3: 'Me', roh: '(CH₃CH₂)₂C(CH₃)OH', oh2: '(CH₃CH₂)₂C(CH₃)OH₂⁺', cat: '(CH₃CH₂)₂C⁺CH₃', alk: 'CH₃CH=C(CH₃)CH₂CH₃' }
  ];
  DEHY.forEach(function(t, i){
    var s = new Sk();
    tert(s, t, 'o', 'O', { lp: 2 });
    s.t('r1', 'h', 'H', t.R1 === 'Et' ? -100 : -150);
    s.a('oa', 'O', 108, 178, { lp: 1, q: 1 }).t('oa', 'ha', 'H', -15);
    add(dehy, { id: 'dehy-' + (i + 1), mol: s.mol(t.roh + ' + H₃O⁺'),
      names: [t.roh + ' + H₃O⁺', t.oh2 + ' + H₂O', t.cat + ' + 2 H₂O', t.alk + ' + H₃O⁺ + H₂O'],
      roles: { o: 'Base', ha: 'Acidic H', h: 'β H' },
      steps: [[['o', 'ha'], ['bond:ha-oa', 'oa']], [['bond:c-o', 'o']], [['oa', 'h'], ['bond:r1-h', 'bond:r1-c']]] });
  });

  /* Alcohol + HX: a 3° alcohol by SN1 (protonate, water leaves, X⁻ adds), a 1° or methyl alcohol by SN2. */
  var rohx = type({ id: 'roh-hx', label: 'Alcohol + HX', group: 'Substitution and elimination',
    goal: 'Turn the alcohol into an alkyl halide: protonate the OH first, then the halide replaces water.',
    hints: [[ 'OH cannot leave as HO⁻; it has to become water first.', 'A lone pair of the OH oxygen takes the H of H–X; the H–X bond breaks onto X.' ],
            [ 'Water is now a good leaving group.', 'On a 3° carbon the C–O bond breaks on its own; on a 1° carbon X⁻ attacks as the C–O bond breaks.' ],
            [ 'The carbocation meets the halide.', 'A lone pair of X⁻ to the positive carbon.' ]],
    take: 'Protonate OH so water can leave; X⁻ takes its place.',
    long: 'HX first protonates the OH, which turns a poor leaving group (HO⁻) into a good one (water). Then a tertiary alcohol loses water to give a carbocation, which X⁻ attacks (SN1); a primary or methyl alcohol cannot make a stable carbocation, so X⁻ pushes water out from the back in one step (SN2).' });
  [{ R1: 'Me', R2: 'Me', R3: 'Me', roh: '(CH₃)₃COH', oh2: '(CH₃)₃COH₂⁺', cat: '(CH₃)₃C⁺', rx: '(CH₃)₃C', x: 'Br' },
   { R1: 'Me', R2: 'Me', R3: 'Me', roh: '(CH₃)₃COH', oh2: '(CH₃)₃COH₂⁺', cat: '(CH₃)₃C⁺', rx: '(CH₃)₃C', x: 'Cl' },
   { R1: 'Et', R2: 'Me', R3: 'Me', roh: 'CH₃CH₂C(CH₃)₂OH', oh2: 'CH₃CH₂C(CH₃)₂OH₂⁺', cat: 'CH₃CH₂C⁺(CH₃)₂', rx: 'CH₃CH₂C(CH₃)₂', x: 'Br' },
   { r: 'CH₃CH₂', R: 'Me', x: 'Br' }, { r: 'CH₃CH₂CH₂', R: 'Et', x: 'Br' }, { r: 'CH₃', R: '', x: 'Br' }, { r: 'CH₃CH₂', R: 'Me', x: 'I' }].forEach(function(t, i){
    var s = new Sk(), x = t.x, hx = 'H' + x;
    if(t.roh){
      tert(s, t, 'o', 'O', { lp: 2 });
      s.a('ha', 'H', 150, 168).t('ha', 'xa', x, 180, { lp: 3 });
      add(rohx, { id: 'rohx-' + (i + 1), mol: s.mol(t.roh + ' + ' + hx), take: 'A 3° alcohol: protonate, water leaves, then X⁻ adds (SN1).', pos: { 1: { xa: [90, 196] }, 2: { xa: [90, 196] } },
        names: [t.roh + ' + ' + hx, t.oh2 + ' + ' + x + '⁻', t.cat + ' + H₂O + ' + x + '⁻', t.rx + x + ' + H₂O'],
        roles: { o: 'Base', ha: 'Acidic H' },
        steps: [[['o', 'ha'], ['bond:ha-xa', 'xa']], [['bond:c-o', 'o']], [['xa', 'c']]] });
    } else {
      s.a('c', 'C', 180, 100).t('c', 'o', 'O', 50, { lp: 2 }).R('c', 'r', t.R, -35, 60);
      s.a('ha', 'H', 186, 178).t('ha', 'xa', x, 180, { lp: 3 });
      add(rohx, { id: 'rohx-' + (i + 1), mol: s.mol(t.r + 'OH + ' + hx), take: 'A 1° alcohol: protonate, then X⁻ pushes water out (SN2).',
        names: [t.r + 'OH + ' + hx, t.r + 'OH₂⁺ + ' + x + '⁻', t.r + x + ' + H₂O'],
        roles: { o: 'Base', ha: 'Acidic H' },
        steps: [[['o', 'ha'], ['bond:ha-xa', 'xa']], [['xa', 'c'], ['bond:c-o', 'o']]] });
    }
  });

  /* Epoxides: the ring O up (180, 46), C1 (the CH₂) down left, C2 (the substituted carbon) down right. */
  function epox(s, sub){
    s.a('o', 'O', 180, 46, { lp: 2 }).a('c1', 'C', 150, 98).a('c2', 'C', 210, 98).b('o', 'c1').b('o', 'c2').b('c1', 'c2');
    s.R('c2', 'q1', sub[0], -20).R('c2', 'q2', sub[1], 105);
  }
  var EPOX = { '': { n: 'Ethylene oxide', sub: ['', ''] }, Me: { n: 'Propylene oxide', sub: ['Me', ''] }, Me2: { n: '2,2-Dimethyloxirane', sub: ['Me', 'Me'] } };
  var epb = type({ id: 'epoxide-base', label: 'Epoxide, base', group: 'Substitution and elimination',
    goal: 'Open the epoxide with a strong nucleophile, then protonate the alkoxide.',
    hints: [[ 'A strong nucleophile does SN2 on the ring: the less hindered carbon.', 'Nucleophile’s lone pair to the CH₂ carbon; that C–O bond breaks onto oxygen.' ],
            [ 'The alkoxide is a strong base.', 'O⁻ lone pair takes the H of the solvent; the H–O bond’s pair stays on the solvent oxygen.' ]],
    take: 'Strong nucleophile: SN2 at the less hindered carbon.',
    long: 'The strained three membered ring opens like an SN2: a strong nucleophile attacks the less hindered carbon from the back and the C–O bond’s pair goes to oxygen, which is released as an alkoxide. The solvent then protonates it.' });
  [['', 'HO⁻', 'H₂O', 'HOCH₂CH₂O⁻', 'HOCH₂CH₂OH'], ['Me', 'CH₃O⁻', 'CH₃OH', 'CH₃OCH₂CH(O⁻)CH₃', 'CH₃OCH₂CH(OH)CH₃'],
   ['Me2', 'CH₃O⁻', 'CH₃OH', 'CH₃OCH₂C(CH₃)₂O⁻', 'CH₃OCH₂C(CH₃)₂OH'], ['Me', 'CN⁻', 'H₂O', 'NCCH₂CH(O⁻)CH₃', 'NCCH₂CH(OH)CH₃'],
   ['', 'CH₃S⁻', 'H₂O', 'CH₃SCH₂CH₂O⁻', 'CH₃SCH₂CH₂OH']].forEach(function(c, i){
    var e = EPOX[c[0]], s = new Sk(), sv = c[2], conj = sv === 'H₂O' ? 'HO⁻' : 'CH₃O⁻';
    epox(s, e.sub);
    NU[c[1]].draw(s, 'nu', 100, 184, -60);
    s.a('os', 'O', 286, 26, { lp: 2 }).t('os', 'hs', 'H', 180);
    if(sv === 'CH₃OH') s.t('os', 'osc', 'C', -40);
    add(epb, { id: 'epb-' + (i + 1), mol: s.mol(e.n + ' + ' + c[1] + ' + ' + sv),
      names: [e.n + ' + ' + c[1] + ' + ' + sv, c[3] + ' + ' + sv, c[4] + ' + ' + conj],
      roles: { nu: 'Nucleophile', c1: 'Less hindered C' },
      steps: [[['nu', 'c1'], ['bond:c1-o', 'o']], [['o', 'hs'], ['bond:hs-os', 'os']]] });
  });
  var epa = type({ id: 'epoxide-acid', label: 'Epoxide, acid', group: 'Substitution and elimination',
    goal: 'Open the epoxide in acid: protonate the oxygen, the weak nucleophile adds to the more substituted carbon, then lose the proton.',
    hints: [[ 'In acid the ring oxygen is protonated first.', 'A lone pair of the ring O takes the H of H₃O⁺; the H–O bond’s pair stays on the water.' ],
            [ 'The C–O bond to the more substituted carbon is the weaker one: most + builds there.', 'The nucleophile’s lone pair to the more substituted carbon; that C–O bond breaks onto the ring O.' ],
            [ 'The oxygen that just bonded is positive and carries an H.', 'Water’s lone pair takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'In acid a weak nucleophile adds at the more substituted C.',
    long: 'In acid the epoxide oxygen is protonated first. The C–O bond to the more substituted carbon is weaker and that carbon holds more of the positive charge, so a weak nucleophile (water, an alcohol) attacks there, from the back. Water then takes the extra proton.' });
  [['CH₃OH', 'CH₃O', 'HOCH₂C(CH₃)₂O(H)CH₃⁺', 'HOCH₂C(CH₃)₂OCH₃'], ['H₂O', 'HO', 'HOCH₂C(CH₃)₂OH₂⁺', 'HOCH₂C(CH₃)₂OH'],
   ['CH₃CH₂OH', 'EtO', 'HOCH₂C(CH₃)₂O(H)CH₂CH₃⁺', 'HOCH₂C(CH₃)₂OCH₂CH₃']].forEach(function(c, i){
    var s = new Sk();
    epox(s, ['Me', 'Me']);
    s.a('ha', 'H', 222, 22).t('ha', 'oa', 'O', -15, { lp: 1, q: 1 });
    s.a('nu', 'O', 282, 170, { lp: 2 }).t('nu', 'hn', 'H', 0);
    if(c[0] !== 'H₂O') s.t('nu', 'nuc', 'C', 120); if(c[0] === 'CH₃CH₂OH') s.t('nuc', 'nud', 'C', 180);
    // drawn by hand after the ring opens: the old ring O (now OH) up left of C1, the new O–C2 bond down right
    var open = { o: [112, 62], ha: [96, 26], nu: [262, 136], hn: [298, 154], nuc: [306, 106], nud: [350, 88], oa: [60, 150] };
    var pos = { 2: open, 3: { o: open.o, ha: open.ha, nu: open.nu, nuc: open.nuc, nud: open.nud, oa: [330, 196], hn: [306, 176] } };
    add(epa, { id: 'epa-' + (i + 1), mol: s.mol('2,2-Dimethyloxirane + H₃O⁺ + ' + c[0]), pos: pos,
      names: ['2,2-Dimethyloxirane + H₃O⁺ + ' + c[0], 'Protonated epoxide + H₂O + ' + c[0], c[2] + ' + H₂O', c[3] + ' + H₃O⁺'],
      roles: { o: 'Base', ha: 'Acidic H', nu: 'Nucleophile' },
      steps: [[['o', 'ha'], ['bond:ha-oa', 'oa']], [['nu', 'c2'], ['bond:c2-o', 'o']], [['oa', 'hn'], ['bond:nu-hn', 'nu']]] });
  });

  /* ======================================================================== */
  /* Alkenes and alkynes                                                        */
  /* ======================================================================== */
  /* An alkene drawn as in propene + HBr: C1 (the less substituted end) up left at (74, 60), C2 at (140, 96) with its
     groups up right (q1) and down (q2), C1's group (p1) up left; the acid H above C1. */
  function alkene(s, a){
    s.a('c1', 'C', 74, 60).a('c2', 'C', 140, 96).b('c1', 'c2', 2);
    s.R('c2', 'q1', a.q1, -30, -60).R('c2', 'q2', a.q2, 90).R('c1', 'p1', a.p1, -150);
  }
  var ALK = {
    propene: { n: 'CH₂=CHCH₃', q1: 'Me', cat: 'CH₃CH⁺CH₃', pre: 'CH₃CH', post: 'CH₃' },
    isobutene: { n: '(CH₃)₂C=CH₂', q1: 'Me', q2: 'Me', cat: '(CH₃)₃C⁺', pre: '(CH₃)₃C', post: '' },
    butene: { n: 'CH₂=CHCH₂CH₃', q1: 'Et', cat: 'CH₃CH⁺CH₂CH₃', pre: 'CH₃CH', post: 'CH₂CH₃' },
    trimethyl: { n: '(CH₃)₂C=CHCH₃', q1: 'Me', q2: 'Me', p1: 'Me', cat: '(CH₃)₂C⁺CH₂CH₃', pre: '(CH₃)₂C', post: 'CH₂CH₃' }
  };
  function sub(a, g){ return a.pre + (a.post ? '(' + g + ')' + a.post : g); }
  var hxa = type({ id: 'hx-add', label: 'HX + alkene', group: 'Alkenes and alkynes', lead: ['propene-hbr'],
    goal: 'Add HX across the alkene: the π bond takes the proton, then X⁻ bonds to the carbocation.',
    hints: [[ 'The π bond is the nucleophile; H–X is the acid.', 'The π bond to the H (at the end that leaves the + on the more substituted carbon); the H–X bond breaks onto X.' ],
            [ 'The carbocation meets the halide.', 'A lone pair of X⁻ to the positive carbon.' ]],
    take: 'The + lands on the more substituted C; X⁻ bonds there.',
    long: 'The π bond takes the proton at its less substituted end, so the positive charge lands on the more substituted carbon (the more stable carbocation). The halide then bonds there: Markovnikov’s rule, from the arrows.' });
  [['propene', 'HCl'], ['isobutene', 'HBr'], ['isobutene', 'HCl'], ['butene', 'HBr'], ['trimethyl', 'HBr'], ['propene', 'HI'], ['butene', 'HCl'], ['trimethyl', 'HCl']].forEach(function(c, i){
    var a = ALK[c[0]], x = c[1].slice(1), s = new Sk();
    alkene(s, a);
    s.a('ha', 'H', 112, 4).t('ha', 'xa', x, -30, { lp: 3 });
    add(hxa, { id: 'hxa-' + (i + 1), mol: s.mol(a.n + ' + ' + c[1]),
      names: [a.n + ' + ' + c[1], a.cat + ' + ' + x + '⁻', sub(a, x).replace('(CH₃)₃C' + x, '(CH₃)₃C' + x)],
      roles: { c1: 'Nucleophile', ha: 'Electrophile' },
      steps: [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-xa', 'xa']], [['xa', 'c2']]] });
  });

  var hyd = type({ id: 'hydration', label: 'Hydration', group: 'Alkenes and alkynes',
    goal: 'Add water across the alkene in acid: protonate, water adds, then lose the proton.',
    hints: [[ 'The π bond takes a proton from H₃O⁺.', 'π bond to the H of H₃O⁺, at the end that leaves the + on the more substituted carbon; the H–O bond’s pair stays on the water.' ],
            [ 'The carbocation meets a water molecule.', 'A lone pair of water’s oxygen to the positive carbon.' ],
            [ 'The new oxygen is positive and carries an H.', 'Another water takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'Protonate, water adds, lose H⁺: Markovnikov alcohol.',
    long: 'H₃O⁺ protonates the π bond so the + lands on the more substituted carbon. Water adds there, and a second water takes the extra proton, which gives H₃O⁺ back: the acid is a catalyst. The OH ends up on the more substituted carbon (Markovnikov).' });
  ['propene', 'isobutene', 'butene', 'trimethyl'].forEach(function(k, i){
    var a = ALK[k], s = new Sk();
    alkene(s, a);
    s.a('ha', 'H', 112, 4).t('ha', 'oa', 'O', -30, { lp: 1, q: 1 });
    s.a('ow', 'O', 214, 150, { lp: 2 }).t('ow', 'hw', 'H', 0);
    var roh = sub(a, 'OH');
    add(hyd, { id: 'hyd-' + (i + 1), mol: s.mol(a.n + ' + H₃O⁺ + H₂O'),
      names: [a.n + ' + H₃O⁺ + H₂O', a.cat + ' + 2 H₂O', sub(a, 'OH₂⁺') + ' + H₂O', roh + ' + H₃O⁺'],
      roles: { c1: 'Nucleophile', ha: 'Acidic H' },
      steps: [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-oa', 'oa']], [['ow', 'c2']], [['oa', 'hw'], ['bond:ow-hw', 'ow']]] });
  });

  /* Rearrangement: CH₂=CH–C3 with C3 up right of C2; the H or CH₃ that shifts drawn on C3, pointing down. */
  var rea = type({ id: 'rearrangement', label: 'Rearrangement', group: 'Alkenes and alkynes',
    goal: 'Protonate the alkene, let the carbocation rearrange (a 1,2 shift), then add the nucleophile.',
    hints: [[ 'The π bond takes the proton at its CH₂ end.', 'π bond to the H; the H–X (or H–O) bond’s pair stays on X (or O).' ],
            [ 'The next carbon is more substituted: a 3° carbocation is more stable than this 2° one.', 'The C–H (or C–CH₃) bond next door moves, pair and all, to the positive carbon: drag that σ bond onto it.' ],
            [ 'The rearranged carbocation meets the nucleophile.', 'A lone pair of the nucleophile to the new positive carbon.' ]],
    take: 'A 1,2 shift turns a 2° carbocation into a 3° one.',
    long: 'A carbocation next to a more substituted carbon can rearrange: a neighboring C–H or C–C bond moves, with both its electrons and the H (hydride shift) or CH₃ (methyl shift), onto the positive carbon. The + moves to where the group came from, a more stable 3° carbon, and the nucleophile bonds there.' });
  [{ g: 'H', x: 'Br', n: 'CH₂=CHCH(CH₃)₂', c2: 'CH₃CH⁺CH(CH₃)₂', c3: 'CH₃CH₂C⁺(CH₃)₂', p: 'CH₃CH₂C(CH₃)₂' },
   { g: 'H', x: 'Cl', n: 'CH₂=CHCH(CH₃)₂', c2: 'CH₃CH⁺CH(CH₃)₂', c3: 'CH₃CH₂C⁺(CH₃)₂', p: 'CH₃CH₂C(CH₃)₂' },
   { g: 'Me', x: 'Br', n: 'CH₂=CHC(CH₃)₃', c2: 'CH₃CH⁺C(CH₃)₃', c3: 'CH₃CH(CH₃)C⁺(CH₃)₂', p: 'CH₃CH(CH₃)C(CH₃)₂' },
   { g: 'Me', x: 'Cl', n: 'CH₂=CHC(CH₃)₃', c2: 'CH₃CH⁺C(CH₃)₃', c3: 'CH₃CH(CH₃)C⁺(CH₃)₂', p: 'CH₃CH(CH₃)C(CH₃)₂' },
   { g: 'H', x: 'OH', n: 'CH₂=CHCH(CH₃)₂', c2: 'CH₃CH⁺CH(CH₃)₂', c3: 'CH₃CH₂C⁺(CH₃)₂', p: 'CH₃CH₂C(CH₃)₂' }].forEach(function(c, i){
    var s = new Sk(), w = c.x === 'OH';
    s.a('c1', 'C', 74, 60).a('c2', 'C', 140, 96).b('c1', 'c2', 2).t('c2', 'c3', 'C', -30);
    // the group that shifts leans toward C2, so its bond grabbed anywhere attacks C2 with the group's end
    s.t('c3', 'm1', 'C', -90).t('c3', 'm2', 'C', 10).t('c3', 'g', c.g === 'H' ? 'H' : 'C', c.g === 'H' ? 110 : 100);
    s.a('ha', 'H', 112, 4);
    var shift = c.g === 'H' ? 'Hydride shift: 3° carbocation' : 'Methyl shift: 3° carbocation', st, names, steps;
    if(w){
      s.t('ha', 'oa', 'O', -30, { lp: 1, q: 1 }).a('ow', 'O', 250, 170, { lp: 2 }).t('ow', 'hw', 'H', 180);
      names = [c.n + ' + H₃O⁺ + H₂O', c.c2 + ' + 2 H₂O', c.c3 + ' + 2 H₂O', c.p + 'OH₂⁺ + H₂O', c.p + 'OH + H₃O⁺'];
      steps = [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-oa', 'oa']], [['bond:c3-g', 'c2', 'g']], [['ow', 'c3']], [['oa', 'hw'], ['bond:ow-hw', 'ow']]];
    } else {
      s.t('ha', 'xa', c.x, -30, { lp: 3 });
      names = [c.n + ' + H' + c.x, c.c2 + ' + ' + c.x + '⁻', c.c3 + ' + ' + c.x + '⁻', c.p + c.x];
      steps = [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-xa', 'xa']], [['bond:c3-g', 'c2', 'g']], [['xa', 'c3']]];
    }
    // the shifted group drawn below C2; the nucleophile then bonds to C3 where that group was
    // after the shift the positive carbon's groups are up and down, so its open side (and the new bond) is to the right
    var pos = { 1: w ? { ow: [304, 68], hw: [340, 52], oa: [74, 150] } : { xa: [300, 130] }, 2: w ? { g: [140, 152], m2: [188.5, 124], ow: [304, 68], hw: [340, 52] } : { g: [140, 152], m2: [188.5, 124], xa: [300, 130] },
      3: w ? { g: [140, 152], m2: [188.5, 124], ow: [244.5, 68], hw: [272, 96] } : { g: [140, 152], m2: [188.5, 124], xa: [244.5, 68] } };
    if(w) pos[4] = { g: [140, 152], m2: [188.5, 124], ow: [244.5, 68] };
    add(rea, { id: 'rea-' + (i + 1), mol: s.mol(names[0]), names: names, pos: pos, roles: { c1: 'Nucleophile', g: c.g === 'H' ? 'Shifts' : 'Shifts' }, steps: steps,
      take: c.g === 'H' ? 'A hydride shift turns a 2° carbocation into a 3° one.' : 'A methyl shift turns a 2° carbocation into a 3° one.' });
  });

  /* Halogenation: the alkene flat, C1 (120, 110) = C2 (176, 110); X–X above; the halonium drawn as a ring. */
  function flatAlkene(s, p, q){
    s.a('c1', 'C', 120, 110).a('c2', 'C', 176, 110).b('c1', 'c2', 2);
    // a hydrogen on the alkene is drawn as a ball (an ethene would otherwise be a small mark beside the cards)
    function H(k0, k, spec, ang){ if(spec) s.R(k0, k, spec, ang); else s.t(k0, k, 'H', ang); }
    H('c1', 'p1', p[0], 150); H('c1', 'p2', p[1], -150); H('c2', 'q1', q[0], 30); H('c2', 'q2', q[1], -30);
  }
  var FLAT = {
    ethene: { n: 'CH₂=CH₂', p: ['', ''], q: ['', ''], pre: '', post: '' },
    propene: { n: 'CH₂=CHCH₃', p: ['', ''], q: ['Me', ''] },
    isobutene: { n: 'CH₂=C(CH₃)₂', p: ['', ''], q: ['Me', 'Me'] },
    butene: { n: 'CH₃CH=CHCH₃', p: ['Me', ''], q: ['Me', ''] }
  };
  var DIHAL = { ethene: function(x){ return x + 'CH₂CH₂' + x; }, propene: function(x){ return 'CH₃CH' + x + 'CH₂' + x; },
    isobutene: function(x){ return '(CH₃)₂C' + x + 'CH₂' + x; }, butene: function(x){ return 'CH₃CH' + x + 'CH' + x + 'CH₃'; } };
  var halo = type({ id: 'halogenation', label: 'Halogenation', group: 'Alkenes and alkynes',
    goal: 'Add X₂ across the alkene through the halonium ion.',
    hints: [[ 'The π bond attacks one X of X₂; that X uses a lone pair to bond to the other carbon too.', 'π bond to the near X; a lone pair of that X to the other carbon; the X–X bond breaks onto the far X.' ],
            [ 'X⁻ opens the three membered ring from the back.', 'A lone pair of X⁻ to a ring carbon; that C–X bond breaks onto the ring X.' ]],
    take: 'A halonium ring, then X⁻ from the back: anti addition.',
    long: 'The π bond attacks a halogen atom while that atom’s lone pair bonds to the other carbon, so a three membered halonium ion forms and X⁻ leaves. X⁻ then opens the ring from the side opposite the ring halogen, so the two halogens end up anti (the 3D shape is not drawn here).' });
  [['ethene', 'Br'], ['propene', 'Br'], ['ethene', 'Cl'], ['isobutene', 'Br'], ['butene', 'Br'], ['propene', 'Cl']].forEach(function(c, i){
    var a = FLAT[c[0]], x = c[1], s = new Sk(), ion = x === 'Br' ? 'Bromonium ion' : 'Chloronium ion';
    flatAlkene(s, a.p, a.q);
    s.a('xa', x, 148, 46, { lp: 3 }).t('xa', 'xb', x, -90, { lp: 3 });
    add(halo, { id: 'hal-' + (i + 1), mol: s.mol(a.n + ' + ' + x + '₂'),
      names: [a.n + ' + ' + x + '₂', ion + ' + ' + x + '⁻', DIHAL[c[0]](x)],
      roles: { c1: 'Nucleophile', xa: 'Electrophile' },
      pos: { 1: { xa: [148, 62], xb: [214, 186] } },
      steps: [[['bond:c1-c2', 'xa', 'c1'], ['xa', 'c2'], ['bond:xa-xb', 'xb']], [['xb', 'c2'], ['bond:c2-xa', 'xa']]] });
  });
  var hh = type({ id: 'halohydrin', label: 'Halohydrin', group: 'Alkenes and alkynes',
    goal: 'Make the halohydrin: halonium ion, water opens it at the more substituted carbon, then lose the proton.',
    hints: [[ 'The π bond attacks one X of X₂; that X uses a lone pair to bond to the other carbon too.', 'π bond to the near X; a lone pair of that X to the other carbon; the X–X bond breaks onto the far X.' ],
            [ 'Water (there is far more of it than X⁻) opens the ring where the + is best held: the more substituted carbon.', 'A lone pair of water to the more substituted ring carbon; that C–X bond breaks onto the ring X.' ],
            [ 'The new oxygen is positive and carries an H.', 'A second water takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'Water opens the halonium at the more substituted C.',
    long: 'With water as the solvent, water (not X⁻) opens the halonium ion. The C–X bond to the more substituted carbon is the weaker one and that carbon holds more of the positive charge, so water attacks there, from the back; a second water takes the proton. OH ends on the more substituted carbon, X on the other.' });
  [['propene', 'Br', 'BrCH₂CH(CH₃)OH₂⁺', 'BrCH₂CH(OH)CH₃'], ['isobutene', 'Br', 'BrCH₂C(CH₃)₂OH₂⁺', 'BrCH₂C(CH₃)₂OH'],
   ['ethene', 'Br', 'BrCH₂CH₂OH₂⁺', 'BrCH₂CH₂OH'], ['propene', 'Cl', 'ClCH₂CH(CH₃)OH₂⁺', 'ClCH₂CH(OH)CH₃']].forEach(function(c, i){
    var a = FLAT[c[0]], x = c[1], s = new Sk(), ion = x === 'Br' ? 'Bromonium ion' : 'Chloronium ion';
    flatAlkene(s, a.p, a.q);
    s.a('xa', x, 148, 46, { lp: 3 }).t('xa', 'xb', x, -90, { lp: 3 });
    s.a('ow', 'O', 224, 172, { lp: 2 }).t('ow', 'hw', 'H', 20).a('ob', 'O', 300, 150, { lp: 2 });
    add(hh, { id: 'hh-' + (i + 1), mol: s.mol(a.n + ' + ' + x + '₂ + 2 H₂O'),
      names: [a.n + ' + ' + x + '₂ + 2 H₂O', ion + ' + ' + x + '⁻ + 2 H₂O', c[2] + ' + ' + x + '⁻ + H₂O', c[3] + ' + H₃O⁺ + ' + x + '⁻'],
      roles: { c1: 'Nucleophile', xa: 'Electrophile' },
      pos: { 1: { xa: [148, 62], xb: [60, 20] } },
      steps: [[['bond:c1-c2', 'xa', 'c1'], ['xa', 'c2'], ['bond:xa-xb', 'xb']], [['ow', 'c2'], ['bond:c2-xa', 'xa']], [['ob', 'hw'], ['bond:ow-hw', 'ow']]] });
  });

  /* Alkynes: R–C≡C–H drawn flat, C1 (the CH end) at (110, 100). */
  var hxy = type({ id: 'alkyne-hx', label: 'HX + alkyne', group: 'Alkenes and alkynes',
    goal: 'Add HX to the alkyne: one π bond takes the proton, then X⁻ bonds to the vinyl cation.',
    hints: [[ 'One π bond of the triple bond is the nucleophile.', 'A π bond to the H, at the CH end so the + lands on the inner carbon; the H–X bond breaks onto X.' ],
            [ 'The vinyl cation meets the halide.', 'A lone pair of X⁻ to the positive carbon.' ]],
    take: 'One π bond takes H⁺; X⁻ bonds to the inner carbon.',
    long: 'An alkyne adds HX like an alkene: one of its two π bonds takes the proton at the terminal CH, so the positive charge lands on the inner, more substituted carbon (a vinyl cation), and the halide bonds there (Markovnikov). The other π bond stays: a haloalkene.' });
  [['CH₃C≡CH', 'Me', 'HBr', 'CH₂=C⁺CH₃', 'CH₂=CBrCH₃'], ['CH₃C≡CH', 'Me', 'HCl', 'CH₂=C⁺CH₃', 'CH₂=CClCH₃'],
   ['CH₃CH₂C≡CH', 'Et', 'HBr', 'CH₂=C⁺CH₂CH₃', 'CH₂=CBrCH₂CH₃']].forEach(function(c, i){
    var s = new Sk(), x = c[2].slice(1);
    s.a('c1', 'C', 110, 100).t('c1', 'c2', 'C', 0, { n: 3 }).R('c2', 'c3', c[1], 0, -60);
    s.a('ha', 'H', 96, 44).t('ha', 'xa', x, -150, { lp: 3 });
    var et = c[1] === 'Et';
    var pos = { 1: { c2: [164, 110], c3: [220, 110], c32: et ? [248, 61.5] : undefined, xa: [70, 170] },
                2: { c2: [159, 128], c3: [208, 100], c32: et ? [236, 51.5] : undefined, xa: [159, 184] } };
    [1, 2].forEach(function(k){ if(!et) delete pos[k].c32; });
    add(hxy, { id: 'hxy-' + (i + 1), mol: s.mol(c[0] + ' + ' + c[2]), pos: pos,
      names: [c[0] + ' + ' + c[2], c[3] + ' + ' + x + '⁻', c[4]], roles: { c1: 'Nucleophile', ha: 'Electrophile' },
      steps: [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-xa', 'xa']], [['xa', 'c2']]] });
  });
  var acy = type({ id: 'acetylide', label: 'Acetylide + RX', group: 'Alkenes and alkynes',
    goal: 'Deprotonate the terminal alkyne, then let the acetylide do SN2 on the alkyl halide.',
    hints: [[ 'A terminal alkyne’s C–H is acidic enough for NH₂⁻ (pKa about 25).', 'NH₂⁻ lone pair to the alkyne H; the C–H bond’s pair stays on carbon.' ],
            [ 'The acetylide is a strong carbon nucleophile.', 'Its lone pair to the carbon holding the halogen; that C–X bond breaks onto X (SN2).' ]],
    take: 'Deprotonate, then the acetylide does SN2: a new C–C bond.',
    long: 'NH₂⁻ takes the proton of a terminal alkyne (pKa about 25; NH₃ is about 38), which gives an acetylide ion. Its lone pair on carbon then attacks a methyl or primary alkyl halide by SN2: a new carbon–carbon bond, so a longer alkyne.' });
  [['HC≡CH', '', 'CH₃CH₂Br', 'Me', 'Br', 'HC≡C⁻', 'HC≡CCH₂CH₃'], ['CH₃C≡CH', 'Me', 'CH₃Br', '', 'Br', 'CH₃C≡C⁻', 'CH₃C≡CCH₃'],
   ['CH₃C≡CH', 'Me', 'CH₃CH₂Br', 'Me', 'Br', 'CH₃C≡C⁻', 'CH₃C≡CCH₂CH₃'], ['CH₃CH₂C≡CH', 'Et', 'CH₃I', '', 'I', 'CH₃CH₂C≡C⁻', 'CH₃CH₂C≡CCH₃']].forEach(function(c, i){
    var s = new Sk();
    s.a('c1', 'C', 150, 96).t('c1', 'c2', 'C', 0, { n: 3 }).R('c2', 'c3', c[1], 0, -60).t('c1', 'h', 'H', 180);
    s.a('b', 'N', 82, 44, { lp: 2, q: -1 });
    s.a('ce', 'C', 104, 176).t('ce', 'xe', c[4], 150, { lp: 3 }).R('ce', 'cr', c[3], 30);
    add(acy, { id: 'acy-' + (i + 1), mol: s.mol(c[0] + ' + NH₂⁻ + ' + c[2]),
      names: [c[0] + ' + NH₂⁻ + ' + c[2], c[5] + ' + NH₃ + ' + c[2], c[6] + ' + NH₃ + ' + c[4] + '⁻'],
      roles: { b: 'Base', h: 'Acidic H', ce: 'Electrophile' },
      steps: [[['b', 'h'], ['bond:c1-h', 'c1']], [['c1', 'ce'], ['bond:ce-xe', 'xe']]] });
  });

  /* Keto–enol tautomerization: the enol's O up at (150, 40) with its H up left, C2 at (150, 96), C1 (=CH₂) down right. */
  var taut = type({ id: 'tautomer', label: 'Tautomerization', group: 'Alkenes and alkynes',
    goal: 'Turn the enol into its keto form: the H moves from oxygen to carbon in two steps.',
    hints: [[ 'In acid the C=C carbon is protonated first; in base the O–H is deprotonated first.', 'Acid: a lone pair of O into the C–O bond, the C=C π bond to the H of H₃O⁺, that H–O bond onto its O. Base: HO⁻ takes the O–H proton.' ],
            [ 'Finish by moving the other H.', 'Acid: water takes the H on the positive O. Base: O⁻ pushes down to make C=O while the C=C π bond takes an H from water.' ]],
    take: 'The H moves from O to C: the C=O form is more stable.',
    long: 'An enol and its keto form differ only in where one H and one π bond are (they are tautomers, not resonance forms). Acid moves the H on first (to carbon) and takes it off second (from oxygen); base takes it off first (from oxygen) and puts it on second (on carbon). The keto form, with its strong C=O, is favored. This is the last step of alkyne hydration.' });
  [['Me', 'CH₂=C(OH)CH₃', 'CH₃C(=OH⁺)CH₃', 'CH₃COCH₃', 'CH₂=C(O⁻)CH₃'], ['', 'CH₂=CHOH', 'CH₃CH=OH⁺', 'CH₃CHO', 'CH₂=CHO⁻'],
   ['Et', 'CH₂=C(OH)CH₂CH₃', 'CH₃C(=OH⁺)CH₂CH₃', 'CH₃COCH₂CH₃', 'CH₂=C(O⁻)CH₂CH₃']].forEach(function(c, i){
    ['acid', 'base'].forEach(function(m){
      if(m === 'base' && i === 2) return;
      var s = new Sk();
      s.a('o', 'O', 150, 40, { lp: 2 }).t('o', 'ho', 'H', -150).t('o', 'c2', 'C', 90).t('c2', 'c1', 'C', 30, { n: 2 }).R('c2', 'r', c[0], 150, 60);
      if(m === 'acid'){
        s.a('ha', 'H', 232, 150).t('ha', 'oa', 'O', 30, { lp: 1, q: 1 });
        add(taut, { id: 'taut-' + (taut.examples.length + 1), mol: s.mol(c[1] + ' + H₃O⁺'), take: 'Acid: H⁺ onto carbon first, then off oxygen.',
          names: [c[1] + ' + H₃O⁺', c[2] + ' + H₂O', c[3] + ' + H₃O⁺'], roles: { c1: 'Nucleophile', ha: 'Acidic H' },
          steps: [[['o', 'bond:o-c2'], ['bond:c1-c2', 'ha', 'c1'], ['bond:ha-oa', 'oa']], [['oa', 'ho'], ['bond:o-ho', 'o']]] });
      } else {
        s.a('b', 'O', 60, 24, { lp: 3, q: -1 });
        add(taut, { id: 'taut-' + (taut.examples.length + 1), mol: s.mol(c[1] + ' + HO⁻'), take: 'Base: H⁺ off oxygen first, then onto carbon.',
          names: [c[1] + ' + HO⁻', c[4] + ' + H₂O', c[3] + ' + HO⁻'], roles: { b: 'Base', ho: 'Acidic H' },
          steps: [[['b', 'ho'], ['bond:o-ho', 'o']], [['o', 'bond:o-c2'], ['bond:c1-c2', 'ho', 'c1'], ['bond:b-ho', 'b']]] });
      }
    });
  });

  /* ======================================================================== */
  /* Carbonyls                                                                  */
  /* ======================================================================== */
  /* A carbonyl at (180, 100), O up, its groups down left (g1) and down right (g2); nucleophiles come from below. */
  function carbonyl(s, g1, g2){
    s.a('c', 'C', 180, 100).t('c', 'o', 'O', -90, { n: 2, lp: 2 });
    if(g1) s.R('c', 'g1', g1, 150, -60);
    if(g2) s.R('c', 'g2', g2, 30, 60);
  }
  var CARB = {
    HCHO: { n: 'HCHO', g: ['', ''], pre: 'CH₂', H: 'CH₃OH', Me: 'CH₃CH₂OH' },
    CH3CHO: { n: 'CH₃CHO', g: ['Me', ''], pre: 'CH₃CH', H: 'CH₃CH₂OH', Me: '(CH₃)₂CHOH', prot: 'CH₃CH=OH⁺' },
    acetone: { n: 'CH₃COCH₃', g: ['Me', 'Me'], pre: '(CH₃)₂C', H: '(CH₃)₂CHOH', Me: '(CH₃)₃COH', prot: '(CH₃)₂C=OH⁺' },
    propanal: { n: 'CH₃CH₂CHO', g: ['Et', ''], pre: 'CH₃CH₂CH', H: 'CH₃CH₂CH₂OH', Me: 'CH₃CH₂CH(OH)CH₃' }
  };
  CARB.HCHO.prot = 'CH₂=OH⁺';
  function alk(o){ return o.replace('OH', 'O⁻'); }
  var CNU = {
    'H⁻': { g: 'H', acid: 'H₂O', conj: 'HO⁻', draw: function(s){ s.a('nu', 'H', 180, 186, { lp: 1, q: -1 }); } },
    'CH₃⁻': { g: 'Me', acid: 'H₃O⁺', conj: 'H₂O', draw: function(s){ s.a('nu', 'C', 180, 192, { lp: 1, q: -1 }); } },
    'CN⁻': { g: 'CN', acid: 'HCN', conj: 'CN⁻', draw: function(s){ NU['CN⁻'].draw(s, 'nu', 180, 192, -90); } },
    'HC≡C⁻': { g: 'C≡CH', acid: 'H₂O', conj: 'HO⁻', draw: function(s){ s.a('nu', 'C', 180, 192, { lp: 1, q: -1 }).t('nu', 'nu2', 'C', 90, { n: 3 }); } }
  };
  var ACID = {
    'H₂O': function(s){ s.a('hs', 'H', 228, 28).t('hs', 'as', 'O', -20, { lp: 2 }); },
    'H₃O⁺': function(s){ s.a('hs', 'H', 228, 28).t('hs', 'as', 'O', -20, { lp: 1, q: 1 }); },
    'HCN': function(s){ s.a('hs', 'H', 228, 28).t('hs', 'as', 'C', -20).t('as', 'an', 'N', -20, { n: 3, lp: 1 }); }
  };
  var cadd = type({ id: 'carbonyl-add', label: 'Addition to C=O', group: 'Carbonyls',
    goal: 'Add the nucleophile to the carbonyl carbon, then protonate the alkoxide.',
    hints: [[ 'The carbonyl carbon is δ+; the nucleophile’s pair goes there.', 'Nucleophile’s pair to the carbonyl carbon; the C=O π bond moves onto oxygen.' ],
            [ 'The alkoxide O⁻ is a strong base.', 'O⁻ lone pair takes the H of the acid; that H–A bond’s pair stays on A.' ]],
    take: 'Nucleophile adds to C, π goes to O; then O⁻ takes H⁺.',
    long: 'The carbonyl carbon is electron poor. A strong nucleophile’s pair makes a new bond to it while the C=O π bond’s pair moves onto oxygen, which gives a tetrahedral alkoxide; an acid then protonates it to the alcohol. Here H⁻ stands for NaBH₄ or LiAlH₄, and CH₃⁻ for CH₃MgBr (the metal is left out); cyanide is protonated by HCN.' });
  var cc = [];
  ['HCHO', 'CH3CHO', 'acetone', 'propanal'].forEach(function(k){ cc.push([k, 'H⁻']); cc.push([k, 'CH₃⁻']); });
  ['CH3CHO', 'acetone', 'HCHO'].forEach(function(k){ cc.push([k, 'CN⁻']); });
  ['acetone', 'CH3CHO'].forEach(function(k){ cc.push([k, 'HC≡C⁻']); });
  mix(cc, 9).forEach(function(c, i){
    var a = CARB[c[0]], nu = CNU[c[1]], s = new Sk();
    carbonyl(s, a.g[0], a.g[1]); nu.draw(s); ACID[nu.acid](s);
    var prod = a[nu.g] || a.pre + '(OH)' + nu.g;
    add(cadd, { id: 'cadd-' + (i + 1), mol: s.mol(a.n + ' + ' + c[1] + ' + ' + nu.acid),
      names: [a.n + ' + ' + c[1] + ' + ' + nu.acid, alk(prod) + ' + ' + nu.acid, prod + ' + ' + nu.conj],
      roles: { nu: 'Nucleophile', c: 'Electrophile' },
      steps: [[['nu', 'c'], ['bond:c-o', 'o']], [['o', 'hs'], ['bond:hs-as', 'as']]] });
  });

  var hemi = type({ id: 'hemiacetal', label: 'Hemiacetal', group: 'Carbonyls',
    goal: 'Make the hemiacetal in acid: protonate the C=O, the alcohol adds, then lose the proton.',
    hints: [[ 'An alcohol is a weak nucleophile; acid makes the carbonyl a better electrophile.', 'A lone pair of the C=O oxygen takes the H of H₃O⁺; that H–O bond’s pair stays on the water.' ],
            [ 'The protonated carbonyl carbon is very electron poor.', 'The alcohol oxygen’s lone pair to the carbonyl carbon; the C=O π bond moves onto the positive oxygen.' ],
            [ 'The oxygen that just bonded is positive and carries an H.', 'Water takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'Acid: protonate C=O, the alcohol adds, then lose H⁺.',
    long: 'A neutral alcohol is too weak a nucleophile for a plain carbonyl, so acid protonates the carbonyl oxygen first, which makes the carbon far more electron poor. The alcohol adds, the π bond’s pair goes onto the positive oxygen, and water takes the extra proton: a hemiacetal (OH and OR on one carbon), with H₃O⁺ back.' });
  [['CH3CHO', 'Me'], ['CH3CHO', 'Et'], ['acetone', 'Me'], ['HCHO', 'Me']].forEach(function(c, i){
    var a = CARB[c[0]], s = new Sk(), R = c[1] === 'Me' ? 'CH₃' : 'CH₂CH₃', roh = c[1] === 'Me' ? 'CH₃OH' : 'CH₃CH₂OH';
    carbonyl(s, a.g[0], a.g[1]);
    s.a('ha', 'H', 228, 28).t('ha', 'oa', 'O', -20, { lp: 1, q: 1 });
    s.a('nu', 'O', 180, 192, { lp: 2 }).t('nu', 'hn', 'H', 30).R('nu', 'nr', c[1], 150, -60);
    add(hemi, { id: 'hemi-' + (i + 1), mol: s.mol(a.n + ' + H₃O⁺ + ' + roh),
      names: [a.n + ' + H₃O⁺ + ' + roh, a.prot + ' + H₂O + ' + roh, a.pre + '(OH)O(H)' + R + '⁺ + H₂O', a.pre + '(OH)O' + R + ' + H₃O⁺'],
      roles: { o: 'Base', ha: 'Acidic H', nu: 'Nucleophile' },
      steps: [[['o', 'ha'], ['bond:ha-oa', 'oa']], [['nu', 'c'], ['bond:c-o', 'o']], [['oa', 'hn'], ['bond:nu-hn', 'nu']]] });
  });

  /* Acyl compounds: C at (180, 100), O up, R down left, the leaving group (Cl, OR) down right; nucleophile from below. */
  var acyl = type({ id: 'acyl', label: 'Acyl substitution', group: 'Carbonyls', lead: ['acetyl-chloride-nu'],
    goal: 'Substitute the acid chloride: add the nucleophile, then let the intermediate collapse and push out chloride.',
    hints: [[ 'Addition first: the nucleophile goes to the acyl carbon.', 'Nucleophile’s pair to the C; the C=O π bond moves onto oxygen.' ],
            [ 'The tetrahedral intermediate collapses: C=O forms again and the best leaving group goes.', 'O⁻ lone pair back down into the C–O bond; the C–Cl bond breaks onto Cl.' ],
            [ 'The nitrogen that added is positive and carries an H.', 'A second amine takes that H; the N–H bond’s pair stays on nitrogen.' ]],
    take: 'Add, then eliminate: C=O opens, then closes and Cl⁻ leaves.',
    long: 'Acyl substitution is addition, then elimination: the nucleophile adds to the acyl carbon and the C=O opens to a tetrahedral intermediate; then the C=O closes again and pushes out the best leaving group on that carbon (chloride, the weakest base). With a neutral amine a second amine takes the extra proton.' });
  [['CH₃', 'Me', 'CH₃CH₂O⁻', 'OCH₂CH₃'], ['CH₃', 'Me', 'CH₃S⁻', 'SCH₃'], ['CH₃CH₂', 'Et', 'CH₃O⁻', 'OCH₃'], ['CH₃CH₂', 'Et', 'CH₃CH₂O⁻', 'OCH₂CH₃'],
   ['CH₃', 'Me', 'NH₃'], ['CH₃CH₂', 'Et', 'NH₃'], ['CH₃', 'Me', 'CH₃NH₂']].forEach(function(c, i){
    var s = new Sk(), r = c[0], amine = !c[3];
    s.a('c', 'C', 180, 100).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).R('c', 'g1', c[1], 150, -60).t('c', 'cl', 'Cl', 30, { lp: 3 });
    var steps = [[['nu', 'c'], ['bond:c-o', 'o']], [['o', 'bond:c-o'], ['bond:c-cl', 'cl']]], names;
    if(!amine){
      NU[c[2]].draw(s, 'nu', 180, 190, -90);
      names = [r + 'COCl + ' + c[2], r + 'C(O⁻)(Cl)' + c[3], r + 'CO' + c[3] + ' + Cl⁻'];
    } else {
      var me = c[2] === 'CH₃NH₂';
      s.a('nu', 'N', 180, 188, { lp: 1 }).t('nu', 'hn', 'H', 150);
      if(me) s.t('nu', 'nc', 'C', 40);
      s.a('b', 'N', 84, 214, { lp: 1 }); if(me) s.t('b', 'bc', 'C', 200);
      var nh = me ? 'NH₂CH₃⁺' : 'NH₃⁺', am = me ? 'NHCH₃' : 'NH₂', two = me ? '2 CH₃NH₂' : '2 NH₃';
      names = [r + 'COCl + ' + two, r + 'C(O⁻)(Cl)' + nh + ' + ' + c[2], r + 'CO' + nh + ' + Cl⁻ + ' + c[2], r + 'CO' + am + ' + ' + (me ? 'CH₃NH₃⁺' : 'NH₄⁺') + ' + Cl⁻'];
      steps.push([['b', 'hn'], ['bond:nu-hn', 'nu']]);
    }
    add(acyl, { id: 'acyl-' + (i + 1), mol: s.mol(names[0]), names: names, roles: { nu: 'Nucleophile', c: 'Electrophile', cl: 'Leaving group' }, steps: steps,
      take: amine ? 'Add, eliminate Cl⁻, then lose H⁺: an amide.' : null });
  });

  var sap = type({ id: 'saponification', label: 'Saponification', group: 'Carbonyls',
    goal: 'Hydrolyze the ester with hydroxide: add, collapse, then the proton transfer that makes it go to completion.',
    hints: [[ 'Hydroxide adds to the ester carbonyl.', 'HO⁻ pair to the acyl carbon; the C=O π bond moves onto oxygen.' ],
            [ 'The intermediate collapses and the alkoxide leaves.', 'O⁻ lone pair back down into the C–O bond; the C–OR bond breaks onto the OR oxygen.' ],
            [ 'An alkoxide and a carboxylic acid cannot stay together.', 'The alkoxide’s lone pair takes the acid’s O–H proton; that O–H bond’s pair stays on oxygen.' ]],
    take: 'Add, push out RO⁻, then RO⁻ takes the acid’s H.',
    long: 'Base hydrolysis (saponification) is acyl substitution with hydroxide: it adds, and the intermediate collapses to push out the alkoxide. The alkoxide (a strong base) then takes the carboxylic acid’s proton (pKa about 5), which is why the reaction cannot run back: the products are a carboxylate and an alcohol.' });
  [['CH₃', 'Me', 'CH₃', 'Me'], ['CH₃', 'Me', 'CH₂CH₃', 'Et'], ['CH₃CH₂', 'Et', 'CH₃', 'Me'], ['H', '', 'CH₃', 'Me']].forEach(function(c, i){
    var s = new Sk(), r = c[0], R = c[2];
    s.a('c', 'C', 180, 100).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).R('c', 'g1', c[1], 150, -60).t('c', 'or', 'O', 30, { lp: 2 }).R('or', 'orr', c[3], -30, 60);
    s.a('nu', 'O', 180, 190, { lp: 3, q: -1 }).t('nu', 'hh', 'H', 150);
    var est = (r === 'H' ? 'HCOO' : r + 'COO') + R, acid = (r === 'H' ? 'HCOOH' : r + 'COOH');
    add(sap, { id: 'sap-' + (i + 1), mol: s.mol(est + ' + HO⁻'),
      names: [est + ' + HO⁻', (r === 'H' ? 'HC' : r + 'C') + '(O⁻)(OH)O' + R, acid + ' + ' + R + 'O⁻', acid.replace('OOH', 'OO⁻') + ' + ' + R + 'OH'],
      roles: { nu: 'Nucleophile', c: 'Electrophile', or: 'Leaving group' },
      steps: [[['nu', 'c'], ['bond:c-o', 'o']], [['o', 'bond:c-o'], ['bond:c-or', 'or']], [['or', 'hh'], ['bond:nu-hh', 'nu']]] });
  });

  /* ======================================================================== */
  /* Enolates                                                                   */
  /* ======================================================================== */
  var enol = type({ id: 'enolate', label: 'Enolate formation', group: 'Enolates',
    goal: 'Make the enolate: the base takes an α hydrogen and the C=O π bond moves onto oxygen.',
    hints: [[ 'An α hydrogen (on the carbon next to C=O) is acidic: its anion is shared with oxygen.', 'Base lone pair to the α H; that C–H bond’s pair into the C–C bond to the carbonyl; the C=O π bond onto oxygen.' ]],
    take: 'Base takes an α H; the charge is shared with oxygen.',
    long: 'A hydrogen on the carbon next to a carbonyl is acidic (pKa about 20 for a ketone) because the anion left is an enolate: its pair is shared between the α carbon and the oxygen. Three arrows: the base takes the α H, the C–H bond’s pair makes the C=C, and the C=O π bond’s pair moves onto oxygen. LDA, a strong bulky base, takes the H on the less substituted side (the kinetic enolate).' });
  [['CH₃COCH₃', 'Me', 'HO⁻', 'CH₂=C(O⁻)CH₃'], ['CH₃CHO', '', 'CH₃CH₂O⁻', 'CH₂=CHO⁻'], ['CH₃COOCH₂CH₃', 'OEt', 'CH₃CH₂O⁻', 'CH₂=C(O⁻)OCH₂CH₃'],
   ['CH₃COCH₃', 'Me', 'LDA', 'CH₂=C(O⁻)CH₃'], ['CH₃COCH₂CH₃', 'Et', 'LDA', 'CH₂=C(O⁻)CH₂CH₃']].forEach(function(c, i){
    var s = new Sk();
    s.a('c', 'C', 200, 90).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).t('c', 'ca', 'C', 150).t('ca', 'h', 'H', 210);
    if(c[1] === 'OEt') s.t('c', 'g2', 'O', 30, { lp: 2 }).t('g2', 'g3', 'C', -30).t('g3', 'g4', 'C', 30); else s.R('c', 'g2', c[1], 30, -60);
    var conj;
    if(c[2] === 'LDA'){ s.a('b', 'N', 52, 150, { lp: 2, q: -1 }).t('b', 'bi', 'iPr', 210).t('b', 'bj', 'iPr', 120); conj = '((CH₃)₂CH)₂NH'; }
    else { NU[c[2]].draw(s, 'b', 56, 150, 0); conj = c[2] === 'HO⁻' ? 'H₂O' : 'CH₃CH₂OH'; }
    var bn = c[2] === 'LDA' ? 'LDA' : c[2];
    add(enol, { id: 'enol-' + (i + 1), mol: s.mol(c[0] + ' + ' + bn), take: c[2] === 'LDA' && c[1] === 'Et' ? 'LDA takes the H on the less substituted side.' : null,
      names: [c[0] + ' + ' + bn, c[3] + ' + ' + conj], roles: { b: 'Base', h: 'α H' },
      steps: [[['b', 'h'], ['bond:ca-h', 'bond:ca-c'], ['bond:c-o', 'o']]] });
  });

  /* Aldol: carbonyl A up left (its α C toward B), carbonyl B right, HO⁻ below. */
  var ald = type({ id: 'aldol', label: 'Aldol addition', group: 'Enolates',
    goal: 'Draw the aldol addition: make the enolate, let it attack the second carbonyl, then protonate the alkoxide.',
    hints: [[ 'Hydroxide takes an α hydrogen.', 'Base to the α H; that C–H bond’s pair into the C–C bond; the C=O π bond onto oxygen.' ],
            [ 'The enolate’s α carbon is the nucleophile; the other molecule’s carbonyl carbon is the electrophile.', 'O⁻ pair down into the C–O bond; the C=C π bond (its α end) to the other carbonyl carbon; that C=O π bond onto its oxygen.' ],
            [ 'The new alkoxide is a strong base; the water made in step 1 is there.', 'O⁻ lone pair takes an H of the water; the O–H bond’s pair stays on that oxygen.' ]],
    take: 'Enolate adds to a C=O: a new C–C bond and a β OH.',
    long: 'Base makes a little enolate. Its α carbon attacks the carbonyl carbon of a second molecule (the C=O π pair goes onto that oxygen), which makes a new carbon–carbon bond, and the alkoxide takes a proton from water: a β hydroxy carbonyl (the aldol), with hydroxide back.' });
  [{ n: '2 CH₃CHO', a: '', b1: '', b2: 'Me', aa: '', en: 'CH₂=CHO⁻', m: 'CH₃CHO', ax: 'CH₃CH(O⁻)CH₂CHO', p: 'CH₃CH(OH)CH₂CHO' },
   { n: '2 CH₃CH₂CHO', a: '', b1: '', b2: 'Et', aa: 'Me', en: 'CH₃CH=CHO⁻', m: 'CH₃CH₂CHO', ax: 'CH₃CH₂CH(O⁻)CH(CH₃)CHO', p: 'CH₃CH₂CH(OH)CH(CH₃)CHO' },
   { n: '2 CH₃COCH₃', a: 'Me', b1: 'Me', b2: 'Me', aa: '', en: 'CH₂=C(O⁻)CH₃', m: 'CH₃COCH₃', ax: '(CH₃)₂C(O⁻)CH₂COCH₃', p: '(CH₃)₂C(OH)CH₂COCH₃' }].forEach(function(c, i){
    var s = new Sk();
    s.a('cA', 'C', 90, 70).t('cA', 'oA', 'O', -90, { n: 2, lp: 2 }).t('cA', 'caA', 'C', 30).t('caA', 'h', 'H', 90).R('cA', 'rA', c.a, 150).R('caA', 'aa', c.aa, -30);
    s.a('cB', 'C', 246, 110).t('cB', 'oB', 'O', -90, { n: 2, lp: 2 }).R('cB', 'rB1', c.b1, 30).R('cB', 'rB2', c.b2, 150, -60);
    s.a('b', 'O', 122, 192, { lp: 3, q: -1 });
    add(ald, { id: 'ald-' + (i + 1), mol: s.mol(c.n + ' + HO⁻'),
      names: [c.n + ' + HO⁻', c.en + ' + ' + c.m + ' + H₂O', c.ax + ' + H₂O', c.p + ' + HO⁻'],
      roles: { b: 'Base', h: 'α H', cB: 'Electrophile' },
      steps: [[['b', 'h'], ['bond:caA-h', 'bond:caA-cA'], ['bond:cA-oA', 'oA']],
              [['oA', 'bond:oA-cA'], ['bond:caA-cA', 'cB', 'caA'], ['bond:cB-oB', 'oB']],
              [['oB', 'h'], ['bond:b-h', 'b']]] });
  });

  var e1cb = type({ id: 'aldol-condensation', label: 'Aldol condensation', group: 'Enolates',
    goal: 'Dehydrate the aldol: make the enolate, then let it push out hydroxide.',
    hints: [[ 'Hydroxide takes the α hydrogen (between the C=O and the C–OH).', 'Base to the α H; that C–H bond’s pair into the C–C bond; the C=O π bond onto oxygen.' ],
            [ 'The enolate pushes its electrons on until hydroxide leaves from the β carbon.', 'O⁻ pair into the C–O bond; the C=C π bond moves into the α–β bond; the C–OH bond breaks onto oxygen.' ]],
    take: 'E1cB: enolate first, then HO⁻ leaves: a C=C next to C=O.',
    long: 'Hydroxide is a poor leaving group, but an aldol loses it with heat in base by E1cB: the base makes the enolate first (the conjugate base, cB), and that enolate then pushes hydroxide out from the β carbon in a second step (E1). The product’s C=C is conjugated with the C=O: an α,β unsaturated carbonyl.' });
  [{ n: 'CH₃CH(OH)CH₂CHO', r: '', b1: 'Me', b2: '', aa: '', en: 'CH₃CH(OH)CH=CHO⁻', p: 'CH₃CH=CHCHO' },
   { n: '(CH₃)₂C(OH)CH₂COCH₃', r: 'Me', b1: 'Me', b2: 'Me', aa: '', en: '(CH₃)₂C(OH)CH=C(O⁻)CH₃', p: '(CH₃)₂C=CHCOCH₃' },
   { n: 'CH₃CH₂CH(OH)CH(CH₃)CHO', r: '', b1: 'Et', b2: '', aa: 'Me', en: 'CH₃CH₂CH(OH)C(CH₃)=CHO⁻', p: 'CH₃CH₂CH=C(CH₃)CHO' }].forEach(function(c, i){
    var s = new Sk();
    s.a('c', 'C', 216, 92).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).R('c', 'r', c.r, 30).t('c', 'ca', 'C', 150).t('ca', 'h', 'H', 90).R('ca', 'aa', c.aa, -90);
    s.t('ca', 'cb', 'C', 210).t('cb', 'oh', 'O', -90, { lp: 2 }).R('cb', 'b1', c.b1, 150, 60).R('cb', 'b2', c.b2, 90);
    s.a('b', 'O', 220, 178, { lp: 3, q: -1 });
    add(e1cb, { id: 'e1cb-' + (i + 1), mol: s.mol(c.n + ' + HO⁻'),
      names: [c.n + ' + HO⁻', c.en + ' + H₂O', c.p + ' + HO⁻ + H₂O'], roles: { b: 'Base', h: 'α H', oh: 'Leaving group' },
      steps: [[['b', 'h'], ['bond:ca-h', 'bond:ca-c'], ['bond:c-o', 'o']], [['o', 'bond:o-c'], ['bond:c-ca', 'bond:ca-cb'], ['bond:cb-oh', 'oh']]] });
  });

  var cla = type({ id: 'claisen', label: 'Claisen', group: 'Enolates',
    goal: 'Draw the Claisen condensation: enolate, addition to the second ester, collapse, then the deprotonation that drives it.',
    hints: [[ 'The alkoxide takes an α hydrogen of one ester.', 'Base to the α H; that C–H bond’s pair into the C–C bond; the C=O π bond onto oxygen.' ],
            [ 'The enolate’s α carbon attacks the other ester’s carbonyl carbon.', 'O⁻ pair down into the C–O bond; the C=C π bond (its α end) to the other carbonyl carbon; that C=O π bond onto its oxygen.' ],
            [ 'The tetrahedral intermediate collapses and the alkoxide leaves.', 'O⁻ pair back into the C–O bond; the C–OR bond breaks onto the OR oxygen.' ],
            [ 'The CH between the two C=O groups is very acidic (pKa about 11).', 'The alkoxide takes that H; the C–H pair into the C–C bond to the ketone; the ketone C=O π bond onto oxygen.' ]],
    take: 'Enolate adds, RO⁻ leaves, then RO⁻ takes the acidic H.',
    long: 'An ester enolate adds to a second ester and the tetrahedral intermediate pushes out the alkoxide (acyl substitution with a carbon nucleophile): a β keto ester. Its CH between two carbonyls is far more acidic (pKa about 11) than the alcohol (about 16), so the alkoxide takes it, and that last proton transfer pulls the whole reaction forward; acid workup gives the neutral product.' });
  [{ n: '2 CH₃COOEt + EtO⁻', R: 'Et', rB: 'Me', aa: '', names: ['2 CH₃COOEt + EtO⁻', 'CH₂=C(O⁻)OEt + CH₃COOEt + EtOH', 'CH₃C(O⁻)(OEt)CH₂COOEt + EtOH', 'CH₃COCH₂COOEt + EtO⁻ + EtOH', 'CH₃COCH⁻COOEt + 2 EtOH'] },
   { n: '2 CH₃CH₂COOMe + MeO⁻', R: 'Me', rB: 'Et', aa: 'Me', names: ['2 CH₃CH₂COOMe + MeO⁻', 'CH₃CH=C(O⁻)OMe + CH₃CH₂COOMe + MeOH', 'CH₃CH₂C(O⁻)(OMe)CH(CH₃)COOMe + MeOH', 'CH₃CH₂COCH(CH₃)COOMe + MeO⁻ + MeOH', 'CH₃CH₂COC⁻(CH₃)COOMe + 2 MeOH'] }].forEach(function(c, i){
    var s = new Sk(), R = c.R;
    s.a('cA', 'C', 90, 70).t('cA', 'oA', 'O', -90, { n: 2, lp: 2 }).t('cA', 'caA', 'C', 30).t('caA', 'h', 'H', 90).t('caA', 'h2', 'H', -30).R('caA', 'aa', c.aa, -100);
    s.t('cA', 'orA', 'O', 150, { lp: 2 }).t('orA', 'eA', R, 90);
    s.a('cB', 'C', 246, 112).t('cB', 'oB', 'O', -90, { n: 2, lp: 2 }).R('cB', 'rB', c.rB, 30, 60).t('cB', 'orB', 'O', 150, { lp: 2 }).t('orB', 'eB', R, 90);
    s.a('b', 'O', 110, 196, { lp: 3, q: -1 }).t('b', 'eb', R, 180);
    // the chain drawn straight after the addition: ester C, the CH₂ (its last H down), the old ketone C; the alcohol low left
    var core = { cA: [80, 80], oA: [80, 24], orA: [31.5, 108], eA: [31.5, 164], caA: [128.5, 108], h2: [128.5, 150], cB: [177, 80], oB: [177, 24],
      rB: [225.5, 52], rB2: [274, 24], orB: [225.5, 108], eB: [274, 80], b: [74, 214], eb: [30, 214], h: [112, 214] };
    if(c.aa) core.aa = [128.5, 56];
    var p3 = {}, p4 = {}; Object.keys(core).forEach(function(k){ p3[k] = core[k]; p4[k] = core[k]; });
    p3.orB = [262, 160]; p3.eB = [306, 184]; p4.orB = [186, 196]; p4.eB = [232, 214]; p4.h2 = [150, 182];
    var pos = { 1: { b: [74, 214], eb: [30, 214], h: [112, 214] }, 2: core, 3: p3, 4: p4 };
    Object.keys(pos).forEach(function(n){ Object.keys(pos[n]).forEach(function(k){ if(!s.atoms[k]) delete pos[n][k]; }); });
    add(cla, { id: 'cla-' + (i + 1), mol: s.mol(c.n), names: c.names, roles: { b: 'Base', h: 'α H', cB: 'Electrophile' }, pos: pos,
      steps: [[['b', 'h'], ['bond:caA-h', 'bond:caA-cA'], ['bond:cA-oA', 'oA']],
              [['oA', 'bond:oA-cA'], ['bond:caA-cA', 'cB', 'caA'], ['bond:cB-oB', 'oB']],
              [['oB', 'bond:oB-cB'], ['bond:cB-orB', 'orB']],
              [['orB', 'h2'], ['bond:caA-h2', 'bond:caA-cB'], ['bond:cB-oB', 'oB']]] });
  });

  /* Michael: the enone's C=O at (216, 90), Cα down left, Cβ further left; the nucleophile below Cβ, water below Cα. */
  var mich = type({ id: 'michael', label: 'Michael addition', group: 'Enolates',
    goal: 'Add the nucleophile to the β carbon of the α,β unsaturated carbonyl, then protonate the enolate at carbon.',
    hints: [[ 'The β carbon is electron poor: the C=O pulls on the whole C=C–C=O system.', 'Nucleophile’s pair to the β carbon; the C=C π bond moves into the Cα–C bond; the C=O π bond onto oxygen.' ],
            [ 'The enolate takes a proton on its α carbon.', 'O⁻ pair down into the C–O bond; the C=C π bond (its α end) to the H of water; the H–O bond’s pair stays on oxygen.' ]],
    take: 'Conjugate addition: the nucleophile bonds to the β carbon.',
    long: 'In an α,β unsaturated carbonyl the electron pull of C=O reaches the far end of the C=C, so a soft nucleophile (a thiolate, an enolate, an amine) adds to the β carbon. The pairs shift along the chain to make an enolate, which takes a proton on its α carbon. The C=O survives: 1,4 or conjugate addition.' });
  [{ n: 'CH₂=CHCOCH₃', r: 'Me', bb: '', nu: 'CH₃S⁻', en: 'CH₃SCH₂CH=C(O⁻)CH₃', p: 'CH₃SCH₂CH₂COCH₃' },
   { n: 'CH₂=CHCHO', r: '', bb: '', nu: 'CH₃S⁻', en: 'CH₃SCH₂CH=CHO⁻', p: 'CH₃SCH₂CH₂CHO' },
   { n: 'CH₃CH=CHCOCH₃', r: 'Me', bb: 'Me', nu: 'CH₃S⁻', en: 'CH₃CH(SCH₃)CH=C(O⁻)CH₃', p: 'CH₃CH(SCH₃)CH₂COCH₃' },
   { n: 'CH₂=CHCOCH₃', r: 'Me', bb: '', nu: 'CN⁻', en: 'NCCH₂CH=C(O⁻)CH₃', p: 'NCCH₂CH₂COCH₃' }].forEach(function(c, i){
    var s = new Sk();
    s.a('c', 'C', 216, 92).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).R('c', 'r', c.r, 30).t('c', 'ca', 'C', 150).t('ca', 'cb', 'C', 210, { n: 2 }).R('cb', 'bb', c.bb, -90);
    NU[c.nu].draw(s, 'nu', 96, 184, -60);
    s.a('ow', 'O', 214, 196, { lp: 2 }).t('ow', 'hw', 'H', -120);
    add(mich, { id: 'mich-' + (i + 1), mol: s.mol(c.n + ' + ' + c.nu + ' + H₂O'),
      names: [c.n + ' + ' + c.nu + ' + H₂O', c.en + ' + H₂O', c.p + ' + HO⁻'], roles: { nu: 'Nucleophile', cb: 'β carbon' },
      steps: [[['nu', 'cb'], ['bond:cb-ca', 'bond:ca-c'], ['bond:c-o', 'o']], [['o', 'bond:o-c'], ['bond:c-ca', 'hw', 'ca'], ['bond:hw-ow', 'ow']]] });
  });

  /* ======================================================================== */
  /* Aromatic and pericyclic                                                    */
  /* ======================================================================== */
  /* The ring: a hexagon about (180, 100), r1 at the top (holding the group), r4 at the bottom (attacked, its H down
     right). Kekulé bonds r1=r2, r3=r4, r5=r6. The electrophile comes from below left; HSO₄⁻ waits down right. */
  var eas = type({ id: 'eas', label: 'Aromatic (EAS)', group: 'Aromatic and pericyclic',
    goal: 'Substitute on the ring: a π bond attacks the electrophile, then the base takes the H to restore the ring.',
    hints: [[ 'One π bond of the ring is the nucleophile.', 'A ring π bond (the end at the carbon being attacked) to the electrophile; for NO₂⁺ an N=O π bond moves onto oxygen in the same step.' ],
            [ 'The ring has lost its aromaticity; losing H⁺ from the attacked carbon gets it back.', 'HSO₄⁻ lone pair to that H; the C–H bond’s pair moves back into the ring.' ]],
    take: 'Ring π attacks E⁺; losing H⁺ restores the aromatic ring.',
    long: 'The ring’s π electrons attack a strong electrophile (NO₂⁺ from HNO₃ and H₂SO₄; the tert-butyl cation from tert-butanol in H₂SO₄). The arenium ion that forms has lost aromaticity; its + is shared by three ring carbons (one form is drawn). A base takes the H from the carbon that was attacked and the ring’s π bond comes back: substitution, not addition. CH₃ and OCH₃ direct to the ortho and para positions; para is drawn.' });
  function ring(s, z){
    var cx = 180, cy = 104, R = LB;
    for(var i = 0; i < 6; i++){ var a = (-90 + i * 60) * RAD; s.a('r' + (i + 1), 'C', cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
    s.b('r1', 'r2', 2).b('r2', 'r3').b('r3', 'r4', 2).b('r4', 'r5').b('r5', 'r6', 2).b('r6', 'r1');
    if(z === 'OMe') s.t('r1', 'z', 'O', -90, { lp: 2 }).t('z', 'z2', 'C', -30); else s.R('r1', 'z', z, -90, 60);
    s.t('r4', 'h', 'H', 60);
  }
  var EASZ = { '': ['C₆H₆', 'C₆H₅'], Me: ['C₆H₅CH₃', 'CH₃C₆H₄'], OMe: ['C₆H₅OCH₃', 'CH₃OC₆H₄'], Et: ['C₆H₅CH₂CH₃', 'CH₃CH₂C₆H₄'] };
  [['', 'NO₂⁺'], ['Me', 'NO₂⁺'], ['OMe', 'NO₂⁺'], ['Et', 'NO₂⁺'], ['', 'tBu⁺'], ['Me', 'tBu⁺'], ['OMe', 'tBu⁺']].forEach(function(c, i){
    var s = new Sk(), z = EASZ[c[0]], nitro = c[1] === 'NO₂⁺', step1, en, pg;
    ring(s, c[0]);
    if(nitro){
      s.a('e', 'N', 104, 214, { q: 1 }).t('e', 'e1', 'O', 180, { n: 2, lp: 2 }).t('e', 'e2', 'O', 0, { n: 2, lp: 2 });
      step1 = [['bond:r3-r4', 'e', 'r4'], ['bond:e-e1', 'e1']]; en = 'NO₂⁺'; pg = 'NO₂';
    } else {
      s.a('e', 'C', 100, 214, { q: 1 }).t('e', 'e1', 'C', 180).t('e', 'e2', 'C', 60).t('e', 'e3', 'C', -60);
      step1 = [['bond:r3-r4', 'e', 'r4']]; en = '(CH₃)₃C⁺'; pg = 'C(CH₃)₃';
    }
    s.a('b', 'O', 246, 196, { lp: 3, q: -1 }).t('b', 'bs', 'SO₃H', 50, { s: 1.3 });
    var prod = c[0] === '' ? 'C₆H₅' + pg : z[1] + pg;
    add(eas, { id: 'eas-' + (i + 1), mol: s.mol(z[0] + ' + ' + en + ' + HSO₄⁻'),
      take: c[0] === 'Me' || c[0] === 'OMe' || c[0] === 'Et' ? (c[0] === 'OMe' ? 'OCH₃' : c[0] === 'Me' ? 'CH₃' : 'CH₂CH₃') + ' directs ortho and para; para is drawn.' : null,
      names: [z[0] + ' + ' + en + ' + HSO₄⁻', 'Arenium ion + HSO₄⁻', prod + ' + H₂SO₄'], roles: { e: 'Electrophile', b: 'Base' },
      steps: [step1, [['b', 'h'], ['bond:r4-h', 'bond:r4-r3']]] });
  });

  /* Diels–Alder: the diene as a C on the left (d1 top, d4 bottom), the dienophile upright on the right. The product is
     drawn as a hexagon (pos), its groups carried with their atoms. */
  var da = type({ id: 'diels-alder', label: 'Diels–Alder', group: 'Aromatic and pericyclic',
    goal: 'Draw the Diels–Alder: three π bonds move at once and make a six membered ring.',
    hints: [[ 'Six electrons move around a ring in one step: three arrows, each a π bond.', 'The diene’s top π bond into the middle C–C; the bottom π bond to the dienophile’s bottom carbon; the dienophile’s π bond to the diene’s top carbon.' ]],
    take: 'Three π bonds move at once: two σ bonds and a ring.',
    long: 'The Diels–Alder reaction is one concerted step: three π bonds (two from the diene, one from the dienophile) become two new σ bonds and one new π bond, closing a cyclohexene ring. The diene must be in its s-cis shape (as drawn), and an electron poor dienophile (C=C next to C=O or C≡N) reacts fastest.' });
  var DIENE = { bd: { n: 'CH₂=CHCH=CH₂', m: '' }, dmb: { n: 'CH₂=C(CH₃)C(CH₃)=CH₂', m: 'Me' } };
  var DPH = {
    ethene: { n: 'CH₂=CH₂' }, acrolein: { n: 'CH₂=CHCHO', g: 'CHO' }, acrylonitrile: { n: 'CH₂=CHCN', g: 'CN' },
    acrylate: { n: 'CH₂=CHCOOCH₃', g: 'COOMe' }, mvk: { n: 'CH₂=CHCOCH₃', g: 'COMe' }
  };
  function daDraw(s, dn, dp, prod){
    var P = prod ? { d1: [150, 46], d2: [102, 74], d3: [102, 130], d4: [150, 158], e1: [198, 130], e2: [198, 74] }
                 : { d1: [140, 40], d2: [92, 70], d3: [92, 130], d4: [140, 160], e1: [214, 150], e2: [214, 50] };
    Object.keys(P).forEach(function(k){ s.a(k, 'C', P[k][0], P[k][1]); });
    s.b('d1', 'd2', prod ? 1 : 2).b('d2', 'd3', prod ? 2 : 1).b('d3', 'd4', prod ? 1 : 2).b('e1', 'e2', prod ? 1 : 2);
    if(prod) s.b('d4', 'e1').b('e2', 'd1');
    if(DIENE[dn].m){ s.R('d2', 'm2', 'Me', prod ? 210 : 200).R('d3', 'm3', 'Me', prod ? 150 : 160); }
    var g = DPH[dp].g;
    if(g === 'CN') s.t('e2', 'g', 'C', -30).t('g', 'g2', 'N', -30, { n: 3, lp: 1 });
    else if(g) s.t('e2', 'g', 'C', -30).t('g', 'g2', 'O', -90, { n: 2, lp: 2 });
    if(g === 'COOMe') s.t('g', 'g3', 'O', 30, { lp: 2 }).t('g3', 'g4', 'C', -30);
    if(g === 'COMe') s.t('g', 'g3', 'C', 30);
  }
  var DAP = { 'bd|ethene': 'Cyclohexene', 'bd|acrolein': 'C₆H₉CHO', 'bd|acrylonitrile': 'C₆H₉CN', 'bd|acrylate': 'C₆H₉COOCH₃', 'bd|mvk': 'C₆H₉COCH₃',
    'dmb|ethene': 'C₆H₈(CH₃)₂', 'dmb|acrolein': 'C₆H₇(CH₃)₂CHO' };
  Object.keys(DAP).forEach(function(k, i){
    var dn = k.split('|')[0], dp = k.split('|')[1], s = new Sk(), p = new Sk();
    daDraw(s, dn, dp, false); daDraw(p, dn, dp, true);
    var pos = {}; Object.keys(p.atoms).forEach(function(a){ pos[a] = [p.atoms[a].x, p.atoms[a].y]; });
    add(da, { id: 'da-' + (i + 1), mol: s.mol(DIENE[dn].n + ' + ' + DPH[dp].n),
      names: [DIENE[dn].n + ' + ' + DPH[dp].n, DAP[k]], roles: { d1: 'Diene', e1: 'Dienophile' }, pos: { 1: pos },
      steps: [[['bond:d1-d2', 'bond:d2-d3'], ['bond:d3-d4', 'e1', 'd4'], ['bond:e1-e2', 'd1', 'e2']]] });
  });

  /* The library, for the tool and the tests. */
  window.OchemArrowLibrary = {
    TYPES: TYPES, PROBLEMS: PROBLEMS, ORDER: ORDER, Sk: Sk,
    typeOf: function(id){ for(var i = 0; i < TYPES.length; i++) if(TYPES[i].examples.indexOf(id) >= 0) return TYPES[i]; return null; },
    get: function(id){ return PROBLEMS[id] || null; }
  };
})();
