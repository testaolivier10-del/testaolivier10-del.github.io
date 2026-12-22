/* Arrow Pusher's mechanism library (tools v2 range, docs/tools-v2-arrow-pusher-brief.md "Range").

   Arrow pushing is learned by drawing the same few moves on many molecules, so the tool needs practice that does not
   run out, in every kind of mechanism on its own (owner 2026-12-16: a student practising SN1 gets a new SN1 problem
   every time). This file holds one TEMPLATE per mechanism type an Organic Chemistry 1 and 2 course draws with two
   electron curved arrows. A template draws the reacting core at fixed places and fills its slots from its own tables
   (alkyl groups and rings, leaving groups, nucleophiles, bases, acids, solvents, carbonyl partners); every
   combination that is real chemistry for that type is a problem, and the rules that keep out the ones that are not
   (no SN1 without a stable carbocation, no SN2 at a 3° carbon, a bulky base only for Hofmann, and so on) are written
   where the combinations are made.

   A type's POOL is a list of combinations (specs), cheap to hold; a problem is built and registered only when it is
   asked for (get), so the page does not build some 1,700 molecules before it can draw one. A problem is: a molecule
   (registered in OchemMolecules under the problem's id, so the board, the links and the steps row treat it like any
   other), the textbook arrows of each step ([from, to, end]; end is the atom of a bond that makes the new bond when
   the bond attacks an outside atom), the name of each state, the atoms to label (roles), and, where a state needs it,
   where its atoms are drawn. Ids are the type's prefix and the place in its pool ("sn1-7"); the problems the first
   range round made keep their ids (they lead each pool, in their old order).

   Nothing here is an answer key the engine does not check. chem-core applies the arrows; every state is what they
   make. scripts/test/tool-content.test.mjs runs every problem of every pool: each step applies with no error and
   changes the structure, no atom is past its octet, the first arrow of a concerted step is held, every formula in a
   name matches a species drawn, no two atoms overlap. What the engine cannot check (which carbon is attacked, which H
   a base takes) is the template's choice, each with its source in the brief's Accuracy list.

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
  Sk.prototype.has = function(a, b){ return this.bonds.some(function(o){ return (o.a === a && o.b === b) || (o.a === b && o.b === a); }); };
  // an atom k placed from k0 at an angle, bonded to it
  Sk.prototype.t = function(k0, k, lab, ang, o){
    o = o || {};
    var p = this.atoms[k0], d = (o.d || ((lab === 'H' || p.label === 'H') ? LH : LB)) * (o.s || 1);
    this.a(k, lab, p.x + Math.cos(ang * RAD) * d, p.y + Math.sin(ang * RAD) * d, o);
    return this.b(k0, k, o.n || 1);
  };
  /* A substituent on k0, its keys k, k + '2', ... (a ring: k, k + 'b' ... k + 'f'), so every atom of it starts with k:
     '' or 'H' (hydrogens are implicit), 'Me', 'Et' and 'Pr' (zigzags turning by bend), 'Bu', 'iBu' (CH₂ then iPr),
     'iPrX' (an isopropyl drawn atom by atom), 'Ph' (a benzene ring), 'Vin' (CH=CH₂), 'OMe', 'OEt', 'OH', halogens, and
     any other label drawn as one group (iPr, tBu, CHO, CN, COOCH₃, ...; chem-core reads its formula). */
  Sk.prototype.R = function(k0, k, spec, ang, bend){
    if(!spec || spec === 'H') return this;
    var b = bend == null ? 60 : bend;
    switch(spec){
      case 'Me': return this.t(k0, k, 'C', ang);
      case 'Et': return this.t(k0, k, 'C', ang).t(k, k + '2', 'C', ang + b);
      case 'Pr': return this.t(k0, k, 'C', ang).t(k, k + '2', 'C', ang + b).t(k + '2', k + '3', 'C', ang);
      case 'Bu': return this.t(k0, k, 'C', ang).t(k, k + '2', 'C', ang + b).t(k + '2', k + '3', 'C', ang).t(k + '3', k + '4', 'C', ang + b);
      case 'iBu': return this.t(k0, k, 'C', ang).t(k, k + '2', 'iPr', ang + b);
      case 'iPrX': return this.t(k0, k, 'C', ang).t(k, k + '2', 'C', ang - 60).t(k, k + '3', 'C', ang + 60);
      case 'Ph': return this.ph(k0, k, ang);
      case 'Vin': return this.t(k0, k, 'C', ang).t(k, k + '2', 'C', ang + b, { n: 2 });
      case 'OMe': return this.t(k0, k, 'O', ang, { lp: 2 }).t(k, k + '2', 'C', ang + b);
      case 'OEt': return this.t(k0, k, 'O', ang, { lp: 2 }).t(k, k + '2', 'C', ang + b).t(k + '2', k + '3', 'C', ang);
      case 'OH': return this.t(k0, k, 'O', ang, { lp: 2 });
      case 'F': case 'Cl': case 'Br': case 'I': return this.t(k0, k, spec, ang, { lp: 3 });
      default: return this.t(k0, k, spec, ang);
    }
  };
  // a benzene ring bonded to k0 at an angle: k is the ring carbon on k0, the ring beyond it (Kekulé bonds)
  Sk.prototype.ph = function(k0, k, ang){
    this.t(k0, k, 'C', ang);
    var p = this.atoms[k], cx = p.x + Math.cos(ang * RAD) * LB, cy = p.y + Math.sin(ang * RAD) * LB, keys = [k, k + 'b', k + 'c', k + 'd', k + 'e', k + 'f'];
    for(var j = 1; j < 6; j++){ var a = (ang + 180 + 60 * j) * RAD; this.a(keys[j], 'C', cx + Math.cos(a) * LB, cy + Math.sin(a) * LB); }
    for(j = 0; j < 6; j++) this.b(keys[j], keys[(j + 1) % 6], j % 2 === 0 ? 2 : 1);
    return this;
  };
  /* A ring of n carbons through k0: from k0 at angle ang, turning side × 360/n at each atom (side 1 turns toward +y,
     clockwise as drawn). keys are the other n − 1 atoms in order; one that is already drawn is joined, not moved.
     dbl: the edges (0 is k0 to keys[0]) that are double bonds. */
  Sk.prototype.cyc = function(k0, ang, n, side, keys, dbl){
    var path = [k0].concat(keys), x = this.atoms[k0].x, y = this.atoms[k0].y, a = ang, i;
    for(i = 1; i < n; i++){
      x += Math.cos(a * RAD) * LB; y += Math.sin(a * RAD) * LB;
      if(!this.atoms[path[i]]) this.a(path[i], 'C', x, y);
      a += side * 360 / n;
    }
    for(i = 0; i < n; i++){ var p = path[i], q = path[(i + 1) % n]; if(!this.has(p, q)) this.b(p, q, dbl && dbl.indexOf(i) >= 0 ? 2 : 1); }
    return this;
  };
  Sk.prototype.mol = function(name, caption){
    return { name: name, formula: name, atoms: this.atoms, bonds: this.bonds, caption: caption || name };
  };
  var RING6 = ['v1', 'v2', 'v3', 'v4', 'v5'], RING5 = ['v1', 'v2', 'v3', 'v4'];
  /* A hand placement (pos) moves an atom; a substituent drawn on it (keys that start with its key) moves with it. */
  function carry(s, pos){
    Object.keys(pos).forEach(function(n){
      var p = pos[n];
      Object.keys(p).forEach(function(k){
        var a = s.atoms[k]; if(!a || !p[k]) return;
        var dx = p[k][0] - a.x, dy = p[k][1] - a.y;
        Object.keys(s.atoms).forEach(function(j){
          if(j === k || j.indexOf(k) !== 0 || p[j] || !/^[0-9b-f]$|^[0-9]/.test(j.slice(k.length))) return;
          p[j] = [Math.round((s.atoms[j].x + dx) * 10) / 10, Math.round((s.atoms[j].y + dy) * 10) / 10];
        });
      });
    });
    return pos;
  }

  /* ---- reagents: each draws its reacting atom at (x, y) under key k, its other atoms turned by `turn` -------- */
  var NU = {
    'HO⁻':    { right: 'OH', left: 'HO', draw: function(s, k, x, y){ s.a(k, 'O', x, y, { lp: 3, q: -1 }); } },
    'CH₃O⁻':  { right: 'OCH₃', left: 'CH₃O', conj: 'CH₃OH', draw: function(s, k, x, y, t){ s.a(k, 'O', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'C', 210 + (t || 0)); } },
    'CH₃CH₂O⁻': { right: 'OCH₂CH₃', left: 'CH₃CH₂O', conj: 'CH₃CH₂OH', draw: function(s, k, x, y, t){ s.a(k, 'O', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'C', 210 + (t || 0)).t(k + 'c', k + 'd', 'C', 150 + (t || 0)); } },
    '(CH₃)₃CO⁻': { right: 'OC(CH₃)₃', left: '(CH₃)₃CO', conj: '(CH₃)₃COH', draw: function(s, k, x, y, t){ s.a(k, 'O', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'tBu', 210 + (t || 0)); } },
    'CN⁻':    { right: 'CN', left: 'NC', draw: function(s, k, x, y, t){ s.a(k, 'C', x, y, { lp: 1, q: -1 }).t(k, k + 'n', 'N', 180 + (t || 0), { lp: 1, n: 3 }); } },
    'I⁻':     { right: 'I', left: 'I', draw: function(s, k, x, y){ s.a(k, 'I', x, y, { lp: 4, q: -1 }); } },
    'HS⁻':    { right: 'SH', left: 'HS', draw: function(s, k, x, y){ s.a(k, 'S', x, y, { lp: 3, q: -1 }); } },
    'CH₃S⁻':  { right: 'SCH₃', left: 'CH₃S', draw: function(s, k, x, y, t){ s.a(k, 'S', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'C', 210 + (t || 0)); } },
    'N₃⁻':    { right: 'N₃', left: 'N₃', draw: function(s, k, x, y, t){ s.a(k, 'N', x, y, { lp: 2, q: -1 }).t(k, k + 'n', 'N', 180 + (t || 0), { n: 2, q: 1 }).t(k + 'n', k + 'm', 'N', 180 + (t || 0), { n: 2, lp: 2, q: -1 }); } },
    'CH₃COO⁻': { right: 'OCOCH₃', left: 'CH₃COO', draw: function(s, k, x, y, t){ s.a(k, 'O', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'C', 210 + (t || 0)).t(k + 'c', k + 'o', 'O', 270 + (t || 0), { n: 2, lp: 2 }).t(k + 'c', k + 'm', 'C', 150 + (t || 0)); } },
    'Br⁻':    { right: 'Br', left: 'Br', draw: function(s, k, x, y){ s.a(k, 'Br', x, y, { lp: 4, q: -1 }); } },
    'HC≡C⁻':  { right: 'C≡CH', left: 'HC≡C', draw: function(s, k, x, y, t){ s.a(k, 'C', x, y, { lp: 1, q: -1 }).t(k, k + 'n', 'C', 180 + (t || 0), { n: 3 }); } },
    'CH₃CH₂S⁻': { right: 'SCH₂CH₃', left: 'CH₃CH₂S', draw: function(s, k, x, y, t){ s.a(k, 'S', x, y, { lp: 3, q: -1 }).t(k, k + 'c', 'C', 210 + (t || 0)).t(k + 'c', k + 'd', 'C', 150 + (t || 0)); } },
    'H⁻':     { right: 'H', left: 'H', draw: function(s, k, x, y){ s.a(k, 'H', x, y, { lp: 1, q: -1 }); } },
    'CH₃⁻':   { right: 'CH₃', left: 'CH₃', draw: function(s, k, x, y){ s.a(k, 'C', x, y, { lp: 1, q: -1 }); } }
  };

  /* ---- the library -------------------------------------------------------------------------------------------- */
  var TYPES = [], PROBLEMS = {}, ORDER = [], OWNER = {};
  var TAGS = function(n){ var t = ['start']; for(var i = 1; i < n; i++) t.push('intermediate'); t.push('product'); return t; };
  /* A type: id, label, group, goal (Test yourself), hints (per step: the idea, then the move), take (two lines on a
     phone), long ("?"), lead (ids of mechanisms the tool already has, shown first), exploreOnly (lead ids kept out of
     the Practice decks). */
  function type(t){ t.examples = (t.lead || []).slice(); TYPES.push(t); return t; }
  /* The pool: the type's specs, each a problem built by build(spec) when first asked for, under prefix-n. */
  function pool(t, prefix, specs, build){
    t.prefix = prefix; t.specs = specs; t.build = build; t.pool = specs.length;
    specs.forEach(function(sp, i){ var id = prefix + '-' + (i + 1); OWNER[id] = { t: t, i: i }; t.examples.push(id); ORDER.push(id); });
  }
  function make(id){
    if(PROBLEMS[id]) return PROBLEMS[id];
    var o = OWNER[id]; if(!o) return null;
    var p = o.t.build(o.t.specs[o.i]);
    p.id = id; p.type = o.t.id;
    p.tags = p.tags || TAGS(p.steps.length);
    if(p.names.length !== p.steps.length + 1) throw new Error('arrow library: ' + id + ' needs a name per state');
    if(p.pos && p.carry) carry({ atoms: p.mol.atoms }, p.pos);
    delete p.carry;
    var rec = {}; rec[id] = p.mol; Mol.register(rec);
    delete p.mol;
    PROBLEMS[id] = p;
    return p;
  }
  /* A fixed shuffle (the same order on every visit), so "New molecule" changes substrate and reagent together. */
  function mix(list, seed){
    var s = seed || 7, out = list.slice();
    for(var i = out.length - 1; i > 0; i--){ s = (s * 9301 + 49297) % 233280; var j = Math.floor(s / 233280 * (i + 1)); var x = out[i]; out[i] = out[j]; out[j] = x; }
    return out;
  }
  function each(a, b, f){ var out = []; a.forEach(function(x){ b.forEach(function(y){ if(f) { var r = f(x, y); if(r) out.push(r); } else out.push([x, y]); }); }); return out; }
  function cross(lists, ok){
    var out = [[]];
    lists.forEach(function(l){ var nx = []; out.forEach(function(p){ l.forEach(function(v){ nx.push(p.concat([v])); }); }); out = nx; });
    return ok ? out.filter(function(c){ return ok.apply(null, c); }) : out;
  }
  /* The pool's order: the first round's problems first (their ids are kept), then every other combination in a fixed
     shuffle. fix replaces a first round problem that the rules now leave out with the next new one (its id stays). */
  function deck(legacy, all, seed, fix){
    var key = function(x){ return JSON.stringify(x); }, seen = {};
    legacy.forEach(function(x){ seen[key(x)] = 1; });
    var more = mix(all.filter(function(x){ return !seen[key(x)]; }), seed);
    var lead = legacy.map(function(x){ return fix && fix.apply(null, x) ? more.shift() : x; });
    return lead.concat(more);
  }
  function only(list, keys){ return list.filter(function(x){ return keys.indexOf(x) >= 0; }); }

  /* ======================================================================== */
  /* Acids and bases                                                            */
  /* ======================================================================== */
  var proton = type({ id: 'proton', label: 'Proton transfer', group: 'Acids and bases', lead: ['acetic-acid-hydroxide'],
    goal: 'The base takes the acidic proton.',
    hints: [[ 'A base uses a lone pair to take a proton (H⁺).', 'Lone pair of the base to the H; the old bond to H breaks, and its pair stays on the atom the H leaves.' ]],
    take: 'A pair takes the H; the old bond’s pair stays behind.',
    long: 'Every proton transfer is two arrows: a lone pair of the base makes the new bond to H, and the old bond’s pair stays on the atom the proton leaves, which becomes the conjugate base. The reaction runs toward the weaker acid and the weaker base.' });
  /* base: drawn at (60, 100) reaching left; acid: its H at (150, 100), the atom it leaves at 40 to the right. pk: the
     pKa of the base's conjugate acid, or of the acid (approximate textbook values). */
  var BASES = {
    'HO⁻':  { pk: 15.7, conj: 'H₂O', draw: function(s){ s.a('b', 'O', 60, 100, { lp: 3, q: -1 }); } },
    'NH₃':  { pk: 9.2, conj: 'NH₄⁺', draw: function(s){ s.a('b', 'N', 60, 100, { lp: 1 }); } },
    'H₂O':  { pk: -1.7, conj: 'H₃O⁺', draw: function(s){ s.a('b', 'O', 60, 100, { lp: 2 }); } },
    'NH₂⁻': { pk: 38, conj: 'NH₃', draw: function(s){ s.a('b', 'N', 60, 100, { lp: 2, q: -1 }); } },
    'CH₃NH₂': { pk: 10.6, conj: 'CH₃NH₃⁺', draw: function(s){ s.a('b', 'N', 60, 100, { lp: 1 }).t('b', 'bc', 'C', 215); } },
    'CH₃COO⁻': { pk: 4.8, conj: 'CH₃COOH', draw: function(s){ s.a('b', 'O', 70, 100, { lp: 3, q: -1 }).t('b', 'bc', 'C', 210).t('bc', 'bo', 'O', 270, { n: 2, lp: 2 }).t('bc', 'bm', 'C', 150); } },
    'CH₃O⁻': { pk: 15.5, conj: 'CH₃OH', draw: function(s){ s.a('b', 'O', 60, 100, { lp: 3, q: -1 }).t('b', 'bc', 'C', 210); } },
    'CH₃CH₂O⁻': { pk: 16, conj: 'CH₃CH₂OH', draw: function(s){ s.a('b', 'O', 70, 100, { lp: 3, q: -1 }).t('b', 'bc', 'C', 210).t('bc', 'bm', 'C', 150); } },
    '(CH₃)₃CO⁻': { pk: 18, conj: '(CH₃)₃COH', draw: function(s){ s.a('b', 'O', 60, 100, { lp: 3, q: -1 }).t('b', 'bc', 'tBu', 210); } },
    'HC≡C⁻': { pk: 25, conj: 'HC≡CH', draw: function(s){ s.a('b', 'C', 70, 100, { lp: 1, q: -1 }).t('b', 'bc', 'C', 180, { n: 3 }); } },
    'CN⁻':  { pk: 9.2, conj: 'HCN', draw: function(s){ s.a('b', 'C', 70, 100, { lp: 1, q: -1 }).t('b', 'bn', 'N', 180, { n: 3, lp: 1 }); } },
    'HS⁻':  { pk: 7.0, conj: 'H₂S', draw: function(s){ s.a('b', 'S', 60, 100, { lp: 3, q: -1 }); } },
    '(CH₃)₂NH': { pk: 10.7, conj: '(CH₃)₂NH₂⁺', draw: function(s){ s.a('b', 'N', 70, 100, { lp: 1 }).t('b', 'bc', 'C', 150).t('b', 'bd', 'C', 210); } },
    'F⁻':   { pk: 3.2, conj: 'HF', draw: function(s){ s.a('b', 'F', 60, 100, { lp: 4, q: -1 }); } },
    'HCOO⁻': { pk: 3.8, conj: 'HCOOH', draw: function(s){ s.a('b', 'O', 70, 100, { lp: 3, q: -1 }).t('b', 'bc', 'C', 210).t('bc', 'bo', 'O', 270, { n: 2, lp: 2 }); } }
  };
  var ACIDS = {
    'HCl':   { pk: -7, conj: 'Cl⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'Cl', 0, { lp: 3 }); } },
    'HBr':   { pk: -9, conj: 'Br⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'Br', 0, { lp: 3 }); } },
    'H₃O⁺':  { pk: -1.7, conj: 'H₂O', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 1, q: 1 }); } },
    'NH₄⁺':  { pk: 9.2, conj: 'NH₃', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'N', 0, { q: 1 }); } },
    'H₂O':   { pk: 15.7, conj: 'HO⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 2 }); } },
    'CH₃OH': { pk: 15.5, conj: 'CH₃O⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 2 }).t('a', 'ac', 'C', -30); } },
    'HC≡CH': { pk: 25, conj: 'HC≡C⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'C', 0).t('a', 'a2', 'C', 0, { n: 3 }); } },
    'CH₃COOH': { pk: 4.8, conj: 'CH₃COO⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 2 }).t('a', 'ac', 'C', -30).t('ac', 'ao', 'O', -90, { n: 2, lp: 2 }).t('ac', 'am', 'C', 30); } },
    'CH₃CH₂SH': { pk: 10.6, conj: 'CH₃CH₂S⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'S', 0, { lp: 2 }).t('a', 'ac', 'C', -30).t('ac', 'am', 'C', 30); } },
    'HI':    { pk: -10, conj: 'I⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'I', 0, { lp: 3 }); } },
    'HCOOH': { pk: 3.8, conj: 'HCOO⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 2 }).t('a', 'ac', 'C', -30).t('ac', 'ao', 'O', -90, { n: 2, lp: 2 }); } },
    'HCN':   { pk: 9.2, conj: 'CN⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'C', 0).t('a', 'an', 'N', 0, { n: 3, lp: 1 }); } },
    'CH₃CH₂OH': { pk: 16, conj: 'CH₃CH₂O⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'O', 0, { lp: 2 }).t('a', 'ac', 'C', -30).t('ac', 'am', 'C', 30); } },
    'CH₃NH₃⁺': { pk: 10.6, conj: 'CH₃NH₂', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'N', 0, { q: 1 }).t('a', 'ac', 'C', -30); } },
    'HF':    { pk: 3.2, conj: 'F⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'F', 0, { lp: 3 }); } },
    'H₂S':   { pk: 7.0, conj: 'HS⁻', draw: function(s){ s.a('h', 'H', 150, 100).t('h', 'a', 'S', 0, { lp: 2 }); } }
  };
  /* Each pair runs toward the weaker acid: the acid's pKa at least 2 below that of the acid the base makes (K ≥ 100). */
  pool(proton, 'pt', deck([['NH₃', 'HCl'], ['H₂O', 'HBr'], ['NH₂⁻', 'HC≡CH'], ['CH₃NH₂', 'CH₃COOH'], ['HO⁻', 'CH₃CH₂SH'], ['CH₃COO⁻', 'HCl'],
    ['NH₃', 'H₃O⁺'], ['HO⁻', 'NH₄⁺'], ['NH₂⁻', 'H₂O'], ['NH₂⁻', 'CH₃OH']],
    each(Object.keys(BASES), Object.keys(ACIDS), function(b, a){ return ACIDS[a].pk + 2 <= BASES[b].pk && BASES[b].conj !== a ? [b, a] : null; }), 13),
  function(pr){
    var b = BASES[pr[0]], a = ACIDS[pr[1]], s = new Sk();
    // the base up left of the acid's H (side by side, two small species would be a thin band smaller than a card)
    b.draw(s); Object.keys(s.atoms).forEach(function(k){ s.atoms[k].y -= 60; }); a.draw(s);
    return { mol: s.mol(pr[0] + ' + ' + pr[1]), names: [pr[0] + ' + ' + pr[1], b.conj + ' + ' + a.conj], roles: { b: 'Base', h: 'Acidic H' },
      steps: [[['b', 'h'], ['bond:h-a', 'a']]] };
  });

  /* ======================================================================== */
  /* Substitution and elimination                                               */
  /* ======================================================================== */
  /* SN2: the carbon at (180, 100), the leaving group lower right, its group up right (and a second one up for a 2°
     carbon), the nucleophile on the far side (left). */
  var sn2 = type({ id: 'sn2', label: 'SN2', group: 'Substitution and elimination', lead: ['sn2-bromoethane'],
    goal: 'Draw the SN2: the nucleophile bonds to carbon as the leaving group goes, in one step.',
    hints: [[ 'The nucleophile is the species with the negative charge and lone pairs to give.', 'Its lone pair to the carbon that holds the leaving group; in the same step that C–X bond breaks onto X.' ]],
    take: 'SN2 is one step: a bond forms as the old one breaks.',
    long: 'SN2 is one step: the nucleophile’s pair makes the new bond to carbon while the C–X bond’s pair leaves with the leaving group, so both arrows are drawn together. It works at methyl and primary carbons (benzylic and allylic ones fastest), and at a secondary carbon only with a good nucleophile that is a weak base (I⁻, Br⁻, CN⁻, N₃⁻, HS⁻, RS⁻); a strong base there gives E2. The nucleophile comes in from the side opposite the leaving group (not drawn here).' });
  var SN2_SUBS = {
    Me:   { r: 'CH₃', R: '', deg: 0 },
    Et:   { r: 'CH₃CH₂', R: 'Me', deg: 1 },
    Pr:   { r: 'CH₃CH₂CH₂', R: 'Et', deg: 1 },
    Bu:   { r: 'CH₃CH₂CH₂CH₂', R: 'Pr', deg: 1 },
    iBu:  { r: '(CH₃)₂CHCH₂', R: 'iPr', deg: 1, branched: true },
    Bn:   { r: 'C₆H₅CH₂', R: 'Ph', deg: 1 },
    allyl: { r: 'CH₂=CHCH₂', R: 'Vin', deg: 1 },
    iPr:  { r: '(CH₃)₂CH', R: 'Me', R2: 'Me', deg: 2 },
    sBu:  { r: 'CH₃CH₂CH(CH₃)', R: 'Et', R2: 'Me', deg: 2 }
  };
  var SN2_WEAKBASE = ['I⁻', 'Br⁻', 'CN⁻', 'N₃⁻', 'HS⁻', 'CH₃S⁻'];
  function sn2ok(sb, x, nu){
    var S = SN2_SUBS[sb];
    if(nu === x + '⁻') return false;                                 // no identity reaction
    if(nu === 'Br⁻' && x !== 'Cl') return false;                     // Br⁻ replaces only a poorer leaving group
    if(nu === 'I⁻' && x === 'I') return false;
    if(nu === '(CH₃)₃CO⁻' && S.deg > 0) return false;                // a bulky strong base on a 1° carbon gives E2
    if(nu === 'HC≡C⁻' && (S.deg === 2 || S.branched)) return false;  // a strong base on a hindered carbon gives E2
    // isobutyl (branched at Cβ) with a strong base: mostly E2 (with ethoxide about 60% 2-methylpropene; Solomons, Wade)
    if(S.branched && ['HO⁻', 'CH₃O⁻', 'CH₃CH₂O⁻'].indexOf(nu) >= 0) return false;
    if(S.deg === 2 && SN2_WEAKBASE.indexOf(nu) < 0) return false;
    return ['CH₃CH₂S⁻', 'H⁻', 'CH₃⁻'].indexOf(nu) < 0;
  }
  var SN2_LEG = mix(each([['Me', 'Br'], ['Me', 'I'], ['Et', 'Br'], ['Et', 'I'], ['Pr', 'Cl'], ['Pr', 'Br']], ['HO⁻', 'CH₃O⁻', 'CH₃CH₂O⁻', '(CH₃)₃CO⁻', 'CN⁻', 'I⁻', 'HS⁻', 'CH₃S⁻', 'N₃⁻'],
    function(sb, nu){ return nu === sb[1] + '⁻' ? null : [sb[0], sb[1], nu]; }), 11);
  pool(sn2, 'sn2', deck(SN2_LEG, cross([Object.keys(SN2_SUBS), ['Cl', 'Br', 'I'], Object.keys(NU)], sn2ok), 17, function(a, b, c){ return !sn2ok(a, b, c); }),
  function(c){
    var sb = SN2_SUBS[c[0]], x = c[1], nu = c[2], s = new Sk();
    s.a('c', 'C', 180, 100).t('c', 'x', x, 50, { lp: 3 }).R('c', 'r', sb.R, -35, 60).R('c', 'q', sb.R2, -110);
    NU[nu].draw(s, 'nu', 82, 86, 0);
    return { mol: s.mol(sb.r + x + ' + ' + nu), take: sb.deg === 2 ? 'A 2° carbon: SN2 only with a weakly basic nucleophile.' : null,
      names: [sb.r + x + ' + ' + nu, sb.r + NU[nu].right + ' + ' + x + '⁻'],
      roles: { nu: 'Nucleophile', c: 'Electrophile', x: 'Leaving group' },
      steps: [[['nu', 'c'], ['bond:c-x', 'x']]] };
  });

  /* The carbocation substrates SN1, E1, dehydration and alcohol + HX share: a tertiary or benzylic carbon at
     (190, 84), its groups left (L), right (R) and up (U), the leaving group down. ring: the carbon is in a ring whose
     bonds leave it to the right and up right. beta: the carbon whose H a base takes for the Zaitsev alkene, the H's
     angle and which side of the picture it is on; alk: that alkene. */
  var TERT = {
    tBu:  { L: 'Me', R: 'Me', U: 'Me', pre: '(CH₃)₃C', cat: '(CH₃)₃C⁺', beta: ['r1', -150], side: 'L', alk: '(CH₃)₂C=CH₂' },
    tAm:  { L: 'Et', R: 'Me', U: 'Me', pre: 'CH₃CH₂C(CH₃)₂', cat: 'CH₃CH₂C⁺(CH₃)₂', beta: ['r1', -100], side: 'L', alk: '(CH₃)₂C=CHCH₃' },
    mp3:  { L: 'Et', R: 'Et', U: 'Me', pre: '(CH₃CH₂)₂C(CH₃)', cat: '(CH₃CH₂)₂C⁺CH₃', beta: ['r1', -100], side: 'L', alk: 'CH₃CH=C(CH₃)CH₂CH₃' },
    et3:  { L: 'Et', R: 'Et', U: 'Et', Ub: 60, pre: '(CH₃CH₂)₃C', cat: '(CH₃CH₂)₃C⁺', beta: ['r1', -100], side: 'L', alk: 'CH₃CH=C(CH₂CH₃)₂' },
    mp2:  { L: 'Me', R: 'Pr', U: 'Me', pre: 'CH₃CH₂CH₂C(CH₃)₂', cat: 'CH₃CH₂CH₂C⁺(CH₃)₂', beta: ['r2', -60], side: 'R', alk: '(CH₃)₂C=CHCH₂CH₃' },
    dmb:  { L: 'Me', R: 'iPrX', U: 'Me', pre: '(CH₃)₂CHC(CH₃)₂', cat: '(CH₃)₂CHC⁺(CH₃)₂', beta: ['r2', 0], side: 'R', alk: '(CH₃)₂C=C(CH₃)₂' },
    mcy:  { L: 'Me', ring: 6, pre: 'CH₃C₆H₁₀', cat: 'CH₃C₆H₁₀⁺', beta: ['v1', 60], e1: ['v5', 180], side: 'R', alk: 'CH₃C₆H₉' },
    mcp:  { L: 'Me', ring: 5, pre: 'CH₃C₅H₈', cat: 'CH₃C₅H₈⁺', beta: ['v1', 54], e1: ['v4', 190], side: 'R', alk: 'CH₃C₅H₇' },
    ecy:  { L: 'Et', ring: 6, pre: 'CH₃CH₂C₆H₁₀', cat: 'CH₃CH₂C₆H₁₀⁺', beta: ['v1', 60], e1: ['v5', 180], side: 'R', alk: 'CH₃CH₂C₆H₉' },
    cum:  { L: 'Me', R: 'Ph', U: 'Me', pre: 'C₆H₅C(CH₃)₂', cat: 'C₆H₅C⁺(CH₃)₂', beta: ['r1', -150], side: 'L', alk: 'C₆H₅C(CH₃)=CH₂', benz: true },
    phe:  { L: 'Me', R: 'Ph', U: '', pre: 'C₆H₅CH(CH₃)', cat: 'C₆H₅CH⁺CH₃', beta: ['r1', -150], side: 'L', alk: 'C₆H₅CH=CH₂', benz: true },
    cy:   { L: '', ring: 6, pre: 'C₆H₁₁', cat: 'C₆H₁₁⁺', beta: ['v1', 60], side: 'R', alk: 'C₆H₁₀', sec: true }
  };
  var TERT_SN1 = ['tBu', 'tAm', 'mp3', 'et3', 'mp2', 'dmb', 'mcy', 'mcp', 'ecy', 'cum', 'phe'];
  function tert(s, t, xk, xl, xo){
    s.a('c', 'C', 190, 84);
    if(t.L === 'Et') s.t('c', 'r1', 'C', 180).t('r1', 'r12', 'C', 135); else s.R('c', 'r1', t.L, 180);
    if(t.ring) s.cyc('c', 0, t.ring, -1, t.ring === 6 ? RING6 : RING5);
    else s.R('c', 'r2', t.R, 0).R('c', 'r3', t.U, -90, t.Ub);
    s.t('c', xk, xl, 90, xo);
  }
  var SOLV = {
    'H₂O':   { name: 'H₂O', on: 'OH₂⁺', prod: 'OH', conj: 'H₃O⁺', draw: function(s, k, x, y, hk, m){ s.a(k, 'O', x, y, { lp: 2 }).t(k, hk, 'H', m ? -20 : 200); } },
    'CH₃OH': { name: 'CH₃OH', on: 'O(H)CH₃⁺', prod: 'OCH₃', conj: 'CH₃OH₂⁺', draw: function(s, k, x, y, hk, m, up){ s.a(k, 'O', x, y, { lp: 2 }).t(k, hk, 'H', m ? -20 : 200).t(k, k + 'c', 'C', m ? 60 : up ? 240 : 120); } },
    'CH₃CH₂OH': { name: 'CH₃CH₂OH', on: 'O(H)CH₂CH₃⁺', prod: 'OCH₂CH₃', conj: 'CH₃CH₂OH₂⁺', draw: function(s, k, x, y, hk, m, up){ s.a(k, 'O', x, y, { lp: 2 }).t(k, hk, 'H', m ? -20 : 200).t(k, k + 'c', 'C', m ? 60 : up ? 240 : 120).t(k + 'c', k + 'd', 'C', m ? 0 : up ? 180 : 60); } }
  };
  // sn1-secondary (2-bromopropane, ionization only: the borderline case) is for Explore, not Practice (review 2026-12-17)
  var sn1 = type({ id: 'sn1', label: 'SN1', group: 'Substitution and elimination', lead: ['sn1-secondary'], exploreOnly: ['sn1-secondary'],
    goal: 'Draw the SN1: the leaving group goes first, then the solvent adds and loses its proton.',
    hints: [[ 'Nothing attacks in the first step.', 'The C–X bond breaks on its own; both electrons leave with X.' ],
            [ 'The carbocation is the electrophile now.', 'A lone pair of the solvent’s oxygen to the positive carbon.' ],
            [ 'The oxygen that just bonded is positive and carries an H.', 'A second solvent molecule’s lone pair takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'SN1: the leaving group goes, then the nucleophile comes.',
    long: 'In SN1 the leaving group goes first, on its own: the C–X bond’s pair leaves with X⁻ and a carbocation is left. A solvent molecule (water or an alcohol) adds to the carbocation, and a second one takes the extra proton. Tertiary carbocations, and benzylic ones whose charge the ring shares, are stable enough for this; methyl and primary ones are not.' });
  var SN1_LEG = mix(each([['tBu', 'Br'], ['tAm', 'Br'], ['tBu', 'Cl']], ['H₂O', 'CH₃OH']), 3).map(function(c){ return [c[0][0], c[0][1], c[1]]; });
  pool(sn1, 'sn1', deck(SN1_LEG, cross([TERT_SN1, ['Cl', 'Br', 'I'], Object.keys(SOLV)]), 19),
  function(c){
    var t = TERT[c[0]], x = c[1], sv = SOLV[c[2]], s = new Sk();
    tert(s, t, 'x', x, { lp: 3 });
    // an ethyl's CH₃ reaches down left to (94, 124): the attacking solvent waits lower, clear of it (review 2026-12-17)
    if(t.L === 'Et') sv.draw(s, 'ow', 118, 178, 'hn'); else sv.draw(s, 'ow', 106, 150, 'hn');
    sv.draw(s, 'ob', 74, 44, 'hb', false, true);
    return { mol: s.mol(t.pre + x + ' + 2 ' + sv.name), take: t.benz ? 'A benzylic carbocation: the ring shares the charge.' : null,
      names: [t.pre + x + ' + 2 ' + sv.name, t.cat + ' + ' + x + '⁻', t.pre + sv.on + ' + ' + x + '⁻', t.pre + sv.prod + ' + ' + sv.conj + ' + ' + x + '⁻'],
      roles: { x: 'Leaving group', ow: 'Nucleophile', ob: 'Base' },
      steps: [[['bond:c-x', 'x']], [['ow', 'c']], [['ob', 'hn'], ['bond:ow-hn', 'ow']]] };
  });

  /* E2: Cβ at (140, 104) with the H the base takes down left, Cα at (196, 74) with X up right (anti, as a zigzag);
     Cα's groups a1 (up) and a2 (down), Cβ's b1 (up left) and b2 (down). ring: Cα and Cβ in a six ring below them. */
  var e2 = type({ id: 'e2', label: 'E2', group: 'Substitution and elimination',
    goal: 'Draw the E2: in one step the base takes a β hydrogen, the C–H pair makes the π bond, and X leaves.',
    hints: [[ 'Three things happen at once: a proton goes to the base, a π bond forms, the leaving group leaves.', 'Base lone pair to the β H; that C–H bond’s pair into the C–C bond; the C–X bond onto X.' ]],
    take: 'E2: base takes H, π bond forms, X leaves, all at once.',
    long: 'E2 is one step with three arrows: the base takes a hydrogen on the carbon next to the one holding the leaving group (a β hydrogen), that C–H bond’s pair becomes the new π bond, and the C–X bond’s pair leaves with X. The H and X are anti to each other (not drawn here). A small base gives the more substituted alkene (Zaitsev); a bulky base such as tert-butoxide takes the easiest H to reach and gives the less substituted one (Hofmann). A primary halide gives E2 only with a bulky base (a small one substitutes).' });
  /* each: the substrate's name (x is the halogen), the alkene, the groups, and which bases: small (HO⁻, CH₃O⁻,
     CH₃CH₂O⁻: Zaitsev), bulky (tert-butoxide: Hofmann) or all (every β H gives the same alkene) */
  var E2_SUBS = {
    et:   { n: function(x){ return 'CH₃CH₂' + x; }, alk: 'CH₂=CH₂', b: 'bulky' },
    pr:   { n: function(x){ return 'CH₃CH₂CH₂' + x; }, alk: 'CH₂=CHCH₃', b2: 'Me', b: 'bulky' },
    ibu:  { n: function(x){ return '(CH₃)₂CHCH₂' + x; }, alk: 'CH₂=C(CH₃)₂', b1: 'Me', b2: 'Me', b: 'bulky' },
    ipr:  { n: function(x){ return '(CH₃)₂CH' + x; }, alk: 'CH₂=CHCH₃', a1: 'Me', b: 'all' },
    sbuZ: { n: function(x){ return 'CH₃CH₂CH' + x + 'CH₃'; }, alk: 'CH₃CH=CHCH₃', a1: 'Me', b2: 'Me', b: 'small' },
    sbuH: { n: function(x){ return 'CH₃CH₂CH' + x + 'CH₃'; }, alk: 'CH₂=CHCH₂CH₃', a1: 'Et', b: 'bulky' },
    tbu:  { n: function(x){ return '(CH₃)₃C' + x; }, alk: 'CH₂=C(CH₃)₂', a1: 'Me', a2: 'Me', b: 'all' },
    tamZ: { n: function(x){ return 'CH₃CH₂C(CH₃)₂' + x; }, alk: '(CH₃)₂C=CHCH₃', a1: 'Me', a2: 'Me', b2: 'Me', b: 'small' },
    tamH: { n: function(x){ return 'CH₃CH₂C(CH₃)₂' + x; }, alk: 'CH₂=C(CH₃)CH₂CH₃', a1: 'Et', a2: 'Me', b: 'bulky' },
    pe3:  { n: function(x){ return '(CH₃CH₂)₂CH' + x; }, alk: 'CH₃CH=CHCH₂CH₃', a1: 'Et', b2: 'Me', b: 'all' },
    pe2Z: { n: function(x){ return 'CH₃CH₂CH₂CH' + x + 'CH₃'; }, alk: 'CH₃CH=CHCH₂CH₃', a1: 'Me', b2: 'Et', b: 'small' },
    pe2H: { n: function(x){ return 'CH₃CH₂CH₂CH' + x + 'CH₃'; }, alk: 'CH₂=CHCH₂CH₂CH₃', a1: 'Pr', b: 'bulky' },
    mp3Z: { n: function(x){ return '(CH₃CH₂)₂C(CH₃)' + x; }, alk: 'CH₃CH=C(CH₃)CH₂CH₃', a1: 'Et', a2: 'Me', b2: 'Me', b: 'small' },
    mp3H: { n: function(x){ return '(CH₃CH₂)₂C(CH₃)' + x; }, alk: 'CH₂=C(CH₂CH₃)₂', a1: 'Et', a2: 'Et', b: 'bulky' },
    mp2Z: { n: function(x){ return 'CH₃CH₂CH₂C(CH₃)₂' + x; }, alk: '(CH₃)₂C=CHCH₂CH₃', a1: 'Me', a2: 'Me', b2: 'Et', b: 'small' },
    mp2H: { n: function(x){ return 'CH₃CH₂CH₂C(CH₃)₂' + x; }, alk: 'CH₂=C(CH₃)CH₂CH₂CH₃', a1: 'Pr', a2: 'Me', b: 'bulky' },
    mb2Z: { n: function(x){ return '(CH₃)₂CHCH' + x + 'CH₃'; }, alk: '(CH₃)₂C=CHCH₃', a1: 'Me', b1: 'Me', b2: 'Me', b: 'small' },
    mb2H: { n: function(x){ return '(CH₃)₂CHCH' + x + 'CH₃'; }, alk: 'CH₂=CHCH(CH₃)₂', a1: 'iPr', b: 'bulky' },
    dmbZ: { n: function(x){ return '(CH₃)₂CHC(CH₃)₂' + x; }, alk: '(CH₃)₂C=C(CH₃)₂', a1: 'Me', a2: 'Me', b1: 'Me', b2: 'Me', b: 'small' },
    dmbH: { n: function(x){ return '(CH₃)₂CHC(CH₃)₂' + x; }, alk: 'CH₂=C(CH₃)CH(CH₃)₂', a1: 'iPr', a2: 'Me', b: 'bulky' },
    cy:   { n: function(x){ return 'C₆H₁₁' + x; }, alk: 'C₆H₁₀', ring: true, b: 'all' },
    mcyZ: { n: function(x){ return 'CH₃C₆H₁₀' + x; }, alk: 'CH₃C₆H₉', ring: true, a1: 'Me', b: 'small' }
  };
  var E2_BASES = { 'HO⁻': 'H₂O', 'CH₃O⁻': 'CH₃OH', 'CH₃CH₂O⁻': 'CH₃CH₂OH', '(CH₃)₃CO⁻': '(CH₃)₃COH' };
  var E2_SET = { small: ['HO⁻', 'CH₃O⁻', 'CH₃CH₂O⁻'], bulky: ['(CH₃)₃CO⁻'], all: ['HO⁻', 'CH₃O⁻', 'CH₃CH₂O⁻', '(CH₃)₃CO⁻'] };
  var E2_LEG = mix([['et', 'Br', '(CH₃)₃CO⁻'], ['ipr', 'Br', 'HO⁻'], ['ipr', 'Br', 'CH₃O⁻'], ['ipr', 'Br', 'CH₃CH₂O⁻'], ['ipr', 'Cl', 'HO⁻'], ['ipr', 'Cl', 'CH₃O⁻'], ['ipr', 'Cl', 'CH₃CH₂O⁻'],
    ['tbu', 'Br', 'HO⁻'], ['tbu', 'Br', 'CH₃O⁻'], ['tbu', 'Br', 'CH₃CH₂O⁻'], ['sbuZ', 'Br', 'CH₃CH₂O⁻'], ['sbuZ', 'Br', 'CH₃O⁻'], ['sbuH', 'Br', '(CH₃)₃CO⁻'],
    ['tamZ', 'Br', 'CH₃CH₂O⁻'], ['tamZ', 'Br', 'CH₃O⁻'], ['tamH', 'Br', '(CH₃)₃CO⁻']], 5);
  pool(e2, 'e2', deck(E2_LEG, cross([Object.keys(E2_SUBS), ['Cl', 'Br', 'I'], Object.keys(E2_BASES)], function(k, x, bs){ return E2_SET[E2_SUBS[k].b].indexOf(bs) >= 0; }), 23),
  function(c){
    var sb = E2_SUBS[c[0]], x = c[1], bs = c[2], s = new Sk();
    s.a('cb', 'C', 140, 104).t('cb', 'ca', 'C', -28).t('cb', 'h', 'H', 150).t('ca', 'x', x, -30, { lp: 3 });
    if(sb.ring) s.cyc('ca', 32, 6, 1, ['k1', 'k2', 'k3', 'k4', 'cb']);
    s.R('ca', 'a1', sb.a1, -100, 50).R('ca', 'a2', sb.a2, 70).R('cb', 'b1', sb.b1, -110).R('cb', 'b2', sb.b2, 80, -50);
    NU[bs].draw(s, 'b', 54, 154, -30);
    var take = sb.b === 'bulky' && c[0] !== 'et' && c[0] !== 'pr' && c[0] !== 'ibu' ? 'A bulky base takes the easiest H: the less substituted alkene.' :
      sb.b === 'bulky' ? 'A primary halide: E2 needs a bulky base (a small one substitutes).' :
      sb.b === 'small' ? 'A small base gives the more substituted alkene (Zaitsev).' : null;
    return { mol: s.mol(sb.n(x) + ' + ' + bs), take: take,
      names: [sb.n(x) + ' + ' + bs, sb.alk + ' + ' + E2_BASES[bs] + ' + ' + x + '⁻'],
      roles: { b: 'Base', h: 'β H', x: 'Leaving group' },
      steps: [[['b', 'h'], ['bond:cb-h', 'bond:cb-ca'], ['bond:ca-x', 'x']]] };
  });

  /* E1: the carbocation substrate as in SN1, a β H on the carbon that gives the Zaitsev alkene, a solvent molecule
     beside it as the base. */
  var e1 = type({ id: 'e1', label: 'E1', group: 'Substitution and elimination',
    goal: 'Draw the E1: the leaving group goes, then a solvent molecule takes a β hydrogen.',
    hints: [[ 'Nothing attacks in the first step.', 'The C–X bond breaks on its own; both electrons leave with X.' ],
            [ 'The carbocation needs electrons; a C–H bond next to it can give them.', 'Solvent lone pair to the β H; that C–H bond’s pair into the bond to the positive carbon.' ]],
    take: 'E1: X leaves first, then a β H goes and the π bond forms.',
    long: 'E1 starts like SN1: the leaving group goes on its own and leaves a carbocation (tertiary, or benzylic). Then a weak base (here the solvent) takes a hydrogen from a carbon next to the positive one, and that C–H bond’s pair becomes the π bond. Heat favors E1 over SN1. The more substituted alkene is the main product (Zaitsev); in a ring that is the C=C inside the ring.' });
  /* where the solvent that acts as the base is drawn, beside the β H */
  /* (in a ring the H is taken from the ring carbon up left, the solvent above it: on a phone the two species stack and
     the base's name then sits clear of the leaving group's) */
  var E1_BASE = { tBu: [70, 30], tAm: [112, 0], mp3: [112, 0], et3: [112, 0], mp2: [300, 14], dmb: [336, 84], mcy: [70, -10], mcp: [84, -14], ecy: [70, -10], cum: [70, 30], phe: [70, 30] };
  function betaH(s, t){ s.t(t.beta[0], 'h', 'H', t.beta[1]); }
  var E1_LEG = mix([['tBu', 'H₂O', 'Br'], ['tBu', 'CH₃OH', 'Cl'], ['tAm', 'H₂O', 'Br'], ['tAm', 'CH₃OH', 'Cl']], 4);
  pool(e1, 'e1', deck(E1_LEG, cross([TERT_SN1, Object.keys(SOLV), ['Cl', 'Br', 'I']]), 29),
  function(c){
    var t = TERT[c[0]], sv = SOLV[c[1]], x = c[2], s = new Sk(), bp = E1_BASE[c[0]];
    var bt = t.e1 || t.beta, R = !t.e1 && t.side === 'R';
    tert(s, t, 'x', x, { lp: 3 });
    s.t(bt[0], 'h', 'H', bt[1]);
    sv.draw(s, 'ob', bp[0], bp[1], 'hb', R, !R);
    return { mol: s.mol(t.pre + x + ' + ' + sv.name), take: t.ring ? 'Zaitsev in a ring: the C=C forms inside the ring.' : null,
      names: [t.pre + x + ' + ' + sv.name, t.cat + ' + ' + x + '⁻', t.alk + ' + ' + sv.conj + ' + ' + x + '⁻'],
      roles: { x: 'Leaving group', ob: 'Base', h: 'β H' },
      steps: [[['bond:c-x', 'x']], [['ob', 'h'], ['bond:' + bt[0] + '-h', 'bond:' + bt[0] + '-c']]] };
  });

  /* Alcohol dehydration (acid): the substrate with OH down; the acid below, on the side of the β H. */
  var dehy = type({ id: 'dehydration', label: 'Dehydration', group: 'Substitution and elimination',
    goal: 'Draw the acid catalyzed dehydration: protonate the OH, let water leave, then remove a β hydrogen.',
    hints: [[ 'OH is a poor leaving group; water is a good one.', 'A lone pair of the OH oxygen takes the acid’s H; that H–O bond’s pair stays on the acid’s oxygen.' ],
            [ 'Now the leaving group can go on its own.', 'The C–O bond breaks; its pair leaves with the water.' ],
            [ 'A C–H bond next to the positive carbon can give its pair.', 'The acid’s conjugate base (water, HSO₄⁻ or H₂PO₄⁻) takes the β H; the C–H bond’s pair moves into the bond to the positive carbon.' ]],
    take: 'Protonate OH, water leaves, a β H goes: an alkene.',
    long: 'Acid (sulfuric or phosphoric acid, with heat) turns OH, a poor leaving group, into OH₂⁺, a good one. Water leaves and a carbocation is left (E1, for tertiary, benzylic and secondary alcohols); the acid’s conjugate base takes a β hydrogen and its pair makes the π bond. The acid comes back at the end: it is a catalyst. The more substituted alkene is the main product (Zaitsev).' });
  var DH_ACID = {
    'H₃O⁺': { conj: 'H₂O', draw: function(s, R){ s.a('oa', 'O', R ? 272 : 108, 178, { lp: 1, q: 1 }).t('oa', 'ha', 'H', R ? 195 : -15); } },
    'H₂SO₄': { conj: 'HSO₄⁻', draw: function(s, R){ s.a('oa', 'O', R ? 272 : 108, 178, { lp: 2 }).t('oa', 'ha', 'H', R ? 195 : -15).t('oa', 'oas', 'SO₃H', R ? 20 : 160, { s: 1.3 }); } },
    'H₃PO₄': { conj: 'H₂PO₄⁻', draw: function(s, R){ s.a('oa', 'O', R ? 272 : 108, 178, { lp: 2 }).t('oa', 'ha', 'H', R ? 195 : -15).t('oa', 'oas', 'PO₃H₂', R ? 20 : 160, { s: 1.3 }); } }
  };
  var DH_SUBS = ['tBu', 'tAm', 'mp3', 'et3', 'mp2', 'dmb', 'mcy', 'mcp', 'ecy', 'cum', 'phe', 'cy'];
  pool(dehy, 'dehy', deck([['tBu', 'H₃O⁺'], ['tAm', 'H₃O⁺'], ['mp3', 'H₃O⁺']], cross([DH_SUBS, Object.keys(DH_ACID)]), 31),
  function(c){
    var t = TERT[c[0]], ac = DH_ACID[c[1]], s = new Sk(), R = t.side === 'R';
    tert(s, t, 'o', 'O', { lp: 2 });
    betaH(s, t);
    ac.draw(s, R);
    var roh = t.pre + 'OH', oh2 = t.pre + 'OH₂⁺', wa = c[1] === 'H₃O⁺';
    return { mol: s.mol(roh + ' + ' + c[1]), take: t.sec ? 'A 2° alcohol also dehydrates by E1, more slowly.' : t.ring ? 'Zaitsev in a ring: the C=C forms inside the ring.' : null,
      names: wa ? [roh + ' + H₃O⁺', oh2 + ' + H₂O', t.cat + ' + 2 H₂O', t.alk + ' + H₃O⁺ + H₂O'] :
        [roh + ' + ' + c[1], oh2 + ' + ' + ac.conj, t.cat + ' + H₂O + ' + ac.conj, t.alk + ' + ' + c[1] + ' + H₂O'],
      roles: { o: 'Base', ha: 'Acidic H', h: 'β H' },
      steps: [[['o', 'ha'], ['bond:ha-oa', 'oa']], [['bond:c-o', 'o']], [['oa', 'h'], ['bond:' + t.beta[0] + '-h', 'bond:' + t.beta[0] + '-c']]] };
  });

  /* Alcohol + HX: a 3° or benzylic alcohol by SN1 (protonate, water leaves, X⁻ adds), a 1° or methyl alcohol by SN2. */
  var rohx = type({ id: 'roh-hx', label: 'Alcohol + HX', group: 'Substitution and elimination',
    goal: 'Turn the alcohol into an alkyl halide: protonate the OH first, then the halide replaces water.',
    hints: [[ 'OH cannot leave as HO⁻; it has to become water first.', 'A lone pair of the OH oxygen takes the H of H–X; the H–X bond breaks onto X.' ],
            [ 'Water is now a good leaving group.', 'On a 3° carbon the C–O bond breaks on its own; on a 1° carbon X⁻ attacks as the C–O bond breaks.' ],
            [ 'The carbocation meets the halide.', 'A lone pair of X⁻ to the positive carbon.' ]],
    take: 'Protonate OH so water can leave; X⁻ takes its place.',
    long: 'HX first protonates the OH, which turns a poor leaving group (HO⁻) into a good one (water). Then a tertiary (or benzylic) alcohol loses water to give a carbocation, which X⁻ attacks (SN1); a primary or methyl alcohol cannot make a stable carbocation, so X⁻ pushes water out from the back in one step (SN2). A primary alcohol needs HBr or HI (HCl alone is too slow).' });
  var PRIM = { me: { r: 'CH₃', R: '' }, et: { r: 'CH₃CH₂', R: 'Me' }, pr: { r: 'CH₃CH₂CH₂', R: 'Et' }, bu: { r: 'CH₃CH₂CH₂CH₂', R: 'Pr' }, ibu: { r: '(CH₃)₂CHCH₂', R: 'iPr' } };
  pool(rohx, 'rohx', deck([['tBu', 'Br'], ['tBu', 'Cl'], ['tAm', 'Br'], ['et', 'Br'], ['pr', 'Br'], ['me', 'Br'], ['et', 'I']],
    cross([TERT_SN1, ['Cl', 'Br', 'I']]).concat(cross([Object.keys(PRIM), ['Br', 'I']])), 37),
  function(c){
    var s = new Sk(), x = c[1], hx = 'H' + x, t = TERT[c[0]];
    if(t){
      tert(s, t, 'o', 'O', { lp: 2 });
      s.a('ha', 'H', 150, 168).t('ha', 'xa', x, 180, { lp: 3 });
      return { mol: s.mol(t.pre + 'OH + ' + hx), take: 'A 3° alcohol: protonate, water leaves, then X⁻ adds (SN1).', pos: { 1: { xa: [90, 196] }, 2: { xa: [90, 196] } },
        names: [t.pre + 'OH + ' + hx, t.pre + 'OH₂⁺ + ' + x + '⁻', t.cat + ' + H₂O + ' + x + '⁻', t.pre + x + ' + H₂O'],
        roles: { o: 'Base', ha: 'Acidic H' },
        steps: [[['o', 'ha'], ['bond:ha-xa', 'xa']], [['bond:c-o', 'o']], [['xa', 'c']]] };
    }
    var p = PRIM[c[0]];
    s.a('c', 'C', 180, 100).t('c', 'o', 'O', 50, { lp: 2 }).R('c', 'r', p.R, -35, 60);
    s.a('ha', 'H', 186, 178).t('ha', 'xa', x, 180, { lp: 3 });
    return { mol: s.mol(p.r + 'OH + ' + hx), take: 'A 1° alcohol: protonate, then X⁻ pushes water out (SN2).',
      names: [p.r + 'OH + ' + hx, p.r + 'OH₂⁺ + ' + x + '⁻', p.r + x + ' + H₂O'],
      roles: { o: 'Base', ha: 'Acidic H' },
      steps: [[['o', 'ha'], ['bond:ha-xa', 'xa']], [['xa', 'c'], ['bond:c-o', 'o']]] };
  });

  /* Epoxides: the ring O up (180, 46), C1 (the CH₂, or CH) down left, C2 (the more substituted carbon) down right
     with its groups up right (q1) and down (q2); a group on C1 (p1) down left. */
  function epox(s, sub, p1){
    s.a('o', 'O', 180, 46, { lp: 2 }).a('c1', 'C', 150, 98).a('c2', 'C', 210, 98).b('o', 'c1').b('o', 'c2').b('c1', 'c2');
    s.R('c2', 'q1', sub[0], -20).R('c2', 'q2', sub[1], 105).R('c1', 'p1', p1, 120);
  }
  var epb = type({ id: 'epoxide-base', label: 'Epoxide, base', group: 'Substitution and elimination',
    goal: 'Open the epoxide with a strong nucleophile, then protonate the alkoxide.',
    hints: [[ 'A strong nucleophile does SN2 on the ring: the less hindered carbon.', 'Nucleophile’s lone pair to the CH₂ carbon; that C–O bond breaks onto oxygen.' ],
            [ 'The alkoxide is a strong base.', 'O⁻ lone pair takes the H of the solvent (or of the acid added after); the H–O bond’s pair stays on that oxygen.' ]],
    take: 'Strong nucleophile: SN2 at the less hindered carbon.',
    long: 'The strained three membered ring opens like an SN2: a strong nucleophile attacks the less hindered carbon from the back and the C–O bond’s pair goes to oxygen, which is released as an alkoxide. The solvent (or the acid added afterward) then protonates it. H⁻ stands for LiAlH₄ and CH₃⁻ for CH₃MgBr, as in a textbook; their alkoxides, and an acetylide’s, are protonated when water or acid is added after, in a second step (water would destroy these reagents; it is drawn from the start only to show where the proton comes from).' });
  var EPB = {
    '':  { n: 'Ethylene oxide', sub: ['', ''], f: function(nu, o){ return nu + 'CH₂CH₂' + o; } },
    Me:  { n: 'Propylene oxide', sub: ['Me', ''], f: function(nu, o){ return nu + 'CH₂CH(' + o + ')CH₃'; } },
    Me2: { n: '2,2-Dimethyloxirane', sub: ['Me', 'Me'], f: function(nu, o){ return nu + 'CH₂C(CH₃)₂' + o; } },
    Et:  { n: '1,2-Epoxybutane', sub: ['Et', ''], f: function(nu, o){ return nu + 'CH₂CH(' + o + ')CH₂CH₃'; } },
    Ph:  { n: 'Styrene oxide', sub: ['', 'Ph'], f: function(nu, o){ return nu + 'CH₂CH(' + o + ')C₆H₅'; } }
  };
  // the proton source after the opening: the nucleophile's own alcohol, else water (H₃O⁺ after a Grignard reagent)
  var EPB_SV = { 'HO⁻': 'H₂O', 'CH₃O⁻': 'CH₃OH', 'CH₃CH₂O⁻': 'CH₃CH₂OH', 'CN⁻': 'H₂O', 'CH₃S⁻': 'H₂O', 'HS⁻': 'H₂O', 'N₃⁻': 'H₂O', 'HC≡C⁻': 'H₂O', 'H⁻': 'H₂O', 'CH₃⁻': 'H₃O⁺' };
  var SVC = { 'H₂O': 'HO⁻', 'CH₃OH': 'CH₃O⁻', 'CH₃CH₂OH': 'CH₃CH₂O⁻', 'H₃O⁺': 'H₂O' };
  function epbName(e, nu, o){ return e.f(NU[nu].left, o).replace(/^HCH₂/, 'CH₃'); }
  pool(epb, 'epb', deck([['', 'HO⁻'], ['Me', 'CH₃O⁻'], ['Me2', 'CH₃O⁻'], ['Me', 'CN⁻'], ['', 'CH₃S⁻']], cross([Object.keys(EPB), Object.keys(EPB_SV)]), 41),
  function(c){
    var e = EPB[c[0]], nu = c[1], sv = EPB_SV[nu], s = new Sk();
    epox(s, e.sub);
    NU[nu].draw(s, 'nu', 100, 184, nu === 'CN⁻' || nu === 'HC≡C⁻' ? 0 : -60);
    if(sv === 'H₃O⁺') s.a('os', 'O', 286, 26, { lp: 1, q: 1 }).t('os', 'hs', 'H', 180);
    else s.a('os', 'O', 286, 26, { lp: 2 }).t('os', 'hs', 'H', 180);
    if(sv === 'CH₃OH' || sv === 'CH₃CH₂OH') s.t('os', 'osc', 'C', -40);
    if(sv === 'CH₃CH₂OH') s.t('osc', 'osd', 'C', 20);
    // the water after LiAlH₄, a Grignard reagent or an acetylide is added in a second step (it would destroy them): said in the take
    var take = nu === 'H⁻' ? 'H⁻ (LiAlH₄) opens the ring; water is added after, in a second step.' : nu === 'CH₃⁻' ? 'A Grignard carbon opens the ring; acid is added after, in a second step.' : nu === 'HC≡C⁻' ? 'The acetylide opens the ring; water is added after, in a second step.' : c[0] === 'Ph' ? 'A strong nucleophile still goes to the less hindered CH₂.' : null;
    return { mol: s.mol(e.n + ' + ' + nu + ' + ' + sv), take: take,
      names: [e.n + ' + ' + nu + ' + ' + sv, epbName(e, nu, 'O⁻') + ' + ' + sv, epbName(e, nu, 'OH') + ' + ' + SVC[sv]],
      roles: { nu: 'Nucleophile', c1: 'Less hindered C' },
      steps: [[['nu', 'c1'], ['bond:c1-o', 'o']], [['o', 'hs'], ['bond:hs-os', 'os']]] };
  });
  var epa = type({ id: 'epoxide-acid', label: 'Epoxide, acid', group: 'Substitution and elimination',
    goal: 'Open the epoxide in acid: protonate the oxygen, the weak nucleophile adds to the more substituted carbon, then lose the proton.',
    hints: [[ 'In acid the ring oxygen is protonated first.', 'A lone pair of the ring O takes the acid’s H; that H–O (or H–X) bond’s pair stays on the O (or X).' ],
            [ 'The C–O bond to the more substituted carbon is the weaker one: most + builds there.', 'The nucleophile’s lone pair to the more substituted carbon; that C–O bond breaks onto the ring O.' ],
            [ 'The oxygen that just bonded is positive and carries an H.', 'Water’s lone pair takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'In acid a weak nucleophile adds at the more substituted C.',
    long: 'In acid the epoxide oxygen is protonated first. When one ring carbon is tertiary (or benzylic), its C–O bond is the weaker and it holds more of the positive charge, so a weak nucleophile (water, an alcohol, or the halide of HX) attacks there, from the back. Water then takes the extra proton from an oxygen nucleophile. (With a primary and a secondary carbon only, acid opening goes mostly to the less substituted one; those are not drawn here.)' });
  var EPA = {
    Me2:  { n: '2,2-Dimethyloxirane', sub: ['Me', 'Me'], c1: 'HOCH₂', c2: 'C(CH₃)₂' },
    MeEt: { n: '2-Ethyl-2-methyloxirane', sub: ['Me', 'Et'], c1: 'HOCH₂', c2: 'C(CH₃)(CH₂CH₃)' },
    Me3:  { n: 'Trimethyloxirane', sub: ['Me', 'Me'], p1: 'Me', c1: 'HOCH(CH₃)', c2: 'C(CH₃)₂' },
    Ph:   { n: 'Styrene oxide', sub: ['', 'Ph'], c1: 'HOCH₂', c2: 'CH(C₆H₅)' }
  };
  var EPA_NU = {
    'CH₃OH': { on: 'O(H)CH₃⁺', p: 'OCH₃', R: 'C' }, 'H₂O': { on: 'OH₂⁺', p: 'OH' }, 'CH₃CH₂OH': { on: 'O(H)CH₂CH₃⁺', p: 'OCH₂CH₃', R: 'C', R2: 'C' },
    '(CH₃)₂CHOH': { on: 'O(H)CH(CH₃)₂⁺', p: 'OCH(CH₃)₂', R: 'iPr' }, 'HBr': { x: 'Br' }, 'HCl': { x: 'Cl' }, 'HI': { x: 'I' }
  };
  pool(epa, 'epa', deck([['Me2', 'CH₃OH'], ['Me2', 'H₂O'], ['Me2', 'CH₃CH₂OH']], cross([Object.keys(EPA), Object.keys(EPA_NU)]), 43),
  function(c){
    var e = EPA[c[0]], u = EPA_NU[c[1]], s = new Sk();
    epox(s, e.sub, e.p1);
    // drawn by hand after the ring opens: the old ring O (now OH) up left of C1, the new bond to C2 down right
    var open = { o: [112, 62], ha: [96, 26] };
    if(u.x){
      s.a('ha', 'H', 222, 22).t('ha', 'xa', u.x, -15, { lp: 3 });
      return { mol: s.mol(e.n + ' + ' + c[1]), pos: { 2: { o: open.o, ha: open.ha, xa: [262, 136] } }, take: 'HX: the halide adds at the more substituted carbon.',
        names: [e.n + ' + ' + c[1], 'Protonated epoxide + ' + u.x + '⁻', e.c1 + e.c2 + u.x],
        roles: { o: 'Base', ha: 'Acidic H', xa: 'Nucleophile' },
        steps: [[['o', 'ha'], ['bond:ha-xa', 'xa']], [['xa', 'c2'], ['bond:c2-o', 'o']]] };
    }
    s.a('ha', 'H', 222, 22).t('ha', 'oa', 'O', -15, { lp: 1, q: 1 });
    s.a('nu', 'O', 282, 170, { lp: 2 }).t('nu', 'hn', 'H', 0);
    // (isopropyl on styrene oxide: turned down past the phenyl ring's lower corner)
    if(u.R) s.t('nu', 'nuc', u.R, c[0] === 'Ph' && u.R === 'iPr' ? 100 : 120); if(u.R2) s.t('nuc', 'nud', 'C', 180);
    var op = { o: open.o, ha: open.ha, nu: [262, 136], hn: [298, 154], nuc: [306, 106], nud: [350, 88], oa: [60, 150] };
    var pos = { 2: op, 3: { o: op.o, ha: op.ha, nu: op.nu, nuc: op.nuc, nud: op.nud, oa: [330, 196], hn: [306, 176] } };
    [2, 3].forEach(function(n){ Object.keys(pos[n]).forEach(function(k){ if(!s.atoms[k]) delete pos[n][k]; }); });
    return { mol: s.mol(e.n + ' + H₃O⁺ + ' + c[1]), pos: pos, take: c[0] === 'Ph' ? 'In acid the benzylic carbon holds the + best: the nucleophile goes there.' : null,
      names: [e.n + ' + H₃O⁺ + ' + c[1], 'Protonated epoxide + H₂O + ' + c[1], e.c1 + e.c2 + u.on + ' + H₂O', e.c1 + e.c2 + u.p + ' + H₃O⁺'],
      roles: { o: 'Base', ha: 'Acidic H', nu: 'Nucleophile' },
      steps: [[['o', 'ha'], ['bond:ha-oa', 'oa']], [['nu', 'c2'], ['bond:c2-o', 'o']], [['oa', 'hn'], ['bond:nu-hn', 'nu']]] };
  });

  /* ======================================================================== */
  /* Alkenes and alkynes                                                        */
  /* ======================================================================== */
  /* An alkene drawn as in propene + HBr: C1 (the less substituted end) up left at (74, 60), C2 at (140, 96) with its
     groups up right (q1) and down (q2), C1's groups up left (p1) and down left (p2); the acid H above C1. ring: C1
     and C2 in a ring below them ('c1c2', or a five ring 'c1c2:5'), or C2 alone in a ring to its right ('c2'). */
  function alkene(s, a){
    s.a('c1', 'C', 74, 60).a('c2', 'C', 140, 96).b('c1', 'c2', 2);
    if(a.ring === 'c1c2') s.cyc('c2', 88.6, 6, 1, ['v1', 'v2', 'v3', 'v4', 'c1']);
    if(a.ring === 'c1c2:5') s.cyc('c2', 100.6, 5, 1, ['v1', 'v2', 'v3', 'c1']);
    if(a.ring === 'c2') s.cyc('c2', -30, 6, 1, RING6);
    s.R('c2', 'q1', a.q1, -30, -60).R('c2', 'q2', a.q2, 90).R('c1', 'p1', a.p1, -150).R('c1', 'p2', a.p2, 150);
  }
  /* n: the alkene; cat: the carbocation (on C2, the more substituted carbon); prod(x): the Markovnikov product */
  var ALK = {
    propene:   { n: 'CH₂=CHCH₃', q1: 'Me', cat: 'CH₃CH⁺CH₃', prod: function(x){ return 'CH₃CH(' + x + ')CH₃'; } },
    isobutene: { n: '(CH₃)₂C=CH₂', q1: 'Me', q2: 'Me', cat: '(CH₃)₃C⁺', prod: function(x){ return '(CH₃)₃C' + x; } },
    butene:    { n: 'CH₂=CHCH₂CH₃', q1: 'Et', cat: 'CH₃CH⁺CH₂CH₃', prod: function(x){ return 'CH₃CH(' + x + ')CH₂CH₃'; } },
    trimethyl: { n: '(CH₃)₂C=CHCH₃', q1: 'Me', q2: 'Me', p1: 'Me', cat: '(CH₃)₂C⁺CH₂CH₃', prod: function(x){ return '(CH₃)₂C(' + x + ')CH₂CH₃'; } },
    pentene:   { n: 'CH₂=CHCH₂CH₂CH₃', q1: 'Pr', cat: 'CH₃CH⁺CH₂CH₂CH₃', prod: function(x){ return 'CH₃CH(' + x + ')CH₂CH₂CH₃'; } },
    hexene:    { n: 'CH₂=CHCH₂CH₂CH₂CH₃', q1: 'Bu', cat: 'CH₃CH⁺CH₂CH₂CH₂CH₃', prod: function(x){ return 'CH₃CH(' + x + ')CH₂CH₂CH₂CH₃'; } },
    mb1:       { n: 'CH₂=C(CH₃)CH₂CH₃', q1: 'Et', q2: 'Me', cat: '(CH₃)₂C⁺CH₂CH₃', prod: function(x){ return '(CH₃)₂C(' + x + ')CH₂CH₃'; } },
    mp1:       { n: 'CH₂=C(CH₃)CH₂CH₂CH₃', q1: 'Pr', q2: 'Me', cat: '(CH₃)₂C⁺CH₂CH₂CH₃', prod: function(x){ return '(CH₃)₂C(' + x + ')CH₂CH₂CH₃'; } },
    eb1:       { n: 'CH₂=C(CH₂CH₃)₂', q1: 'Et', q2: 'Et', cat: 'CH₃C⁺(CH₂CH₃)₂', prod: function(x){ return 'CH₃C(' + x + ')(CH₂CH₃)₂'; } },
    tme:       { n: '(CH₃)₂C=C(CH₃)₂', q1: 'Me', q2: 'Me', p1: 'Me', p2: 'Me', cat: '(CH₃)₂CHC⁺(CH₃)₂', prod: function(x){ return '(CH₃)₂CHC(' + x + ')(CH₃)₂'; } },
    b2:        { n: 'CH₃CH=CHCH₃', q1: 'Me', p1: 'Me', cat: 'CH₃CH⁺CH₂CH₃', prod: function(x){ return 'CH₃CH(' + x + ')CH₂CH₃'; } },
    mp2:       { n: '(CH₃)₂C=CHCH₂CH₃', q1: 'Me', q2: 'Me', p1: 'Et', cat: '(CH₃)₂C⁺CH₂CH₂CH₃', prod: function(x){ return '(CH₃)₂C(' + x + ')CH₂CH₂CH₃'; } },
    mp3:       { n: 'CH₃CH=C(CH₃)CH₂CH₃', q1: 'Et', q2: 'Me', p1: 'Me', cat: 'CH₃CH₂C⁺(CH₃)CH₂CH₃', prod: function(x){ return 'CH₃CH₂C(' + x + ')(CH₃)CH₂CH₃'; } },
    mpe:       { n: 'CH₂=CHCH₂CH(CH₃)₂', q1: 'iBu', cat: 'CH₃CH⁺CH₂CH(CH₃)₂', prod: function(x){ return 'CH₃CH(' + x + ')CH₂CH(CH₃)₂'; } },
    sty:       { n: 'C₆H₅CH=CH₂', q1: 'Ph', cat: 'C₆H₅CH⁺CH₃', prod: function(x){ return 'C₆H₅CH(' + x + ')CH₃'; }, benz: true },
    ams:       { n: 'C₆H₅C(CH₃)=CH₂', q1: 'Ph', q2: 'Me', cat: 'C₆H₅C⁺(CH₃)₂', prod: function(x){ return 'C₆H₅C(' + x + ')(CH₃)₂'; }, benz: true },
    mcyh:      { n: 'CH₃C₆H₉', ring: 'c1c2', q1: 'Me', cat: 'CH₃C₆H₁₀⁺', prod: function(x){ return 'CH₃C₆H₁₀' + x; } },
    mch:       { n: 'CH₂=C₆H₁₀', ring: 'c2', cat: 'CH₃C₆H₁₀⁺', prod: function(x){ return 'CH₃C₆H₁₀' + x; }, ow: [40, 150] },
    mcpe:      { n: 'CH₃C₅H₇', ring: 'c1c2:5', q1: 'Me', cat: 'CH₃C₅H₈⁺', prod: function(x){ return 'CH₃C₅H₈' + x; } }
  };
  var hxa = type({ id: 'hx-add', label: 'HX + alkene', group: 'Alkenes and alkynes', lead: ['propene-hbr'],
    goal: 'Add HX across the alkene: the π bond takes the proton, then X⁻ bonds to the carbocation.',
    hints: [[ 'The π bond is the nucleophile; H–X is the acid.', 'The π bond to the H (at the end that leaves the + on the more substituted carbon); the H–X bond breaks onto X.' ],
            [ 'The carbocation meets the halide.', 'A lone pair of X⁻ to the positive carbon.' ]],
    take: 'The + lands on the more substituted C; X⁻ bonds there.',
    long: 'The π bond takes the proton at its less substituted end, so the positive charge lands on the more substituted carbon (the more stable carbocation; a benzylic one is better still). The halide then bonds there: Markovnikov’s rule, from the arrows. Alkenes whose carbocation would rearrange are in Rearrangement.' });
  pool(hxa, 'hxa', deck([['propene', 'HCl'], ['isobutene', 'HBr'], ['isobutene', 'HCl'], ['butene', 'HBr'], ['trimethyl', 'HBr'], ['propene', 'HI'], ['butene', 'HCl'], ['trimethyl', 'HCl']],
    cross([Object.keys(ALK), ['HCl', 'HBr', 'HI']]), 47),
  function(c){
    var a = ALK[c[0]], x = c[1].slice(1), s = new Sk();
    alkene(s, a);
    s.a('ha', 'H', 112, 4).t('ha', 'xa', x, -30, { lp: 3 });
    return { mol: s.mol(a.n + ' + ' + c[1]), take: a.benz ? 'The + lands on the benzylic carbon; X⁻ bonds there.' : null,
      names: [a.n + ' + ' + c[1], a.cat + ' + ' + x + '⁻', a.prod(x)],
      roles: { c1: 'Nucleophile', ha: 'Electrophile' },
      steps: [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-xa', 'xa']], [['xa', 'c2']]] };
  });

  var hyd = type({ id: 'hydration', label: 'Hydration', group: 'Alkenes and alkynes',
    goal: 'Add water across the alkene in acid: protonate, water adds, then lose the proton.',
    hints: [[ 'The π bond takes a proton from H₃O⁺.', 'π bond to the H of H₃O⁺, at the end that leaves the + on the more substituted carbon; the H–O bond’s pair stays on the water.' ],
            [ 'The carbocation meets a water molecule.', 'A lone pair of water’s oxygen to the positive carbon.' ],
            [ 'The new oxygen is positive and carries an H.', 'Another water takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'Protonate, water adds, lose H⁺: Markovnikov alcohol.',
    long: 'H₃O⁺ protonates the π bond so the + lands on the more substituted carbon. Water adds there, and a second water takes the extra proton, which gives H₃O⁺ back: the acid is a catalyst. The OH ends up on the more substituted carbon (Markovnikov).' });
  pool(hyd, 'hyd', deck([['propene'], ['isobutene'], ['butene'], ['trimethyl']], Object.keys(ALK).map(function(k){ return [k]; }), 53),
  function(c){
    var a = ALK[c[0]], s = new Sk(), w = a.ow || [214, 150];
    alkene(s, a);
    s.a('ha', 'H', 112, 4).t('ha', 'oa', 'O', -30, { lp: 1, q: 1 });
    s.a('ow', 'O', w[0], w[1], { lp: 2 }).t('ow', 'hw', 'H', w[0] < 100 ? 180 : 0);
    return { mol: s.mol(a.n + ' + H₃O⁺ + H₂O'),
      names: [a.n + ' + H₃O⁺ + H₂O', a.cat + ' + 2 H₂O', a.prod('OH₂⁺') + ' + H₂O', a.prod('OH') + ' + H₃O⁺'],
      roles: { c1: 'Nucleophile', ha: 'Acidic H' },
      steps: [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-oa', 'oa']], [['ow', 'c2']], [['oa', 'hw'], ['bond:ow-hw', 'ow']]] };
  });

  /* Rearrangement: CH₂=CH–C3 with C3 up right of C2; the H or CH₃ that shifts drawn on C3, pointing down. */
  var rea = type({ id: 'rearrangement', label: 'Rearrangement', group: 'Alkenes and alkynes',
    goal: 'Protonate the alkene, let the carbocation rearrange (a 1,2 shift), then add the nucleophile.',
    hints: [[ 'The π bond takes the proton at its CH₂ end.', 'π bond to the H; the H–X (or H–O) bond’s pair stays on X (or O).' ],
            [ 'The next carbon is more substituted: a 3° carbocation is more stable than this 2° one.', 'The C–H (or C–CH₃) bond next door moves, pair and all, to the positive carbon: drag that σ bond onto it.' ],
            [ 'The rearranged carbocation meets the nucleophile.', 'A lone pair of the nucleophile to the new positive carbon.' ],
            [ 'The oxygen that just bonded is positive and carries an H.', 'A solvent molecule takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'A 1,2 shift turns a 2° carbocation into a 3° one.',
    long: 'A carbocation next to a more substituted carbon can rearrange: a neighboring C–H or C–C bond moves, with both its electrons and the H (hydride shift) or CH₃ (methyl shift), onto the positive carbon. The + moves to where the group came from, a more stable 3° carbon, and the nucleophile (a halide, water or an alcohol) bonds there.' });
  var REA = {
    mb:  { g: 'H', m1: 'Me', m2: 'Me', n: 'CH₂=CHCH(CH₃)₂', c2: 'CH₃CH⁺CH(CH₃)₂', c3: 'CH₃CH₂C⁺(CH₃)₂', p: 'CH₃CH₂C(CH₃)₂' },
    dmb: { g: 'Me', m1: 'Me', m2: 'Me', n: 'CH₂=CHC(CH₃)₃', c2: 'CH₃CH⁺C(CH₃)₃', c3: 'CH₃CH(CH₃)C⁺(CH₃)₂', p: 'CH₃CH(CH₃)C(CH₃)₂' },
    mp:  { g: 'H', m1: 'Me', m2: 'Et', n: 'CH₂=CHCH(CH₃)CH₂CH₃', c2: 'CH₃CH⁺CH(CH₃)CH₂CH₃', c3: 'CH₃CH₂C⁺(CH₃)CH₂CH₃', p: 'CH₃CH₂C(CH₃)(CH₂CH₃)' },
    ep:  { g: 'H', m1: 'Et', m2: 'Et', n: 'CH₂=CHCH(CH₂CH₃)₂', c2: 'CH₃CH⁺CH(CH₂CH₃)₂', c3: 'CH₃CH₂C⁺(CH₂CH₃)₂', p: 'CH₃CH₂C(CH₂CH₃)₂' }
  };
  // the nucleophile: a halide from HX, or water or an alcohol with its protonated form as the acid
  var REA_NU = { Br: { x: 'Br' }, Cl: { x: 'Cl' }, I: { x: 'I' }, 'H₂O': { sv: 'H₂O' }, 'CH₃OH': { sv: 'CH₃OH', R: 1 }, 'CH₃CH₂OH': { sv: 'CH₃CH₂OH', R: 2 } };
  var REA_SV = { 'H₂O': { acid: 'H₃O⁺', on: 'OH₂⁺', p: 'OH' }, 'CH₃OH': { acid: 'CH₃OH₂⁺', on: 'O(H)CH₃⁺', p: 'OCH₃' }, 'CH₃CH₂OH': { acid: 'CH₃CH₂OH₂⁺', on: 'O(H)CH₂CH₃⁺', p: 'OCH₂CH₃' } };
  pool(rea, 'rea', deck([['mb', 'Br'], ['mb', 'Cl'], ['dmb', 'Br'], ['dmb', 'Cl'], ['mb', 'H₂O']], cross([Object.keys(REA), Object.keys(REA_NU)]), 59),
  function(cc){
    var c = REA[cc[0]], u = REA_NU[cc[1]], s = new Sk(), w = !!u.sv;
    s.a('c1', 'C', 74, 60).a('c2', 'C', 140, 96).b('c1', 'c2', 2).t('c2', 'c3', 'C', -30);
    // the group that shifts leans toward C2, so its bond grabbed anywhere attacks C2 with the group's end
    s.R('c3', 'm1', c.m1, -90).R('c3', 'm2', c.m2, 10).t('c3', 'g', c.g === 'H' ? 'H' : 'C', c.g === 'H' ? 110 : 100);
    s.a('ha', 'H', 112, 4);
    var names, steps;
    if(w){
      var V = REA_SV[u.sv], two = '2 ' + u.sv;
      s.t('ha', 'oa', 'O', -30, { lp: 1, q: 1 }).a('ow', 'O', 250, 170, { lp: 2 }).t('ow', 'hw', 'H', 180);
      if(u.R) { s.t('oa', 'oac', 'C', -90); s.t('ow', 'owc', 'C', 0); }
      if(u.R === 2) { s.t('oac', 'oad', 'C', -30); s.t('owc', 'owd', 'C', -60); }
      names = [c.n + ' + ' + V.acid + ' + ' + u.sv, c.c2 + ' + ' + two, c.c3 + ' + ' + two, c.p + V.on + ' + ' + u.sv, c.p + V.p + ' + ' + V.acid];
      steps = [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-oa', 'oa']], [['bond:c3-g', 'c2', 'g']], [['ow', 'c3']], [['oa', 'hw'], ['bond:ow-hw', 'ow']]];
    } else {
      s.t('ha', 'xa', u.x, -30, { lp: 3 });
      names = [c.n + ' + H' + u.x, c.c2 + ' + ' + u.x + '⁻', c.c3 + ' + ' + u.x + '⁻', c.p + u.x];
      steps = [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-xa', 'xa']], [['bond:c3-g', 'c2', 'g']], [['xa', 'c3']]];
    }
    // the shifted group drawn below C2; the nucleophile then bonds to C3 where that group was
    // after the shift the positive carbon's groups are up and down, so its open side (and the new bond) is to the right
    var pos = { 1: w ? { ow: [304, 68], hw: [340, 52], oa: [74, 150] } : { xa: [300, 130] }, 2: w ? { g: [140, 152], m2: [188.5, 124], ow: [304, 68], hw: [340, 52] } : { g: [140, 152], m2: [188.5, 124], xa: [300, 130] },
      3: w ? { g: [140, 152], m2: [188.5, 124], ow: [244.5, 68], hw: [272, 96] } : { g: [140, 152], m2: [188.5, 124], xa: [244.5, 68] } };
    if(w) pos[4] = { g: [140, 152], m2: [188.5, 124], ow: [244.5, 68] };
    return { mol: s.mol(names[0]), names: names, pos: pos, carry: true, roles: { c1: 'Nucleophile', g: 'Shifts' }, steps: steps,
      take: c.g === 'H' ? 'A hydride shift turns a 2° carbocation into a 3° one.' : 'A methyl shift turns a 2° carbocation into a 3° one.' };
  });

  /* Halogenation: the alkene flat, C1 (120, 110) = C2 (176, 110); X–X above; the halonium drawn as a ring. C2 is the
     more substituted carbon. ring: a six or five ring below the double bond. */
  function flatAlkene(s, a){
    s.a('c1', 'C', 120, 110).a('c2', 'C', 176, 110).b('c1', 'c2', 2);
    if(a.ring === 6) s.cyc('c2', 60, 6, 1, ['v1', 'v2', 'v3', 'v4', 'c1']);
    if(a.ring === 5) s.cyc('c2', 72, 5, 1, ['v1', 'v2', 'v3', 'c1']);
    var p = a.p || ['', ''], q = a.q || ['', ''];
    // a hydrogen on the alkene is drawn as a ball (an ethene would otherwise be a small mark beside the cards)
    function H(k0, k, spec, ang, bend){ if(spec) s.R(k0, k, spec, ang, bend); else s.t(k0, k, 'H', ang); }
    if(!a.ring){ H('c1', 'p1', p[0], 150); H('c2', 'q1', q[0], 30, -60); }
    H('c1', 'p2', p[1], -150); H('c2', 'q2', q[1], -30);
  }
  /* d(x): the dihalide; hh(x, o): the halohydrin (o on C2); xb: where the halide waits once the halonium forms;
     up: water waits above right (below is taken) */
  var FLAT = {
    ethene:    { n: 'CH₂=CH₂', d: function(x){ return x + 'CH₂CH₂' + x; }, hh: function(x, o){ return x + 'CH₂CH₂' + o; } },
    propene:   { n: 'CH₂=CHCH₃', q: ['Me', ''], d: function(x){ return 'CH₃CH' + x + 'CH₂' + x; }, hh: function(x, o){ return x + 'CH₂CH(' + o + ')CH₃'; } },
    isobutene: { n: 'CH₂=C(CH₃)₂', q: ['Me', 'Me'], d: function(x){ return '(CH₃)₂C' + x + 'CH₂' + x; }, hh: function(x, o){ return x + 'CH₂C(CH₃)₂' + o; } },
    butene:    { n: 'CH₃CH=CHCH₃', p: ['Me', ''], q: ['Me', ''], d: function(x){ return 'CH₃CH' + x + 'CH' + x + 'CH₃'; }, hh: function(x, o){ return 'CH₃CH(' + x + ')CH(' + o + ')CH₃'; } },
    but1:      { n: 'CH₂=CHCH₂CH₃', q: ['Et', ''], d: function(x){ return 'CH₃CH₂CH' + x + 'CH₂' + x; }, hh: function(x, o){ return x + 'CH₂CH(' + o + ')CH₂CH₃'; } },
    mb2:       { n: '(CH₃)₂C=CHCH₃', p: ['Me', ''], q: ['Me', 'Me'], d: function(x){ return '(CH₃)₂C' + x + 'CH' + x + 'CH₃'; }, hh: function(x, o){ return 'CH₃CH(' + x + ')C(CH₃)₂' + o; } },
    tme:       { n: '(CH₃)₂C=C(CH₃)₂', p: ['Me', 'Me'], q: ['Me', 'Me'], d: function(x){ return '(CH₃)₂C' + x + 'C' + x + '(CH₃)₂'; }, hh: function(x, o){ return '(CH₃)₂C(' + x + ')C(CH₃)₂' + o; } },
    cyh:       { n: 'C₆H₁₀', ring: 6, d: function(x){ return 'C₆H₁₀' + x + '₂'; }, hh: function(x, o){ return 'C₆H₁₀(' + x + ')' + o; }, xb: [250, 20], up: true },
    cpe:       { n: 'C₅H₈', ring: 5, d: function(x){ return 'C₅H₈' + x + '₂'; }, hh: function(x, o){ return 'C₅H₈(' + x + ')' + o; }, xb: [250, 20], up: true },
    sty:       { n: 'C₆H₅CH=CH₂', q: ['', 'Ph'], d: function(x){ return 'C₆H₅CH' + x + 'CH₂' + x; }, hh: function(x, o){ return x + 'CH₂CH(' + o + ')C₆H₅'; }, xa: 30 },
    dmb3:      { n: '(CH₃)₃CCH=CH₂', q: ['tBu', ''], d: function(x){ return '(CH₃)₃CCH' + x + 'CH₂' + x; }, hh: function(x, o){ return x + 'CH₂CH(' + o + ')C(CH₃)₃'; } },
    pen1:      { n: 'CH₂=CHCH₂CH₂CH₃', q: ['Pr', ''], d: function(x){ return 'CH₃CH₂CH₂CH' + x + 'CH₂' + x; }, hh: function(x, o){ return x + 'CH₂CH(' + o + ')CH₂CH₂CH₃'; }, up: true }
  };
  var halo = type({ id: 'halogenation', label: 'Halogenation', group: 'Alkenes and alkynes',
    goal: 'Add X₂ across the alkene through the halonium ion.',
    hints: [[ 'The π bond attacks one X of X₂; that X uses a lone pair to bond to the other carbon too.', 'π bond to the near X; a lone pair of that X to the other carbon; the X–X bond breaks onto the far X.' ],
            [ 'X⁻ opens the three membered ring from the back.', 'A lone pair of X⁻ to a ring carbon; that C–X bond breaks onto the ring X.' ]],
    take: 'A halonium ring, then X⁻ from the back: anti addition.',
    long: 'The π bond attacks a halogen atom while that atom’s lone pair bonds to the other carbon, so a three membered halonium ion forms and X⁻ leaves. No open carbocation forms, so nothing rearranges. X⁻ then opens the ring from the side opposite the ring halogen, so the two halogens end up anti (trans on a ring; the 3D shape is not drawn here).' });
  pool(halo, 'hal', deck([['ethene', 'Br'], ['propene', 'Br'], ['ethene', 'Cl'], ['isobutene', 'Br'], ['butene', 'Br'], ['propene', 'Cl']], cross([Object.keys(FLAT), ['Br', 'Cl']]), 61),
  function(c){
    var a = FLAT[c[0]], x = c[1], s = new Sk(), ion = x === 'Br' ? 'Bromonium ion' : 'Chloronium ion';
    flatAlkene(s, a);
    s.a('xa', x, 148, a.xa || 46, { lp: 3 }).t('xa', 'xb', x, -90, { lp: 3 });
    return { mol: s.mol(a.n + ' + ' + x + '₂'), take: a.ring ? 'Anti addition on a ring: the two halogens end up trans.' : c[0] === 'dmb3' ? 'No carbocation, so no methyl shift: a halonium ion does not rearrange.' : null,
      names: [a.n + ' + ' + x + '₂', ion + ' + ' + x + '⁻', a.d(x)],
      roles: { c1: 'Nucleophile', xa: 'Electrophile' },
      pos: { 1: { xa: [148, 62], xb: a.xb || [214, 186] } },
      steps: [[['bond:c1-c2', 'xa', 'c1'], ['xa', 'c2'], ['bond:xa-xb', 'xb']], [['xb', 'c2'], ['bond:c2-xa', 'xa']]] };
  });
  var hh = type({ id: 'halohydrin', label: 'Halohydrin', group: 'Alkenes and alkynes',
    goal: 'Make the halohydrin: halonium ion, the solvent opens it at the more substituted carbon, then lose the proton.',
    hints: [[ 'The π bond attacks one X of X₂; that X uses a lone pair to bond to the other carbon too.', 'π bond to the near X; a lone pair of that X to the other carbon; the X–X bond breaks onto the far X.' ],
            [ 'The solvent (there is far more of it than X⁻) opens the ring where the + is best held: the more substituted carbon.', 'A lone pair of the solvent’s oxygen to the more substituted ring carbon; that C–X bond breaks onto the ring X.' ],
            [ 'The new oxygen is positive and carries an H.', 'A second solvent molecule takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'Water opens the halonium at the more substituted C.',
    long: 'With water as the solvent, water (not X⁻) opens the halonium ion. The C–X bond to the more substituted carbon is the weaker one and that carbon holds more of the positive charge, so water attacks there, from the back; a second water takes the proton. OH ends on the more substituted carbon, X on the other. In methanol the same steps give a haloether (OCH₃ in place of OH).' });
  var HH_SV = { 'H₂O': { on: 'OH₂⁺', p: 'OH', conj: 'H₃O⁺' }, 'CH₃OH': { on: 'O(H)CH₃⁺', p: 'OCH₃', conj: 'CH₃OH₂⁺', R: true } };
  pool(hh, 'hh', deck([['propene', 'Br', 'H₂O'], ['isobutene', 'Br', 'H₂O'], ['ethene', 'Br', 'H₂O'], ['propene', 'Cl', 'H₂O']], cross([Object.keys(FLAT), ['Br', 'Cl'], Object.keys(HH_SV)]), 67),
  function(c){
    var a = FLAT[c[0]], x = c[1], V = HH_SV[c[2]], sv = c[2], s = new Sk(), ion = x === 'Br' ? 'Bromonium ion' : 'Chloronium ion';
    flatAlkene(s, a);
    s.a('xa', x, 148, 46, { lp: 3 }).t('xa', 'xb', x, -90, { lp: 3 });
    if(a.up){ s.a('ow', 'O', 236, 24, { lp: 2 }).t('ow', 'hw', 'H', 160).a('ob', 'O', 312, 52, { lp: 2 }); if(V.R){ s.t('ow', 'owc', 'C', -60); s.t('ob', 'obc', 'C', 0); } }
    else if(V.R) s.a('ow', 'O', 240, 186, { lp: 2 }).t('ow', 'hw', 'H', 20).t('ow', 'owc', 'C', 90).a('ob', 'O', 316, 150, { lp: 2 }).t('ob', 'obc', 'C', 0);
    else s.a('ow', 'O', 224, 172, { lp: 2 }).t('ow', 'hw', 'H', 20).a('ob', 'O', 300, 150, { lp: 2 });
    var two = '2 ' + sv;
    return { mol: s.mol(a.n + ' + ' + x + '₂ + ' + two), take: sv === 'CH₃OH' ? 'In methanol the solvent opens the ring: a haloether.' : null,
      names: [a.n + ' + ' + x + '₂ + ' + two, ion + ' + ' + x + '⁻ + ' + two, a.hh(x, V.on) + ' + ' + x + '⁻ + ' + sv, a.hh(x, V.p) + ' + ' + V.conj + ' + ' + x + '⁻'],
      roles: { c1: 'Nucleophile', xa: 'Electrophile' },
      pos: { 1: { xa: [148, 62], xb: [60, 20] } },
      steps: [[['bond:c1-c2', 'xa', 'c1'], ['xa', 'c2'], ['bond:xa-xb', 'xb']], [['ow', 'c2'], ['bond:c2-xa', 'xa']], [['ob', 'hw'], ['bond:ow-hw', 'ow']]] };
  });

  /* Alkynes: R–C≡C–H drawn flat, C1 (the CH end, or the end with L on an internal alkyne) at (110, 100). */
  var hxy = type({ id: 'alkyne-hx', label: 'HX + alkyne', group: 'Alkenes and alkynes',
    goal: 'Add HX to the alkyne: one π bond takes the proton, then X⁻ bonds to the vinyl cation.',
    hints: [[ 'One π bond of the triple bond is the nucleophile.', 'A π bond to the H, at the CH end so the + lands on the inner carbon; the H–X bond breaks onto X.' ],
            [ 'The vinyl cation meets the halide.', 'A lone pair of X⁻ to the positive carbon.' ]],
    take: 'One π bond takes H⁺; X⁻ bonds to the inner carbon.',
    long: 'An alkyne adds HX like an alkene: one of its two π bonds takes the proton at the terminal CH, so the positive charge lands on the inner, more substituted carbon (a vinyl cation), and the halide bonds there (Markovnikov). On a symmetrical internal alkyne both ends give the same cation. The other π bond stays: a haloalkene.' });
  var ALKY = {
    pro:  { R: 'Me', n: 'CH₃C≡CH', r: 'CH₃' }, but: { R: 'Et', n: 'CH₃CH₂C≡CH', r: 'CH₂CH₃' }, pen: { R: 'Pr', n: 'CH₃CH₂CH₂C≡CH', r: 'CH₂CH₂CH₃' },
    mbu:  { R: 'iPr', n: '(CH₃)₂CHC≡CH', r: 'CH(CH₃)₂' }, dmbu: { R: 'tBu', n: '(CH₃)₃CC≡CH', r: 'C(CH₃)₃' }, pha: { R: 'Ph', n: 'C₆H₅C≡CH', r: 'C₆H₅' },
    b2y:  { R: 'Me', L: 'Me', n: 'CH₃C≡CCH₃', cat: 'CH₃CH=C⁺CH₃', prod: function(x){ return 'CH₃CH=C(' + x + ')CH₃'; } },
    h3y:  { R: 'Et', L: 'Et', n: 'CH₃CH₂C≡CCH₂CH₃', cat: 'CH₃CH₂CH=C⁺CH₂CH₃', prod: function(x){ return 'CH₃CH₂CH=C(' + x + ')CH₂CH₃'; } }
  };
  pool(hxy, 'hxy', deck([['pro', 'HBr'], ['pro', 'HCl'], ['but', 'HBr']], cross([Object.keys(ALKY), ['HCl', 'HBr', 'HI']]), 71),
  function(c){
    var y = ALKY[c[0]], s = new Sk(), x = c[1].slice(1);
    s.a('c1', 'C', 110, 100).t('c1', 'c2', 'C', 0, { n: 3 }).R('c2', 'c3', y.R, 0, -60).R('c1', 'c0', y.L, 180, 60);
    s.a('ha', 'H', 96, 44).t('ha', 'xa', x, -150, { lp: 3 });
    var pos = { 1: { c2: [164, 110], c3: [220, 110], xa: [70, 170] }, 2: { c2: [159, 128], c3: [208, 100], xa: [159, 184] } };
    var cat = y.cat || 'CH₂=C⁺' + y.r, prod = y.prod ? y.prod(x) : 'CH₂=C' + x + y.r;
    return { mol: s.mol(y.n + ' + ' + c[1]), pos: pos, carry: true, take: y.L ? 'A symmetrical alkyne: either end gives the same vinyl cation.' : null,
      names: [y.n + ' + ' + c[1], cat + ' + ' + x + '⁻', prod], roles: { c1: 'Nucleophile', ha: 'Electrophile' },
      steps: [[['bond:c1-c2', 'ha', 'c1'], ['bond:ha-xa', 'xa']], [['xa', 'c2']]] };
  });
  var acy = type({ id: 'acetylide', label: 'Acetylide + RX', group: 'Alkenes and alkynes',
    goal: 'Deprotonate the terminal alkyne, then let the acetylide do SN2 on the alkyl halide.',
    hints: [[ 'A terminal alkyne’s C–H (pKa about 25) is acidic enough for NH₂⁻ to take.', 'NH₂⁻ lone pair to the alkyne H; the C–H bond’s pair stays on carbon.' ],
            [ 'The acetylide is a strong carbon nucleophile.', 'Its lone pair to the carbon holding the halogen; that C–X bond breaks onto X (SN2).' ]],
    take: 'Deprotonate, then the acetylide does SN2: a new C–C bond.',
    long: 'NH₂⁻ takes the proton of a terminal alkyne (pKa about 25; NH₃ is about 38), which gives an acetylide ion. Its lone pair on carbon then attacks a methyl or primary alkyl halide (benzylic and allylic ones too) by SN2: a new carbon–carbon bond, so a longer alkyne. A secondary or tertiary halide would give E2 instead.' });
  var ACY = { '': { R: '', l: 'H' }, Me: { R: 'Me', l: 'CH₃' }, Et: { R: 'Et', l: 'CH₃CH₂' }, Pr: { R: 'Pr', l: 'CH₃CH₂CH₂' }, iPr: { R: 'iPr', l: '(CH₃)₂CH' }, tBu: { R: 'tBu', l: '(CH₃)₃C' }, Ph: { R: 'Ph', l: 'C₆H₅' } };
  var ACY_RX = {
    'CH₃Br': { R: '', x: 'Br', r: 'CH₃' }, 'CH₃I': { R: '', x: 'I', r: 'CH₃' }, 'CH₃CH₂Br': { R: 'Me', x: 'Br', r: 'CH₂CH₃' }, 'CH₃CH₂I': { R: 'Me', x: 'I', r: 'CH₂CH₃' },
    'CH₃CH₂CH₂Br': { R: 'Et', x: 'Br', r: 'CH₂CH₂CH₃' }, 'CH₃CH₂CH₂CH₂Br': { R: 'Pr', x: 'Br', r: 'CH₂CH₂CH₂CH₃' }, 'C₆H₅CH₂Br': { R: 'Ph', x: 'Br', r: 'CH₂C₆H₅' }, 'CH₂=CHCH₂Br': { R: 'Vin', x: 'Br', r: 'CH₂CH=CH₂' }
  };
  pool(acy, 'acy', deck([['', 'CH₃CH₂Br'], ['Me', 'CH₃Br'], ['Me', 'CH₃CH₂Br'], ['Et', 'CH₃I']], cross([Object.keys(ACY), Object.keys(ACY_RX)]), 73),
  function(c){
    var y = ACY[c[0]], rx = ACY_RX[c[1]], s = new Sk(), yn = (c[0] ? y.l : 'H') + 'C≡CH', ide = y.l + 'C≡C⁻';
    s.a('c1', 'C', 150, 96).t('c1', 'c2', 'C', 0, { n: 3 }).R('c2', 'c3', y.R, 0, -60).t('c1', 'h', 'H', 180);
    s.a('b', 'N', 82, 44, { lp: 2, q: -1 });
    s.a('ce', 'C', 104, rx.R === 'Ph' ? 204 : 176).t('ce', 'xe', rx.x, 150, { lp: 3 }).R('ce', 'cr', rx.R, 30);
    return { mol: s.mol(yn + ' + NH₂⁻ + ' + c[1]),
      names: [yn + ' + NH₂⁻ + ' + c[1], ide + ' + NH₃ + ' + c[1], y.l + 'C≡C' + rx.r + ' + NH₃ + ' + rx.x + '⁻'],
      roles: { b: 'Base', h: 'Acidic H', ce: 'Electrophile' },
      steps: [[['b', 'h'], ['bond:c1-h', 'c1']], [['c1', 'ce'], ['bond:ce-xe', 'xe']]] };
  });

  /* Keto–enol tautomerization: the enol's O up at (150, 40) with its H up left, C2 at (150, 96), C1 (=CH₂, or =CH
     with a group down) down right; C2's group down left, or a ring through C1 and C2 below them. */
  var taut = type({ id: 'tautomer', label: 'Tautomerization', group: 'Alkenes and alkynes',
    goal: 'Turn the enol into its keto form: the H moves from oxygen to carbon in two steps.',
    hints: [[ 'In acid the C=C carbon is protonated first; in base the O–H is deprotonated first.', 'Acid: a lone pair of O into the C–O bond, the C=C π bond to the H of H₃O⁺, that H–O bond onto its O. Base: the base takes the O–H proton.' ],
            [ 'Finish by moving the other H.', 'Acid: water takes the H on the positive O. Base: O⁻ pushes down to make C=O while the C=C π bond takes an H from the base’s conjugate acid.' ]],
    take: 'The H moves from O to C: the C=O form is more stable.',
    long: 'An enol and its keto form differ only in where one H and one π bond are (they are tautomers, not resonance forms). Acid moves the H on first (to carbon) and takes it off second (from oxygen); base (hydroxide or an alkoxide) takes it off first (from oxygen) and puts it on second (on carbon, from the water or alcohol it made). The keto form, with its strong C=O, is favored. This is the last step of alkyne hydration.' });
  var ENOL = {
    ac:  { R: 'Me', n: 'CH₂=C(OH)CH₃', prot: 'CH₃C(=OH⁺)CH₃', keto: 'CH₃COCH₃', ate: 'CH₂=C(O⁻)CH₃' },
    aa:  { R: '', n: 'CH₂=CHOH', prot: 'CH₃CH=OH⁺', keto: 'CH₃CHO', ate: 'CH₂=CHO⁻' },
    bu:  { R: 'Et', n: 'CH₂=C(OH)CH₂CH₃', prot: 'CH₃C(=OH⁺)CH₂CH₃', keto: 'CH₃COCH₂CH₃', ate: 'CH₂=C(O⁻)CH₂CH₃' },
    ap:  { R: 'Ph', n: 'CH₂=C(OH)C₆H₅', prot: 'CH₃C(=OH⁺)C₆H₅', keto: 'CH₃COC₆H₅', ate: 'CH₂=C(O⁻)C₆H₅' },
    pin: { R: 'tBu', n: 'CH₂=C(OH)C(CH₃)₃', prot: 'CH₃C(=OH⁺)C(CH₃)₃', keto: 'CH₃COC(CH₃)₃', ate: 'CH₂=C(O⁻)C(CH₃)₃' },
    mbn: { R: 'iPr', n: 'CH₂=C(OH)CH(CH₃)₂', prot: 'CH₃C(=OH⁺)CH(CH₃)₂', keto: 'CH₃COCH(CH₃)₂', ate: 'CH₂=C(O⁻)CH(CH₃)₂' },
    pa:  { R: '', c1: 'Me', n: 'CH₃CH=CHOH', prot: 'CH₃CH₂CH=OH⁺', keto: 'CH₃CH₂CHO', ate: 'CH₃CH=CHO⁻' },
    p3:  { R: 'Et', c1: 'Me', n: 'CH₃CH=C(OH)CH₂CH₃', prot: 'CH₃CH₂C(=OH⁺)CH₂CH₃', keto: 'CH₃CH₂COCH₂CH₃', ate: 'CH₃CH=C(O⁻)CH₂CH₃' },
    cyh: { ring: true, n: 'C₆H₉OH', prot: 'C₆H₁₀=OH⁺', keto: 'C₆H₁₀O', ate: 'C₆H₉O⁻' }
  };
  var TAUT_B = { 'HO⁻': 'H₂O', 'CH₃O⁻': 'CH₃OH', 'CH₃CH₂O⁻': 'CH₃CH₂OH' };
  pool(taut, 'taut', deck([['ac', 'acid'], ['ac', 'HO⁻'], ['aa', 'acid'], ['aa', 'HO⁻'], ['bu', 'acid']], cross([Object.keys(ENOL), ['acid', 'HO⁻', 'CH₃O⁻', 'CH₃CH₂O⁻']]), 79),
  function(c){
    var e = ENOL[c[0]], s = new Sk();
    s.a('o', 'O', 150, 40, { lp: 2 }).t('o', 'ho', 'H', -150).t('o', 'c2', 'C', 90).t('c2', 'c1', 'C', 30, { n: 2 });
    if(e.ring) s.cyc('c2', 30, 6, 1, ['c1', 'v1', 'v2', 'v3', 'v4'], [0]);
    else s.R('c2', 'r', e.R, 150, 60).R('c1', 'q', e.c1, 90);
    if(c[1] === 'acid'){
      s.a('ha', 'H', 232, 150).t('ha', 'oa', 'O', 30, { lp: 1, q: 1 });
      return { mol: s.mol(e.n + ' + H₃O⁺'), take: 'Acid: H⁺ onto carbon first, then off oxygen.',
        names: [e.n + ' + H₃O⁺', e.prot + ' + H₂O', e.keto + ' + H₃O⁺'], roles: { c1: 'Nucleophile', ha: 'Acidic H' },
        steps: [[['o', 'bond:o-c2'], ['bond:c1-c2', 'ha', 'c1'], ['bond:ha-oa', 'oa']], [['oa', 'ho'], ['bond:o-ho', 'o']]] };
    }
    NU[c[1]].draw(s, 'b', 60, 24, 0);
    return { mol: s.mol(e.n + ' + ' + c[1]), take: 'Base: H⁺ off oxygen first, then onto carbon.',
      names: [e.n + ' + ' + c[1], e.ate + ' + ' + TAUT_B[c[1]], e.keto + ' + ' + c[1]], roles: { b: 'Base', ho: 'Acidic H' },
      steps: [[['b', 'ho'], ['bond:o-ho', 'o']], [['o', 'bond:o-c2'], ['bond:c1-c2', 'ho', 'c1'], ['bond:b-ho', 'b']]] };
  });

  /* ======================================================================== */
  /* Carbonyls                                                                  */
  /* ======================================================================== */
  var SUBD = '₀₁₂₃₄₅₆₇₈₉';
  function sub(n){ return String(n).split('').map(function(d){ return SUBD[+d]; }).join(''); }
  /* A carbon as a condensed formula: its groups other than H (left to right, written as they read on the left), its
     h hydrogens, then the groups on heteroatoms (all but the last in brackets): center(['CH₃'], 1, ['OH', 'CN']) is
     CH₃CH(OH)CN. A ring carbonyl's carbon is written C₆H₁₀ (C₅H₈) with its other groups in brackets. */
  // a group in brackets is written from the carbon it hangs on outward: (CH₂CH₃), not (CH₃CH₂) (review 2026-12-17)
  var BRANCH = { 'CH₃CH₂': 'CH₂CH₃', 'CH₃CH₂CH₂': 'CH₂CH₂CH₃', '(CH₃)₂CH': 'CH(CH₃)₂', '(CH₃)₃C': 'C(CH₃)₃' };
  function br(x){ return BRANCH[x] || x; }
  function center(subs, h, tail, ring){
    var t = tail.slice(0, -1).map(function(x){ return '(' + x + ')'; }).join('') + (tail.length ? tail[tail.length - 1] : '');
    var H = h === 0 ? '' : h === 1 ? 'H' : 'H' + sub(h);
    if(ring) return h ? (ring === 6 ? 'C₆H₁₁' : 'C₅H₉') + t : (ring === 6 ? 'C₆H₁₀' : 'C₅H₈') + subs.map(function(x){ return '(' + br(x) + ')'; }).join('') + t;
    if(!subs.length) return 'C' + H + t;
    if(subs.length === 1) return subs[0] + 'C' + H + t;
    // equal groups merge: (CH₃)₂C..., CH₃CH₂C(CH₃)₂..., (CH₃CH₂)₂C(CH₃)...
    var n = {}; subs.forEach(function(x){ n[x] = (n[x] || 0) + 1; });
    var twice = subs.filter(function(x){ return n[x] > 1; })[0];
    if(twice && n[twice] === subs.length) return '(' + twice + ')' + sub(subs.length) + 'C' + H + t;
    if(twice && subs[0] === twice) return '(' + twice + ')₂C' + H + subs.filter(function(x){ return x !== twice; }).map(function(x){ return '(' + br(x) + ')'; }).join('') + t;
    if(twice) return subs[0] + 'C' + H + '(' + br(twice) + ')₂' + t;
    return subs[0] + 'C' + H + subs.slice(1).map(function(x){ return '(' + br(x) + ')'; }).join('') + t;
  }
  function pre(subs, ring){ return ring ? (ring === 6 ? 'C₆H₁₀' : 'C₅H₈') : !subs.length ? 'CH₂' : subs.length === 1 ? subs[0] + 'CH' : subs[0] === subs[1] ? '(' + subs[0] + ')₂C' : subs[0] + 'C(' + subs[1] + ')'; }
  /* A carbonyl at (180, 100), O up, its groups down left (g1) and down right (g2), or a ring below it; nucleophiles
     come from below (from the left when a ring is below). */
  function carbonyl(s, a){
    s.a('c', 'C', 180, 100).t('c', 'o', 'O', -90, { n: 2, lp: 2 });
    if(a.ring === 6) s.cyc('c', 30, 6, 1, RING6);
    else if(a.ring === 5) s.cyc('c', 36, 5, 1, RING5);
    else { s.R('c', 'g1', a.g[0], 150, -60); s.R('c', 'g2', a.g[1], 30, 60); }
  }
  var CARB = {
    HCHO:     { n: 'HCHO', g: ['', ''], s: [] },
    CH3CHO:   { n: 'CH₃CHO', g: ['Me', ''], s: ['CH₃'] },
    acetone:  { n: 'CH₃COCH₃', g: ['Me', 'Me'], s: ['CH₃', 'CH₃'] },
    propanal: { n: 'CH₃CH₂CHO', g: ['Et', ''], s: ['CH₃CH₂'] },
    butanone: { n: 'CH₃CH₂COCH₃', g: ['Et', 'Me'], s: ['CH₃CH₂', 'CH₃'] },
    benzal:   { n: 'C₆H₅CHO', g: ['Ph', ''], s: ['C₆H₅'] },
    acetoph:  { n: 'C₆H₅COCH₃', g: ['Ph', 'Me'], s: ['C₆H₅', 'CH₃'], hind: true },
    cyhone:   { n: 'C₆H₁₀O', ring: 6, s: [] },
    cypone:   { n: 'C₅H₈O', ring: 5, s: [] },
    pent3:    { n: 'CH₃CH₂COCH₂CH₃', g: ['Et', 'Et'], s: ['CH₃CH₂', 'CH₃CH₂'] },
    isobut:   { n: '(CH₃)₂CHCHO', g: ['iPr', ''], s: ['(CH₃)₂CH'] },
    pinac:    { n: '(CH₃)₃CCOCH₃', g: ['tBu', 'Me'], s: ['(CH₃)₃C', 'CH₃'], hind: true }
  };
  function hOf(a){ return a.ring ? 0 : 2 - a.s.length; }
  // where a nucleophile waits: below the carbonyl carbon, or to its left when a ring is below; dir points away from C
  function nuAt(a){ return a.ring ? { x: 100, y: 72, dir: 180 } : { x: 180, y: 190, dir: 90 }; }
  var CNU = {
    'H⁻':     { acid: 'H₂O', conj: 'HO⁻', draw: function(s, p){ s.a('nu', 'H', p.x, p.y - 4, { lp: 1, q: -1 }); } },
    'CH₃⁻':   { g: 'CH₃', acid: 'H₃O⁺', conj: 'H₂O', draw: function(s, p){ s.a('nu', 'C', p.x, p.y, { lp: 1, q: -1 }); } },
    'CH₃CH₂⁻': { g: 'CH₃CH₂', acid: 'H₃O⁺', conj: 'H₂O', draw: function(s, p){ s.a('nu', 'C', p.x, p.y, { lp: 1, q: -1 }).t('nu', 'nuc', 'C', p.dir + 60); } },
    'C₆H₅⁻':  { g: 'C₆H₅', acid: 'H₃O⁺', conj: 'H₂O', draw: function(s, p){
      s.a('nu', 'C', p.x, p.y, { lp: 1, q: -1 });
      var cx = p.x + Math.cos(p.dir * RAD) * LB, cy = p.y + Math.sin(p.dir * RAD) * LB, ks = ['nu', 'nub', 'nuc', 'nud', 'nue', 'nuf'];
      for(var j = 1; j < 6; j++){ var a = (p.dir + 180 + 60 * j) * RAD; s.a(ks[j], 'C', cx + Math.cos(a) * LB, cy + Math.sin(a) * LB); }
      for(j = 0; j < 6; j++) s.b(ks[j], ks[(j + 1) % 6], j % 2 ? 2 : 1); } },
    'CN⁻':    { tail: 'CN', acid: 'HCN', conj: 'CN⁻', draw: function(s, p){ NU['CN⁻'].draw(s, 'nu', p.x, p.y + 2, p.dir - 180); } },
    'HC≡C⁻':  { tail: 'C≡CH', acid: 'H₂O', conj: 'HO⁻', draw: function(s, p){ NU['HC≡C⁻'].draw(s, 'nu', p.x, p.y + 2, p.dir - 180); } }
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
    long: 'The carbonyl carbon is electron poor. A strong nucleophile’s pair makes a new bond to it while the C=O π bond’s pair moves onto oxygen, which gives a tetrahedral alkoxide; an acid then protonates it to the alcohol. Here H⁻ stands for NaBH₄ or LiAlH₄, and CH₃⁻, CH₃CH₂⁻ and C₆H₅⁻ for Grignard reagents (the metal is left out); cyanide is protonated by HCN. The water or acid after LiAlH₄, a Grignard reagent or an acetylide is added in a second step (it would destroy them); it is drawn from the start only to show where the proton comes from. With a carbon nucleophile, formaldehyde gives a primary alcohol, another aldehyde a secondary one and a ketone a tertiary one. With H⁻, an aldehyde gives a primary alcohol and a ketone a secondary one.' });
  var CADD_LEG = [];
  ['HCHO', 'CH3CHO', 'acetone', 'propanal'].forEach(function(k){ CADD_LEG.push([k, 'H⁻']); CADD_LEG.push([k, 'CH₃⁻']); });
  ['CH3CHO', 'acetone', 'HCHO'].forEach(function(k){ CADD_LEG.push([k, 'CN⁻']); });
  ['acetone', 'CH3CHO'].forEach(function(k){ CADD_LEG.push([k, 'HC≡C⁻']); });
  // cyanohydrins form from aldehydes and unhindered ketones only
  pool(cadd, 'cadd', deck(mix(CADD_LEG, 9), cross([Object.keys(CARB), Object.keys(CNU)], function(k, nu){ return !(nu === 'CN⁻' && CARB[k].hind); }), 83),
  function(c){
    var a = CARB[c[0]], nu = CNU[c[1]], s = new Sk(), h = hOf(a);
    carbonyl(s, a); nu.draw(s, nuAt(a)); ACID[nu.acid](s);
    var prod = nu.tail ? center(a.s, h, ['OH', nu.tail], a.ring) : nu.g ? center(a.s.concat([nu.g]), h, ['OH'], a.ring) : center(a.s, h + 1, ['OH'], a.ring);
    var take = c[1] === 'HC≡C⁻' ? 'The acetylide adds first; water is added after, in a second step.' : c[1] !== 'H⁻' || h === 2 ? null : h === 1 ? 'An aldehyde reduced: a primary alcohol.' : 'A ketone reduced: a secondary alcohol.';
    return { mol: s.mol(a.n + ' + ' + c[1] + ' + ' + nu.acid), take: take,
      names: [a.n + ' + ' + c[1] + ' + ' + nu.acid, prod.replace('OH', 'O⁻') + ' + ' + nu.acid, prod + ' + ' + nu.conj],
      roles: { nu: 'Nucleophile', c: 'Electrophile' },
      steps: [[['nu', 'c'], ['bond:c-o', 'o']], [['o', 'hs'], ['bond:hs-as', 'as']]] };
  });

  var hemi = type({ id: 'hemiacetal', label: 'Hemiacetal', group: 'Carbonyls',
    goal: 'Make the hemiacetal in acid: protonate the C=O, the alcohol adds, then lose the proton.',
    hints: [[ 'An alcohol is a weak nucleophile; acid makes the carbonyl a better electrophile.', 'A lone pair of the C=O oxygen takes the H of H₃O⁺; that H–O bond’s pair stays on the water.' ],
            [ 'The protonated carbonyl carbon is very electron poor.', 'The alcohol oxygen’s lone pair to the carbonyl carbon; the C=O π bond moves onto the positive oxygen.' ],
            [ 'The oxygen that just bonded is positive and carries an H.', 'Water takes that H; the O–H bond’s pair stays on oxygen.' ]],
    take: 'Acid: protonate C=O, the alcohol adds, then lose H⁺.',
    long: 'A neutral alcohol is too weak a nucleophile for a plain carbonyl, so acid protonates the carbonyl oxygen first, which makes the carbon far more electron poor. The alcohol adds, the π bond’s pair goes onto the positive oxygen, and water takes the extra proton: a hemiacetal (OH and OR on one carbon; from a ketone, also called a hemiketal), with H₃O⁺ back.' });
  var ROH = { Me: { n: 'CH₃OH', R: 'CH₃' }, Et: { n: 'CH₃CH₂OH', R: 'CH₂CH₃' }, iPr: { n: '(CH₃)₂CHOH', R: 'CH(CH₃)₂' }, Pr: { n: 'CH₃CH₂CH₂OH', R: 'CH₂CH₂CH₃' } };
  pool(hemi, 'hemi', deck([['CH3CHO', 'Me'], ['CH3CHO', 'Et'], ['acetone', 'Me'], ['HCHO', 'Me']], cross([['HCHO', 'CH3CHO', 'propanal', 'acetone', 'butanone', 'benzal', 'cyhone', 'isobut'], Object.keys(ROH)]), 89),
  function(c){
    var a = CARB[c[0]], r = ROH[c[1]], s = new Sk(), h = hOf(a), p = nuAt(a);
    carbonyl(s, a);
    s.a('ha', 'H', 228, 28).t('ha', 'oa', 'O', -20, { lp: 1, q: 1 });
    s.a('nu', 'O', p.x, p.y + 2, { lp: 2 }).t('nu', 'hn', 'H', a.ring ? -90 : 30).R('nu', 'nr', c[1], a.ring ? 150 : 150, -60);
    return { mol: s.mol(a.n + ' + H₃O⁺ + ' + r.n),
      names: [a.n + ' + H₃O⁺ + ' + r.n, pre(a.s, a.ring) + '=OH⁺ + H₂O + ' + r.n, center(a.s, h, ['OH', 'O(H)' + r.R + '⁺'], a.ring) + ' + H₂O', center(a.s, h, ['OH', 'O' + r.R], a.ring) + ' + H₃O⁺'],
      roles: { o: 'Base', ha: 'Acidic H', nu: 'Nucleophile' },
      steps: [[['o', 'ha'], ['bond:ha-oa', 'oa']], [['nu', 'c'], ['bond:c-o', 'o']], [['oa', 'hn'], ['bond:nu-hn', 'nu']]] };
  });

  /* Acyl compounds: C at (180, 100), O up, R down left, the leaving group (Cl, or an anhydride's O–C(=O)R) down
     right; the nucleophile from below. */
  var acyl = type({ id: 'acyl', label: 'Acyl substitution', group: 'Carbonyls', lead: ['acetyl-chloride-nu'],
    goal: 'Substitute the acid chloride or anhydride: add the nucleophile, then let the intermediate collapse and push out the leaving group.',
    hints: [[ 'Addition first: the nucleophile goes to the acyl carbon.', 'Nucleophile’s pair to the C; the C=O π bond moves onto oxygen.' ],
            [ 'The tetrahedral intermediate collapses: C=O forms again and the best leaving group goes.', 'O⁻ lone pair back down into the C–O bond; the bond to the leaving group (Cl, or the anhydride’s carboxylate oxygen) breaks onto it.' ],
            [ 'The nitrogen that added is positive and carries an H.', 'A second amine takes that H; the N–H bond’s pair stays on nitrogen.' ]],
    take: 'Add, then eliminate: C=O opens, then closes and Cl⁻ leaves.',
    long: 'Acyl substitution is addition, then elimination: the nucleophile adds to the acyl carbon and the C=O opens to a tetrahedral intermediate; then the C=O closes again and pushes out the best leaving group on that carbon (chloride from an acid chloride, a carboxylate from an anhydride: both weak bases). With a neutral amine a second amine takes the extra proton. Alkoxides give esters, thiolates thioesters, amines amides.' });
  var ACYL = {
    Me: { R: 'Me', r: 'CH₃' }, Et: { R: 'Et', r: 'CH₃CH₂' }, Ph: { R: 'Ph', r: 'C₆H₅' }, iPr: { R: 'iPr', r: '(CH₃)₂CH' }, tBu: { R: 'tBu', r: '(CH₃)₃C' }, Pr: { R: 'Pr', r: 'CH₃CH₂CH₂' },
    ac2o: { R: 'Me', r: 'CH₃', anh: true }, pr2o: { R: 'Et', r: 'CH₃CH₂', anh: true }
  };
  var AMINE = {
    'NH₃': { nh: 'NH₃⁺', am: 'NH₂', conj: 'NH₄⁺' }, 'CH₃NH₂': { nh: 'NH₂CH₃⁺', am: 'NHCH₃', conj: 'CH₃NH₃⁺', c: 1 },
    '(CH₃)₂NH': { nh: 'NH(CH₃)₂⁺', am: 'N(CH₃)₂', conj: '(CH₃)₂NH₂⁺', c: 2 }, 'CH₃CH₂NH₂': { nh: 'NH₂CH₂CH₃⁺', am: 'NHCH₂CH₃', conj: 'CH₃CH₂NH₃⁺', c: 1, e: 1 }
  };
  pool(acyl, 'acyl', deck([['Me', 'CH₃CH₂O⁻'], ['Me', 'CH₃S⁻'], ['Et', 'CH₃O⁻'], ['Et', 'CH₃CH₂O⁻'], ['Me', 'NH₃'], ['Et', 'NH₃'], ['Me', 'CH₃NH₂']],
    cross([Object.keys(ACYL), ['CH₃O⁻', 'CH₃CH₂O⁻', '(CH₃)₃CO⁻', 'CH₃S⁻', 'CH₃CH₂S⁻'].concat(Object.keys(AMINE))]), 97),
  function(c){
    var s = new Sk(), A = ACYL[c[0]], r = A.r, am = AMINE[c[1]];
    s.a('c', 'C', 180, 100).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).R('c', 'g1', A.R, 150, -60);
    if(A.anh) s.t('c', 'cl', 'O', 30, { lp: 2 }).t('cl', 'la', 'C', -30).t('la', 'lo', 'O', -90, { n: 2, lp: 2 }).R('la', 'lr', A.R, 30, -60);
    else s.t('c', 'cl', 'Cl', 30, { lp: 3 });
    var sub0 = A.anh ? '(' + r + 'CO)₂O' : r + 'COCl', lg = A.anh ? 'OCO' + br(r) : 'Cl', ion = A.anh ? r + 'COO⁻' : 'Cl⁻';
    var steps = [[['nu', 'c'], ['bond:c-o', 'o']], [['o', 'bond:c-o'], ['bond:c-cl', 'cl']]], names;
    if(!am){
      NU[c[1]].draw(s, 'nu', 180, 190, -90);
      var right = NU[c[1]].right;
      names = [sub0 + ' + ' + c[1], r + 'C(O⁻)(' + lg + ')' + right, r + 'CO' + right + ' + ' + ion];
    } else {
      // an ethyl or propyl chain hangs down to (132, 184): the amine waits lower right, so the names stay apart (review 2026-12-17)
      var chain = A.R === 'Et' || A.R === 'Pr';
      s.a('nu', 'N', A.R === 'Ph' || chain ? 204 : 180, chain ? 198 : 188, { lp: 1 }).t('nu', 'hn', 'H', 150);
      if(am.c) s.t('nu', 'nc', 'C', 40); if(am.c === 2) s.t('nu', 'nd', 'C', 100); if(am.e) s.t('nc', 'ne', 'C', 100);
      s.a('b', 'N', 290, 200, { lp: 1 }); if(am.c) s.t('b', 'bc', 'C', -20); if(am.c === 2) s.t('b', 'bd', 'C', 40); if(am.e) s.t('bc', 'be', 'C', 40);
      names = [sub0 + ' + 2 ' + c[1], r + 'C(O⁻)(' + lg + ')' + am.nh + ' + ' + c[1], r + 'CO' + am.nh + ' + ' + ion + ' + ' + c[1], r + 'CO' + am.am + ' + ' + am.conj + ' + ' + ion];
      steps.push([['b', 'hn'], ['bond:nu-hn', 'nu']]);
    }
    return { mol: s.mol(names[0]), names: names, roles: { nu: 'Nucleophile', c: 'Electrophile', cl: 'Leaving group' }, steps: steps,
      take: A.anh ? (am ? 'An anhydride: add, push out a carboxylate, then lose H⁺: an amide.' : 'An anhydride: add, then a carboxylate leaves.') : am ? 'Add, eliminate Cl⁻, then lose H⁺: an amide.' : null };
  });

  var sap = type({ id: 'saponification', label: 'Saponification', group: 'Carbonyls',
    goal: 'Hydrolyze the ester with hydroxide: add, collapse, then the proton transfer that makes it go to completion.',
    hints: [[ 'Hydroxide adds to the ester carbonyl.', 'HO⁻ pair to the acyl carbon; the C=O π bond moves onto oxygen.' ],
            [ 'The intermediate collapses and the alkoxide leaves.', 'O⁻ lone pair back down into the C–O bond; the C–OR bond breaks onto the OR oxygen.' ],
            [ 'An alkoxide and a carboxylic acid cannot stay together.', 'The alkoxide’s lone pair takes the acid’s O–H proton; that O–H bond’s pair stays on oxygen.' ]],
    take: 'Add, push out RO⁻, then RO⁻ takes the acid’s H.',
    long: 'Base hydrolysis (saponification) is acyl substitution with hydroxide: it adds, and the intermediate collapses to push out the alkoxide (or phenoxide). That base then takes the carboxylic acid’s proton (pKa about 5), which is why the reaction cannot run back: the products are a carboxylate and an alcohol (or phenol).' });
  var SAP_R = { Me: 'CH₃', Et: 'CH₃CH₂', H: 'H', Ph: 'C₆H₅', Pr: 'CH₃CH₂CH₂', iPr: '(CH₃)₂CH' };
  var SAP_OR = { Me: ['CH₃', 'CH₃O'], Et: ['CH₂CH₃', 'CH₃CH₂O'], Pr: ['CH₂CH₂CH₃', 'CH₃CH₂CH₂O'], iPr: ['CH(CH₃)₂', '(CH₃)₂CHO'], Ph: ['C₆H₅', 'C₆H₅O'] };
  pool(sap, 'sap', deck([['Me', 'Me'], ['Me', 'Et'], ['Et', 'Me'], ['H', 'Me']], cross([Object.keys(SAP_R), Object.keys(SAP_OR)]), 101),
  function(c){
    var s = new Sk(), r = SAP_R[c[0]], R = SAP_OR[c[1]];
    s.a('c', 'C', 180, 100).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).R('c', 'g1', c[0] === 'H' ? '' : c[0], 150, 60).t('c', 'or', 'O', 30, { lp: 2 }).R('or', 'orr', c[1], -30, 60);
    s.a('nu', 'O', 180, 190, { lp: 3, q: -1 }).t('nu', 'hh', 'H', 150);
    var est = (r === 'H' ? 'HCOO' : r + 'COO') + R[0], acid = (r === 'H' ? 'HCOOH' : r + 'COOH');
    return { mol: s.mol(est + ' + HO⁻'), take: c[1] === 'Ph' ? 'Phenoxide leaves, then takes the acid’s H (phenol pKa 10, the acid about 5).' : null,
      names: [est + ' + HO⁻', (r === 'H' ? 'HC' : r + 'C') + '(O⁻)(OH)O' + R[0], acid + ' + ' + R[1] + '⁻', acid.replace('OOH', 'OO⁻') + ' + ' + R[1] + 'H'],
      roles: { nu: 'Nucleophile', c: 'Electrophile', or: 'Leaving group' },
      steps: [[['nu', 'c'], ['bond:c-o', 'o']], [['o', 'bond:c-o'], ['bond:c-or', 'or']], [['or', 'hh'], ['bond:nu-hh', 'nu']]] };
  });

  /* ======================================================================== */
  /* Enolates                                                                   */
  /* ======================================================================== */
  var enol = type({ id: 'enolate', label: 'Enolate formation', group: 'Enolates',
    goal: 'Make the enolate: the base takes an α hydrogen and the C=O π bond moves onto oxygen.',
    hints: [[ 'An α hydrogen (on the carbon next to C=O) is acidic: its anion is shared with oxygen.', 'Base lone pair to the α H; that C–H bond’s pair into the C–C bond to the carbonyl; the C=O π bond onto oxygen.' ]],
    take: 'Base takes an α H; the charge is shared with oxygen.',
    long: 'A hydrogen on the carbon next to a carbonyl is acidic (pKa about 20 for a ketone, 25 for an ester) because the anion left is an enolate: its pair is shared between the α carbon and the oxygen. Three arrows: the base takes the α H, the C–H bond’s pair makes the C=C, and the C=O π bond’s pair moves onto oxygen. LDA, a strong bulky base, takes the H on the less substituted side (the kinetic enolate); an ester is deprotonated with its own alkoxide (another one would swap the OR group) or with LDA.' });
  /* kind: sym (one kind of α H: any base), ester (its own alkoxide or LDA), lda (two kinds: LDA, the less substituted) */
  var ENO = {
    acetone:  { g2: 'Me', n: 'CH₃COCH₃', en: 'CH₂=C(O⁻)CH₃', kind: 'sym' },
    acetald:  { g2: '', n: 'CH₃CHO', en: 'CH₂=CHO⁻', kind: 'sym' },
    propanal: { g2: '', ca: 'Me', n: 'CH₃CH₂CHO', en: 'CH₃CH=CHO⁻', kind: 'sym' },
    cyhone:   { ring: true, n: 'C₆H₁₀O', en: 'C₆H₉O⁻', kind: 'sym' },
    acetoph:  { g2: 'Ph', n: 'C₆H₅COCH₃', en: 'CH₂=C(O⁻)C₆H₅', kind: 'sym' },
    pent3:    { g2: 'Et', ca: 'Me', n: 'CH₃CH₂COCH₂CH₃', en: 'CH₃CH=C(O⁻)CH₂CH₃', kind: 'sym' },
    pinac:    { g2: 'tBu', n: '(CH₃)₃CCOCH₃', en: 'CH₂=C(O⁻)C(CH₃)₃', kind: 'sym' },
    etoac:    { g2: 'OEt', n: 'CH₃COOCH₂CH₃', en: 'CH₂=C(O⁻)OCH₂CH₃', kind: 'ester', own: 'CH₃CH₂O⁻' },
    meoac:    { g2: 'OMe', n: 'CH₃COOCH₃', en: 'CH₂=C(O⁻)OCH₃', kind: 'ester', own: 'CH₃O⁻' },
    etpr:     { g2: 'OEt', ca: 'Me', n: 'CH₃CH₂COOCH₂CH₃', en: 'CH₃CH=C(O⁻)OCH₂CH₃', kind: 'ester', own: 'CH₃CH₂O⁻' },
    mepr:     { g2: 'OMe', ca: 'Me', n: 'CH₃CH₂COOCH₃', en: 'CH₃CH=C(O⁻)OCH₃', kind: 'ester', own: 'CH₃O⁻' },
    butanone: { g2: 'Et', n: 'CH₃COCH₂CH₃', en: 'CH₂=C(O⁻)CH₂CH₃', kind: 'lda' },
    pent2:    { g2: 'Pr', n: 'CH₃COCH₂CH₂CH₃', en: 'CH₂=C(O⁻)CH₂CH₂CH₃', kind: 'lda' },
    mbutan:   { g2: 'iPr', n: 'CH₃COCH(CH₃)₂', en: 'CH₂=C(O⁻)CH(CH₃)₂', kind: 'lda' },
    mcyhone:  { ring: true, v1: 'Me', n: 'CH₃C₆H₉O', en: 'CH₃C₆H₈O⁻', kind: 'lda' }
  };
  var ENO_B = { 'HO⁻': 'H₂O', 'CH₃O⁻': 'CH₃OH', 'CH₃CH₂O⁻': 'CH₃CH₂OH', '(CH₃)₃CO⁻': '(CH₃)₃COH', LDA: '((CH₃)₂CH)₂NH' };
  function enoOk(k, b){ var e = ENO[k]; return e.kind === 'sym' || b === 'LDA' || (e.kind === 'ester' && b === e.own); }
  pool(enol, 'enol', deck([['acetone', 'HO⁻'], ['acetald', 'CH₃CH₂O⁻'], ['etoac', 'CH₃CH₂O⁻'], ['acetone', 'LDA'], ['butanone', 'LDA']], cross([Object.keys(ENO), Object.keys(ENO_B)], enoOk), 103),
  function(c){
    var e = ENO[c[0]], s = new Sk();
    s.a('c', 'C', 200, 90).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).t('c', 'ca', 'C', 150).t('ca', 'h', 'H', 210);
    if(e.ring){ s.cyc('c', 30, 6, 1, ['v1', 'v2', 'v3', 'v4', 'ca']); s.R('v1', 'm', e.v1, -30); }
    else s.R('c', 'g2', e.g2, 30, -60).R('ca', 'caa', e.ca, -90);
    if(c[1] === 'LDA') s.a('b', 'N', 52, 150, { lp: 2, q: -1 }).t('b', 'bi', 'iPr', 210).t('b', 'bj', 'iPr', 120);
    else NU[c[1]].draw(s, 'b', 56, 150, 0);
    return { mol: s.mol(e.n + ' + ' + c[1]), take: e.kind === 'lda' ? 'LDA takes the H on the less substituted side.' : e.kind === 'ester' && c[1] !== 'LDA' ? 'An ester with its own alkoxide: the OR group is not swapped.' : null,
      names: [e.n + ' + ' + c[1], e.en + ' + ' + ENO_B[c[1]]], roles: { b: 'Base', h: 'α H' },
      steps: [[['b', 'h'], ['bond:ca-h', 'bond:ca-c'], ['bond:c-o', 'o']]] };
  });

  /* Aldol: carbonyl A (the enolate's) up left, its α C toward B; carbonyl B right; the base below. Donors and
     acceptors: the same aldehyde or ketone (a self aldol), or a ketone or aldehyde enolate with a carbonyl that has no
     α H (formaldehyde, benzaldehyde, pivaldehyde), so only one enolate can form (a crossed aldol). */
  var DON = {
    aa: { rA: '', aa: '', n: 'CH₃CHO', en: 'CH₂=CHO⁻', frag: 'CH₂CHO', tail: 'CH=CHO⁻', alk: 'CHCHO' },
    pa: { rA: '', aa: 'Me', n: 'CH₃CH₂CHO', en: 'CH₃CH=CHO⁻', frag: 'CH(CH₃)CHO', tail: 'C(CH₃)=CHO⁻', alk: 'C(CH₃)CHO' },
    ba: { rA: '', aa: 'Et', n: 'CH₃CH₂CH₂CHO', en: 'CH₃CH₂CH=CHO⁻', frag: 'CH(CH₂CH₃)CHO', tail: 'C(CH₂CH₃)=CHO⁻', alk: 'C(CH₂CH₃)CHO' },
    ac: { rA: 'Me', aa: '', n: 'CH₃COCH₃', en: 'CH₂=C(O⁻)CH₃', frag: 'CH₂COCH₃', tail: 'CH=C(O⁻)CH₃', alk: 'CHCOCH₃' },
    ap: { rA: 'Ph', aa: '', n: 'C₆H₅COCH₃', en: 'CH₂=C(O⁻)C₆H₅', frag: 'CH₂COC₆H₅', tail: 'CH=C(O⁻)C₆H₅', alk: 'CHCOC₆H₅' },
    cy: { ring: true, n: 'C₆H₁₀O', en: 'C₆H₉O⁻', frag: 'C₆H₉O', tail: 'C₆H₈O⁻', alk: 'C₆H₈O' }
  };
  var ACC = {
    aa: { b2: 'Me', s: ['CH₃'], n: 'CH₃CHO' }, pa: { b2: 'Et', s: ['CH₃CH₂'], n: 'CH₃CH₂CHO' }, ba: { b2: 'Pr', s: ['CH₃CH₂CH₂'], n: 'CH₃CH₂CH₂CHO' },
    ac: { b1: 'Me', b2: 'Me', s: ['CH₃', 'CH₃'], n: 'CH₃COCH₃' }, hcho: { s: [], n: 'HCHO' }, bz: { b1: 'Ph', s: ['C₆H₅'], n: 'C₆H₅CHO' }, piv: { b2: 'tBu', s: ['(CH₃)₃C'], n: '(CH₃)₃CCHO' }
  };
  var ALD_PAIRS = [['aa', 'aa'], ['pa', 'pa'], ['ba', 'ba'], ['ac', 'ac'], ['ac', 'hcho'], ['ac', 'bz'], ['ac', 'piv'], ['ap', 'hcho'], ['ap', 'bz'], ['ap', 'piv'],
    ['cy', 'hcho'], ['cy', 'bz'], ['cy', 'piv'], ['aa', 'bz'], ['pa', 'bz']];
  function aldName(sb, frag, o){ return !sb.length ? 'CH₂(' + o + ')' + frag : sb.length === 1 ? sb[0] + 'CH(' + o + ')' + frag : '(' + sb[0] + ')₂C(' + o + ')' + frag; }
  function accPre(sb){ return !sb.length ? 'CH₂' : sb.length === 1 ? sb[0] + 'CH' : '(' + sb[0] + ')₂C'; }
  var ALD_B = { 'HO⁻': 'H₂O', 'CH₃CH₂O⁻': 'CH₃CH₂OH' };
  var ald = type({ id: 'aldol', label: 'Aldol addition', group: 'Enolates',
    goal: 'Draw the aldol addition: make the enolate, let it attack the second carbonyl, then protonate the alkoxide.',
    hints: [[ 'The base takes an α hydrogen.', 'Base to the α H; that C–H bond’s pair into the C–C bond; the C=O π bond onto oxygen.' ],
            [ 'The enolate’s α carbon is the nucleophile; the other molecule’s carbonyl carbon is the electrophile.', 'O⁻ pair down into the C–O bond; the C=C π bond (its α end) to the other carbonyl carbon; that C=O π bond onto its oxygen.' ],
            [ 'The new alkoxide is a strong base; the water (or alcohol) made in step 1 is there.', 'O⁻ lone pair takes that H; the O–H bond’s pair stays on its oxygen.' ]],
    take: 'Enolate adds to a C=O: a new C–C bond and a β OH.',
    long: 'Base makes a little enolate. Its α carbon attacks the carbonyl carbon of a second molecule (the C=O π pair goes onto that oxygen), which makes a new carbon–carbon bond, and the alkoxide takes a proton from the water (or alcohol) made in the first step: a β hydroxy carbonyl (the aldol), with the base back. A crossed aldol works cleanly when the partner has no α H (formaldehyde, benzaldehyde, pivaldehyde), so only one enolate can form.' });
  pool(ald, 'ald', deck([['aa', 'aa', 'HO⁻'], ['pa', 'pa', 'HO⁻'], ['ac', 'ac', 'HO⁻']], cross([ALD_PAIRS, Object.keys(ALD_B)]).map(function(c){ return [c[0][0], c[0][1], c[1]]; }), 107),
  function(c){
    var d = DON[c[0]], a = ACC[c[1]], bs = c[2], s = new Sk(), self = c[0] === c[1];
    s.a('cA', 'C', 90, 70).t('cA', 'oA', 'O', -90, { n: 2, lp: 2 }).t('cA', 'caA', 'C', 30);
    if(d.ring){ s.t('caA', 'h', 'H', -30).cyc('caA', 90, 6, 1, ['v1', 'v2', 'v3', 'v4', 'cA']); }
    else s.t('caA', 'h', 'H', 90).R('cA', 'rA', d.rA, 150).R('caA', 'aa', d.aa, -30, -60);
    s.a('cB', 'C', 246, 110).t('cB', 'oB', 'O', -90, { n: 2, lp: 2 }).R('cB', 'rB1', a.b1, 30).R('cB', 'rB2', a.b2, 150, -60);
    var bp = d.ring ? [200, 230] : [122, 192];
    NU[bs].draw(s, 'b', bp[0], bp[1], 0);
    var bh = ALD_B[bs], start = (self ? '2 ' + d.n : d.n + ' + ' + a.n) + ' + ' + bs;
    return { mol: s.mol(start), take: self ? null : 'A crossed aldol: the partner has no α H, so only one enolate forms.',
      names: [start, d.en + ' + ' + a.n + ' + ' + bh, aldName(a.s, d.frag, 'O⁻') + ' + ' + bh, aldName(a.s, d.frag, 'OH') + ' + ' + bs],
      roles: { b: 'Base', h: 'α H', cB: 'Electrophile' },
      steps: [[['b', 'h'], ['bond:caA-h', 'bond:caA-cA'], ['bond:cA-oA', 'oA']],
              [['oA', 'bond:oA-cA'], ['bond:caA-cA', 'cB', 'caA'], ['bond:cB-oB', 'oB']],
              [['oB', 'h'], ['bond:b-h', 'b']]] };
  });

  var e1cb = type({ id: 'aldol-condensation', label: 'Aldol condensation', group: 'Enolates',
    goal: 'Dehydrate the aldol: make the enolate, then let it push out hydroxide.',
    hints: [[ 'The base takes the α hydrogen (between the C=O and the C–OH).', 'Base to the α H; that C–H bond’s pair into the C–C bond; the C=O π bond onto oxygen.' ],
            [ 'The enolate pushes its electrons on until hydroxide leaves from the β carbon.', 'O⁻ pair into the C–O bond; the C=C π bond moves into the α–β bond; the C–OH bond breaks onto oxygen.' ]],
    take: 'E1cB: enolate first, then HO⁻ leaves: a C=C next to C=O.',
    long: 'Hydroxide is a poor leaving group, but an aldol loses it with heat in base by E1cB: the base makes the enolate first (the conjugate base, cB), and that enolate then pushes hydroxide out from the β carbon in a second step (E1). The product’s C=C is conjugated with the C=O (and with a benzene ring when the partner was benzaldehyde): an α,β unsaturated carbonyl.' });
  pool(e1cb, 'e1cb', deck([['aa', 'aa', 'HO⁻'], ['ac', 'ac', 'HO⁻'], ['pa', 'pa', 'HO⁻']], cross([ALD_PAIRS, Object.keys(ALD_B)]).map(function(c){ return [c[0][0], c[0][1], c[1]]; }), 109),
  function(c){
    var d = DON[c[0]], a = ACC[c[1]], bs = c[2], s = new Sk();
    s.a('c', 'C', 216, 92).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).t('c', 'ca', 'C', 150);
    if(d.ring){ s.t('ca', 'h', 'H', -90).cyc('ca', 90, 6, -1, ['v1', 'v2', 'v3', 'v4', 'c']); }
    else s.R('c', 'r', d.rA, 30).t('ca', 'h', 'H', 90).R('ca', 'aa', d.aa, -90, 0);
    s.t('ca', 'cb', 'C', 210).t('cb', 'oh', 'O', -90, { lp: 2 }).R('cb', 'b1', a.b1 || a.b2, 150, 60).R('cb', 'b2', a.b1 ? a.b2 : '', 90);
    // a phenyl donor's ring fills the lower right: the base waits lower, its chain turned left (review 2026-12-17)
    var bp = d.ring ? [150, 244] : d.rA === 'Ph' ? [222, 234] : [220, 178];
    NU[bs].draw(s, 'b', bp[0], bp[1], d.ring || d.rA === 'Ph' ? 0 : 180);
    var ald0 = aldName(a.s, d.frag, 'OH'), bh = ALD_B[bs];
    return { mol: s.mol(ald0 + ' + ' + bs), take: c[1] === 'bz' ? 'The new C=C is conjugated with both the C=O and the ring.' : null,
      names: [ald0 + ' + ' + bs, aldName(a.s, d.tail, 'OH') + ' + ' + bh, accPre(a.s) + '=' + d.alk + ' + HO⁻ + ' + bh], roles: { b: 'Base', h: 'α H', oh: 'Leaving group' },
      steps: [[['b', 'h'], ['bond:ca-h', 'bond:ca-c'], ['bond:c-o', 'o']], [['o', 'bond:o-c'], ['bond:c-ca', 'bond:ca-cb'], ['bond:cb-oh', 'oh']]] };
  });

  var cla = type({ id: 'claisen', label: 'Claisen', group: 'Enolates',
    goal: 'Draw the Claisen condensation: enolate, addition to the second ester, collapse, then the deprotonation that drives it.',
    hints: [[ 'The alkoxide takes an α hydrogen of one ester.', 'Base to the α H; that C–H bond’s pair into the C–C bond; the C=O π bond onto oxygen.' ],
            [ 'The enolate’s α carbon attacks the other ester’s carbonyl carbon.', 'O⁻ pair down into the C–O bond; the C=C π bond (its α end) to the other carbonyl carbon; that C=O π bond onto its oxygen.' ],
            [ 'The tetrahedral intermediate collapses and the alkoxide leaves.', 'O⁻ pair back into the C–O bond; the C–OR bond breaks onto the OR oxygen.' ],
            [ 'The CH between the two C=O groups is very acidic (pKa about 11).', 'The alkoxide takes that H; the C–H pair into the C–C bond to the ketone; the ketone C=O π bond onto oxygen.' ]],
    take: 'Enolate adds, RO⁻ leaves, then RO⁻ takes the acidic H.',
    long: 'An ester enolate adds to a second ester and the tetrahedral intermediate pushes out the alkoxide (acyl substitution with a carbon nucleophile): a β keto ester. Its CH between two carbonyls is far more acidic (pKa about 11) than the alcohol (about 16), so the alkoxide takes it, and that last proton transfer pulls the whole reaction forward; acid workup gives the neutral product. The base is the ester’s own alkoxide. A crossed Claisen works cleanly with a partner ester that has no α H (ethyl benzoate, ethyl formate).' });
  /* donors: the ester whose enolate forms (two α H, so the product keeps one for the last step); acceptors: the same
     ester, a benzoate or a formate. rB: the acceptor's acyl group as drawn */
  var CLD = {
    ac: { aa: '', acyl: 'CH₃', al: 'CH₂', am: 'CH⁻', en: 'CH₂=C(O⁻)O', self: 'Me' },
    pr: { aa: 'Me', acyl: 'CH₃CH₂', al: 'CH(CH₃)', am: 'C⁻(CH₃)', en: 'CH₃CH=C(O⁻)O', self: 'Et' },
    bu: { aa: 'Et', acyl: 'CH₃CH₂CH₂', al: 'CH(CH₂CH₃)', am: 'C⁻(CH₂CH₃)', en: 'CH₃CH₂CH=C(O⁻)O', self: 'Pr' },
    mb: { aa: 'iPr', acyl: '(CH₃)₂CHCH₂', al: 'CH(CH(CH₃)₂)', am: 'C⁻(CH(CH₃)₂)', en: '(CH₃)₂CHCH=C(O⁻)O', self: 'iBu' }
  };
  var CLA_ACC = { self: null, bz: { rB: 'Ph', acyl: 'C₆H₅' }, fo: { rB: '', acyl: 'H' } };
  function posR(spec, x, y, ang, bend, k){
    var t = new Sk(); t.a('o', 'C', x, y).R('o', k, spec, ang, bend); var out = {};
    Object.keys(t.atoms).forEach(function(j){ if(j !== 'o') out[j] = [t.atoms[j].x, t.atoms[j].y]; });
    return out;
  }
  pool(cla, 'cla', deck([['ac', 'Et', 'self'], ['pr', 'Me', 'self']], cross([Object.keys(CLD), ['Et', 'Me'], Object.keys(CLA_ACC)]), 113),
  function(c){
    var d = CLD[c[0]], R = c[1], A = CLA_ACC[c[2]], s = new Sk(), rB = A ? A.rB : d.self, aAcyl = A ? A.acyl : d.acyl;
    s.a('cA', 'C', 90, 70).t('cA', 'oA', 'O', -90, { n: 2, lp: 2 }).t('cA', 'caA', 'C', 30).t('caA', 'h', 'H', 90).t('caA', 'h2', 'H', -30).R('caA', 'aa', d.aa, -100);
    s.t('cA', 'orA', 'O', 150, { lp: 2 }).t('orA', 'eA', R, 90);
    s.a('cB', 'C', 246, 112).t('cB', 'oB', 'O', -90, { n: 2, lp: 2 }).R('cB', 'rB', rB, 30, 60).t('cB', 'orB', 'O', 150, { lp: 2 }).t('orB', 'eB', R, 90);
    s.a('b', 'O', 110, 196, { lp: 3, q: -1 }).t('b', 'eb', R, 180);
    // the chain drawn straight after the addition: ester C, the CH₂ (its last H down), the old ketone C; the alcohol low left
    var core = { cA: [80, 80], oA: [80, 24], orA: [31.5, 108], eA: [31.5, 164], caA: [128.5, 108], h2: [128.5, 150], cB: [177, 80], oB: [177, 24],
      orB: [225.5, 108], eB: [274, 80], b: [74, 214], eb: [30, 214], h: [112, 214] };
    var rp = posR(rB, 177, 80, -30, 0, 'rB'), ap = posR(d.aa, 128.5, 108, -90, 0, 'aa');
    Object.keys(rp).forEach(function(k){ core[k] = rp[k]; }); Object.keys(ap).forEach(function(k){ core[k] = ap[k]; });
    if(rB === 'Ph') core.eB = [225.5, 164];
    var p3 = {}, p4 = {}; Object.keys(core).forEach(function(k){ p3[k] = core[k]; p4[k] = core[k]; });
    p3.orB = [262, 160]; p3.eB = [306, 184]; p4.orB = [186, 196]; p4.eB = [232, 214]; p4.h2 = [150, 182];
    var pos = { 1: { b: [74, 214], eb: [30, 214], h: [112, 214] }, 2: core, 3: p3, 4: p4 };
    Object.keys(pos).forEach(function(n){ Object.keys(pos[n]).forEach(function(k){ if(!s.atoms[k]) delete pos[n][k]; }); });
    var D = d.acyl + 'COO' + R, AE = aAcyl + 'COO' + R, RO = R + 'O⁻', ROH = R + 'OH';
    var start = (A ? D + ' + ' + AE : '2 ' + D) + ' + ' + RO;
    return { mol: s.mol(start), pos: pos, roles: { b: 'Base', h: 'α H', cB: 'Electrophile' },
      take: A ? 'A crossed Claisen: the partner ester has no α H.' : null,
      names: [start, d.en + R + ' + ' + AE + ' + ' + ROH, aAcyl + 'C(O⁻)(O' + R + ')' + d.al + 'COO' + R + ' + ' + ROH,
        aAcyl + 'CO' + d.al + 'COO' + R + ' + ' + RO + ' + ' + ROH, aAcyl + 'CO' + d.am + 'COO' + R + ' + 2 ' + ROH],
      steps: [[['b', 'h'], ['bond:caA-h', 'bond:caA-cA'], ['bond:cA-oA', 'oA']],
              [['oA', 'bond:oA-cA'], ['bond:caA-cA', 'cB', 'caA'], ['bond:cB-oB', 'oB']],
              [['oB', 'bond:oB-cB'], ['bond:cB-orB', 'orB']],
              [['orB', 'h2'], ['bond:caA-h2', 'bond:caA-cB'], ['bond:cB-oB', 'oB']]] };
  });

  /* Michael: the acceptor's C=O at (216, 90), Cα down left, Cβ further left; the nucleophile below Cβ, the proton
     source below Cα. */
  var mich = type({ id: 'michael', label: 'Michael addition', group: 'Enolates',
    goal: 'Add the nucleophile to the β carbon of the α,β unsaturated carbonyl, then protonate the enolate at carbon.',
    hints: [[ 'The β carbon is electron poor: the C=O pulls on the whole C=C–C=O system.', 'Nucleophile’s pair to the β carbon; the C=C π bond moves into the Cα–C bond; the C=O π bond onto oxygen.' ],
            [ 'The enolate takes a proton on its α carbon.', 'O⁻ pair down into the C–O bond; the C=C π bond (its α end) to the H of the solvent; the H–O bond’s pair stays on oxygen.' ]],
    take: 'Conjugate addition: the nucleophile bonds to the β carbon.',
    long: 'In an α,β unsaturated carbonyl the electron pull of C=O reaches the far end of the C=C, so a soft nucleophile (a thiolate, cyanide, or a stabilized enolate such as the malonate or acetoacetate anion) adds to the β carbon. The pairs shift along the chain to make an enolate, which takes a proton on its α carbon from the solvent. The C=O survives: 1,4 or conjugate addition. Cyanide adds 1,2 to an aldehyde instead, so it is paired with ketones and esters here.' });
  var MAC = {
    mvk:   { r: 'Me', n: 'CH₂=CHCOCH₃', en: function(L){ return L + 'CH₂CH=C(O⁻)CH₃'; }, p: function(L){ return L + 'CH₂CH₂COCH₃'; } },
    acr:   { r: '', ald: true, n: 'CH₂=CHCHO', en: function(L){ return L + 'CH₂CH=CHO⁻'; }, p: function(L){ return L + 'CH₂CH₂CHO'; } },
    pent:  { r: 'Me', bb: 'Me', n: 'CH₃CH=CHCOCH₃', en: function(L, Rt){ return 'CH₃CH(' + Rt + ')CH=C(O⁻)CH₃'; }, p: function(L, Rt){ return 'CH₃CH(' + Rt + ')CH₂COCH₃'; } },
    evk:   { r: 'Et', n: 'CH₂=CHCOCH₂CH₃', en: function(L){ return L + 'CH₂CH=C(O⁻)CH₂CH₃'; }, p: function(L){ return L + 'CH₂CH₂COCH₂CH₃'; } },
    mes:   { r: 'Me', bb: 'Me', bb2: 'Me', n: '(CH₃)₂C=CHCOCH₃', en: function(L, Rt){ return '(CH₃)₂C(' + Rt + ')CH=C(O⁻)CH₃'; }, p: function(L, Rt){ return '(CH₃)₂C(' + Rt + ')CH₂COCH₃'; } },
    acrm:  { r: 'OMe', n: 'CH₂=CHCOOCH₃', en: function(L){ return L + 'CH₂CH=C(O⁻)OCH₃'; }, p: function(L){ return L + 'CH₂CH₂COOCH₃'; } },
    cinn:  { r: '', bb: 'Ph', ald: true, n: 'C₆H₅CH=CHCHO', en: function(L, Rt){ return 'C₆H₅CH(' + Rt + ')CH=CHO⁻'; }, p: function(L, Rt){ return 'C₆H₅CH(' + Rt + ')CH₂CHO'; } }
  };
  var MNU = {
    'CH₃S⁻': { L: 'CH₃S', Rt: 'SCH₃', sv: 'H₂O' }, 'CH₃CH₂S⁻': { L: 'CH₃CH₂S', Rt: 'SCH₂CH₃', sv: 'H₂O' }, 'CN⁻': { L: 'NC', Rt: 'CN', sv: 'H₂O' },
    'CH⁻(COOEt)₂': { L: '(EtOOC)₂CH', Rt: 'CH(COOEt)₂', sv: 'CH₃CH₂OH', a: 'COOEt', b: 'COOEt' },
    'CH₃COCH⁻COOEt': { L: 'CH₃COCH(COOEt)', Rt: 'CH(COCH₃)COOEt', sv: 'CH₃CH₂OH', a: 'COCH₃', b: 'COOEt' }
  };
  pool(mich, 'mich', deck([['mvk', 'CH₃S⁻'], ['acr', 'CH₃S⁻'], ['pent', 'CH₃S⁻'], ['mvk', 'CN⁻']], cross([Object.keys(MAC), Object.keys(MNU)], function(a, n){ return !(n === 'CN⁻' && MAC[a].ald); }), 127),
  function(c){
    var a = MAC[c[0]], u = MNU[c[1]], s = new Sk();
    s.a('c', 'C', 216, 92).t('c', 'o', 'O', -90, { n: 2, lp: 2 }).R('c', 'r', a.r, 30, -60).t('c', 'ca', 'C', 150).t('ca', 'cb', 'C', 210, { n: 2 }).R('cb', 'bb', a.bb, -90).R('cb', 'bc', a.bb2, 150);
    if(u.a) s.a('nu', 'C', 96, 184, { lp: 1, q: -1 }).t('nu', 'nua', u.a, 90).t('nu', 'nub', u.b, 150);
    else NU[c[1]].draw(s, 'nu', 96, 184, -60);
    s.a('ow', 'O', 214, 196, { lp: 2 }).t('ow', 'hw', 'H', -120);
    if(u.sv !== 'H₂O') s.t('ow', 'owc', 'C', 0).t('owc', 'owd', 'C', -60);
    var conj = u.sv === 'H₂O' ? 'HO⁻' : 'CH₃CH₂O⁻';
    return { mol: s.mol(a.n + ' + ' + c[1] + ' + ' + u.sv), take: u.a ? 'A stabilized enolate is a Michael donor: it adds 1,4.' : null,
      names: [a.n + ' + ' + c[1] + ' + ' + u.sv, a.en(u.L, u.Rt) + ' + ' + u.sv, a.p(u.L, u.Rt) + ' + ' + conj], roles: { nu: 'Nucleophile', cb: 'β carbon' },
      steps: [[['nu', 'cb'], ['bond:cb-ca', 'bond:ca-c'], ['bond:c-o', 'o']], [['o', 'bond:o-c'], ['bond:c-ca', 'hw', 'ca'], ['bond:hw-ow', 'ow']]] };
  });

  /* ======================================================================== */
  /* Aromatic and pericyclic                                                    */
  /* ======================================================================== */
  /* The ring: a hexagon about (180, 104), r1 at the top (holding the group), r4 at the bottom, r5 down left. Kekulé
     bonds r1=r2, r3=r4, r5=r6. An ortho, para director's ring is attacked at r4 (para, its H down right); a meta
     director's at r5 (meta, its H down left). The electrophile comes from below left; the base waits beside the H. */
  var eas = type({ id: 'eas', label: 'Aromatic (EAS)', group: 'Aromatic and pericyclic',
    goal: 'Substitute on the ring: a π bond attacks the electrophile, then the base takes the H to restore the ring.',
    hints: [[ 'One π bond of the ring is the nucleophile.', 'A ring π bond (the end at the carbon being attacked) to the electrophile; for NO₂⁺ an N=O π bond moves onto oxygen in the same step.' ],
            [ 'The ring has lost its aromaticity; losing H⁺ from the attacked carbon gets it back.', 'HSO₄⁻ lone pair to that H; the C–H bond’s pair moves back into the ring.' ]],
    take: 'Ring π attacks E⁺; losing H⁺ restores the aromatic ring.',
    long: 'The ring’s π electrons attack a strong electrophile (NO₂⁺ from HNO₃ and H₂SO₄; the tert-butyl or isopropyl cation from the alcohol in H₂SO₄, a Friedel–Crafts alkylation). The arenium ion that forms has lost aromaticity; its + is shared by three ring carbons (one form is drawn). A base takes the H from the carbon that was attacked and the ring’s π bond comes back: substitution, not addition. Alkyl, OH, OCH₃ and the halogens direct to the ortho and para positions (para is drawn); C=O, CN, NO₂ and CF₃ groups direct meta. Friedel–Crafts alkylation fails on a ring with a meta director, so those rings (and, to keep to the clearest cases, the halobenzenes) are only nitrated here. Phenol is only alkylated here: it is nitrated with dilute HNO₃ alone, since mixed acid oxidizes it.' });
  function ring(s, z, meta){
    var cx = 180, cy = 104, R = LB;
    for(var i = 0; i < 6; i++){ var a = (-90 + i * 60) * RAD; s.a('r' + (i + 1), 'C', cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
    s.b('r1', 'r2', 2).b('r2', 'r3').b('r3', 'r4', 2).b('r4', 'r5').b('r5', 'r6', 2).b('r6', 'r1');
    if(z === 'OMe') s.t('r1', 'z', 'O', -90, { lp: 2 }).t('z', 'z2', 'C', -30);
    else if(z === 'NO₂') s.t('r1', 'z', 'N', -90, { q: 1 }).t('z', 'z2', 'O', -30, { n: 2, lp: 2 }).t('z', 'z3', 'O', -150, { lp: 3, q: -1 });
    // a carbonyl or nitrile group drawn atom by atom (as one label its letters would crowd the ball)
    else if(z === 'CHO' || z === 'COCH₃' || z === 'COOCH₃'){
      s.t('r1', 'z', 'C', -90).t('z', 'z2', 'O', -30, { n: 2, lp: 2 });
      if(z === 'COCH₃') s.t('z', 'z3', 'C', -150);
      if(z === 'COOCH₃') s.t('z', 'z3', 'O', -150, { lp: 2 }).t('z3', 'z4', 'C', -90);
    }
    else if(z === 'CN') s.t('r1', 'z', 'C', -90).t('z', 'z2', 'N', -90, { n: 3, lp: 1 });
    else s.R('r1', 'z', z, -90, 60);
    if(meta) s.t('r5', 'h', 'H', 150); else s.t('r4', 'h', 'H', 60);
  }
  /* each: the start's formula, the prefix of the product's, the group's name, and the director (op or m) */
  var EASZ = { '': ['C₆H₆', 'C₆H₅', '', 'op'], Me: ['C₆H₅CH₃', 'CH₃C₆H₄', 'CH₃', 'op'], OMe: ['C₆H₅OCH₃', 'CH₃OC₆H₄', 'OCH₃', 'op'], Et: ['C₆H₅CH₂CH₃', 'CH₃CH₂C₆H₄', 'CH₂CH₃', 'op'],
    iPr: ['C₆H₅CH(CH₃)₂', '(CH₃)₂CHC₆H₄', 'CH(CH₃)₂', 'op'], tBu: ['C₆H₅C(CH₃)₃', '(CH₃)₃CC₆H₄', 'C(CH₃)₃', 'op'], OH: ['C₆H₅OH', 'HOC₆H₄', 'OH', 'op'],
    Cl: ['C₆H₅Cl', 'ClC₆H₄', 'Cl', 'op', 'hal'], Br: ['C₆H₅Br', 'BrC₆H₄', 'Br', 'op', 'hal'], F: ['C₆H₅F', 'FC₆H₄', 'F', 'op', 'hal'],
    'NO₂': ['C₆H₅NO₂', 'O₂NC₆H₄', 'NO₂', 'm'], 'CHO': ['C₆H₅CHO', 'OHCC₆H₄', 'CHO', 'm'], 'COCH₃': ['C₆H₅COCH₃', 'CH₃COC₆H₄', 'COCH₃', 'm'],
    'COOCH₃': ['C₆H₅COOCH₃', 'CH₃OOCC₆H₄', 'COOCH₃', 'm'], 'CN': ['C₆H₅CN', 'NCC₆H₄', 'CN', 'm'], 'CF₃': ['C₆H₅CF₃', 'CF₃C₆H₄', 'CF₃', 'm'] };
  // phenol is nitrated with dilute HNO₃ alone (mixed acid oxidizes it), not by this NO₂⁺ picture: left out (review 2026-12-17)
  var EAS_E = { 'NO₂⁺': Object.keys(EASZ).filter(function(z){ return z !== 'OH'; }), 'tBu⁺': ['', 'Me', 'Et', 'iPr', 'tBu', 'OMe', 'OH'], 'iPr⁺': ['', 'Me', 'Et', 'iPr', 'OMe', 'OH'] };
  pool(eas, 'eas', deck([['', 'NO₂⁺'], ['Me', 'NO₂⁺'], ['OMe', 'NO₂⁺'], ['Et', 'NO₂⁺'], ['', 'tBu⁺'], ['Me', 'tBu⁺'], ['OMe', 'tBu⁺']],
    cross([Object.keys(EASZ), Object.keys(EAS_E)], function(z, e){ return EAS_E[e].indexOf(z) >= 0; }), 131),
  function(c){
    var s = new Sk(), z = EASZ[c[0]], meta = z[3] === 'm', at = meta ? 'r5' : 'r4', pi = meta ? 'bond:r5-r6' : 'bond:r3-r4', nb = meta ? 'r6' : 'r3', step1, en, pg;
    ring(s, c[0], meta);
    if(c[1] === 'NO₂⁺'){
      s.a('e', 'N', 104, 214, { q: 1 }).t('e', 'e1', 'O', 180, { n: 2, lp: 2 }).t('e', 'e2', 'O', 0, { n: 2, lp: 2 });
      step1 = [[pi, 'e', at], ['bond:e-e1', 'e1']]; en = 'NO₂⁺'; pg = 'NO₂';
    } else if(c[1] === 'tBu⁺'){
      s.a('e', 'C', 100, 214, { q: 1 }).t('e', 'e1', 'C', 180).t('e', 'e2', 'C', 60).t('e', 'e3', 'C', -60);
      step1 = [[pi, 'e', at]]; en = '(CH₃)₃C⁺'; pg = 'C(CH₃)₃';
    } else {
      s.a('e', 'C', 100, 214, { q: 1 }).t('e', 'e1', 'C', 180).t('e', 'e2', 'C', 60);
      step1 = [[pi, 'e', at]]; en = '(CH₃)₂CH⁺'; pg = 'CH(CH₃)₂';
    }
    if(meta) s.a('b', 'O', 44, 112, { lp: 3, q: -1 }).t('b', 'bs', 'SO₃H', -110, { s: 1.3 });
    else s.a('b', 'O', 246, 196, { lp: 3, q: -1 }).t('b', 'bs', 'SO₃H', 50, { s: 1.3 });
    var prod = c[0] === '' ? 'C₆H₅' + pg : z[1] + pg;
    var take = !c[0] ? null : meta ? z[2] + ' directs meta; meta is drawn.' : z[4] ? z[2] + ' slows the ring but directs ortho and para; para is drawn.' : z[2] + ' directs ortho and para; para is drawn.';
    return { mol: s.mol(z[0] + ' + ' + en + ' + HSO₄⁻'), take: take,
      names: [z[0] + ' + ' + en + ' + HSO₄⁻', 'Arenium ion + HSO₄⁻', prod + ' + H₂SO₄'], roles: { e: 'Electrophile', b: 'Base' },
      steps: [step1, [['b', 'h'], ['bond:' + at + '-h', 'bond:' + at + '-' + nb]]] };
  });

  /* Diels–Alder: the diene as a C on the left (d1 top, d4 bottom), the dienophile upright on the right with its
     group on e2 (top). The product is drawn as a hexagon (pos), its groups carried with their atoms. A group on the
     diene sits where the ortho, para rule puts it: on d3 (1,4 to the dienophile's group) or on d1 (1,2). */
  var da = type({ id: 'diels-alder', label: 'Diels–Alder', group: 'Aromatic and pericyclic',
    goal: 'Draw the Diels–Alder: three π bonds move at once and make a six membered ring.',
    hints: [[ 'Six electrons move around a ring in one step: three arrows, each a π bond.', 'The diene’s top π bond into the middle C–C; the bottom π bond to the dienophile’s bottom carbon; the dienophile’s π bond to the diene’s top carbon.' ]],
    take: 'Three π bonds move at once: two σ bonds and a ring.',
    long: 'The Diels–Alder reaction is one concerted step: three π bonds (two from the diene, one from the dienophile) become two new σ bonds and one new π bond, closing a cyclohexene ring. The diene must be in its s-cis shape (as drawn), and an electron poor dienophile (C=C next to C=O or C≡N) reacts fastest. With a group on both partners, the "ortho, para" rule picks the orientation: a group on C1 of the diene ends up next to the dienophile’s group, a group on C2 across the ring from it.' });
  var DIENE = { bd: { n: 'CH₂=CHCH=CH₂', s: [] }, dmb: { n: 'CH₂=C(CH₃)C(CH₃)=CH₂', m2: 'Me', m3: 'Me', s: ['CH₃', 'CH₃'] },
    iso: { n: 'CH₂=C(CH₃)CH=CH₂', m3: 'Me', s: ['CH₃'], rule: 'para' }, pip: { n: 'CH₃CH=CHCH=CH₂', m1: true, s: ['CH₃'], rule: 'ortho' },
    ome: { n: 'CH₂=C(OCH₃)CH=CH₂', m3: 'OMe', s: ['OCH₃'], rule: 'para' } };
  var DPH = {
    ethene: { n: 'CH₂=CH₂', s: [] }, acrolein: { n: 'CH₂=CHCHO', g: 'CHO', s: ['CHO'] }, acrylonitrile: { n: 'CH₂=CHCN', g: 'CN', s: ['CN'] },
    acrylate: { n: 'CH₂=CHCOOCH₃', g: 'COOMe', s: ['COOCH₃'] }, mvk: { n: 'CH₂=CHCOCH₃', g: 'COMe', s: ['COCH₃'] },
    acrylic: { n: 'CH₂=CHCOOH', g: 'COOH', s: ['COOH'] }, fumarate: { n: 'CH₃OOCCH=CHCOOCH₃', g: 'COOMe', g1: true, s: ['COOCH₃', 'COOCH₃'] }
  };
  function daDraw(s, dn, dp, prod){
    var P = prod ? { d1: [150, 46], d2: [102, 74], d3: [102, 130], d4: [150, 158], e1: [198, 130], e2: [198, 74] }
                 : { d1: [140, 40], d2: [92, 70], d3: [92, 130], d4: [140, 160], e1: [214, 150], e2: [214, 50] };
    Object.keys(P).forEach(function(k){ s.a(k, 'C', P[k][0], P[k][1]); });
    s.b('d1', 'd2', prod ? 1 : 2).b('d2', 'd3', prod ? 2 : 1).b('d3', 'd4', prod ? 1 : 2).b('e1', 'e2', prod ? 1 : 2);
    if(prod) s.b('d4', 'e1').b('e2', 'd1');
    var D = DIENE[dn];
    if(D.m2) s.R('d2', 'm2', D.m2, prod ? 210 : 200);
    if(D.m3) s.R('d3', 'm3', D.m3, prod ? 150 : 160, 60);
    if(D.m1) s.R('d1', 'm1', 'Me', prod ? -90 : -100);
    var g = DPH[dp].g;
    function grp(k, key, a1, a2){
      var a3 = a1 + (a2 < a1 ? 60 : -60);
      if(g === 'CN') s.t(k, key, 'C', a1).t(key, key + '2', 'N', a1, { n: 3, lp: 1 });
      else if(g) s.t(k, key, 'C', a1).t(key, key + '2', 'O', a2, { n: 2, lp: 2 });
      if(g === 'COOMe') s.t(key, key + '3', 'O', a3, { lp: 2 }).t(key + '3', key + '4', 'C', a1);
      if(g === 'COMe') s.t(key, key + '3', 'C', a3);
      if(g === 'COOH') s.t(key, key + '3', 'O', a3, { lp: 2 });
    }
    grp('e2', 'g', -30, -90);
    if(DPH[dp].g1) grp('e1', 'f', 30, 90);
  }
  function daName(dn, dp){
    var sb = DIENE[dn].s.concat(DPH[dp].s);
    if(!sb.length) return 'Cyclohexene';
    var out = 'C₆H' + sub(10 - sb.length), i = 0;
    while(i < sb.length){ var j = i; while(j < sb.length && sb[j] === sb[i]) j++; var n = j - i; out += n > 1 ? '(' + sb[i] + ')' + sub(n) : j === sb.length ? sb[i] : '(' + sb[i] + ')'; i = j; }
    return out;
  }
  pool(da, 'da', deck([['bd', 'ethene'], ['bd', 'acrolein'], ['bd', 'acrylonitrile'], ['bd', 'acrylate'], ['bd', 'mvk'], ['dmb', 'ethene'], ['dmb', 'acrolein']], cross([Object.keys(DIENE), Object.keys(DPH)]), 137),
  function(c){
    var dn = c[0], dp = c[1], s = new Sk(), p = new Sk();
    daDraw(s, dn, dp, false); daDraw(p, dn, dp, true);
    var pos = {}; Object.keys(p.atoms).forEach(function(a){ pos[a] = [p.atoms[a].x, p.atoms[a].y]; });
    var rule = DIENE[dn].rule && DPH[dp].g && !DPH[dp].g1 ? DIENE[dn].rule : null;
    return { mol: s.mol(DIENE[dn].n + ' + ' + DPH[dp].n), take: rule === 'para' ? 'Ortho, para rule: the two groups end up 1,4 on the ring.' : rule === 'ortho' ? 'Ortho, para rule: the two groups end up next to each other.' : null,
      names: [DIENE[dn].n + ' + ' + DPH[dp].n, daName(dn, dp)], roles: { d1: 'Diene', e1: 'Dienophile' }, pos: { 1: pos },
      steps: [[['bond:d1-d2', 'bond:d2-d3'], ['bond:d3-d4', 'e1', 'd4'], ['bond:e1-e2', 'd1', 'e2']]] };
  });

  /* The library, for the tool and the tests. Problems are built when first asked for (get); all() builds every one. */
  window.OchemArrowLibrary = {
    TYPES: TYPES, PROBLEMS: PROBLEMS, ORDER: ORDER, Sk: Sk,
    typeOf: function(id){ if(OWNER[id]) return OWNER[id].t; for(var i = 0; i < TYPES.length; i++) if(TYPES[i].examples.indexOf(id) >= 0) return TYPES[i]; return null; },
    isProblem: function(id){ return !!OWNER[id]; },
    get: function(id){ return make(id); },
    all: function(){ ORDER.forEach(make); return ORDER.slice(); }
  };
})();
