/* Reagent Roadmap: the reactions drawn on a molecule where one carbon skeleton cannot say what is made, and the
   "Which way does it go?" problems.

   ROAD
   ----
   The map draws a road on a real molecule. Where the road keeps the skeleton, the Synthesis Trainer's families
   (synthesis-data.js) say what the product is. Where it does not, the family cannot know: Mg then CO₂ on
   1-bromobutane is pentanoic acid, which is on no butane skeleton, and N-butylacetamide is half the acid
   chloride's. Those roads are written here, each with a start molecule that meets the road's own `needs`:
     ROAD[edge id] = [ { s, w, p, by, rc, lost }, ... ]
       s     the start: { fam, name } (a family's molecule, drawn as the family draws it), or a molecule of its
             own { g, p, name, f }
       w     what the generic reagent is here ("CH₃MgBr" for R′MgBr), shown with the reagent line
       p     the product { name, f, f2, two, stereo, text }; f2 a second product drawn beside it, `two` when
             the product is two molecules of the same thing
       by    a by-product that is not drawn (CHI₃, CO₂)
       rc    carbons the reagent brings; lost: carbons that leave in `by`. The test holds every entry to
             carbon count: start + rc = product(s) + lost.
   The first entry is the one Explore draws; the others let a route on the map go on past the step (1-bromopropane
   and NaCN give butanenitrile, which the butane skeleton knows).

   WAY
   ---
   "Which way does it go?" is a regiochemistry or stereochemistry call and nothing else: every option is a
   product the same start could plausibly give, and the rule decides. Markovnikov against anti-Markovnikov,
   syn against anti, meso against racemic, cis against trans, inversion against racemization, Zaitsev against
   Hofmann, the less against the more hindered carbon, ortho/para against meta. Written from templates below so
   each family of call is said the same way every time; scripts/test/ochem-roadmap-v2.test.mjs counts them and
   checks every structure draws and every option is a different molecule. */
