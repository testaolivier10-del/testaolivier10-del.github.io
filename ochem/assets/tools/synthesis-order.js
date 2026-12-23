/* Synthesis Trainer: "Which order?" — real ordering problems (review ochem3, should fix 2).

   Every problem is two reagents that BOTH work in either order, and only one order makes the target, for a
   reason the course teaches: a directing group decides where the next group goes, so which group is on the ring
   first decides the product. The wrong order is drawn too (what it really makes, step by step), so a wrong pick
   is never a bare "wrong".

   A problem: { id, start, target, first, second, mid, wmid, wend, why, topic }
     start, target, mid (after the right first step), wmid (after the wrong first step), wend (the wrong order's
     product): molecules { name, f } as the course's builder draws them
     first, second: the two steps, each { name, rx: [...], topic, regio } (an edge in the roadmap's own shape)
     why: the reason, in one or two sentences
   Written from templates, so every problem of one kind is said the same way. The para product of an
   ortho/para director is named as the major product; the ortho isomer forms beside it. */
(function(){
  function ring(subs){ return { n: 6, aromatic: true, subs: subs }; }
  function m(name, subs){ return { name: name, f: ring(subs) }; }

  /* ---- the steps ---- */
  var S = {
    Br:   { name: 'Bromination of the ring', rx: ['Br₂, FeBr₃'], topic: 'directing-effects' },
    Cl:   { name: 'Chlorination of the ring', rx: ['Cl₂, FeCl₃'], topic: 'directing-effects' },
    NO2:  { name: 'Nitration', rx: ['HNO₃, H₂SO₄'], topic: 'directing-effects' },
    SO3H: { name: 'Sulfonation', rx: ['SO₃, H₂SO₄ (fuming)'], topic: 'directing-effects' },
    KMnO4: { name: 'Side-chain oxidation', rx: ['KMnO₄, HO⁻, heat', 'H₃O⁺'], topic: 'benzylic-reactivity',
      regio: 'Any side chain with a benzylic H is cut back to COOH.' },
    Clem: { name: 'Clemmensen reduction', rx: ['Zn(Hg), HCl, heat'], topic: 'eas', regio: 'The C=O next to the ring becomes CH₂.' },
    Fe:   { name: 'Nitro reduction', rx: ['Fe, HCl', 'NaOH'], topic: 'eas' },
    hyd:  { name: 'Amide hydrolysis', rx: ['H₃O⁺, heat'], topic: 'esters-amides', regio: 'Takes the acetyl group back off the nitrogen.' }
  };
  function acyl(rcocl, nm){ return { name: 'Friedel–Crafts acylation', rx: [rcocl + ', AlCl₃'], topic: 'eas', nm: nm }; }
  var A = {
    COCH3: acyl('CH₃COCl'), COCH2CH3: acyl('CH₃CH₂COCl'), COCH2CH2CH3: acyl('CH₃CH₂CH₂COCl'), 'COCH(CH3)2': acyl('(CH₃)₂CHCOCl')
  };

  /* Two prefixes on benzene, in alphabetical order (IUPAC): the first takes locant 1. */
  function key(p){ return p.replace(/[^a-z]/g, '').replace(/^(\d)/, ''); }
  function dis(a, b, pos){
    var x = [a, b].sort(function(u, v){ return key(u) < key(v) ? -1 : 1; });
    return '1-' + x[0] + '-' + pos + '-' + x[1] + 'benzene';
  }

  var P = [];
  function add(o){ P.push(o); }
  var XN = { Br: 'bromo', Cl: 'chloro' };

  /* 1. On benzene: a halogen (ortho/para) and a meta director. */
  var MET = [
    { k: 'NO2', step: S.NO2, mono: { name: 'nitrobenzene', f: 'nitrobenzene' },
      name: function(x, pos){ return dis(XN[x], 'nitro', pos); }, what: 'NO₂' },
    { k: 'SO3H', step: S.SO3H, mono: { name: 'benzenesulfonic acid', f: ring({ 0: 'SO3H' }) },
      name: function(x, pos){ return pos + '-' + XN[x] + 'benzenesulfonic acid'; }, what: 'SO₃H' },
    { k: 'COCH3', step: A.COCH3, mono: { name: 'acetophenone', f: 'acetophenone' },
      name: function(x, pos){ return pos + '-' + XN[x] + 'acetophenone'; }, what: 'acetyl group' },
    { k: 'COCH2CH3', step: A.COCH2CH3, mono: { name: 'propiophenone', f: ring({ 0: 'COCH2CH3' }) },
      name: function(x, pos){ return '1-(' + pos + '-' + XN[x] + 'phenyl)propan-1-one'; }, what: 'C=O' },
    { k: 'COCH2CH2CH3', step: A.COCH2CH2CH3, mono: { name: '1-phenylbutan-1-one', f: ring({ 0: 'COCH2CH2CH3' }) },
      name: function(x, pos){ return '1-(' + pos + '-' + XN[x] + 'phenyl)butan-1-one'; }, what: 'C=O' },
    // (the builder draws a substituent as a chain, so a second benzene ring, benzophenone, cannot be drawn)
    { k: 'COCH(CH3)2', step: A['COCH(CH3)2'], mono: { name: '2-methyl-1-phenylpropan-1-one', f: ring({ 0: 'COCH(CH3)2' }) },
      name: function(x, pos){ return '1-(' + pos + '-' + XN[x] + 'phenyl)-2-methylpropan-1-one'; }, what: 'C=O' }
  ];
  ['Br', 'Cl'].forEach(function(x){
    var xs = S[x], halo = m(x === 'Br' ? 'bromobenzene' : 'chlorobenzene', { 0: x });
    MET.forEach(function(y){
      var met = m(y.name(x, '3'), { 0: y.k, 2: x }), para = m(y.name(x, '4'), { 0: y.k, 3: x });
      add({ id: 'bz-m-' + x + '-' + y.k, start: { name: 'benzene', f: 'benzene' }, target: met,
        first: y.step, second: xs, mid: y.mono, wmid: halo, wend: para,
        why: 'The ' + y.what + ' is a meta director and ' + x + ' an ortho/para director. Put the ' + y.what + ' on first and it sends the ' + x + ' meta; with ' + x + ' on first, the second group goes para (and ortho).' });
      add({ id: 'bz-p-' + x + '-' + y.k, start: { name: 'benzene', f: 'benzene' }, target: para,
        first: xs, second: y.step, mid: halo, wmid: y.mono, wend: met,
        why: x + ' is an ortho/para director: put it on first and the ' + y.what + ' goes para (with some ortho). The other way, the ' + y.what + ' on the ring sends the ' + x + ' meta.' });
    });
  });

  /* 2. An alkyl side chain (ortho/para) that KMnO₄ turns into COOH (meta). */
  var ALK = [
    { name: 'toluene', f: 'toluene', sub: 'CH3', pre: 'methyl', pName: { Br: '1-bromo-4-methylbenzene', Cl: '1-chloro-4-methylbenzene', NO2: '1-methyl-4-nitrobenzene', SO3H: '4-methylbenzenesulfonic acid' } },
    { name: 'ethylbenzene', sub: 'CH2CH3', pre: 'ethyl' },
    { name: 'propylbenzene', sub: 'CH2CH2CH3', pre: 'propyl' },
    { name: 'isopropylbenzene (cumene)', sub: 'CH(CH3)2', pre: 'isopropyl' },
    { name: 'butylbenzene', sub: 'CH2CH2CH2CH3', pre: 'butyl' },
    { name: '(butan-2-yl)benzene', sub: 'CH(CH3)CH2CH3', pre: '(butan-2-yl)' },
    { name: '(2-methylpropyl)benzene', sub: 'CH2CH(CH3)2', pre: '(2-methylpropyl)' }
  ];
  var Z = [
    { k: 'Br', step: S.Br, acid: function(pos){ return pos + '-bromobenzoic acid'; }, side: function(pre){ return dis('bromo', pre, '4'); }, what: 'Br' },
    { k: 'Cl', step: S.Cl, acid: function(pos){ return pos + '-chlorobenzoic acid'; }, side: function(pre){ return dis('chloro', pre, '4'); }, what: 'Cl' },
    { k: 'NO2', step: S.NO2, acid: function(pos){ return pos + '-nitrobenzoic acid'; }, side: function(pre){ return dis('nitro', pre, '4'); }, what: 'NO₂' },
    { k: 'SO3H', step: S.SO3H, acid: function(pos){ return pos + '-sulfobenzoic acid'; }, side: function(pre){ return '4-' + pre + 'benzenesulfonic acid'; }, what: 'SO₃H' }
  ];
  var BA = { name: 'benzoic acid', f: 'benzoic acid' };
  ALK.forEach(function(a, ai){
    var start = { name: a.name, f: a.f || ring({ 0: a.sub }) };
    Z.forEach(function(z){
      var acidM = m(z.acid('3'), { 0: 'COOH', 2: z.k }), acidP = m(z.acid('4'), { 0: 'COOH', 3: z.k });
      var sideP = m((a.pName && a.pName[z.k]) || z.side(a.pre), { 0: a.sub, 3: z.k });
      add({ id: 'ox-m-' + ai + '-' + z.k, start: start, target: acidM, first: S.KMnO4, second: z.step, mid: BA, wmid: sideP, wend: acidP,
        why: 'The alkyl group directs ortho/para; the COOH that KMnO₄ makes of it directs meta. Oxidize first, and the ' + z.what + ' goes meta; put the ' + z.what + ' on first and it goes para, where the oxidation leaves it.' });
      add({ id: 'ox-p-' + ai + '-' + z.k, start: start, target: acidP, first: z.step, second: S.KMnO4, mid: sideP, wmid: BA, wend: acidM,
        why: 'The alkyl group directs ortho/para, so the ' + z.what + ' goes para while it is still there; then KMnO₄ cuts it to COOH. Oxidize first and the COOH sends the ' + z.what + ' meta.' });
    });
  });

  /* 3. An acyl group (meta) that the Clemmensen reduction turns into an alkyl group (ortho/para). */
  var KET = [
    { name: 'acetophenone', f: 'acetophenone', sub: 'COCH3', alk: 'CH2CH3', pre: 'ethyl', alkName: 'ethylbenzene',
      kn: function(X){ return '3-' + X + 'acetophenone'; } },
    { name: 'propiophenone', sub: 'COCH2CH3', alk: 'CH2CH2CH3', pre: 'propyl', alkName: 'propylbenzene',
      kn: function(X){ return '1-(3-' + X + 'phenyl)propan-1-one'; } },
    { name: '1-phenylbutan-1-one', sub: 'COCH2CH2CH3', alk: 'CH2CH2CH2CH3', pre: 'butyl', alkName: 'butylbenzene',
      kn: function(X){ return '1-(3-' + X + 'phenyl)butan-1-one'; } },
    { name: '2-methyl-1-phenylpropan-1-one', sub: 'COCH(CH3)2', alk: 'CH2CH(CH3)2', pre: '(2-methylpropyl)', alkName: '(2-methylpropyl)benzene',
      kn: function(X){ return '1-(3-' + X + 'phenyl)-2-methylpropan-1-one'; } },
    { name: '1-phenylpentan-1-one', sub: 'COCH2CH2CH2CH3', alk: 'CH2CH2CH2CH2CH3', pre: 'pentyl', alkName: 'pentylbenzene',
      kn: function(X){ return '1-(3-' + X + 'phenyl)pentan-1-one'; } }
  ];
  KET.forEach(function(k, ki){
    var start = { name: k.name, f: k.f || ring({ 0: k.sub }) }, alkM = { name: k.alkName, f: ring({ 0: k.alk }) };
    ['Br', 'Cl'].forEach(function(x){
      var X = XN[x], ketM = m(k.kn(X), { 0: k.sub, 2: x });
      var mAlk = m(dis(X, k.pre, '3'), { 0: k.alk, 2: x }), pAlk = m(dis(X, k.pre, '4'), { 0: k.alk, 3: x });
      add({ id: 'cl-m-' + ki + '-' + x, start: start, target: mAlk, first: S[x], second: S.Clem, mid: ketM, wmid: alkM, wend: pAlk,
        why: 'The C=O directs meta, so halogenate while it is still a ketone; then Zn(Hg), HCl turns it into CH₂. Reduce first and the alkyl group sends the ' + x + ' para (and ortho).' });
      add({ id: 'cl-p-' + ki + '-' + x, start: start, target: pAlk, first: S.Clem, second: S[x], mid: alkM, wmid: ketM, wend: mAlk,
        why: 'Reduce first: the alkyl group directs ortho/para, so the ' + x + ' goes para. Halogenate the ketone first and the C=O sends it meta.' });
    });
  });

  /* 4. Nitro (meta, and calm) against amino (so activating that it takes three). */
  ['Br', 'Cl'].forEach(function(x){
    var X = XN[x];
    add({ id: 'nb-' + x, start: { name: 'nitrobenzene', f: 'nitrobenzene' }, target: { name: '3-' + X + 'aniline', f: ring({ 0: 'NH2', 2: x }) },
      first: S[x], second: S.Fe, mid: m(dis(X, 'nitro', '3'), { 0: 'NO2', 2: x }), wmid: { name: 'aniline', f: 'aniline' },
      wend: m('2,4,6-tri' + X + 'aniline', { 0: 'NH2', 1: x, 3: x, 5: x }),
      why: 'NO₂ directs meta and slows the ring down, so one ' + x + ' goes on, meta; then the NO₂ is reduced. Reduce first and the NH₂ activates the ring so strongly that ' + x + '₂ puts three on, ortho and para.' });
    add({ id: 'ac-' + x, start: { name: 'acetanilide', f: ring({ 0: 'NHCOCH3' }) }, target: { name: '4-' + X + 'aniline', f: ring({ 0: 'NH2', 3: x }) },
      first: { name: (x === 'Br' ? 'Bromination' : 'Chlorination') + ' of the ring', rx: [x + '₂, CH₃COOH'], topic: 'directing-effects' },
      second: S.hyd, mid: m('4-' + X + 'acetanilide', { 0: 'NHCOCH3', 3: x }), wmid: { name: 'aniline', f: 'aniline' },
      wend: m('2,4,6-tri' + X + 'aniline', { 0: 'NH2', 1: x, 3: x, 5: x }),
      why: 'The acetyl group tames the nitrogen: one ' + x + ', para (the bulky group blocks ortho). Take it off first and aniline takes three.' });
  });

  window.OchemSynthesisOrder = P;
})();