(function(){

  /* ---- molecules, by name ------------------------------------------------------------------------------- */
  function ring(subs, extra){ var o = { n: 6, aromatic: true, subs: subs }; if(extra) Object.keys(extra).forEach(function(k){ o[k] = extra[k]; }); return o; }
  var M = {
    // C3
    'propene': 'CH3CH=CH2', '2-bromopropane': 'CH3CH(Br)CH3', '1-bromopropane': 'CH3CH2CH2Br',
    'propan-2-ol': 'CH3CH(OH)CH3', 'propan-1-ol': 'CH3CH2CH2OH', 'propyne': 'CH3C#CH', 'acetone': 'CH3COCH3',
    'propanal': 'CH3CH2CHO', 'propane': 'CH3CH2CH3',
    // C4
    'but-1-ene': 'CH2=CHCH2CH3', '2-bromobutane': 'CH3CH(Br)CH2CH3', '1-bromobutane': 'CH3CH2CH2CH2Br',
    'butan-2-ol': 'CH3CH(OH)CH2CH3', 'butan-1-ol': 'CH3CH2CH2CH2OH', 'but-1-yne': 'HC#CCH2CH3',
    'butanone': 'CH3COCH2CH3', 'butanal': 'CH3CH2CH2CHO', 'butane': 'CH3CH2CH2CH3',
    'but-2-ene': 'CH3CH=CHCH3', 'but-2-yne': 'CH3C#CCH3', 'butan-2-amine': 'CH3CH(NH2)CH2CH3',
    '2-methylpropene': '(CH3)2C=CH2', '2-bromo-2-methylpropane': '(CH3)3CBr', '1-bromo-2-methylpropane': '(CH3)2CHCH2Br',
    '2-methylpropan-2-ol': '(CH3)3COH', '2-methylpropan-1-ol': '(CH3)2CHCH2OH', '2-methylpropane': '(CH3)3CH',
    '2-methyloxirane': null, '2,2-dimethyloxirane': null,
    // C5
    'pent-1-ene': 'CH2=CHCH2CH2CH3', '2-bromopentane': 'CH3CH(Br)CH2CH2CH3', '1-bromopentane': 'BrCH2CH2CH2CH2CH3',
    'pentan-2-ol': 'CH3CH(OH)CH2CH2CH3', 'pentan-1-ol': 'HOCH2CH2CH2CH2CH3', 'pent-1-yne': 'HC#CCH2CH2CH3',
    'pentan-2-one': 'CH3COCH2CH2CH3', 'pentanal': 'CH3CH2CH2CH2CHO', 'pent-2-yne': 'CH3C#CCH2CH3',
    'pent-2-ene': 'CH3CH=CHCH2CH3', 'pentan-2-amine': 'CH3CH(NH2)CH2CH2CH3',
    '2-methylbut-1-ene': 'CH2=C(CH3)CH2CH3', '2-methylbut-2-ene': '(CH3)2C=CHCH3',
    '2-bromo-2-methylbutane': 'CH3C(Br)(CH3)CH2CH3', '1-bromo-2-methylbutane': 'BrCH2CH(CH3)CH2CH3',
    '2-bromo-3-methylbutane': '(CH3)2CHCH(Br)CH3', '2-methylbutan-2-ol': 'CH3C(OH)(CH3)CH2CH3',
    '2-methylbutan-1-ol': 'HOCH2CH(CH3)CH2CH3', '3-methylbutan-2-ol': '(CH3)2CHCH(OH)CH3',
    '2-methylbutane': '(CH3)2CHCH2CH3', '1-bromo-3-methylbutane': '(CH3)2CHCH2CH2Br',
    '3-methylbutan-2-amine': '(CH3)2CHCH(NH2)CH3', '3-methylbut-1-ene': '(CH3)2CHCH=CH2',
    '2,2-dimethylpropan-1-ol': '(CH3)3CCH2OH',
    // C6 and up
    'hex-1-yne': 'HC#CCH2CH2CH2CH3', 'hexan-2-one': 'CH3COCH2CH2CH2CH3', 'hexanal': 'CH3CH2CH2CH2CH2CHO',
    'hex-3-yne': 'CH3CH2C#CCH2CH3', 'hex-3-ene': 'CH3CH2CH=CHCH2CH3', 'hex-2-yne': 'CH3C#CCH2CH2CH3',
    'hex-2-ene': 'CH3CH=CHCH2CH2CH3', 'oct-4-yne': 'CH3CH2CH2C#CCH2CH2CH3', 'oct-4-ene': 'CH3CH2CH2CH=CHCH2CH2CH3',
    '2-bromo-2-methylpentane': 'CH3C(Br)(CH3)CH2CH2CH3', '2-methylpent-2-ene': '(CH3)2C=CHCH2CH3',
    '2-methylpent-1-ene': 'CH2=C(CH3)CH2CH2CH3', '2-bromo-2,3-dimethylbutane': '(CH3)2CHC(Br)(CH3)CH3',
    '2,3-dimethylbut-2-ene': '(CH3)2C=C(CH3)2', '2,3-dimethylbut-1-ene': 'CH2=C(CH3)CH(CH3)2',
    // rings
    'cyclohexene': { n: 6, unsat: [[0, 1]] }, 'cyclopentene': { n: 5, unsat: [[0, 1]] },
    '1-methylcyclohexene': { n: 6, unsat: [[0, 1]], subs: { 0: 'CH3' } },
    '1-bromo-1-methylcyclohexane': { n: 6, subs: { 0: 'CH3', '0b': 'Br' } },
    '1-bromo-2-methylcyclohexane': { n: 6, subs: { 0: 'Br', 1: 'CH3' } },
    '1-methylcyclohexan-1-ol': { n: 6, subs: { 0: 'CH3', '0b': 'OH' } },
    'trans-2-methylcyclohexan-1-ol': { n: 6, subs: { 0: 'OH', 1: 'CH3' } },
    'cis-2-methylcyclohexan-1-ol': { n: 6, subs: { 0: 'OH', 1: 'CH3' } },
    '2-methylcyclohexan-1-ol': { n: 6, subs: { 0: 'OH', 1: 'CH3' } },
    '3-methylcyclohexene': { n: 6, unsat: [[0, 1]], subs: { 2: 'CH3' } },
    'cis-cyclohexane-1,2-diol': { n: 6, subs: { 0: 'OH', 1: 'OH' } }, 'trans-cyclohexane-1,2-diol': { n: 6, subs: { 0: 'OH', 1: 'OH' } },
    'cis-cyclopentane-1,2-diol': { n: 5, subs: { 0: 'OH', 1: 'OH' } }, 'trans-cyclopentane-1,2-diol': { n: 5, subs: { 0: 'OH', 1: 'OH' } },
    'trans-1,2-dibromocyclohexane': { n: 6, subs: { 0: 'Br', 1: 'Br' } }, 'cis-1,2-dibromocyclohexane': { n: 6, subs: { 0: 'Br', 1: 'Br' } },
    'trans-1,2-dibromocyclopentane': { n: 5, subs: { 0: 'Br', 1: 'Br' } }, 'cis-1,2-dibromocyclopentane': { n: 5, subs: { 0: 'Br', 1: 'Br' } },
    'cis-1-methylcyclohexane-1,2-diol': { n: 6, subs: { 0: 'OH', '0b': 'CH3', 1: 'OH' } },
    'trans-1-methylcyclohexane-1,2-diol': { n: 6, subs: { 0: 'OH', '0b': 'CH3', 1: 'OH' } },
    '1,2-dimethylcyclohexene': { n: 6, unsat: [[0, 1]], subs: { 0: 'CH3', 1: 'CH3' } },
    'cis-1,2-dimethylcyclohexane': { n: 6, subs: { 0: 'CH3', 1: 'CH3' } }, 'trans-1,2-dimethylcyclohexane': { n: 6, subs: { 0: 'CH3', 1: 'CH3' } },
    '1,2-dimethylcyclopentene': { n: 5, unsat: [[0, 1]], subs: { 0: 'CH3', 1: 'CH3' } },
    'cis-1,2-dimethylcyclopentane': { n: 5, subs: { 0: 'CH3', 1: 'CH3' } }, 'trans-1,2-dimethylcyclopentane': { n: 5, subs: { 0: 'CH3', 1: 'CH3' } },
    // on a benzene ring
    'styrene': 'styrene', '(1-bromoethyl)benzene': ring({ 0: 'CH(Br)CH3' }), '(2-bromoethyl)benzene': ring({ 0: 'CH2CH2Br' }),
    '1-phenylethanol': ring({ 0: 'CH(OH)CH3' }), '2-phenylethanol': ring({ 0: 'CH2CH2OH' }),
    'phenylacetylene': ring({ 0: 'C#CH' }), 'acetophenone': 'acetophenone', 'phenylacetaldehyde': ring({ 0: 'CH2CHO' }),
    '1-phenylpropene': ring({ 0: 'CH=CHCH3' }), '(1-bromopropyl)benzene': ring({ 0: 'CH(Br)CH2CH3' }),
    '(2-bromopropyl)benzene': ring({ 0: 'CH2CH(Br)CH3' }),
    '1-phenylpropan-1-ol': ring({ 0: 'CH(OH)CH2CH3' }), '1-phenylpropan-2-ol': ring({ 0: 'CH2CH(OH)CH3' }),
    'ethylbenzene': ring({ 0: 'CH2CH3' }), 'propylbenzene': ring({ 0: 'CH2CH2CH3' }),
    '(3-bromopropyl)benzene': ring({ 0: 'CH2CH2CH2Br' }), 'toluene': 'toluene',
    '1-bromo-4-ethylbenzene': ring({ 0: 'CH2CH3', 3: 'Br' }), '1-bromo-2-ethylbenzene': ring({ 0: 'CH2CH3', 1: 'Br' }),
    '1-bromo-3-ethylbenzene': ring({ 0: 'CH2CH3', 2: 'Br' }),
    '4-nitrotoluene': ring({ 0: 'CH3', 3: 'NO2' }), '2-nitrotoluene': ring({ 0: 'CH3', 1: 'NO2' }), '3-nitrotoluene': ring({ 0: 'CH3', 2: 'NO2' }),
    'nitrobenzene': 'nitrobenzene', 'bromobenzene': ring({ 0: 'Br' }),
    '1-bromo-3-nitrobenzene': ring({ 0: 'NO2', 2: 'Br' }), '1-bromo-4-nitrobenzene': ring({ 0: 'NO2', 3: 'Br' }), '1-bromo-2-nitrobenzene': ring({ 0: 'NO2', 1: 'Br' }),
    "3-bromoacetophenone": ring({ 0: 'COCH3', 2: 'Br' }), "4-bromoacetophenone": ring({ 0: 'COCH3', 3: 'Br' }), "2-bromoacetophenone": ring({ 0: 'COCH3', 1: 'Br' }),
    'anisole': 'anisole', '4-bromoanisole': ring({ 0: 'OCH3', 3: 'Br' }), '2-bromoanisole': ring({ 0: 'OCH3', 1: 'Br' }), '3-bromoanisole': ring({ 0: 'OCH3', 2: 'Br' }),
    'benzoic acid': 'benzoic acid', '3-nitrobenzoic acid': ring({ 0: 'COOH', 2: 'NO2' }), '4-nitrobenzoic acid': ring({ 0: 'COOH', 3: 'NO2' }), '2-nitrobenzoic acid': ring({ 0: 'COOH', 1: 'NO2' })
  };
  // text for the molecules the builder has no drawing of (and for every acyclic stereoisomer: the name says it)
  var TXT = {
    '2-methyloxirane': 'CH₃CH–CH₂, closed by an O bridge', '2,2-dimethyloxirane': '(CH₃)₂C–CH₂, closed by an O bridge'
  };
  function mol(name, stereo){
    var f = M[name];
    var m = { name: name };
    if(f) m.f = f; else m.text = TXT[name] || name;
    if(stereo) m.stereo = stereo;
    if(/^cis-/.test(name)) m.stereo = 'cis';
    if(/^trans-/.test(name)) m.stereo = 'trans';
    return m;
  }
  // two structures under one name ("2- and 4-nitrotoluene"): both drawn
  function pair(name, a, b){ var m = mol(a); m.name = name; m.f2 = M[b]; return m; }
  // a stereoisomer the builder cannot draw with wedges (acyclic): named, with its skeleton as text
  function named(name, text){ return { name: name, text: text }; }

  /* ---- reagents not on a road of their own ------------------------------------------------------------- */
  var RX = {
    hx:   { e: 'ene-hx-2' },
    hx3:  { e: 'ene-hx-3' },
    roor: { e: 'ene-hbr-roor' },
    h3o:  { e: 'ene-h3o-2' },
    h3o3: { e: 'ene-h3o-3' },
    oxy:  { e: 'ene-oxy-2' },
    oxy3: { e: 'ene-oxy-3' },
    bh3:  { e: 'ene-hydroboration' },
    bh32: { e: 'ene-hydroboration-2' },
    hg:   { e: 'yne-hg' },
    r2bh: { e: 'yne-hydroboration' },
    lind: { e: 'yne-lindlar' },
    na:   { e: 'yne-na' },
    oso4: { e: 'ene-oso4' },
    epox: { name: 'Epoxidation, then ring opening', rx: ['mCPBA', 'H₃O⁺'], topic: 'epoxides',
      stereo: 'Anti: the oxygen goes on one face, then water opens the ring from the other.' },
    br2:  { name: 'Bromine addition', rx: ['Br₂, CH₂Cl₂'], topic: 'addition-reactions',
      stereo: 'Anti: a bromonium ion bridges one face, and Br⁻ opens it from the other.' },
    h2:   { e: 'ene-h2' },
    h2yne: { e: 'yne-h2' },
    nan3: { name: 'Sₙ2 with azide', rx: ['NaN₃, DMSO'], topic: 'sn2', stereo: 'Backside attack: inversion at the carbon.' },
    nacn: { name: 'Sₙ2 with cyanide', rx: ['NaCN, DMSO'], topic: 'sn2', stereo: 'Backside attack: inversion at the carbon.' },
    nai:  { name: 'Sₙ2 with iodide (Finkelstein)', rx: ['NaI, acetone'], topic: 'sn2', stereo: 'Backside attack: inversion at the carbon.' },
    h2o1: { e: 'rx3-sn1' },
    eto:  { name: 'E2 with a small base', rx: ['NaOCH₂CH₃, CH₃CH₂OH, heat'], topic: 'e2', regio: 'Zaitsev: a small base takes the H that leaves the more substituted alkene.' },
    tbuo: { name: 'E2 with a bulky base', rx: ['KOC(CH₃)₃, heat'], topic: 'e2', regio: 'Hofmann: tert-butoxide is too big to reach the inner H, so it takes one from the CH₃ and the less substituted alkene forms.' },
    hof:  { e: 'amn-hofmann' },
    e1:   { e: 'oh2-e1' },
    e13:  { e: 'oh3-e1' },
    egrig: { name: 'Grignard opening', rx: ['CH₃MgBr, ether', 'H₃O⁺'], topic: 'epoxides', regio: 'Sₙ2 at the less hindered carbon: the CH₂.' },
    elah:  { name: 'Hydride opening', rx: ['LiAlH₄', 'H₃O⁺'], topic: 'epoxides', regio: 'H⁻ at the less hindered carbon; the OH stays on the other.' },
    emeoh: { name: 'Ring opening in acid', rx: ['CH₃OH, H₂SO₄ (cat.)'], topic: 'epoxides', regio: 'In acid the C–O bond to the more substituted carbon is the one that breaks: CH₃OH attacks there.' },
    emeo:  { name: 'Ring opening in base', rx: ['NaOCH₃, CH₃OH'], topic: 'epoxides', regio: 'In base it is plain Sₙ2: methoxide attacks the less hindered CH₂.' },
    brhv: { e: 'alkane-br3' },
    brhv2: { name: 'Radical bromination', rx: ['Br₂, hν (light) or heat'], topic: 'radical-halogenation', regio: 'Bromine takes the most substituted C–H: 3° ≫ 2° > 1°.' },
    nbs:  { e: 'alkb-nbs' },
    nbs2: { name: 'Benzylic bromination', rx: ['NBS, hν (or ROOR)'], topic: 'benzylic-reactivity', regio: 'Only the benzylic C–H: its radical is spread over the ring.' },
    brfe: { name: 'Bromination of the ring', rx: ['Br₂, FeBr₃'], topic: 'directing-effects',
      regio: 'Where the group already on the ring sends it: an electron donor ortho and para, an electron withdrawer meta.' },
    no2:  { name: 'Nitration', rx: ['HNO₃, H₂SO₄'], topic: 'directing-effects',
      regio: 'Where the group already on the ring sends it: an electron donor ortho and para, an electron withdrawer meta.' }
  };

  /* ---- the problems -------------------------------------------------------------------------------------
     [id, start, reagent, key, [rival, rival's reagent], ..., rule]. A rival's reagent is what really makes it
     (the explanation says so); null when nothing in the course makes it from this start. */
  var W = [];
  function add(id, s, rx, key, rivals, rule){ W.push({ id: id, s: s, rx: rx, key: key, rivals: rivals, rule: rule }); }

  var ROOR_INNER = 'The course map draws HBr with ROOR only on a terminal or 1,1 alkene, but the radical addition works here too and puts the Br on the other carbon.';
  /* 1. Markovnikov against anti-Markovnikov: the five additions on alkenes with a choice of end. */
  [ ['propene', '2-bromopropane', '1-bromopropane', 'propan-2-ol', 'propan-1-ol', '2°'],
    ['but-1-ene', '2-bromobutane', '1-bromobutane', 'butan-2-ol', 'butan-1-ol', '2°'],
    ['pent-1-ene', '2-bromopentane', '1-bromopentane', 'pentan-2-ol', 'pentan-1-ol', '2°'],
    ['2-methylpropene', '2-bromo-2-methylpropane', '1-bromo-2-methylpropane', '2-methylpropan-2-ol', '2-methylpropan-1-ol', '3°'],
    ['2-methylbut-1-ene', '2-bromo-2-methylbutane', '1-bromo-2-methylbutane', '2-methylbutan-2-ol', '2-methylbutan-1-ol', '3°'],
    ['styrene', '(1-bromoethyl)benzene', '(2-bromoethyl)benzene', '1-phenylethanol', '2-phenylethanol', 'benzylic']
  ].forEach(function(r){
    var s = r[0], mX = r[1], aX = r[2], mO = r[3], aO = r[4], c = r[5], three = c === '3°';
    var hx = three ? 'hx3' : 'hx', h3o = three ? 'h3o3' : 'h3o', oxy = three ? 'oxy3' : 'oxy';
    var why = 'the carbocation (or the bridged ion) is ' + c + ' there';
    add('mk-hx-' + s, s, hx, mX, [[aX, 'roor']], 'Markovnikov: H⁺ adds to the CH₂ end, so Br⁻ lands where ' + why + '.');
    add('mk-roor-' + s, s, 'roor', aX, [[mX, hx]], 'Anti-Markovnikov: with a peroxide, Br· adds first to the CH₂ end, leaving the ' + c + ' radical.');
    add('mk-h3o-' + s, s, h3o, mO, [[aO, 'bh3']], 'Markovnikov: water adds to the carbon where ' + why + '.');
    add('mk-oxy-' + s, s, oxy, mO, [[aO, 'bh3']], 'Markovnikov: water opens the mercurinium ion at the carbon that carries more of the charge, the ' + c + ' one. No rearrangement.');
    add('mk-bh3-' + s, s, 'bh3', aO, [[mO, oxy]], 'Anti-Markovnikov: boron goes to the less hindered CH₂ end, and the OH replaces it there.');
  });
  // trisubstituted alkenes: the OH or Br on the 3° carbon, except hydroboration
  [ ['2-methylbut-2-ene', '2-bromo-2-methylbutane', '2-bromo-3-methylbutane', '2-methylbutan-2-ol', '3-methylbutan-2-ol'],
    ['1-methylcyclohexene', '1-bromo-1-methylcyclohexane', '1-bromo-2-methylcyclohexane', '1-methylcyclohexan-1-ol', 'trans-2-methylcyclohexan-1-ol']
  ].forEach(function(r){
    var s = r[0];
    add('mk-hx-' + s, s, 'hx3', r[1], [[r[2], 'roor', ROOR_INNER]], 'Markovnikov: H⁺ adds to the CH end, leaving a 3° carbocation, and Br⁻ lands on it.');
    add('mk-h3o-' + s, s, 'h3o3', r[3], [[r[4], 'bh32']], 'Markovnikov: the OH goes on the 3° carbon, where the carbocation was.');
    add('mk-oxy-' + s, s, 'oxy3', r[3], [[r[4], 'bh32']], 'Markovnikov, through the mercurinium ion: OH on the 3° carbon.');
    add('mk-bh3-' + s, s, 'bh32', r[4], [[r[3], 'oxy3']].concat(s === '1-methylcyclohexene' ? [['cis-2-methylcyclohexan-1-ol', null]] : []),
      s === '1-methylcyclohexene' ? 'Anti-Markovnikov and syn: B and H add to the same face, so the OH ends up trans to the CH₃.'
        : 'Anti-Markovnikov: boron goes to the less substituted CH, and the OH replaces it there.');
  });
  // 1-phenylpropene: both carbons are CH; the ring decides
  add('mk-h3o-1-phenylpropene', '1-phenylpropene', 'h3o', '1-phenylpropan-1-ol', [['1-phenylpropan-2-ol', 'bh32']], 'Markovnikov: the benzylic carbocation is the stable one, so the OH goes next to the ring.');
  add('mk-oxy-1-phenylpropene', '1-phenylpropene', 'oxy', '1-phenylpropan-1-ol', [['1-phenylpropan-2-ol', 'bh32']], 'Markovnikov: water opens the mercurinium ion at the benzylic carbon.');
  add('mk-hx-1-phenylpropene', '1-phenylpropene', 'hx', '(1-bromopropyl)benzene', [['(2-bromopropyl)benzene', 'roor', ROOR_INNER]], 'Markovnikov: Br⁻ lands on the benzylic carbocation.');
  add('mk-bh3-1-phenylpropene', '1-phenylpropene', 'bh32', '1-phenylpropan-2-ol', [['1-phenylpropan-1-ol', 'oxy']], 'Anti-Markovnikov: boron goes to C2, away from the ring, and the OH replaces it there.');

  /* 2. Terminal alkynes: HgSO₄ against R₂BH. */
  [ ['propyne', 'acetone', 'propanal'], ['but-1-yne', 'butanone', 'butanal'], ['pent-1-yne', 'pentan-2-one', 'pentanal'],
    ['hex-1-yne', 'hexan-2-one', 'hexanal'], ['phenylacetylene', 'acetophenone', 'phenylacetaldehyde']
  ].forEach(function(r){
    add('yn-hg-' + r[0], r[0], 'hg', r[1], [[r[2], 'r2bh']], 'Markovnikov: the enol has its OH on the inner carbon, so the C=O ends up there: a methyl ketone.');
    add('yn-bh-' + r[0], r[0], 'r2bh', r[2], [[r[1], 'hg']], 'Anti-Markovnikov: the bulky borane goes to the terminal carbon, so the enol tautomerizes to the aldehyde.');
  });

  /* 3. Alkynes to alkenes: cis against trans. */
  /* The third option is a real slip each time: H₂ on Pd/C goes on to the alkane, and "a mixture of both" is
     what a student who thinks the reduction unselective expects. */
  M['hexane'] = 'CH3CH2CH2CH2CH2CH3'; M['pentane'] = 'CH3CH2CH2CH2CH3'; M['octane'] = 'CH3CH2CH2CH2CH2CH2CH2CH3';
  [ ['but-2-yne', 'but-2-ene', 'butane'], ['pent-2-yne', 'pent-2-ene', 'pentane'], ['hex-3-yne', 'hex-3-ene', 'hexane'],
    ['hex-2-yne', 'hex-2-ene', 'hexane'], ['oct-4-yne', 'oct-4-ene', 'octane']
  ].forEach(function(r){
    var c = mol(r[1], 'cis'), t = mol(r[1], 'trans');
    c.name = 'cis-' + r[1]; t.name = 'trans-' + r[1];
    var both = { name: 'cis- and trans-' + r[1] + ', a mixture', f: M[r[1]], stereo: 'cis', f2: M[r[1]], stereo2: 'trans' };
    add('ct-lind-' + r[0], r[0], 'lind', c, [[t, 'na'], [r[2], 'h2yne']], 'Syn: both H are delivered from the catalyst surface, so the cis (Z) alkene. The poisoned catalyst stops there.');
    add('ct-na-' + r[0], r[0], 'na', t, [[c, 'lind'], [both, null, 'Neither reduction is a mixture: each is stereospecific. Na in NH₃ gives the trans alkene alone.']],
      'Trans (E): the vinyl anion sits with its two R groups apart before it is protonated.');
  });

  /* 4. Syn against anti on a ring: OsO₄, mCPBA then H₃O⁺, Br₂, H₂. */
  [ ['cyclohexene', 'cyclohexane-1,2-diol', '1,2-dibromocyclohexane'], ['cyclopentene', 'cyclopentane-1,2-diol', '1,2-dibromocyclopentane']
  ].forEach(function(r){
    add('sa-oso4-' + r[0], r[0], 'oso4', 'cis-' + r[1], [['trans-' + r[1], 'epox']], 'Syn: both oxygens come from the one osmate ester, on one face: the cis diol.');
    add('sa-epox-' + r[0], r[0], 'epox', 'trans-' + r[1], [['cis-' + r[1], 'oso4']], 'Anti: water opens the epoxide from the face opposite the O, so the two OH end up trans.');
    add('sa-br2-' + r[0], r[0], 'br2', 'trans-' + r[2], [['cis-' + r[2], null]], 'Anti: Br⁻ opens the bromonium ion from the other face, so the two Br end up trans.');
  });
  add('sa-oso4-1-methylcyclohexene', '1-methylcyclohexene', 'oso4', 'cis-1-methylcyclohexane-1,2-diol', [['trans-1-methylcyclohexane-1,2-diol', 'epox']], 'Syn: both OH on the same face.');
  add('sa-epox-1-methylcyclohexene', '1-methylcyclohexene', 'epox', 'trans-1-methylcyclohexane-1,2-diol', [['cis-1-methylcyclohexane-1,2-diol', 'oso4']], 'Anti: water attacks the 3° carbon from the face opposite the O, so the two OH end up trans.');
  [ ['1,2-dimethylcyclohexene', 'cis-1,2-dimethylcyclohexane', 'trans-1,2-dimethylcyclohexane'],
    ['1,2-dimethylcyclopentene', 'cis-1,2-dimethylcyclopentane', 'trans-1,2-dimethylcyclopentane'] ].forEach(function(r){
    add('sa-h2-' + r[0], r[0], 'h2', r[1], [[r[2], null]], 'Syn: both H come from the metal surface, so the two CH₃ are pushed to the same face: cis.');
  });

  /* 5. Syn against anti on a chain: meso against racemic. The name carries the stereochemistry (the builder
     draws no wedges on a chain). */
  function diol(base, kind){ return kind === 'meso' ? named('meso-' + base, 'the (R,S) diol: a mirror plane') : named('(±)-' + base + ', racemic', 'the (R,R) and (S,S) pair'); }
  var ONE = 'An achiral reagent on an achiral alkene makes both enantiomers in equal amounts, never one alone.';
  function single(base){ return named('(R,R)-' + base + ' only', 'one enantiomer'); }
  [ ['but-2-ene', 'butane-2,3-diol', '2,3-dibromobutane'], ['hex-3-ene', 'hexane-3,4-diol', '3,4-dibromohexane'] ].forEach(function(r){
    var cis = mol(r[0], 'cis'), trans = mol(r[0], 'trans'); cis.name = 'cis-' + r[0]; trans.name = 'trans-' + r[0];
    add('mr-oso4-cis-' + r[0], cis, 'oso4', diol(r[1], 'meso'), [[diol(r[1], 'rac'), 'epox'], [single(r[1]), null, ONE]], 'Syn on a cis alkene: both OH on one face, which is the meso diol.');
    add('mr-oso4-trans-' + r[0], trans, 'oso4', diol(r[1], 'rac'), [[diol(r[1], 'meso'), 'epox'], [single(r[1]), null, ONE]], 'Syn on a trans alkene: a pair of enantiomers, made in equal amounts (no chiral reagent): the racemate.');
    add('mr-epox-cis-' + r[0], cis, 'epox', diol(r[1], 'rac'), [[diol(r[1], 'meso'), 'oso4'], [single(r[1]), null, ONE]], 'Anti on a cis alkene: the racemic diol (water attacks either carbon equally).');
    add('mr-epox-trans-' + r[0], trans, 'epox', diol(r[1], 'meso'), [[diol(r[1], 'rac'), 'oso4'], [single(r[1]), null, ONE]], 'Anti on a trans alkene: the meso diol.');
    var dm = named('meso-' + r[2], 'the (R,S) dibromide'), dr = named('(±)-' + r[2] + ', racemic', 'the (R,R) and (S,S) pair'), d1 = named('(R,R)-' + r[2] + ' only', 'one enantiomer');
    add('mr-br2-cis-' + r[0], cis, 'br2', dr, [[dm, null], [d1, null, ONE]], 'Anti on a cis alkene: the racemic dibromide.');
    add('mr-br2-trans-' + r[0], trans, 'br2', dm, [[dr, null], [d1, null, ONE]], 'Anti on a trans alkene: the meso dibromide.');
  });

  /* 6. Sₙ2 against Sₙ1 at a stereocenter: inversion against racemization. */
  [ ['(R)-2-bromobutane', 'nan3', '2-azidobutane'], ['(R)-2-bromobutane', 'nacn', '2-methylbutanenitrile'], ['(R)-2-bromobutane', 'nai', '2-iodobutane'],
    ['(S)-2-bromobutane', 'nan3', '2-azidobutane'], ['(S)-2-bromobutane', 'nacn', '2-methylbutanenitrile'], ['(R)-2-bromopentane', 'nan3', '2-azidopentane']
  ].forEach(function(r){
    var from = r[0].charAt(1), to = from === 'R' ? 'S' : 'R';
    var s = named(r[0], r[0].replace(/^\([RS]\)-/, '') + ' with its stereocenter at C2');
    add('sn-' + r[1] + '-' + r[0], s, r[1], named('(' + to + ')-' + r[2], 'inverted at C2'),
      [[named('(' + from + ')-' + r[2], 'same configuration'), null, 'Keeping the configuration would need the nucleophile to come in from the front, which Sₙ2 never does.'],
       [named(r[2] + ', racemic', 'both configurations'), null, 'A racemate comes from a flat carbocation (Sₙ1). Sₙ2 makes none: one step, from the back.']],
      'Sₙ2: the nucleophile comes in from the back as the bromide leaves, so the carbon inverts (' + from + ' to ' + to + ': the new group ranks where Br did).');
  });
  [ ['(R)-3-bromo-3-methylhexane', '3-methylhexan-3-ol'], ['(S)-3-bromo-3-methylhexane', '3-methylhexan-3-ol'] ].forEach(function(r){
    var s = named(r[0], '3-bromo-3-methylhexane with its stereocenter at C3');
    add('sn1-' + r[0], s, 'h2o1', named(r[1] + ', racemic', 'both configurations'),
      [[named('(S)-' + r[1] + ' only', 'one configuration'), null, 'One configuration alone would need a backside attack (Sₙ2), and a 3° carbon is too crowded for one.'],
       [named('(R)-' + r[1] + ' only', 'one configuration'), null, 'One configuration alone would need a backside attack (Sₙ2), and a 3° carbon is too crowded for one.']],
      'Sₙ1: the bromide leaves first and the carbocation is flat, so water adds to either face: a racemate.');
  });

  /* 7. Zaitsev against Hofmann. */
  [ ['2-bromo-2-methylbutane', '2-methylbut-2-ene', '2-methylbut-1-ene'], ['2-bromo-2-methylpentane', '2-methylpent-2-ene', '2-methylpent-1-ene'],
    ['2-bromo-2,3-dimethylbutane', '2,3-dimethylbut-2-ene', '2,3-dimethylbut-1-ene'] ].forEach(function(r){
    add('zh-eto-' + r[0], r[0], 'eto', r[1], [[r[2], 'tbuo']], 'Zaitsev: ethoxide is small, so it takes the inner H and the more substituted alkene forms.');
    add('zh-tbuo-' + r[0], r[0], 'tbuo', r[2], [[r[1], 'eto']], 'Hofmann: tert-butoxide is too big to reach the inner H, so it takes one from the CH₃.');
  });
  add('zh-eto-2-bromobutane', '2-bromobutane', 'eto', 'but-2-ene', [['but-1-ene', 'tbuo', 'KOC(CH₃)₃ shifts the mixture toward it; on a 2° halide it is still a mixture, so it is no clean way to the terminal alkene.']], 'Zaitsev: the more substituted alkene.');
  [ ['butan-2-amine', 'but-1-ene', 'but-2-ene'], ['pentan-2-amine', 'pent-1-ene', 'pent-2-ene'], ['3-methylbutan-2-amine', '3-methylbut-1-ene', '2-methylbut-2-ene'] ].forEach(function(r){
    add('zh-hof-' + r[0], r[0], 'hof', r[1], [[r[2], null]], 'Hofmann: the trimethylammonium leaving group is huge, so the base takes an H from the CH₃ and the less substituted alkene forms.');
  });
  add('zh-e1-butan-2-ol', 'butan-2-ol', 'e1', 'but-2-ene', [['but-1-ene', null]], 'Zaitsev: E1 goes through the carbocation and loses the H that gives the more substituted alkene.');
  add('zh-e1-2-methylbutan-2-ol', '2-methylbutan-2-ol', 'e13', '2-methylbut-2-ene', [['2-methylbut-1-ene', null]], 'Zaitsev: the trisubstituted alkene.');
  add('zh-e1-2-methylcyclohexanol', '2-methylcyclohexan-1-ol', 'e1', '1-methylcyclohexene', [['3-methylcyclohexene', null]], 'Zaitsev: losing the H on the carbon with the CH₃ gives the trisubstituted alkene.');

  /* 8. Epoxide opening: the less or the more hindered carbon. */
  add('ep-grig-2-methyloxirane', '2-methyloxirane', 'egrig', 'butan-2-ol', [['2-methylpropan-1-ol', null]], 'Sₙ2 at the less hindered carbon: CH₃ goes on the CH₂, and the OH stays on the CH.');
  add('ep-grig-2,2-dimethyloxirane', '2,2-dimethyloxirane', 'egrig', '2-methylbutan-2-ol', [['2,2-dimethylpropan-1-ol', null]], 'Sₙ2 at the less hindered CH₂; the OH stays on the 3° carbon.');
  add('ep-lah-2-methyloxirane', '2-methyloxirane', 'elah', 'propan-2-ol', [['propan-1-ol', null]], 'H⁻ at the CH₂, so the OH stays on the CH: a 2° alcohol.');
  add('ep-lah-2,2-dimethyloxirane', '2,2-dimethyloxirane', 'elah', '2-methylpropan-2-ol', [['2-methylpropan-1-ol', null]], 'H⁻ at the CH₂, so the OH stays on the 3° carbon.');
  M['2-methoxy-2-methylpropan-1-ol'] = '(CH3)2C(OCH3)CH2OH'; M['1-methoxy-2-methylpropan-2-ol'] = '(CH3)2C(OH)CH2OCH3';
  add('ep-acid-2,2-dimethyloxirane', '2,2-dimethyloxirane', 'emeoh', '2-methoxy-2-methylpropan-1-ol', [['1-methoxy-2-methylpropan-2-ol', 'emeo']], 'In acid the bond to the 3° carbon is the weak one: CH₃OH attacks there.');
  add('ep-base-2,2-dimethyloxirane', '2,2-dimethyloxirane', 'emeo', '1-methoxy-2-methylpropan-2-ol', [['2-methoxy-2-methylpropan-1-ol', 'emeoh']], 'In base, plain Sₙ2: CH₃O⁻ attacks the CH₂.');

  /* 9. Radical bromination: the most substituted C–H, or the benzylic one. */
  add('rb-2-methylpropane', '2-methylpropane', 'brhv', '2-bromo-2-methylpropane', [['1-bromo-2-methylpropane', null]], 'Bromine is selective: it takes the 3° C–H, whose radical is the most stable.');
  add('rb-2-methylbutane', '2-methylbutane', 'brhv', '2-bromo-2-methylbutane', [['1-bromo-3-methylbutane', null]], 'Bromine takes the one 3° C–H.');
  add('rb-butane', 'butane', 'brhv2', '2-bromobutane', [['1-bromobutane', null]], 'Bromine takes a 2° C–H over a 1° one.');
  add('rb-ethylbenzene', 'ethylbenzene', 'nbs', '(1-bromoethyl)benzene', [['(2-bromoethyl)benzene', null], ['1-bromo-4-ethylbenzene', 'brfe']], 'Benzylic: the radical next to the ring is spread over it.');
  add('rb-propylbenzene', 'propylbenzene', 'nbs2', '(1-bromopropyl)benzene', [['(3-bromopropyl)benzene', null]], 'Benzylic: only the C–H next to the ring.');

  /* 10. On a ring: ortho/para against meta. */
  add('ar-no2-toluene', 'toluene', 'no2', pair('4-nitrotoluene (and 2-nitrotoluene)', '4-nitrotoluene', '2-nitrotoluene'), [['3-nitrotoluene', null]], 'CH₃ donates electrons: an ortho/para director. Para is the major product, ortho beside it.');
  add('ar-br-nitrobenzene', 'nitrobenzene', 'brfe', '1-bromo-3-nitrobenzene', [['1-bromo-4-nitrobenzene', null]], 'NO₂ pulls electrons out of the ring: a meta director.');
  add('ar-no2-bromobenzene', 'bromobenzene', 'no2', pair('1-bromo-4-nitrobenzene (and the 2-isomer)', '1-bromo-4-nitrobenzene', '1-bromo-2-nitrobenzene'), [['1-bromo-3-nitrobenzene', null]], 'A halogen deactivates the ring but still directs ortho/para: its lone pair holds the charge there.');
  add('ar-br-acetophenone', 'acetophenone', 'brfe', '3-bromoacetophenone', [['4-bromoacetophenone', null]], 'The C=O pulls electrons out of the ring: a meta director.');
  add('ar-br-anisole', 'anisole', 'brfe', pair('4-bromoanisole (and 2-bromoanisole)', '4-bromoanisole', '2-bromoanisole'), [['3-bromoanisole', null]], 'OCH₃ donates its lone pair into the ring: a strong ortho/para director, para the major.');
  add('ar-no2-benzoic', 'benzoic acid', 'no2', '3-nitrobenzoic acid', [['4-nitrobenzoic acid', null]], 'COOH pulls electrons out of the ring: a meta director.');
  add('ar-br-ethylbenzene', 'ethylbenzene', 'brfe', pair('1-bromo-4-ethylbenzene (and the 2-isomer)', '1-bromo-4-ethylbenzene', '1-bromo-2-ethylbenzene'), [['(1-bromoethyl)benzene', 'nbs']], 'With FeBr₃, bromine attacks the ring (ortho/para to the alkyl group), not the side chain.');

  window.OchemRoadmapWay = { items: W, RX: RX, mol: mol };

  /* ---- ROAD: the roads one skeleton cannot draw ---------------------------------------------------------- */
  function fm(fam, name){ return { fam: fam, name: name }; }
  var ETB = { g: 'ester', p: 'b2', name: 'ethyl butanoate', f: 'CH3CH2CH2COOCH2CH3' };
  var ROAD = {
    'rx1-cn': [{ s: fm('C4', '1-bromobutane'), w: 'NaCN', p: { name: 'pentanenitrile', f: 'CH3CH2CH2CH2CN' }, rc: 1 },
               { s: fm('C3', '1-bromopropane'), w: 'NaCN', p: { name: 'butanenitrile', f: 'CH3CH2CH2CN' }, rc: 1 }],
    'rx1-alkyne': [{ s: fm('C4', '1-bromobutane'), w: 'HC≡C⁻ Na⁺', p: { name: 'hex-1-yne', f: 'HC#CCH2CH2CH2CH3' }, rc: 2 }],
    'rx1-gilman': [{ s: fm('C4', '1-bromobutane'), w: '(CH₃)₂CuLi', p: { name: 'pentane', f: 'CH3CH2CH2CH2CH3' }, rc: 1 },
                   { s: fm('C3', '1-bromopropane'), w: '(CH₃)₂CuLi', p: { name: 'butane', f: 'CH3CH2CH2CH3' }, rc: 1 }],
    'rx1-ether': [{ s: fm('C4', '1-bromobutane'), w: 'CH₃O⁻ Na⁺', p: { name: '1-methoxybutane', f: 'CH3CH2CH2CH2OCH3' }, rc: 1 }],
    'grig-hcho.halide-1': [{ s: fm('C4', '1-bromobutane'), w: 'HCHO', p: { name: 'pentan-1-ol', f: 'HOCH2CH2CH2CH2CH3' }, rc: 1 },
                           { s: fm('C3', '1-bromopropane'), w: 'HCHO', p: { name: 'butan-1-ol', f: 'CH3CH2CH2CH2OH' }, rc: 1 }],
    'grig-hcho.halide-2': [{ s: fm('C4', '2-bromobutane'), w: 'HCHO', p: { name: '2-methylbutan-1-ol', f: 'HOCH2CH(CH3)CH2CH3' }, rc: 1 },
                           { s: fm('C3', '2-bromopropane'), w: 'HCHO', p: { name: '2-methylpropan-1-ol', f: '(CH3)2CHCH2OH' }, rc: 1 }],
    'grig-hcho.halide-3': [{ s: fm('iC4', '2-bromo-2-methylpropane (tert-butyl bromide)'), w: 'HCHO', p: { name: '2,2-dimethylpropan-1-ol', f: '(CH3)3CCH2OH' }, rc: 1 }],
    'grig-eo.halide-1': [{ s: fm('C4', '1-bromobutane'), w: 'ethylene oxide', p: { name: 'hexan-1-ol', f: 'HOCH2CH2CH2CH2CH2CH3' }, rc: 2 }],
    'grig-eo.halide-2': [{ s: fm('C4', '2-bromobutane'), w: 'ethylene oxide', p: { name: '3-methylpentan-1-ol', f: 'HOCH2CH2CH(CH3)CH2CH3' }, rc: 2 }],
    'grig-eo.halide-3': [{ s: fm('iC4', '2-bromo-2-methylpropane (tert-butyl bromide)'), w: 'ethylene oxide', p: { name: '3,3-dimethylbutan-1-ol', f: '(CH3)3CCH2CH2OH' }, rc: 2 }],
    'grig-co2.halide-1': [{ s: fm('C4', '1-bromobutane'), w: 'CO₂', p: { name: 'pentanoic acid', f: 'CH3CH2CH2CH2COOH' }, rc: 1 },
                          { s: fm('C3', '1-bromopropane'), w: 'CO₂', p: { name: 'butanoic acid', f: 'CH3CH2CH2COOH' }, rc: 1 }],
    'grig-co2.halide-2': [{ s: fm('C4', '2-bromobutane'), w: 'CO₂', p: { name: '2-methylbutanoic acid', f: 'CH3CH2CH(CH3)COOH' }, rc: 1 },
                          { s: fm('C3', '2-bromopropane'), w: 'CO₂', p: { name: '2-methylpropanoic acid', f: '(CH3)2CHCOOH' }, rc: 1 }],
    'grig-co2.halide-3': [{ s: fm('iC4', '2-bromo-2-methylpropane (tert-butyl bromide)'), w: 'CO₂', p: { name: '2,2-dimethylpropanoic acid', f: '(CH3)3CCOOH' }, rc: 1 }],
    'grig-rcho.halide-1': [{ s: fm('C4', '1-bromobutane'), w: 'CH₃CHO', p: { name: 'hexan-2-ol', f: 'CH3CH(OH)CH2CH2CH2CH3' }, rc: 2 }],
    'grig-rcho.halide-2': [{ s: fm('C4', '2-bromobutane'), w: 'CH₃CHO', p: { name: '3-methylpentan-2-ol', f: 'CH3CH(OH)CH(CH3)CH2CH3' }, rc: 2 }],
    'grig-rcho.halide-3': [{ s: fm('iC4', '2-bromo-2-methylpropane (tert-butyl bromide)'), w: 'CH₃CHO', p: { name: '3,3-dimethylbutan-2-ol', f: '(CH3)3CCH(OH)CH3' }, rc: 2 }],
    'grig-r2co.halide-1': [{ s: fm('C4', '1-bromobutane'), w: 'acetone', p: { name: '2-methylhexan-2-ol', f: '(CH3)2C(OH)CH2CH2CH2CH3' }, rc: 3 }],
    'grig-r2co.halide-2': [{ s: fm('C4', '2-bromobutane'), w: 'acetone', p: { name: '2,3-dimethylpentan-2-ol', f: '(CH3)2C(OH)CH(CH3)CH2CH3' }, rc: 3 }],
    'grig-r2co.halide-3': [{ s: fm('iC4', '2-bromo-2-methylpropane (tert-butyl bromide)'), w: 'acetone', p: { name: '2,3,3-trimethylbutan-2-ol', f: '(CH3)2C(OH)C(CH3)3' }, rc: 3 }],
    'ene-o3-ald': [{ s: fm('C4', 'but-2-ene'), p: { name: 'acetaldehyde (two molecules)', f: 'CH3CHO', two: true }, rc: 0 },
                   { s: fm('C4', 'but-1-ene'), p: { name: 'propanal and formaldehyde', f: 'CH3CH2CHO', f2: 'HCHO' }, rc: 0 }],
    'ene-o3-ket': [{ s: fm('iC4', '2-methylpropene'), p: { name: 'acetone and formaldehyde', f: 'CH3COCH3', f2: 'HCHO' }, rc: 0 }],
    'ene-o3-acid': [{ s: fm('C4', 'but-2-ene'), p: { name: 'acetic acid (two molecules)', f: 'CH3COOH', two: true }, rc: 0 }],
    'ene-ether': [{ s: fm('C4', 'but-1-ene'), w: 'CH₃OH', p: { name: '2-methoxybutane', f: 'CH3CH(OCH3)CH2CH3' }, rc: 1 }],
    'yne-alkylate': [{ s: fm('C4', 'but-1-yne'), w: 'CH₃CH₂Br', p: { name: 'hex-3-yne', f: 'CH3CH2C#CCH2CH3' }, rc: 2 },
                     { s: fm('C3', 'propyne'), w: 'CH₃CH₂Br', p: { name: 'pent-2-yne', f: 'CH3C#CCH2CH3' }, rc: 2 }],
    'oh-ether.alcohol-1': [{ s: fm('C4', 'butan-1-ol'), w: 'CH₃I', p: { name: '1-methoxybutane', f: 'CH3CH2CH2CH2OCH3' }, rc: 1 }],
    'oh-ether.alcohol-2': [{ s: fm('C4', 'butan-2-ol'), w: 'CH₃I', p: { name: '2-methoxybutane', f: 'CH3CH(OCH3)CH2CH3' }, rc: 1 }],
    'oh-ether.alcohol-3': [{ s: fm('iC4', '2-methylpropan-2-ol (tert-butyl alcohol)'), w: 'CH₃I', p: { name: '2-methoxy-2-methylpropane', f: 'CH3OC(CH3)3' }, rc: 1 }],
    'oh-ester.alcohol-1': [{ s: fm('C4', 'butan-1-ol'), w: 'CH₃COCl', p: { name: 'butyl acetate', f: 'CH3COOCH2CH2CH2CH3' }, rc: 2 }],
    'oh-ester.alcohol-2': [{ s: fm('C4', 'butan-2-ol'), w: 'CH₃COCl', p: { name: 'butan-2-yl acetate', f: 'CH3COOCH(CH3)CH2CH3' }, rc: 2 }],
    'oh3-ester': [{ s: fm('iC4', '2-methylpropan-2-ol (tert-butyl alcohol)'), w: 'CH₃COCl', p: { name: 'tert-butyl acetate', f: 'CH3COOC(CH3)3' }, rc: 2 }],
    'ether-cleave-1': [{ s: { g: 'ether', name: '1-methoxypropane', f: 'CH3CH2CH2OCH3' }, w: 'HI', p: { name: '1-iodopropane and iodomethane', f: 'CH3CH2CH2I', f2: 'CH3I' }, rc: 0 }],
    'ether-cleave-3': [{ s: { g: 'ether', name: '2-methoxy-2-methylpropane', f: 'CH3OC(CH3)3' }, w: 'HI', p: { name: '2-iodo-2-methylpropane and methanol', f: '(CH3)3CI', f2: 'CH3OH' }, rc: 0 }],
    'epox-grig-2': [{ s: fm('C4', '2,3-dimethyloxirane'), w: 'CH₃MgBr', p: { name: '3-methylbutan-2-ol', f: '(CH3)2CHCH(OH)CH3' }, rc: 1 },
                    { s: fm('C3', '2-methyloxirane'), w: 'CH₃MgBr', p: { name: 'butan-2-ol', f: 'CH3CH(OH)CH2CH3' }, rc: 1 }],
    'epox-grig-3': [{ s: fm('iC4', '2,2-dimethyloxirane'), w: 'CH₃MgBr', p: { name: '2-methylbutan-2-ol', f: 'CH3C(OH)(CH3)CH2CH3' }, rc: 1 }],
    'ald-grig': [{ s: fm('C4', 'butanal'), w: 'CH₃CH₂MgBr', p: { name: 'hexan-3-ol', f: 'CH3CH2CH(OH)CH2CH2CH3' }, rc: 2 },
                 { s: fm('C3', 'propanal'), w: 'CH₃MgBr', p: { name: 'butan-2-ol', f: 'CH3CH(OH)CH2CH3' }, rc: 1 }],
    'ald-wittig': [{ s: fm('C4', 'butanal'), w: 'Ph₃P=CH₂', p: { name: 'pent-1-ene', f: 'CH2=CHCH2CH2CH3' }, rc: 1 },
                   { s: fm('C3', 'propanal'), w: 'Ph₃P=CH₂', p: { name: 'but-1-ene', f: 'CH2=CHCH2CH3' }, rc: 1 }],
    'ket-grig': [{ s: fm('C4', 'butanone'), w: 'CH₃MgBr', p: { name: '2-methylbutan-2-ol', f: 'CH3C(OH)(CH3)CH2CH3' }, rc: 1 },
                 { s: fm('C3', 'acetone (propanone)'), w: 'CH₃MgBr', p: { name: '2-methylpropan-2-ol (tert-butyl alcohol)', f: '(CH3)3COH' }, rc: 1 }],
    'ket-wittig': [{ s: fm('C4', 'butanone'), w: 'Ph₃P=CH₂', p: { name: '2-methylbut-1-ene', f: 'CH2=C(CH3)CH2CH3' }, rc: 1 },
                   { s: fm('C3', 'acetone (propanone)'), w: 'Ph₃P=CH₂', p: { name: '2-methylpropene', f: '(CH3)2C=CH2' }, rc: 1 }],
    'ket-bv': [{ s: fm('C4', 'butanone'), p: { name: 'ethyl acetate', f: 'CH3COOCH2CH3' }, rc: 0 }],
    'ket-haloform': [{ s: fm('C4', 'butanone'), w: 'I₂', p: { name: 'propanoic acid', f: 'CH3CH2COOH' }, by: 'and CHI₃ (iodoform)', rc: 0, lost: 1 }],
    'acl-gilman': [{ s: fm('C4', 'butanoyl chloride'), w: '(CH₃)₂CuLi', p: { name: 'pentan-2-one', f: 'CH3COCH2CH2CH3' }, rc: 1 },
                   { s: fm('C3', 'propanoyl chloride'), w: '(CH₃)₂CuLi', p: { name: 'butanone', f: 'CH3COCH2CH3' }, rc: 1 }],
    'acl-grig': [{ s: fm('C4', 'butanoyl chloride'), w: 'CH₃MgBr', p: { name: '2-methylpentan-2-ol', f: '(CH3)2C(OH)CH2CH2CH3' }, rc: 2 }],
    'acl-fc': [{ s: fm('C4', 'butanoyl chloride'), w: 'benzene', p: { name: '1-phenylbutan-1-one', f: { n: 6, aromatic: true, subs: { 0: 'COCH2CH2CH3' } } }, rc: 6 }],
    // the families name an ester only as "a butanoate ester", so the ester roads are drawn on ethyl butanoate
    'acid-fischer': [{ s: fm('C4', 'butanoic acid'), w: 'CH₃CH₂OH', p: { name: 'ethyl butanoate', f: 'CH3CH2CH2COOCH2CH3' }, by: 'and water', rc: 2 }],
    'acl-ester': [{ s: fm('C4', 'butanoyl chloride'), w: 'CH₃CH₂OH', p: { name: 'ethyl butanoate', f: 'CH3CH2CH2COOCH2CH3' }, rc: 2 }],
    'est-hydrolysis': [{ s: ETB, p: { name: 'butanoic acid', f: 'CH3CH2CH2COOH' }, by: 'and ethanol', rc: 0, lost: 2 }],
    'est-lah': [{ s: ETB, p: { name: 'butan-1-ol', f: 'CH3CH2CH2CH2OH' }, by: 'and ethanol', rc: 0, lost: 2 }],
    'est-dibal': [{ s: ETB, p: { name: 'butanal', f: 'CH3CH2CH2CHO' }, by: 'and ethanol', rc: 0, lost: 2 }],
    'est-amide': [{ s: ETB, w: 'NH₃', p: { name: 'butanamide', f: 'CH3CH2CH2CONH2' }, by: 'and ethanol', rc: 0, lost: 2 }],
    // bromobenzene has no nitro group, so SNAr is drawn where it works
    'arx-snar': [{ s: { g: 'aryl-halide', p: 'ewg', name: '1-bromo-4-nitrobenzene', f: { n: 6, aromatic: true, subs: { 0: 'NO2', 3: 'Br' } } },
      p: { name: '4-nitrophenol', f: { n: 6, aromatic: true, subs: { 0: 'NO2', 3: 'OH' } } }, rc: 0 }],
    'est-grig': [{ s: ETB, w: 'CH₃MgBr', p: { name: '2-methylpentan-2-ol', f: '(CH3)2C(OH)CH2CH2CH3' }, by: 'and ethanol', rc: 2, lost: 2 }],
    'nit-grig': [{ s: fm('C4', 'butanenitrile'), w: 'CH₃MgBr', p: { name: 'pentan-2-one', f: 'CH3COCH2CH2CH3' }, rc: 1 },
                 { s: fm('C3', 'propanenitrile'), w: 'CH₃MgBr', p: { name: 'butanone', f: 'CH3COCH2CH3' }, rc: 1 }],
    'amd-hofmann': [{ s: fm('C4', 'butanamide'), p: { name: 'propan-1-amine', f: 'CH3CH2CH2NH2' }, by: 'and CO₂', rc: 0, lost: 1 }],
    'amn-acyl': [{ s: fm('C4', 'butan-1-amine'), w: 'CH₃COCl', p: { name: 'N-butylacetamide', f: 'CH3CONHCH2CH2CH2CH3' }, rc: 2 },
                 { s: fm('C3', 'propan-1-amine'), w: 'CH₃COCl', p: { name: 'N-propylacetamide', f: 'CH3CONHCH2CH2CH3' }, rc: 2 }],
    'ar-fc-alkyl': [{ s: fm('benz', 'benzene'), w: 'CH₃CH₂Cl', p: { name: 'ethylbenzene', f: { n: 6, aromatic: true, subs: { 0: 'CH2CH3' } } }, rc: 2 }],
    'ar-fc-acyl': [{ s: fm('benz', 'benzene'), w: 'CH₃CH₂COCl', p: { name: 'propiophenone (1-phenylpropan-1-one)', f: { n: 6, aromatic: true, subs: { 0: 'COCH2CH3' } } }, rc: 3 },
                   { s: fm('benz', 'benzene'), w: 'CH₃COCl', p: { name: 'acetophenone', f: 'acetophenone' }, rc: 2 }],
    /* The Birch product is on no skeleton of its own, so the one road out of it is written here too (the first
       entry is the one Explore draws for this road). */
    'ene-h2': [{ s: fm('C4', 'but-2-ene'), p: { name: 'butane', f: 'CH3CH2CH2CH3' }, rc: 0 },
               { s: { g: 'alkene', p: 'ring', name: 'cyclohexa-1,4-diene', f: { n: 6, unsat: [[0, 1], [3, 4]] } },
                 p: { name: 'cyclohexane', f: { n: 6 } }, rc: 0 }],
    'ar-birch': [{ s: fm('benz', 'benzene'), p: { name: 'cyclohexa-1,4-diene', f: { n: 6, unsat: [[0, 1], [3, 4]] } }, rc: 0 }],
    'ark-haloform': [{ s: fm('PhEt', 'acetophenone'), w: 'I₂', p: { name: 'benzoic acid', f: 'benzoic acid' }, by: 'and CHI₃ (iodoform)', rc: 0, lost: 1 }],
    'alkb-oxidize': [{ s: fm('PhEt', 'ethylbenzene'), p: { name: 'benzoic acid', f: 'benzoic acid' }, by: 'the rest of the chain leaves as CO₂', rc: 0, lost: 1 }],
    'anl-acyl': [{ s: fm('benz', 'aniline'), w: 'CH₃COCl', p: { name: 'acetanilide', f: { n: 6, aromatic: true, subs: { 0: 'NHCOCH3' } } }, rc: 2 }],
    'dz-cn': [{ s: fm('benz', 'benzenediazonium chloride'), p: { name: 'benzonitrile', f: { n: 6, aromatic: true, subs: { 0: 'C#N' } } }, rc: 1 }],
    'arx-grig': [{ s: fm('benz', 'bromobenzene'), p: { name: 'benzoic acid', f: 'benzoic acid' }, rc: 1 }],
    'phl-ether': [{ s: fm('benz', 'phenol'), w: 'CH₃I', p: { name: 'anisole', f: 'anisole' }, rc: 1 }]
  };
  window.OchemRoadmapRoads = ROAD;
})();
