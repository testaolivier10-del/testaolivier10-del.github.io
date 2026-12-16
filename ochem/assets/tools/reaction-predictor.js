/* Reaction Predictor, tools v2 (docs/tools-v2-reaction-predictor-brief.md; standard docs/tools-v2-standard.md).

   The idea: the substrate, the reagent and the conditions decide whether a flask goes SN1, SN2, E1 or E2, and the
   picture shows it happen. Explore: pick a substrate and a reagent (and, quietly, the solvent and heat) and the
   reagent at once does to the molecule what it really does there: attacks the back of the carbon as bromide leaves
   (SN2, the three groups flip like an umbrella), takes a beta hydrogen as the double bond forms (E2), waits while
   bromide leaves on its own and the carbon goes flat and positive (SN1 and E1), or bounces off a carbon it cannot
   reach. The products land in a tray under the molecule with their rough shares, and the cause line says which
   factors decided it. Test yourself: "Call the path" (the old Predict first) and Check yourself.

   The reasoning is the old tool's decision procedure (predict, mixture), unchanged in its rules except for three
   accuracy fixes logged in the brief (a strong base on a secondary carbon is about 80% E2, more in an aprotic
   solvent, not less; solvolysis at room temperature is about 80% substitution). Products are drawn from the same
   condensed formulas as before, by mol-builder.js. The 3D sketch of the molecule (positions, the umbrella flip, the
   flat carbocation) is a sketch: not to scale, and "?" says so. */
(function(){
  var root = document.getElementById('rpRoot');
  if(!root) return;
  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c];
    });
  }

  /* ---- The three things you choose ------------------------------------- */

  /* Depth (owner 2026-12-16, docs/tools-v2-builder-brief.md "Depth, not just breadth"): a student practising one path
     gets a new flask every time. So a substrate is a skeleton (the carbon framework and the carbon that reacts) times a
     leaving group (Cl, Br, I, OTs; a tertiary skeleton takes no tosylate, which is not a reagent anyone makes), and
     the reagents, solvents and heat multiply that. Every field of a skeleton is written for any leaving group: {L} in
     a formula is the leaving group, {X} the group the reagent puts in its place.

     `sub` is the substitution product, `zaitsev` the more substituted alkene, `hofmann` the less substituted one a
     bulky base is forced to make (the same when only one alkene can form, null when there is no beta hydrogen).
     `shift` (two skeletons): under SN1 or E1 the secondary cation rearranges first (a 1,2-hydride or 1,2-methyl
     shift to a tertiary cation), and these are the products of the cation it becomes. Sources: docs/tools-v2-reaction-
     predictor-brief.md, "Depth". */
  var LGS = {
    Br:  { id: 'Br', key: '', x: 'bromo', w: 'bromide', ion: 'Br⁻', el: 'Br', bl: 1.22,
      say: 'Bromide is a good leaving group: a weak base that holds the negative charge well.' },
    Cl:  { id: 'Cl', key: 'cl', x: 'chloro', w: 'chloride', ion: 'Cl⁻', el: 'Cl', bl: 1.12,
      say: 'Chloride is a fair leaving group: the reaction is slower than with the bromide, but the path is the same.' },
    I:   { id: 'I', key: 'i', x: 'iodo', w: 'iodide', ion: 'I⁻', el: 'I', bl: 1.36,
      say: 'Iodide is the best of the halide leaving groups (the weakest base of them), so this one reacts fastest; the path is the same.' },
    OTs: { id: 'OTs', key: 'ots', x: null, w: 'tosylate', ion: 'TsO⁻', el: 'O', bl: 0.95,
      say: 'Tosylate (OTs, made from the alcohol) is an excellent leaving group, about as good as iodide: its negative charge is shared by three oxygens.' }
  };
  var SKELETONS = [
    { id: 'mebr', cls: 'methyl', n: '{x}methane', ts: 'methyl tosylate', f: 'CH₃{L}', sub: 'CH₃–{X}', zaitsev: null, hofmann: null,
      note: 'No beta hydrogen anywhere, so elimination is not on the table at all. Whatever happens here is substitution or nothing.' },
    { id: 'etbr', cls: '1', n: '{x}ethane', ts: 'ethyl tosylate', f: 'CH₃CH₂{L}', sub: 'CH₃CH₂–{X}', zaitsev: 'CH₂=CH₂', hofmann: 'CH₂=CH₂',
      note: 'Primary and wide open from the back. A primary carbocation will not form, so this is an SN2 substrate unless the base is too bulky to reach the carbon.' },
    { id: 'prbr', cls: '1', n: '1-{x}propane', ts: 'propyl tosylate', f: 'CH₃CH₂CH₂{L}', sub: 'CH₃CH₂CH₂–{X}', zaitsev: 'CH₃CH=CH₂', hofmann: 'CH₃CH=CH₂',
      note: 'An unhindered primary carbon. Wide open from the back, and a primary carbocation is far too unstable to form, so the ionizing pathways are effectively shut.' },
    { id: 'bubr1', cls: '1', n: '1-{x}butane', ts: 'butyl tosylate', f: 'CH₃CH₂CH₂CH₂{L}', sub: 'CH₃CH₂CH₂CH₂–{X}', zaitsev: 'CH₃CH₂CH=CH₂', hofmann: 'CH₃CH₂CH=CH₂',
      note: 'Primary and unhindered: the chain is long, but it points away from the carbon that reacts, so the back side stays open.' },
    { id: 'neopentyl', cls: '1-hindered', n: 'neopentyl {w}', ts: 'neopentyl tosylate', f: '(CH₃)₃CCH₂{L}', sub: '(CH₃)₃CCH₂–{X}', zaitsev: null, hofmann: null,
      note: 'Primary by the carbon count and very slow in practice. The quaternary carbon next door blocks backside attack, and there is no beta hydrogen on it to eliminate either. Forced to ionize, it rearranges. The textbook case of a substrate whose classification misleads you.' },
    { id: 'allylbr', cls: 'allylic', n: 'allyl {w}', ts: 'allyl tosylate', f: 'CH₂=CHCH₂{L}', sub: 'CH₂=CHCH₂–{X}', zaitsev: null, hofmann: null,
      note: 'Primary and allylic: open to backside attack, and it also ionizes easily, because the double bond shares the positive charge over two carbons (both ends give the same product here). The only beta hydrogen is on the double bond, so elimination is not on offer.' },
    { id: 'bnbr', cls: 'benzylic', n: 'benzyl {w}', ts: 'benzyl tosylate', f: 'C₆H₅CH₂{L}', sub: 'C₆H₅CH₂–{X}', zaitsev: null, hofmann: null,
      note: 'Primary by the carbon count but it ionizes readily, because the cation is delocalized into the ring. Unusually, both substitution mechanisms are genuinely open to it, and with no beta hydrogen on the ring side, elimination is not.' },
    { id: 'iprbr', cls: '2', n: '2-{x}propane', ts: 'isopropyl tosylate', f: '(CH₃)₂CH{L}', sub: '(CH₃)₂CH–{X}', zaitsev: 'CH₃CH=CH₂', hofmann: 'CH₃CH=CH₂',
      note: 'Secondary, the case where the reagent decides: every path is open. Both beta carbons are methyls, so only one alkene (propene) can form.' },
    { id: 'bubr2', cls: '2', n: '2-{x}butane', ts: 'sec-butyl tosylate', f: 'CH₃CH{L}CH₂CH₃', sub: 'CH₃CH({X})CH₂CH₃', zaitsev: '(E)-CH₃CH=CHCH₃', hofmann: 'CH₂=CHCH₂CH₃',
      zaitsevEZ: '(E)-But-2-ene is the major alkene, with less of the (Z) isomer: the conformer that puts the two methyls on opposite sides is lower in energy, so more of the elimination goes through it.',
      note: 'Secondary, which is the genuinely ambiguous case: every mechanism is available to it and the reagent and solvent decide. Two different alkenes are possible, so the base you pick also decides which one.' },
    { id: 'pentbr2', cls: '2', n: '2-{x}pentane', ts: 'pentan-2-yl tosylate', f: 'CH₃CH{L}CH₂CH₂CH₃', sub: 'CH₃CH({X})CH₂CH₂CH₃', zaitsev: '(E)-CH₃CH=CHCH₂CH₃', hofmann: 'CH₂=CHCH₂CH₂CH₃',
      zaitsevEZ: '(E)-Pent-2-ene is the major alkene, with less of the (Z) isomer, for the same reason as with 2-bromobutane: the anti conformer that puts the two chains on opposite sides is lower in energy.',
      note: 'Secondary with two different beta carbons: a small base makes the inner, more substituted pent-2-ene, a bulky base the outer pent-1-ene.' },
    { id: 'pentbr3', cls: '2', n: '3-{x}pentane', ts: 'pentan-3-yl tosylate', f: 'CH₃CH₂CH{L}CH₂CH₃', sub: '(CH₃CH₂)₂CH–{X}', zaitsev: '(E)-CH₃CH=CHCH₂CH₃', hofmann: '(E)-CH₃CH=CHCH₂CH₃',
      zaitsevEZ: '(E)-Pent-2-ene is the major alkene, with less of the (Z) isomer.',
      note: 'Secondary, and its two beta carbons are the same (an ethyl on each side), so whichever side the base takes from it makes the same alkene, pent-2-ene.' },
    { id: 'cyhexbr', cls: '2', n: '{x}cyclohexane', ts: 'cyclohexyl tosylate', f: 'C₆H₁₁{L}', sub: 'C₆H₁₁–{X}', zaitsev: 'cyclohexene', hofmann: 'cyclohexene', ring: 6,
      note: 'Secondary, and every beta position is equivalent, so there is only one alkene to make. That removes the Zaitsev or Hofmann question and leaves the substitution versus elimination one on its own.' },
    { id: 'cypbr', cls: '2', n: '{x}cyclopentane', ts: 'cyclopentyl tosylate', f: 'C₅H₉{L}', sub: 'C₅H₉–{X}', zaitsev: 'cyclopentene', hofmann: 'cyclopentene', ring: 5,
      note: 'Secondary, on a five-membered ring. Both beta carbons are ring CH₂ groups, so only one alkene (cyclopentene) can form.' },
    { id: 'phetbr', cls: '2', n: '(1-{x}ethyl)benzene', ts: '1-phenylethyl tosylate', f: 'C₆H₅CH{L}CH₃', sub: 'C₆H₅CH({X})CH₃', zaitsev: 'C₆H₅CH=CH₂', hofmann: 'C₆H₅CH=CH₂',
      note: 'Secondary and benzylic. The ring spreads out a positive charge, so with a weak nucleophile it ionizes readily; a strong base takes a methyl hydrogen and gives styrene, an alkene conjugated with the ring.' },
    { id: 'cyhexenbr', cls: '2', allylic: true, n: '3-{x}cyclohexene', ts: 'cyclohex-2-en-1-yl tosylate', f: 'C₆H₉{L} (on C3 of cyclohexene)', sub: 'C₆H₉–{X} (on C3 of cyclohexene)', zaitsev: 'cyclohexa-1,3-diene', hofmann: 'cyclohexa-1,3-diene', ring: 6,
      note: 'Secondary and allylic: its cation is shared by two carbons, and because the ring is symmetric both ends give the same product. Only the ring CH₂ next to it has a hydrogen a base can take, which gives a conjugated diene.' },
    { id: 'imbbr', cls: '2', n: '2-{x}-3-methylbutane', ts: '3-methylbutan-2-yl tosylate', f: 'CH₃CH{L}CH(CH₃)₂', sub: 'CH₃CH({X})CH(CH₃)₂', zaitsev: '(CH₃)₂C=CHCH₃', hofmann: 'CH₂=CHCH(CH₃)₂',
      shift: { kind: 'H', sub: '(CH₃)₂C({X})CH₂CH₃', z: '(CH₃)₂C=CHCH₃', from: 'secondary', to: 'tertiary' },
      note: 'Secondary, with a tertiary carbon next door. Under SN1 or E1 conditions its secondary cation does not wait: a hydrogen moves over with its bonding pair (a 1,2-hydride shift) to give a tertiary cation, and the products come from that one.' },
    { id: 'tbmebr', cls: '2', slowSN2: true, n: '3-{x}-2,2-dimethylbutane', ts: '3,3-dimethylbutan-2-yl tosylate', f: 'CH₃CH{L}C(CH₃)₃', sub: 'CH₃CH({X})C(CH₃)₃', zaitsev: 'CH₂=CHC(CH₃)₃', hofmann: 'CH₂=CHC(CH₃)₃',
      shift: { kind: 'CH3', sub: '(CH₃)₂C({X})CH(CH₃)₂', z: '(CH₃)₂C=C(CH₃)₂', from: 'secondary', to: 'tertiary' },
      note: 'Secondary, but the tert-butyl group next door crowds the back of the carbon, so SN2 is very slow (it behaves like neopentyl). Under SN1 or E1 conditions a methyl moves over with its bonding pair (a 1,2-methyl shift) to give a tertiary cation, and the products are rearranged. A strong base can only take a hydrogen from the methyl side, so E2 gives one alkene.' },
    { id: 'tbubr', cls: '3', n: 'tert-butyl {w}', f: '(CH₃)₃C{L}', sub: '(CH₃)₃C–{X}', zaitsev: '(CH₃)₂C=CH₂', hofmann: '(CH₃)₂C=CH₂',
      note: 'Tertiary. Backside attack is physically blocked, and the carbocation it makes on ionizing is about as stable as a simple one gets. All nine beta hydrogens are equivalent, so again only one alkene.' },
    { id: 'mebubr', cls: '3', n: '2-{x}-2-methylbutane', f: 'CH₃C{L}(CH₃)CH₂CH₃', sub: '(CH₃)₂C({X})CH₂CH₃', zaitsev: '(CH₃)₂C=CHCH₃', hofmann: 'CH₂=C(CH₃)CH₂CH₃',
      note: 'Tertiary with two different beta positions, which makes it the substrate that separates a small base from a bulky one: they give different alkenes.' },
    { id: 'mepentbr', cls: '3', n: '3-{x}-3-methylpentane', f: 'CH₃CH₂C{L}(CH₃)CH₂CH₃', sub: '(CH₃CH₂)₂C({X})CH₃', zaitsev: 'CH₃CH=C(CH₃)CH₂CH₃', hofmann: 'CH₂=C(CH₂CH₃)₂',
      zaitsevEZ: '3-Methylpent-2-ene forms as (E) and (Z) isomers, both trisubstituted; the tray draws one of them.',
      note: 'Tertiary, with ethyl and methyl beta carbons. A small base takes an inner CH₂ hydrogen (3-methylpent-2-ene, trisubstituted); a bulky base takes a methyl hydrogen (2-ethylbut-1-ene).' },
    { id: 'mecyhexbr', cls: '3', n: '1-{x}-1-methylcyclohexane', f: 'CH₃C₆H₁₀{L}', sub: 'CH₃C₆H₁₀–{X}', zaitsev: '1-methylcyclohexene', hofmann: 'methylenecyclohexane', ring: 6, me: true,
      note: 'Tertiary on a ring. No SN2. A small base takes a ring hydrogen and gives the more substituted 1-methylcyclohexene; a bulky base takes a methyl hydrogen and gives methylenecyclohexane.' },
    { id: 'mecypbr', cls: '3', n: '1-{x}-1-methylcyclopentane', f: 'CH₃C₅H₈{L}', sub: 'CH₃C₅H₈–{X}', zaitsev: '1-methylcyclopentene', hofmann: 'methylenecyclopentane', ring: 5, me: true,
      note: 'Tertiary on a five-membered ring. No SN2. A small base gives 1-methylcyclopentene; a bulky base takes a methyl hydrogen and gives methylenecyclopentane.' },
    { id: 'cumbr', cls: '3', benzylic: true, n: '2-{x}-2-phenylpropane', f: 'C₆H₅C{L}(CH₃)₂', sub: 'C₆H₅C({X})(CH₃)₂', zaitsev: 'C₆H₅C(CH₃)=CH₂', hofmann: 'C₆H₅C(CH₃)=CH₂',
      note: 'Tertiary and benzylic: its cation is tertiary and shared with the ring, so with a weak nucleophile it ionizes fast. No SN2 at a tertiary carbon. Both beta carbons are methyls, so a base gives one alkene, conjugated with the ring.' }
  ];
  /* The skeletons in Explore's picker, grouped by what decides them. */
  var SGROUPS = [
    { label: 'Methyl and primary', ids: ['mebr', 'etbr', 'prbr', 'bubr1', 'neopentyl'] },
    { label: 'Secondary', ids: ['iprbr', 'bubr2', 'pentbr2', 'pentbr3', 'cyhexbr', 'cypbr'] },
    { label: 'Secondary, can rearrange', ids: ['imbbr', 'tbmebr'] },
    { label: 'Tertiary', ids: ['tbubr', 'mebubr', 'mepentbr', 'mecyhexbr', 'mecypbr'] },
    { label: 'Benzylic and allylic', ids: ['bnbr', 'phetbr', 'cumbr', 'allylbr', 'cyhexenbr'] }
  ];
  function lgsOf(sk){ return sk.cls === '3' ? ['Br', 'Cl', 'I'] : ['Br', 'Cl', 'I', 'OTs']; }
  function makeSub(sk, lgId){
    var L = LGS[lgId], o = {};
    Object.keys(sk).forEach(function(k){ o[k] = sk[k]; });
    o.sk = sk.id; o.lg = lgId; o.id = sk.id + (L.key ? '.' + L.key : '');
    o.name = lgId === 'OTs' ? sk.ts : sk.n.replace('{x}', L.x).replace('{w}', L.w);
    o.formula = sk.f.replace('{L}', lgId);
    return o;
  }
  var SUBSTRATES = [];
  SKELETONS.forEach(function(sk){ lgsOf(sk).forEach(function(lg){ SUBSTRATES.push(makeSub(sk, lg)); }); });
  var SUB_BY = {};
  SUBSTRATES.forEach(function(s){ SUB_BY[s.id] = s; });
  function findSub(id){ return SUB_BY[id] || null; }

  /* nu and base are 0–4 scales: how good this species is at attacking carbon,
     and how good it is at taking a proton. They are not the same number, and
     the cases where they diverge — cyanide, azide, iodide, tert-butoxide —
     are exactly the ones that decide these problems. `protic: 'gone'`: a base
     so strong that a protic solvent protonates it before it meets the substrate. */
  var REAGENTS = [
    { id:'oh',   name:'NaOH',        x:'OH',  nu:3, base:3, bulky:false, kind:'Strong base, strong nucleophile' },
    { id:'oet',  name:'NaOEt',       x:'OEt', nu:3, base:3, bulky:false, kind:'Strong base, strong nucleophile' },
    { id:'ome',  name:'NaOMe',       x:'OMe', nu:3, base:3, bulky:false, kind:'Strong base, strong nucleophile' },
    { id:'acet', name:'NaC≡CH',      x:'C≡CH', nu:3, base:3, bulky:false, protic:'gone', kind:'Strong base, strong nucleophile (an acetylide)' },
    { id:'otbu', name:'KOtBu',       x:'OtBu',nu:1, base:3, bulky:true, hofmann:true, kind:'Strong base, bulky, poor nucleophile' },
    { id:'dbu',  name:'DBU',         x:null,  nu:0, base:3, bulky:true,  kind:'Strong base, not a nucleophile at all' },
    { id:'sh',   name:'NaSH',        x:'SH',  nu:4, base:1, bulky:false, kind:'Excellent nucleophile, weak base' },
    { id:'sme',  name:'NaSCH₃',      x:'SCH₃', nu:4, base:1, bulky:false, kind:'Excellent nucleophile, weak base' },
    { id:'cn',   name:'NaCN',        x:'CN',  nu:3, base:1, bulky:false, kind:'Strong nucleophile, weak base' },
    { id:'n3',   name:'NaN₃',        x:'N₃',  nu:3, base:0, bulky:false, kind:'Strong nucleophile, essentially non-basic' },
    { id:'i',    name:'NaI',         x:'I',   nu:3, base:0, bulky:false, kind:'Strong nucleophile, non-basic' },
    { id:'nh3',  name:'NH₃',         x:'NH₂', nu:2, base:1, bulky:false, kind:'Moderate nucleophile, weak base' },
    { id:'oac',  name:'NaOAc',       x:'OAc', nu:2, base:1, bulky:false, kind:'Moderate nucleophile, weak base (acetate)' },
    { id:'h2o',  name:'H₂O',         x:'OH',  nu:1, base:0, bulky:false, kind:'Weak nucleophile, weak base (solvolysis)' },
    { id:'meoh', name:'MeOH',        x:'OMe', nu:1, base:0, bulky:false, kind:'Weak nucleophile, weak base (solvolysis)' },
    { id:'etoh', name:'EtOH',        x:'OEt', nu:1, base:0, bulky:false, kind:'Weak nucleophile, weak base (solvolysis)' },
    { id:'acoh', name:'AcOH',        x:'OAc', nu:1, base:0, bulky:false, kind:'Weak nucleophile, weak base (solvolysis in acetic acid)' }
  ];

  var SOLVENTS = [
    { id:'protic',  name:'Polar protic', example:'EtOH, H₂O',
      note:'Hydrogen-bond donors. They cage an anionic nucleophile in a shell of solvent and slow it down, and they stabilize the ions a carbocation pathway has to make.' },
    { id:'aprotic', name:'Polar aprotic', example:'DMSO, DMF, acetone',
      note:'Polar enough to dissolve the salt, but with no O–H or N–H to donate. The cation gets solvated and the anion is left bare and furious, which is why SN2 rates jump by orders of magnitude here.' }
  ];

  var state = {
    sub: findSub('bubr2'),
    rgt: REAGENTS[1],
    solvent: SOLVENTS[0],
    heat: false,
    guess: null,
    revealed: false,
    /* Predict first is the landing (audit 2026-10: Explore showed the answer
       on load). ?mode=explore opens Explore. */
    mode: 'predict',
    score: { right:0, total:0 }
  };

  /* ---- The decision ----------------------------------------------------- */

  /* Returns { major, minor, product, reasons[] }. Every branch is a rule a
     course actually teaches, and each one records what it argued so the
     verdict can be shown as an argument rather than an answer. */
  function predict(s){
    var sub = s.sub, r = s.rgt, solv = s.solvent, heat = s.heat;
    var reasons = [];
    var out = { major:null, minor:null, product:null, alkene:null, blocked:{} };

    /* `votes` is the same argument as `leans`, as weights on the four
       pathways (1 = argues for it, 0.5 = "mildly" or split, 0.25 =
       "slightly"), so the meter can draw what each factor says without a
       second rule set. `out.blocked` records a pathway the substrate rules
       out entirely, with the reason. */
    function say(factor, leans, text, votes){ reasons.push({ factor:factor, leans:leans, text:text, votes:votes || {} }); }
    function block(path, why){ if(!out.blocked[path]) out.blocked[path] = why; }

    var strongBase = r.base >= 3;
    var goodNu = r.nu >= 3;
    var weakBoth = r.nu <= 1 && r.base <= 1;
    var canEliminate = !!sub.zaitsev;

    /* --- substrate --- */
    if(sub.cls === 'methyl'){
      say('Substrate', 'SN2',
        'A methyl carbon: nothing is in the way of a backside attack, and there is no beta hydrogen, so elimination cannot happen no matter what you add.', { SN2:1 });
      block('SN1', 'A methyl cation is far too unstable to form.');
      block('E1', 'No carbocation, and no beta hydrogen.');
      block('E2', 'No beta hydrogen to remove.');
    } else if(sub.cls === '1'){
      say('Substrate', 'SN2',
        'Primary and unhindered. Backside attack is easy; a primary carbocation is so unstable that SN1 and E1 are effectively ruled out here.', { SN2:1 });
      block('SN1', 'A primary carbocation will not form.');
      block('E1', 'A primary carbocation will not form.');
    } else if(sub.cls === '1-hindered'){
      say('Substrate', 'nothing',
        'Primary on paper, but the quaternary carbon next door blocks the backside trajectory, and the primary cation it would make is too unstable to form on its own. Everything is very slow here.', {});
      block('SN2', 'The quaternary carbon next door blocks the backside.');
      block('SN1', 'A primary cation will not form on its own.');
      block('E1', 'A primary cation will not form on its own.');
      block('E2', 'No hydrogen on the neighboring carbon.');
    } else if(sub.cls === '2' && sub.slowSN2){
      say('Substrate', 'SN1/E1/E2',
        'Secondary, but the tert-butyl group next door walls off the back of the carbon, so SN2 is very slow here. It can still ionize (and its cation rearranges), and a strong base can take a hydrogen from the methyl side.', { SN1:1, E1:1, E2:1 });
      block('SN2', 'The tert-butyl group next door blocks the backside.');
    } else if(sub.cls === '2'){
      say('Substrate', 'either',
        'Secondary — the genuinely ambiguous case. It can be attacked from behind and it can ionize, so the substrate alone does not settle anything and the reagent has to.' +
        (sub.shift ? ' Watch the cation if it forms: the carbon next door is tertiary, so a 1,2-shift can turn it into a more stable tertiary cation.' : '') +
        (sub.allylic ? ' It is also allylic, so its cation is shared with the double bond and forms more easily than a plain secondary one.' : '') +
        (sub.sk === 'phetbr' ? ' It is also benzylic, so its cation is shared with the ring and forms more easily than a plain secondary one.' : ''), { SN1:0.5, SN2:0.5, E1:0.5, E2:0.5 });
    } else if(sub.cls === '3'){
      say('Substrate', 'SN1/E1/E2',
        'Tertiary: three groups block backside attack completely, so SN2 is off the table. It ionizes readily' + (sub.benzylic ? ' (even more so here: the cation is benzylic as well)' : '') + ', and it has plenty of beta hydrogens for a base to take.', { SN1:1, E1:1, E2:1 });
      block('SN2', 'Three groups wall off the backside.');
    } else if(sub.cls === 'allylic'){
      say('Substrate', 'either',
        'Allylic. Primary and open to backside attack, but it also ionizes easily because the double bond delocalizes the cation. Both substitution mechanisms are live; the only beta hydrogen is on the double bond, so neither elimination is.', { SN1:1, SN2:1 });
      block('E1', 'The only beta hydrogen is on the double bond.');
      block('E2', 'The only beta hydrogen is on the double bond.');
    } else if(sub.cls === 'benzylic'){
      say('Substrate', 'either',
        'Benzylic. Primary and open to backside attack, but it also ionizes easily because the ring delocalizes the cation. Both substitution mechanisms are live; with no beta hydrogen, neither elimination is.', { SN1:1, SN2:1 });
      block('E1', 'No beta hydrogen on the ring side.');
      block('E2', 'No beta hydrogen on the ring side.');
    }

    /* the leaving group decides how fast, not which path: one sentence on the substrate's argument */
    if(reasons.length && LGS[sub.lg]) reasons[0].text += ' ' + LGS[sub.lg].say;

    /* --- reagent --- */
    if(r.bulky && strongBase){
      say('Reagent', 'E2',
        r.name + ' is a strong base that is too bulky to reach the carbon. It cannot do SN2 even where SN2 would be easy, so it goes for a beta proton on the outside of the molecule instead.', { E2:1 });
    } else if(strongBase && goodNu){
      say('Reagent', 'SN2/E2',
        r.name + ' is strong at both jobs, so it argues for a bimolecular pathway — which one depends on the substrate. It rules out SN1 and E1 by being reactive enough that nothing has to wait for an ionization.', { SN2:1, E2:1 });
    } else if(goodNu && r.base <= 1){
      say('Reagent', 'SN2',
        r.name + ' is an excellent nucleophile and a poor base. That combination is the cleanest argument for substitution there is: it wants the carbon, not the proton.', { SN2:1 });
    } else if(weakBoth){
      say('Reagent', 'SN1/E1',
        r.name + ' is weak at both jobs, which means it cannot force anything. Nothing happens until the substrate ionizes on its own, so whatever occurs will be unimolecular — and the solvent is the nucleophile.', { SN1:1, E1:1 });
    } else {
      say('Reagent', 'SN2',
        r.name + ' is a moderate nucleophile and a weak base — it leans toward substitution, without the force to compel it.', { SN2:1 });
    }

    /* --- solvent --- */
    /* the flasks where E2 wins and SN2 is the minor path (a strong small base on a secondary carbon, a bulky one that
       still attacks on a primary carbon): there the bare anion's basicity is what grows, the same condition mixture()
       uses (recheck 1: 1-bromopropane + KOtBu) */
    var gone = r.protic === 'gone' && solv.id === 'protic';
    var e2OverSn2 = strongBase && ((sub.cls === '2' && !r.bulky) || (sub.cls === '1' && r.bulky && r.nu >= 1));
    if(gone){
      say('Solvent', 'nothing',
        'Polar protic, and that ends it: the solvent\'s O–H protonates the acetylide at once (an alcohol or water, pKa about 16, is a far stronger acid than ethyne, pKa about 25), so the reagent is gone before it meets the substrate. Acetylides are used in a polar aprotic solvent or liquid ammonia.', {});
    } else if(solv.id === 'aprotic' && e2OverSn2){
      /* Review round 1: on a secondary carbon with a strong, unhindered base the bare anion is a stronger base too, and
         the elimination share goes up (isopropyl bromide with methoxide in DMSO: about 97% alkene). */
      say('Solvent', 'E2',
        'Polar aprotic. The anion is left bare, a stronger base as well as a stronger nucleophile, so here it adds to E2.', { E2:1 });
    } else if(solv.id === 'aprotic'){
      say('Solvent', 'SN2',
        'Polar aprotic. There is no O–H to hydrogen-bond to the nucleophile, so the anion is left unsolvated and far more reactive. This is worth orders of magnitude to an SN2 rate.', { SN2:1 });
    } else {
      say('Solvent', weakBoth ? 'SN1/E1' : 'SN1/E1 (mildly)',
        'Polar protic. It hydrogen-bonds to an anionic nucleophile and blunts it, while stabilizing both ions of an ionization. It pushes toward the unimolecular pathways — decisively when the reagent is weak, only mildly when the reagent is strong enough to act anyway.',
        weakBoth ? { SN1:1, E1:1 } : { SN1:0.5, E1:0.5 });
    }

    /* --- temperature --- */
    say('Temperature', heat ? 'elimination' : 'substitution (slightly)',
      heat
        ? 'Heat. Elimination makes more particles from fewer, so it has the larger positive entropy change — and the TΔS term grows with temperature. Heating a mixture that could go either way pushes it toward the alkene.'
        : 'Room temperature. Nothing is being pushed toward elimination by entropy, which slightly favors substitution in any case that is otherwise balanced.',
      heat ? { E1:1, E2:1 } : { SN1:0.25, SN2:0.25 });

    /* --- the arbitration --- */
    if(gone){
      out.major = 'No reaction';
      out.verdict = 'No reaction with the substrate: the protic solvent protonates the acetylide (giving ethyne and an alkoxide or hydroxide) before it can attack or take a proton. Run it in DMSO, THF or liquid ammonia instead.';
      out.reasons = reasons;
      return out;
    }
    if(r.id === 'i' && sub.lg === 'I'){
      /* iodide on an alkyl iodide only swaps an iodide for an iodide: nothing to see, and not a question to grade */
      out.major = 'No reaction'; out.contested = true;
      out.verdict = 'Iodide swapping for iodide gives back the same molecule, so nothing you could see changes. Try NaI on the chloride or the tosylate (the Finkelstein reaction, best in acetone).';
      out.reasons = reasons;
      return out;
    }
    if(sub.cls === 'methyl'){
      /* Tert-butoxide is a poor nucleophile because it is bulky, not because
         it is unreactive — and a methyl carbon has nothing to be bulky
         against. So on this substrate a bulky strong base attacks perfectly
         well, which is why KOtBu and methyl iodide give the ether rather than
         nothing. DBU stays out: it is non-nucleophilic on its own account. */
      var methylNu = (r.bulky && r.nu >= 1) ? 3 : r.nu;
      out.major = methylNu >= 2 ? 'SN2' : 'No reaction';
      out.minor = null;
      out.verdict = methylNu >= 2
        ? 'SN2, and only SN2. There is no beta hydrogen to eliminate and a methyl cation is out of the question, so the reagent’s basicity is irrelevant here — the only question is whether it will attack.' +
          (r.bulky ? ' Note what does NOT matter: the base is bulky, and on any bigger substrate that would force elimination. Against a methyl carbon there is nothing for the bulk to collide with, so it attacks like any other strong base.' : '')
        : 'Nothing worth writing down. The reagent is too weak a nucleophile to attack, and with no beta hydrogen and no possible carbocation there is no other pathway.';
    } else if(sub.cls === '1-hindered'){
      out.major = 'No reaction';
      /* weak nucleophile, protic solvent, heat: these are the forcing conditions the verdict describes, where it
         slowly reacts with a methyl shift (review 2026-12-16): shown, never graded */
      if(weakBoth && solv.id === 'protic' && heat) out.contested = true;
      out.verdict = 'Very slow, so effectively nothing under these conditions. This is the trap: counting carbons says primary and therefore SN2, but the neighboring quaternary carbon blocks the approach (SN2 here is tens of thousands of times slower than on 1-bromopropane), and there is no beta hydrogen on it to eliminate. ' +
        'Forced under SN1 conditions (long heating in a protic solvent, or a silver salt to pull the bromide off), it does react, but not as neopentyl: a methyl shifts as the bromide leaves, giving a tertiary cation, so the products are rearranged (2-methylbut-2-ene and a tert-pentyl ether or alcohol).';
    } else if(sub.cls === '1'){
      if(r.bulky && strongBase){
        /* A bulky base still gives a little substitution if it is a
           nucleophile at all — tert-butoxide does. DBU is not: it is an
           amidine chosen precisely because it will not attack a carbon, and
           crediting it with minor SN2 taught the opposite of the reason
           anyone reaches for it. */
        out.major = 'E2'; out.minor = r.nu >= 1 ? 'SN2' : null;
        out.verdict = 'E2. A primary carbon would normally be a straightforward SN2, and this is the one thing that overrules it: the base is strong but too bulky to reach the carbon, so it takes the accessible beta proton instead.' +
          (r.nu >= 1 ? '' : ' ' + r.name + ' is not a nucleophile at all, so there is no substitution competing here — elimination is the only thing on offer.');
      } else if(r.nu >= 2){
        out.major = 'SN2'; out.minor = strongBase ? 'E2' : null;
        out.verdict = 'SN2. Primary substrates are the SN2 home ground — open to attack and unable to ionize.' +
          (strongBase ? ' The reagent is basic enough to give some E2 alongside it, and heating would raise that share, but substitution stays the major path.' : '');
      } else {
        out.major = 'No reaction';
        out.verdict = 'Nothing much. A weak nucleophile cannot force an SN2, and a primary carbocation will not form to let anything else happen.';
      }
    } else if(sub.cls === 'benzylic' || sub.cls === 'allylic'){
      var bnNu = (r.bulky && r.nu >= 1) ? 3 : r.nu;
      if(r.nu === 0 && strongBase){
        /* DBU and benzyl bromide: a base with nothing to take (no beta
           hydrogen) and a reagent chosen for NOT attacking carbon. Calling
           that SN1 handed back a mechanism with no product. */
        out.major = 'No reaction';
        out.verdict = 'No elimination, and no useful substitution: at most a slow N-alkylation of ' + r.name + ' itself. ' + r.name +
          ' is used to pull a beta proton, and ' + sub.name + (sub.cls === 'allylic' ? ' has none it can take (its only one is on the double bond).' : ' has none on the ring side.') + ' It is chosen for being a poor nucleophile, but a reactive ' + sub.cls + ' substrate can still slowly alkylate its nitrogen, which consumes the base rather than giving a product anyone wants. Pick a nucleophile to see what this substrate does.';
        out.reasons = reasons;
        return out;
      }
      out.major = bnNu >= 2 ? 'SN2' : 'SN1';
      out.verdict = bnNu >= 2
        ? 'SN2. ' + (sub.cls === 'allylic' ? 'Allylic' : 'Benzylic') + ' carbons are open to attack and a strong nucleophile takes that route directly rather than waiting for an ionization.'
        : 'SN1. With nothing strong enough to attack, the substrate ionizes on its own — which it is unusually willing to do, because the ' + (sub.cls === 'allylic' ? 'double bond' : 'ring') + ' delocalizes the resulting cation.';
    } else if(sub.cls === '2' && sub.slowSN2 && !weakBoth){
      if(strongBase){
        out.major = 'E2';
        out.verdict = 'E2. The base cannot reach the crowded carbon (the tert-butyl group next door is in the way), so it takes a hydrogen from the methyl side, the only beta carbon with any. One alkene: 3,3-dimethylbut-1-ene.';
      } else {
        /* a good nucleophile that is a weak base against a carbon walled off like neopentyl: very slow, and courses
           differ on what, if anything, to call it, so it is shown here and never graded */
        out.major = 'No reaction'; out.contested = true;
        out.verdict = 'Very slow, so effectively nothing under these conditions. The tert-butyl group next door blocks the backside approach (as in neopentyl bromide), and ' + r.name + ' is not basic enough to force an E2. Forced to ionize, it rearranges (a methyl shift).';
      }
    } else if(sub.cls === '2'){
      if(strongBase && r.bulky){
        out.major = 'E2';
        out.verdict = 'E2, decisively. A bulky strong base on a secondary carbon has no realistic route to the carbon itself.';
      } else if(strongBase){
        out.major = 'E2'; out.minor = 'SN2';
        // an allylic secondary halide gives much substitution with an alkoxide; the share is not settled (needs-author)
        if(sub.allylic) out.contested = true;
        out.verdict = 'E2 major, SN2 minor. This is the case that trips people up: the reagent is a good nucleophile as well, so SN2 really does compete — but on a secondary carbon a strong base takes the beta proton more often than it attacks the crowded carbon.' +
          (heat ? (skOf(sub) === 'cyhexbr' && solv.id === 'aprotic' ? ' Heating would widen that gap further, but here it is already at the top of the bands this tool shows.' : ' Heating widens that gap further.') : '') +
          (solv.id === 'aprotic' ? ' A polar aprotic solvent makes the base stronger still, so even more of it goes to E2.' : '');
      } else if(r.nu >= 2){
        out.major = 'SN2'; out.minor = null;
        out.verdict = 'SN2. A strong nucleophile that is a weak base is the cleanest way to get substitution on a secondary carbon — there is nothing basic enough to pull a beta proton, so the competition never starts.' +
          (solv.id === 'aprotic' ? ' The aprotic solvent makes it faster still.' : ' A polar aprotic solvent would speed this up considerably.');
      } else {
        out.major = heat ? 'E1' : 'SN1'; out.minor = heat ? 'SN1' : 'E1';
        out.verdict = 'Solvolysis: a mixture of SN1 and E1, because both start from the same carbocation and then diverge. ' +
          (heat ? 'Heating tips the product mixture toward the alkene.' : 'At room temperature the substitution product usually dominates the mixture.') +
          ' Expect a genuinely messy result — this is why nobody runs secondary solvolysis on purpose.' +
          (sub.shift ? ' And here the cation rearranges before either happens: ' + (sub.shift.kind === 'H' ? 'a hydrogen' : 'a methyl') + ' on the next carbon moves over with its bonding pair (a 1,2-' + (sub.shift.kind === 'H' ? 'hydride' : 'methyl') + ' shift), turning the secondary cation into a tertiary one, so both products are rearranged.' : '') +
          (sub.allylic || sub.sk === 'phetbr' ? ' Here the cation is ' + (sub.allylic ? 'allylic' : 'benzylic') + ', so it forms more easily than a plain secondary one.' : '');
      }
    } else if(sub.cls === '3'){
      /* a good or fair nucleophile that is a weak base (CN⁻, N₃⁻, I⁻, NH₃, AcO⁻) on a tertiary carbon: courses differ
         (SN1 in a protic solvent, or mostly elimination, Reusch's table): shown, never graded (docs/ochem-needs-author.md) */
      if(!strongBase && !weakBoth) out.contested = true;
      if(strongBase){
        out.major = 'E2';
        out.verdict = 'E2. SN2 is impossible on a tertiary carbon, and a strong base does not wait around for an ionization — it removes a beta proton in one bimolecular step.';
      } else {
        out.major = heat ? 'E1' : 'SN1'; out.minor = heat ? 'SN1' : 'E1';
        out.verdict = 'SN1 and E1 together, from the same carbocation. ' +
          (heat ? 'With heat the elimination product takes over.' : 'At room temperature substitution is usually the larger share.') +
          (solv.id === 'protic' ? ' The protic solvent is helping: it stabilizes both ions as the bond breaks.'
                                : ' Note that a polar aprotic solvent is a poor choice for this — ionization wants a solvent that can stabilize the ions it creates.');
      }
    }

    /* --- what you actually get --- */
    var isSub = out.major === 'SN1' || out.major === 'SN2';
    var isElim = out.major === 'E1' || out.major === 'E2';

    if(sub.generic){
      /* A substrate the student drew. The class is read off the structure and
         every factor argument above holds, but the tool will not write a
         product formula for it: generating one means naming a rearrangement
         that may or may not happen and a regiochemistry it has not checked,
         and a confidently wrong product is the one thing worse than no
         product. The reasoning is the part that was worth having anyway. */
      out.product = null;
      out.productNote = 'The mechanism above is what this substrate does. The product is not written out because this ' +
        'one was drawn rather than chosen: getting from a structure to a named product means committing to where a ' +
        'carbocation ends up and which beta hydrogen leaves, and a confidently wrong product would be worse than none. ' +
        'Work it out from the mechanism — that is the exercise.';
    } else if(isSub){
      var shifted = !!sub.shift && out.major === 'SN1';
      out.product = r.x ? (shifted ? sub.shift.sub : sub.sub).replace('{X}', r.x) : null;
      if(shifted && r.x) out.productNote = 'Rearranged: the nucleophile ends on the carbon the cation moved to, not on the carbon that held the leaving group.';
      if(!out.product){
        out.product = '—';
        out.productNote = r.name + ' is not a nucleophile, so there is no substitution product to write.';
      }
    } else if(out.major === 'E1' && sub.shift){
      out.product = sub.shift.z; out.alkene = null;
      out.productNote = 'Rearranged: the alkene forms from the tertiary cation, and losing a proton from the carbon that held the leaving group gives the most substituted alkene (Zaitsev) of that cation.';
    } else if(isElim && canEliminate){
      /* Zaitsev unless the base is too bulky to reach the more substituted
         side — which is the entire reason anyone teaches Hofmann. */
      var oneAlkene = sub.hofmann === sub.zaitsev;
      var useHofmann = out.major === 'E2' && r.hofmann && !oneAlkene;
      out.product = useHofmann ? sub.hofmann : sub.zaitsev;
      /* Only one alkene can form when every beta hydrogen gives the same
         double bond (1-bromopropane, bromocyclohexane, tert-butyl bromide).
         Calling it "Zaitsev" with a bulky base, and saying the base was
         "small enough to choose", was wrong on both counts. */
      out.alkene = oneAlkene ? null : (useHofmann ? 'Hofmann' : 'Zaitsev');
      out.productNote = oneAlkene
        ? 'The only alkene this substrate can make: every beta hydrogen gives the same double bond, so the Zaitsev/Hofmann question does not arise' + (r.hofmann ? ', and the bulky base changes nothing here.' : '.')
        : useHofmann
        ? 'The Hofmann product — the LESS substituted alkene. A bulky base cannot get at the crowded, more substituted beta position, so it takes a proton from the accessible end instead. With an alkyl halide, this is the usual situation where Zaitsev loses.'
        : r.id === 'dbu'
        ? 'The Zaitsev product, the more substituted alkene. DBU is chosen because it does not attack carbon; its basic nitrogen sits in a flat ring and reaches an inner hydrogen well enough, so it mostly gives the Zaitsev alkene. The bulky base that forces the Hofmann alkene is tert-butoxide.'
        : 'The Zaitsev product — the more substituted alkene, which is the more stable one, and the one you get whenever the base is small enough to choose.' +
          (sub.zaitsevEZ ? ' ' + sub.zaitsevEZ : '');
    }

    out.reasons = reasons;
    return out;
  }


  /* ---- What comes out of the flask ---------------------------------------

     "SN2, with some E2" is the answer a course gives and it is half an answer:
     the thing worth knowing is whether "some" means a tenth or nearly half,
     because that is the difference between a clean reaction and a separation
     problem. The tool already knows which factors are pushing and how hard —
     it prints them as four rows — so it can say how lopsided the result is.

     What it must not do is imply it has measured anything. These are bands,
     rounded to the nearest five and labelled as an indication of how one-sided
     the competition is. A real yield depends on concentration, the precise
     solvent, how long it was left and who ran it. */
  function mixture(s, out){
    var isSub  = function(m){ return m === 'SN1' || m === 'SN2'; };
    var isElim = function(m){ return m === 'E1'  || m === 'E2';  };

    if(!out.minor || !out.major || out.major === 'No reaction'){
      return out.major && out.major !== 'No reaction'
        ? [{ path: out.major, pct: 100 }]
        : null;
    }

    var lead = 65;                       // two live pathways, no thumb on either
    var why = [];

    /* A primary carbon is not an even contest: 1-bromopropane with ethoxide
       gives about 90% ether and 10% alkene. Starting it at 65 showed a third
       of the flask as alkene, which is the wrong lesson about primary
       substrates. */
    if(s.sub.cls === '1' && out.major === 'SN2'){
      lead = 90; why.push('a primary carbon is the SN2 home ground, so even a strong base takes only about a tenth of it as E2');
    }

    /* A strong base on a secondary carbon: about 80% E2 in ethanol (isopropyl bromide with ethoxide, 79 to 80%), and
       more, not less, in a polar aprotic solvent, where the bare alkoxide is a stronger base (with methoxide in DMSO,
       about 97% elimination). Accuracy review 2026-11-19: the old split started at 65 and gave the aprotic solvent
       to SN2. A ring carbon is more crowded still (cyclohexyl bromide gives about 1% SN2). Set before heat and the solvent
       add to it (review round 1: setting it after them made heat do nothing here). */
    if(s.sub.cls === '2' && out.major === 'E2' && out.minor === 'SN2'){
      lead = 80; why.push('on a secondary carbon a strong base takes the beta proton about four times in five');
      if(skOf(s.sub) === 'cyhexbr'){ lead += 10; why.push('a ring carbon is more crowded still'); }
    }
    if(s.heat){
      if(isElim(out.major)){ lead += 12; why.push('heat widens the elimination’s lead'); }
      else if(isElim(out.minor)){ lead -= 12; why.push('heat pulls the elimination share up'); }
    }
    if(s.solvent.id === 'aprotic'){
      if(out.major === 'SN2'){ lead += 8; why.push('the aprotic solvent sharpens the nucleophile'); }
      else if(out.major === 'E2' && out.minor === 'SN2'){ lead += 8; why.push('the aprotic solvent leaves the base bare and stronger'); }
    }
    if(s.rgt.bulky && isElim(out.major)){
      lead += 10; why.push('the bulk of the base makes the carbon harder still to reach');
    }
    /* Two paths off one carbocation. At room temperature about four in five give substitution (tert-butyl chloride in
       80% ethanol at 25 °C: 83% alcohol, 17% alkene); heat tips the mixture toward the alkene, shown here as a modest
       lead, because the cation still gives plenty of substitution. */
    if(out.major === 'SN1'){ lead = 80; why.length = 0; why.push('at room temperature about four in five of the carbocations pick up the solvent rather than lose a proton'); }
    if(out.major === 'E1'){ lead = 60; why.length = 0; why.push('heat tips the carbocation toward losing a proton, though plenty still picks up the solvent'); }

    // heat that cannot move a split already at the top band is not named as a reason for it
    if(s.heat && isElim(out.major) && lead - 12 >= 95) why = why.filter(function(w){ return w.indexOf('heat') !== 0; });
    lead = Math.max(55, Math.min(95, lead));
    lead = Math.round(lead / 5) * 5;
    // the secondary carbon's line names the share it ends at, not the starting band (recheck 2)
    var SAY = { 80: 'about four times in five', 85: 'about 17 times in 20', 90: 'about nine times in ten', 95: 'about 19 times in 20' };
    why = why.map(function(w){ return w.indexOf('on a secondary carbon a strong base takes the beta proton') === 0 ? 'on this secondary carbon the base takes the beta proton ' + (SAY[lead] || 'about ' + lead + ' times in 100') + ' in all' : w; });

    return [
      { path: out.major, pct: lead },
      { path: out.minor, pct: 100 - lead },
      { why: why }
    ];
  }

  /* Which page in the Arrow Pusher teaches the mechanism just predicted. A
     verdict that ends "and that is E2" and then leaves you on the same screen
     has stopped one step short of the thing worth doing next. */
  var MECH_LINK = {
    SN2: { id:'sn2-bromoethane', label:'Draw the SN2' },
    SN1: { id:'sn1-secondary',   label:'Draw the ionization' },
    E2:  { id:'e2-butane',       label:'Draw the E2' },
    E1:  { id:'sn1-secondary',   label:'Draw the first step of the E1' }
  };

  /* ---- Reading a substrate off a drawing ---------------------------------

     The four factors are a decision procedure over a substrate CLASS, not over
     a stored molecule, so the only thing keeping it to nine substrates was
     that nothing else offered one. Classifying a drawn structure is three
     questions: where is the leaving group, how many carbons are on the carbon
     holding it, and is there a hydrogen on any neighbor. */
  var HALIDES = { F:1, Cl:1, Br:1, I:1 };

  function classifySubstrate(st){
    var C = window.OchemChem;
    if(!C) return { error:'The chemistry engine is not loaded on this page.' };

    var site = null, lg = null;
    Object.keys(st.atoms).forEach(function(k){
      var a = st.atoms[k];
      if(!a.el || !HALIDES[a.el]) return;
      C.neighbors(st, k).forEach(function(n){
        if(st.atoms[n] && st.atoms[n].el === 'C' && !site){ site = n; lg = k; }
      });
    });
    if(!site){
      return { error:'No leaving group. Put a halogen — F, Cl, Br or I — on a carbon, and the substitution/elimination question has something to be about.' };
    }

    var carbons = C.neighbors(st, site).filter(function(n){
      return st.atoms[n] && st.atoms[n].el === 'C';
    });

    function hCount(k){
      var a = st.atoms[k];
      return a.hFixed !== undefined ? a.hFixed : (a.hImplicit || 0);
    }
    function isAromaticCarbon(k){
      if(!st.atoms[k] || st.atoms[k].el !== 'C') return false;
      return C.bondsAt(st, k).some(function(b){ return b.order === 2; }) &&
             !!window.OchemBuilder && !!window.OchemBuilder.findRing(st, [k]);
    }

    var betaH = carbons.some(function(n){ return hCount(n) > 0; });
    var benzylic = carbons.some(isAromaticCarbon);

    var cls;
    if(carbons.length === 0) cls = 'methyl';
    else if(carbons.length === 1) {
      // Neopentyl: primary by the count, unreachable in practice.
      var nb = carbons[0];
      var crowded = C.neighbors(st, nb).filter(function(n){
        return st.atoms[n] && st.atoms[n].el === 'C' && n !== site;
      }).length >= 3;
      cls = benzylic ? 'benzylic' : (crowded ? '1-hindered' : '1');
    }
    else if(carbons.length === 2) cls = '2';
    else cls = '3';

    if(cls === '1-hindered' && betaH) cls = '1';

    return {
      id:'custom', name: st.name || 'Your substrate', cls: cls,
      formula: C.formula(st), generic: true,
      sub: null,
      zaitsev: betaH ? 'alkene' : null,
      hofmann: betaH ? 'alkene' : null,
      note: 'Read off the structure you drew: the carbon holding the ' + st.atoms[lg].el +
            ' has ' + carbons.length + ' carbon' + (carbons.length === 1 ? '' : 's') + ' on it, which makes it ' +
            ({ methyl:'a methyl carbon', '1':'primary', '1-hindered':'primary but hindered',
               '2':'secondary', '3':'tertiary', benzylic:'benzylic' })[cls] + '. ' +
            (betaH ? 'There are beta hydrogens, so elimination is on the table.'
                   : 'There is no hydrogen on any neighboring carbon, so elimination cannot happen here at all.')
    };
  }

  var B = window.OchemBuilder, Chem = window.OchemChem;

  /* {X} is the group on the reacting carbon: Br in the substrate, the
     nucleophile's atom in a substitution product. Rings are built from a
     ring spec because the condensed-formula reader has no ring syntax. */
  /* Keyed by skeleton (sub.sk); DRAW_R and ALKENE r: the rearranged products of the two skeletons whose cation shifts. */
  var DRAW = {
    mebr:'CH3{X}', etbr:'CH3CH2{X}', prbr:'CH3CH2CH2{X}', bubr1:'CH3CH2CH2CH2{X}', neopentyl:'(CH3)3CCH2{X}',
    allylbr:'CH2=CHCH2{X}', bnbr:{ n:6, aromatic:true, pre:'CH2' },
    iprbr:'CH3CH({X})CH3', bubr2:'CH3CH({X})CH2CH3', pentbr2:'CH3CH({X})CH2CH2CH3', pentbr3:'CH3CH2CH({X})CH2CH3',
    cyhexbr:{ n:6 }, cypbr:{ n:5 }, phetbr:{ n:6, aromatic:true, pre:'CH(CH3)' }, cyhexenbr:{ n:6, unsat:[[1, 2]] },
    imbbr:'CH3CH({X})CH(CH3)2', tbmebr:'CH3CH({X})C(CH3)3',
    tbubr:'(CH3)3C({X})', mebubr:'CH3C({X})(CH3)CH2CH3', mepentbr:'CH3CH2C({X})(CH3)CH2CH3',
    mecyhexbr:{ n:6, pre:'(CH3)' }, mecypbr:{ n:5, pre:'(CH3)' }, cumbr:{ n:6, aromatic:true, pre:'C(CH3)2' }
  };
  var DRAW_R = { imbbr:'CH3CH2C({X})(CH3)CH3', tbmebr:'(CH3)2C({X})CH(CH3)2' };
  var ALKENE = {
    etbr:{ z:'CH2=CH2' }, prbr:{ z:'CH3CH=CH2' }, bubr1:{ z:'CH3CH2CH=CH2' },
    iprbr:{ z:'CH3CH=CH2' }, bubr2:{ z:'CH3CH=CHCH3', h:'CH2=CHCH2CH3' }, pentbr2:{ z:'CH3CH=CHCH2CH3', h:'CH2=CHCH2CH2CH3' },
    pentbr3:{ z:'CH3CH=CHCH2CH3' }, cyhexbr:{ z:'cyclohexene' }, cypbr:{ z:{ n:5, unsat:[[0, 1]] } },
    phetbr:{ z:{ n:6, aromatic:true, subs:{ 0:'CH=CH2' } } }, cyhexenbr:{ z:{ n:6, unsat:[[0, 1], [2, 3]] } },
    imbbr:{ z:'(CH3)2C=CHCH3', h:'CH2=CHCH(CH3)2', r:'(CH3)2C=CHCH3' }, tbmebr:{ z:'CH2=CHC(CH3)3', r:'(CH3)2C=C(CH3)2' },
    tbubr:{ z:'(CH3)2C=CH2' }, mebubr:{ z:'(CH3)2C=CHCH3', h:'CH2=C(CH3)CH2CH3' }, mepentbr:{ z:'CH3CH=C(CH3)CH2CH3', h:'CH2=C(CH2CH3)CH2CH3' },
    mecyhexbr:{ z:{ n:6, unsat:[[0, 1]], subs:{ 0:'CH3' } }, h:{ n:6, subs:{ 0:'=CH2' } } },
    mecypbr:{ z:{ n:5, unsat:[[0, 1]], subs:{ 0:'CH3' } }, h:{ n:5, subs:{ 0:'=CH2' } } },
    cumbr:{ z:{ n:6, aromatic:true, subs:{ 0:'C(CH3)=CH2' } } }
  };
  /* The atom the reagent attacks with, as it goes into a product formula,
     and as it is drawn beside the substrate. */
  var GROUP = { oh:'OH', oet:'OCH2CH3', ome:'OCH3', acet:'C#CH', otbu:'OC(CH3)3', sh:'SH', sme:'SCH3', cn:'C#N', n3:'N=N+=N-',
                i:'I', nh3:'NH2', oac:'OC(=O)CH3', h2o:'OH', meoh:'OCH3', etoh:'OCH2CH3', acoh:'OC(=O)CH3' };
  function skOf(sub){ return sub.sk || sub.id; }
  function lgIon(sub){ return (LGS[sub.lg] || LGS.Br).ion; }
  function build(draw, x){
    if(!B || !draw) return null;
    var r = typeof draw === 'string'
      ? B.parse(draw.replace('{X}', x))
      : B.parseRing({ n:draw.n, aromatic:draw.aromatic, unsat:draw.unsat, subs:{ 0:(draw.pre || '') + x } });
    return r && r.st ? r.st : null;
  }
  function parseAny(src){ var r = typeof src === 'string' ? B.parse(src) : B.parseRing(src); return r && r.st ? r.st : null; }
  /* the substrate as drawn on paper (the tray's "unchanged" card); a tosylate is written, not drawn (the reader has no Ts) */
  function subDrawing(sub){ return sub.lg === 'OTs' ? null : build(DRAW[skOf(sub)], sub.lg || 'Br'); }

  /* Where things are on a structure: the leaving group, the carbon holding
     it, and the beta carbons with the hydrogens each one has. */
  function sites(st){
    if(!Chem || !st) return null;
    var site = null, lg = null;
    Object.keys(st.atoms).forEach(function(k){
      if(site || !HALIDES[st.atoms[k].el]) return;
      Chem.neighbors(st, k).forEach(function(n){
        if(!site && st.atoms[n] && st.atoms[n].el === 'C'){ site = n; lg = k; }
      });
    });
    if(!site) return null;
    var betas = Chem.neighbors(st, site).filter(function(n){ return st.atoms[n].el === 'C'; })
      .map(function(n){ var a = st.atoms[n]; return { k:n, h: a.hFixed !== undefined ? a.hFixed : (a.hImplicit || 0) }; });
    return { alpha:site, lg:lg, betas:betas,
             betaH: betas.reduce(function(t, b){ return t + b.h; }, 0) };
  }

  /* B.centre() only ever shrinks a drawing; a four-carbon substrate then sits
     small in the middle of the stage with its arrows crammed together. This
     also grows it, up to half again, to fill the 320 by 170 box. */
  function fit(st){
    var ks = Object.keys(st.atoms), x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    ks.forEach(function(k){ var a = st.atoms[k], pad = a.r + 12;
      x0 = Math.min(x0, a.x - pad); x1 = Math.max(x1, a.x + pad); y0 = Math.min(y0, a.y - pad); y1 = Math.max(y1, a.y + pad); });
    var sc = Math.min(1.5, 320 / (x1 - x0), 170 / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    ks.forEach(function(k){ var a = st.atoms[k];
      a.x = Math.round(160 + (a.x - cx) * sc); a.y = Math.round(85 + (a.y - cy) * sc);
      if(sc < 1) a.r = Math.max(11, Math.round(a.r * sc)); });
  }

  /* Labels with their hydrogens (CH₃, OH), because a drawing that leaves
     them off cannot show you a beta hydrogen. */
  function toDrawing(st, extraH){
    var mol = Chem.toMolecule(st);
    Object.keys(st.atoms).forEach(function(k){
      var a = st.atoms[k], m = mol.atoms[k];
      if(!a.el || a.group || m.isReagent) return;
      var h = (a.hFixed !== undefined ? a.hFixed : (a.hImplicit || 0)) - ((extraH && extraH[k]) || 0);
      m.label = a.el + (h > 0 ? 'H' + (h > 1 ? Chem.sub(h) : '') : '');
      m.r = Math.max(m.r || 14, m.label.length > 2 ? 17 : 15);
    });
    return mol;
  }

  function productDrawing(sub, rgt, p){
    if(!B || !Chem) return null;
    if(sub.generic || !p.product || p.product === '—') return null;
    var st = null;
    if(p.major === 'SN1' || p.major === 'SN2'){
      if(!GROUP[rgt.id]) return null;
      st = build(p.major === 'SN1' && DRAW_R[skOf(sub)] ? DRAW_R[skOf(sub)] : DRAW[skOf(sub)], GROUP[rgt.id]);
    } else if(ALKENE[skOf(sub)]){
      var alk = ALKENE[skOf(sub)], src = p.major === 'E1' && alk.r ? alk.r : p.alkene === 'Hofmann' && alk.h ? alk.h : alk.z;
      st = parseAny(src);
    }
    if(!st) return null;
    fit(st);
    var mol = toDrawing(st);
    mol.viewBox = '0 0 320 170';
    return mol;
  }

  /* What one path makes from this flask, for the tray: { st, name, kind } or null. The same formulas the old tool
     drew its product from (build, ALKENE), and the same Zaitsev / Hofmann rule as predict(). */
  var PNAME = { OH:'alcohol', OCH2CH3:'ether', OCH3:'ether', 'OC(CH3)3':'ether', SH:'thiol', SCH3:'sulfide', 'C#N':'nitrile', 'N=N+=N-':'azide',
    I:'alkyl iodide', NH2:'amine', 'OC(=O)CH3':'ester', 'C#CH':'alkyne' };
  var products = {};
  function productOf(sub, rgt, path){
    if(!B || !Chem || sub.generic) return null;
    var pk = sub.id + '/' + rgt.id + '/' + path;
    if(!(pk in products)) products[pk] = productOf0(sub, rgt, path);
    return products[pk];
  }
  function productOf0(sub, rgt, path){
    var sk = skOf(sub);
    if(path === 'SN1' || path === 'SN2'){
      var g = GROUP[rgt.id]; if(!g) return null;
      var re = path === 'SN1' && !!sub.shift;
      var st = build(re ? DRAW_R[sk] : DRAW[sk], g);
      return st ? { st: st, name: (re ? 'rearranged ' : '') + PNAME[g], rearranged: re, formula: rgt.x && !sub.generic ? (re ? sub.shift.sub : sub.sub).replace('{X}', rgt.x) : null } : null;
    }
    if(path === 'E1' || path === 'E2'){
      var alk = ALKENE[sk]; if(!alk) return null;
      if(path === 'E1' && alk.r){ var sr = parseAny(alk.r); return sr ? { st: sr, name: 'rearranged alkene', kind: null, rearranged: true, formula: sub.shift.z } : null; }
      var hof = path === 'E2' && rgt.hofmann && !!alk.h;
      var rs = parseAny(hof ? alk.h : alk.z);
      var kind = alk.h ? (hof ? 'Hofmann' : 'Zaitsev') : null;
      return rs ? { st: rs, name: kind ? kind + ' alkene' : 'alkene', kind: kind, formula: hof ? sub.hofmann : sub.zaitsev } : null;
    }
    return null;
  }

  /* ---- The molecule in 3D (a sketch) ----------------------------------------

     Each substrate is built around the carbon that holds bromine (alpha, at the origin) with the C–Br bond along +x,
     the axis every mechanism here works on: a nucleophile comes in from -x (the back side), the hydrogen an E2 base
     takes sits anti to bromine on a beta carbon (also along -x), and a carbocation is flat across x. So every change
     is one rule on this frame: SN2 reflects the three groups through the carbon (the umbrella flips), ionizing
     flattens them, an elimination flattens both carbons of the new double bond. The hydrogens on alpha are drawn as
     balls, so the flip shows; one beta hydrogen per kind of beta carbon (the one that can leave) is drawn as a ball;
     the rest are written in the labels (CH₃, CH₂). Lengths in C–C bonds. */
  var SQ = Math.sqrt(8) / 3;
  function vadd(a, b){ return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b){ return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k){ return [a[0] * k, a[1] * k, a[2] * k]; }
  function vdot(a, b){ return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function vcross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function vlen(a){ return Math.sqrt(vdot(a, a)); }
  function vnorm(a){ var l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  // the three other tetrahedral directions at an atom whose existing bond points along u (unit); the first leans to ref
  function tetra(u, ref){
    var v = vnorm(vsub(ref, vmul(u, vdot(ref, u)))), w = vcross(u, v);
    return [0, 1, 2].map(function(k){ var f = k * 2 * Math.PI / 3; return vadd(vmul(u, -1 / 3), vadd(vmul(v, SQ * Math.cos(f)), vmul(w, SQ * Math.sin(f)))); });
  }
  var BL = { CC: 1, XH: 0.68, CBr: 1.22 };
  var RAD = { C: 1, O: 0.95, N: 0.95, S: 1.12, H: 0.6, Cl: 1.08, Br: 1.18, I: 1.28 };
  var BALLC = { C: 'c', H: 'h', O: 'o', N: 'n' };

  /* Arms on alpha, in the order up, back-down, front-down. b1: the beta carbon whose H a small base takes (Zaitsev, or
     the only kind); b2: the one a bulky base takes (Hofmann), drawn only when the two give different alkenes. */
  var ARMS = {
    mebr: [{ h: 1 }, { h: 1 }, { h: 1 }],
    prbr: [{ h: 1 }, { h: 1 }, { lab: 'CH', anti: 'b1', kids: [{ lab: 'CH₃' }] }],
    neopentyl: [{ h: 1 }, { h: 1 }, { lab: 'C', kids: [{ lab: 'CH₃' }, { lab: 'CH₃' }, { lab: 'CH₃' }] }],
    bubr2: [{ h: 1 }, { lab: 'CH₂', anti: 'b2' }, { lab: 'CH', anti: 'b1', kids: [{ lab: 'CH₃' }] }],
    tbubr: [{ lab: 'CH₃' }, { lab: 'CH₃' }, { lab: 'CH₂', anti: 'b1' }],
    mebubr: [{ lab: 'CH₂', anti: 'b2' }, { lab: 'CH₃' }, { lab: 'CH', anti: 'b1', kids: [{ lab: 'CH₃' }] }],
    bnbr: [{ h: 1 }, { h: 1 }, { ring: true }],
    etbr: [{ h: 1 }, { h: 1 }, { lab: 'CH₂', anti: 'b1' }],
    bubr1: [{ h: 1 }, { h: 1 }, { lab: 'CH', anti: 'b1', kids: [{ lab: 'CH₂', kids: [{ lab: 'CH₃' }] }] }],
    allylbr: [{ h: 1 }, { h: 1 }, { lab: 'CH', kids: [{ lab: 'CH₂', o: 2 }] }],
    iprbr: [{ h: 1 }, { lab: 'CH₃' }, { lab: 'CH₂', anti: 'b1' }],
    pentbr2: [{ h: 1 }, { lab: 'CH₂', anti: 'b2' }, { lab: 'CH', anti: 'b1', kids: [{ lab: 'CH₂', kids: [{ lab: 'CH₃' }] }] }],
    pentbr3: [{ h: 1 }, { lab: 'CH₂', kids: [{ lab: 'CH₃' }] }, { lab: 'CH', anti: 'b1', kids: [{ lab: 'CH₃' }] }],
    phetbr: [{ h: 1 }, { lab: 'CH₂', anti: 'b1' }, { ring: true }],
    // mig: the group on that carbon which shifts to the cation (the anti H, or with antiG a methyl in the anti slot)
    imbbr: [{ h: 1 }, { lab: 'CH₂', anti: 'b2' }, { lab: 'C', anti: 'b1', mig: 1, kids: [{ lab: 'CH₃' }, { lab: 'CH₃' }] }],
    tbmebr: [{ h: 1 }, { lab: 'CH₂', anti: 'b1' }, { lab: 'C', antiG: 'CH₃', mig: 1, kids: [{ lab: 'CH₃' }, { lab: 'CH₃' }] }],
    mepentbr: [{ lab: 'CH₂', anti: 'b2' }, { lab: 'CH₂', kids: [{ lab: 'CH₃' }] }, { lab: 'CH', anti: 'b1', kids: [{ lab: 'CH₃' }] }],
    cumbr: [{ lab: 'CH₃' }, { lab: 'CH₂', anti: 'b1' }, { ring: true }]
  };
  /* yaw and pitch of the view (degrees), the turn of the three arms about the C–Br axis (degrees) and how much the
     sketch widens everything across that axis, so no group hides behind another (VIEW_TUNE in the brief). */
  var VIEW0 = [24, 14, 0, 1];
  var VIEW = { mebr: [50, 30, 280, 1.3, 0], prbr: [40, -15, 160, 1.3, 60], neopentyl: [40, -5, 260, 1.15, 0], bubr2: [-30, 15, 320, 1.3, 300],
    tbubr: [30, -20, 160, 1.3, 240], mebubr: [30, -20, 160, 1.3, 240], bnbr: [45, -30, 200, 1.3, 60], cyhexbr: [30, -30, 200, 1.15, 0],
    // the depth round's skeletons (a search over the view for the largest gap between balls in every frame of every flask)
    etbr: [50, 25, 280, 1.3, 0], bubr1: [-30, -20, 280, 1.3, 0], allylbr: [30, -20, 280, 1.3, 240], iprbr: [30, -20, 160, 1.3, 240],
    pentbr2: [-25, 10, 250, 1.4, 210], pentbr3: [30, -20, 160, 1.3, 240], cypbr: [30, -5, 200, 1.3, 240], phetbr: [15, 10, 250, 1.4, 300],
    cyhexenbr: [-30, -20, 0, 1.3, 0], imbbr: [-20, -30, 200, 1.4, 30], tbmebr: [-20, -25, 210, 1.4, 0], mepentbr: [30, -20, 160, 1.3, 240],
    mecyhexbr: [-10, -20, 0, 1.3, 0], mecypbr: [30, 25, 160, 1.3, 0], cumbr: [30, 15, 130, 1.4, 120] };

  function newMol(){ return { atoms: [], by: {}, bonds: [] }; }
  function atom(m, o){ o.lp = o.lp || 0; o.q = o.q || 0; m.atoms.push(o); m.by[o.id] = o; return o; }
  function bondTo(m, a, b, order){ m.bonds.push({ a: a, b: b, o: order || 1 }); }
  function hLabel(n){ return n ? 'CH' + (n > 1 ? '₀₁₂₃'[n] : '') : 'C'; }

  function substrate3d(x, phi0){
    var sub = typeof x === 'string' ? (findSub(x) || { id: x }) : x, id = skOf(sub), L = LGS[sub.lg || 'Br'];
    var m = newMol();
    atom(m, { id: 'a', el: 'C', lab: 'C', p: [0, 0, 0] });
    atom(m, { id: 'lg', el: L.el, lab: L.el, p: [L.bl, 0, 0], lp: L.id === 'OTs' ? 2 : 3 });
    bondTo(m, 'a', 'lg', 1);
    // a tosylate: its oxygen bonds to the carbon, the rest of it (Ts) is one ball, bent off the axis
    if(L.id === 'OTs'){ atom(m, { id: 'lgT', el: 'G', lab: 'Ts', R: 1.25, p: [L.bl + 0.7, 0.62, 0] }); bondTo(m, 'lg', 'lgT', 1); }
    m.beta = {};
    var f0 = (phi0 == null ? (VIEW[id] || VIEW0)[2] : phi0) * Math.PI / 180;
    function place(par, dir, def, key){
      var pp = m.by[par].p;
      if(def.h){ atom(m, { id: key, el: 'H', lab: 'H', p: vadd(pp, vmul(dir, BL.XH)), par: par }); bondTo(m, par, key); return; }
      if(def.ring){
        var ip = vadd(pp, dir), c = vadd(ip, dir), per = vnorm(vcross(dir, [0.3, 0.1, 1]));
        var ks = [];
        for(var i = 0; i < 6; i++){
          var t = i * Math.PI / 3, P = vadd(c, vadd(vmul(dir, -Math.cos(t)), vmul(per, Math.sin(t))));
          var k = i ? key + 'r' + i : key;
          atom(m, { id: k, el: 'C', lab: i ? 'CH' : 'C', p: P, par: i ? key : par, ring: key }); ks.push(k);
        }
        bondTo(m, par, key);
        for(var j = 0; j < 6; j++) bondTo(m, ks[j], ks[(j + 1) % 6], j % 2 ? 1 : 2);
        return;
      }
      var p = vadd(pp, vmul(dir, BL.CC));
      atom(m, { id: key, el: 'C', lab: def.lab, p: p, par: par }); bondTo(m, par, key, def.o || 1);
      var u = vnorm(vsub(pp, p)), anti = def.anti || def.antiG, kd = tetra(u, anti ? [-1, 0, 0] : [0, -1, 0]);
      var slots = anti ? [kd[1], kd[2]] : kd;
      if(anti){
        var hk = key + 'h';
        if(def.antiG) atom(m, { id: hk, el: 'C', lab: def.antiG, p: vadd(p, vmul(kd[0], BL.CC)), par: key });
        else atom(m, { id: hk, el: 'H', lab: 'H', p: vadd(p, vmul(kd[0], BL.XH)), par: key });
        bondTo(m, key, hk);
        if(def.anti) m.beta[def.anti] = { c: key, h: hk };
        if(def.mig) m.mig = { c: key, g: hk, kind: def.antiG ? 'CH3' : 'H' };
        // a chain goes on the side that leads away from alpha and from the viewer's line through it
        slots.sort(function(s1, s2){ return (s2[1] * (p[1] >= 0 ? 1 : -1) - s1[1] * (p[1] >= 0 ? 1 : -1)); });
      }
      (def.kids || []).forEach(function(kdef, i){ place(key, slots[i], kdef, key + 'k' + i); });
    }
    // the group in alpha's equatorial slot on a ring: a hydrogen, or (me) a methyl whose anti hydrogen a bulky base takes
    function eqGroup(eq){
      if(sub.me) place('a', eq, { lab: 'CH₂', anti: 'b2' }, 'ha');
      else { atom(m, { id: 'ha', el: 'H', lab: 'H', p: vmul(eq, BL.XH) }); bondTo(m, 'a', 'ha'); }
    }
    if(sub.ring === 6){
      // a chair with its axis along x: alpha's axial bond (to the leaving group) points +x, its two ring neighbors' axial H's -x
      var cf = f0;
      var h = 0.25, r = 0.866, P0 = [h, r * Math.cos(cf), r * Math.sin(cf)], ring = [];
      for(var i = 0; i < 6; i++){
        var ang = i * Math.PI / 3 + cf, P = vsub([h * (i % 2 ? -1 : 1), r * Math.cos(ang), r * Math.sin(ang)], P0);
        if(i === 0){ ring.push('a'); continue; }
        // cyclohex-2-enyl: C1 (i = 1) and C2 (i = 2) are the double bond, each with one H (in its label)
        var ene = sub.sk === 'cyhexenbr', nbH = (i === 1 && !ene) || i === 5;
        atom(m, { id: 'c' + i, el: 'C', lab: nbH || (ene && i <= 2) ? 'CH' : 'CH₂', p: P, ring: 1 });
        ring.push('c' + i);
        if(nbH){ atom(m, { id: 'h' + i, el: 'H', lab: 'H', p: vadd(P, [-BL.XH, 0, 0]) }); bondTo(m, 'c' + i, 'h' + i); }
      }
      for(var j = 0; j < 6; j++) bondTo(m, ring[j], ring[(j + 1) % 6], sub.sk === 'cyhexenbr' && j === 1 ? 2 : 1);
      var dirs = [[1, 0, 0], vnorm(m.by.c1.p), vnorm(m.by.c5.p)], eq = vnorm(vmul(vadd(vadd(dirs[0], dirs[1]), dirs[2]), -1));
      eqGroup(eq);
      m.beta.b1 = sub.sk === 'cyhexenbr' ? { c: 'c5', h: 'h5' } : { c: 'c1', h: 'h1' };
      m.fixed = { c1: 1, c2: 1, c3: 1, c4: 1, c5: 1 };
      return m;
    }
    if(sub.ring === 5){
      /* a flat pentagon through alpha, leaning back from the leaving group (so alpha's ring bonds are near tetrahedral),
         turned by the view's angle about the axis; the two ring neighbors' H's point -x, anti to the leaving group */
      var dv = vnorm([-0.55, Math.cos(f0), Math.sin(f0)]), wv = vnorm(vcross([1, 0, 0], dv)), R5 = 1 / (2 * Math.sin(Math.PI / 5));
      var c5 = vmul(dv, R5), ks5 = ['a'];
      for(var q = 1; q < 5; q++){
        var t5 = q * 2 * Math.PI / 5, P5 = vadd(c5, vadd(vmul(dv, -R5 * Math.cos(t5)), vmul(wv, R5 * Math.sin(t5))));
        var nb5 = q === 1 || q === 4;
        atom(m, { id: 'c' + q, el: 'C', lab: nb5 ? 'CH' : 'CH₂', p: P5, ring: 1 }); ks5.push('c' + q);
        if(nb5){ atom(m, { id: 'h' + q, el: 'H', lab: 'H', p: vadd(P5, [-BL.XH, 0, 0]) }); bondTo(m, 'c' + q, 'h' + q); }
      }
      for(var j5 = 0; j5 < 5; j5++) bondTo(m, ks5[j5], ks5[(j5 + 1) % 5]);
      var eq5 = vnorm(vmul(vadd(vadd([1, 0, 0], vnorm(m.by.c1.p)), vnorm(m.by.c4.p)), -1));
      eqGroup(eq5);
      m.beta.b1 = { c: 'c1', h: 'h1' };
      m.fixed = { c1: 1, c2: 1, c3: 1, c4: 1 };
      return m;
    }
    var arms = ARMS[id], dirs0 = tetra([1, 0, 0], [0, -Math.cos(f0), Math.sin(f0)]), n = 0;
    arms.forEach(function(def, i){ place('a', dirs0[i], def, 'x' + (n++)); });
    return m;
  }

  /* The reagent, in its own frame: the attacking atom at the origin, the rest trailing behind it (-x). Na⁺ and K⁺ are
     spectators and not drawn ("?" says so). */
  var RG3 = {
    oh:   { a: { el: 'O', lp: 3, q: -1 }, t: [{ el: 'H', p: [-0.5, -0.46, 0.1] }] },
    oet:  { a: { el: 'O', lp: 3, q: -1 }, t: [{ grp: 'Et', p: [-0.9, -0.42, 0], R: 1.12 }] },
    otbu: { a: { el: 'O', lp: 3, q: -1 }, t: [{ grp: 'tBu', p: [-1.0, -0.45, 0], R: 1.3 }] },
    dbu:  { a: { el: 'N', lp: 1 }, t: [{ grp: 'DBU', p: [-1.15, -0.35, 0], R: 1.45 }] },
    sh:   { a: { el: 'S', lp: 3, q: -1 }, t: [{ el: 'H', p: [-0.56, -0.5, 0.1] }] },
    cn:   { a: { el: 'C', lp: 1, q: -1 }, t: [{ el: 'N', p: [-1, 0, 0], o: 3, lp: 1 }] },
    n3:   { a: { el: 'N', lp: 2, q: -1 }, t: [{ el: 'N', p: [-1, 0, 0], o: 2, q: 1 }, { el: 'N', p: [-2, 0, 0], o: 2, q: -1, lp: 2, par: 1 }] },
    i:    { a: { el: 'I', lp: 4, q: -1 }, t: [] },
    nh3:  { a: { el: 'N', lp: 1 }, t: [{ el: 'H', p: [-0.34, -0.59, 0] }, { el: 'H', p: [-0.68, 0, 0] }, { el: 'H', p: [-0.34, 0.59, 0] }] },
    h2o:  { a: { el: 'O', lp: 2 }, t: [{ el: 'H', p: [-0.34, -0.58, 0] }, { el: 'H', p: [-0.34, 0.58, 0] }] },
    etoh: { a: { el: 'O', lp: 2 }, t: [{ el: 'H', p: [-0.34, 0.58, 0] }, { grp: 'Et', p: [-0.5, -0.86, 0], R: 1.12 }] },
    ome:  { a: { el: 'O', lp: 3, q: -1 }, t: [{ grp: 'Me', p: [-0.85, -0.4, 0], R: 1.0 }] },
    acet: { a: { el: 'C', lp: 1, q: -1 }, t: [{ el: 'C', p: [-1, 0, 0], o: 3 }, { el: 'H', p: [-1.68, 0, 0], par: 1 }] },
    sme:  { a: { el: 'S', lp: 3, q: -1 }, t: [{ grp: 'Me', p: [-0.95, -0.45, 0], R: 1.0 }] },
    oac:  { a: { el: 'O', lp: 3, q: -1 }, t: [{ grp: 'Ac', p: [-0.95, -0.42, 0], R: 1.15 }] },
    meoh: { a: { el: 'O', lp: 2 }, t: [{ el: 'H', p: [-0.34, 0.58, 0] }, { grp: 'Me', p: [-0.48, -0.82, 0], R: 1.0 }] },
    acoh: { a: { el: 'O', lp: 2 }, t: [{ el: 'H', p: [-0.34, 0.58, 0] }, { grp: 'Ac', p: [-0.52, -0.9, 0], R: 1.15 }] },
    // the solvent, when a proton has to go somewhere and the reagent cannot take it (E1 with iodide or azide)
    sp:   { a: { el: 'O', lp: 2 }, t: [{ el: 'H', p: [-0.34, 0.58, 0] }, { grp: 'Et', p: [-0.5, -0.86, 0], R: 1.12 }] },
    sa:   { a: { el: 'O', lp: 2 }, t: [{ grp: 'SMe₂', p: [-1.05, -0.3, 0], R: 1.4, o: 2 }] }
  };
  function addReagent(m, key, pre){
    var d = RG3[key], ids = [pre + '0'];
    atom(m, { id: pre + '0', el: d.a.el, lab: d.a.el, p: [0, 0, 0], lp: d.a.lp, q: d.a.q, rg: pre, loc: [0, 0, 0] });
    d.t.forEach(function(t, i){
      var id = pre + (i + 1);
      atom(m, { id: id, el: t.grp ? 'G' : t.el, lab: t.grp || t.el, R: t.R, p: [0, 0, 0], lp: t.lp, q: t.q, rg: pre, loc: t.p });
      bondTo(m, t.par ? pre + t.par : pre + '0', id, t.o || 1);
      ids.push(id);
    });
    return ids;
  }

  /* A state: where every atom is, every bond's order, lone pairs, charges, how visible each atom is. */
  function key2(a, b){ return a < b ? a + '|' + b : b + '|' + a; }
  function initState(m){
    var K = { P: {}, B: {}, LP: {}, Q: {}, O: {} };
    m.atoms.forEach(function(a){ K.P[a.id] = a.p.slice(); K.LP[a.id] = a.lp; K.Q[a.id] = a.q; K.O[a.id] = 1; });
    m.bonds.forEach(function(b){ K.B[key2(b.a, b.b)] = b.o; });
    return K;
  }
  function cloneS(K){
    var o = { P: {}, B: {}, LP: {}, Q: {}, O: {} };
    Object.keys(K.P).forEach(function(k){ o.P[k] = K.P[k].slice(); });
    ['B', 'LP', 'Q', 'O'].forEach(function(n){ Object.keys(K[n]).forEach(function(k){ o[n][k] = K[n][k]; }); });
    return o;
  }
  function nbrs(m, K, id){ var out = []; m.bonds.forEach(function(b){ if(K.B[key2(b.a, b.b)] > 0){ if(b.a === id) out.push(b.b); else if(b.b === id) out.push(b.a); } }); return out; }
  function subtree(m, K, from, root){
    var seen = {}, out = [];
    seen[from] = 1;
    (function walk(k){ if(seen[k]) return; seen[k] = 1; out.push(k); nbrs(m, K, k).forEach(walk); })(root);
    return out;
  }
  // place a reagent: its attacking atom at `at`, its own +x along dir
  var TAIL = 0;   // the turn (radians) of a reagent's trailing atoms about its line of approach, per substrate (VIEW[id][4])
  function putReagent(m, K, pre, at, dir){
    var up = [0, Math.cos(TAIL), Math.sin(TAIL)];
    var x = vnorm(dir), y = vnorm(vsub(up, vmul(x, vdot(up, x)))), z = vcross(x, y);
    m.atoms.forEach(function(a){ if(a.rg !== pre) return; K.P[a.id] = vadd(at, vadd(vmul(x, a.loc[0]), vadd(vmul(y, a.loc[1]), vmul(z, a.loc[2])))); });
  }
  function moveIds(K, ids, d){ ids.forEach(function(k){ K.P[k] = vadd(K.P[k], d); }); }
  /* The groups on a carbon: flat (x component of each bond zeroed: a carbocation, or one end of a new double bond),
     lean (sign: the x component set to sign/3, tetrahedral, leaning away from what came in), or mirrored through the
     carbon (the SN2 umbrella). Each group's whole branch moves with it. skip: neighbours that stay. */
  /* how = 'flat' translates each branch (so a beta H stays along the empty p orbital, as E1 needs); a lean (a number)
     turns each branch rigidly about the carbon, from its shape in ref (default: as it is now), so the angles inside a
     branch stay tetrahedral through the umbrella flip (recheck 1). */
  function rotTo(a, b){
    var ax = vcross(a, b), sn = vlen(ax), cs = vdot(a, b);
    if(sn < 1e-9) return function(v){ return v.slice(); };
    ax = vmul(ax, 1 / sn);
    return function(v){ return vadd(vadd(vmul(v, cs), vmul(vcross(ax, v), sn)), vmul(ax, vdot(ax, v) * (1 - cs))); };
  }
  /* ax: the axis the shape is taken about (default x, the leaving group's axis); after a 1,2-shift the new cation's
     empty p orbital is not along x, so its flattening and its umbrella are taken about that orbital instead */
  function reshape(m, K, c, how, skip, ref, ax){
    ax = ax || [1, 0, 0];
    var cp = K.P[c];
    nbrs(m, K, c).forEach(function(n){
      if((skip && skip[n]) || (m.fixed && m.fixed[n])) return;
      var d = vsub(K.P[n], cp), L0 = vlen(d), ids = subtree(m, K, c, n);
      if(how === 'mirror'){ ids.forEach(function(k){ var p = K.P[k]; K.P[k] = [2 * cp[0] - p[0], p[1], p[2]]; }); return; }
      var yz = vnorm(vsub(d, vmul(ax, vdot(d, ax)))), t;
      if(how === 'flat'){ moveIds(K, ids, vsub(vadd(cp, vmul(yz, L0)), K.P[n])); return; }
      t = vadd(vmul(ax, how / 3), vmul(yz, SQ));
      var R0 = ref || K, c0 = R0.P[c], d0 = vnorm(vsub(R0.P[n], c0)), rot = rotTo(d0, vnorm(t));
      var np = ids.map(function(k){ return vadd(cp, rot(vsub(R0.P[k], c0))); });
      ids.forEach(function(k, i){ K.P[k] = np[i]; });
    });
  }

  /* ---- The sequence for one flask ------------------------------------------

     frames[i] are states; steps take the picture from one to the next: enter (the reagent slides in), hold (a pause
     with the names of what is there), approach, react (curved arrows draw in, the electron pairs fly along them and
     the bonds, charges and groups change with them), drift (the pieces part). */
  /* The reagent waits close to the molecule (review round 1: the scene was too wide to read on a phone). face: the
     side an SN1 nucleophile comes from, -1 the back (opposite where bromide left, inversion) or 1 the front (retention);
     the page alternates it, so the two plays together show a racemic mix. */
  var WAIT = [-2.12, -0.15, 0], ENTER = [-2.45, -0.15, 0], WAIT_F = [2.6, -1.8, 0], ENTER_F = [2.95, -1.8, 0], SN1_DRIFT = [0.05, 1.25, 0];
  function sequence(sub, rgt, solvent, path, p, phi0, tail, face){
    var front = path === 'SN1' && face === 1;
    TAIL = (tail == null ? ((VIEW[skOf(sub)] || VIEW0)[4] || 0) : tail) * Math.PI / 180;
    var m = substrate3d(sub, phi0), K, frames = [], steps = [], mods = { start: null };
    var rg = addReagent(m, rgt.id, 'r');
    var e1Base = null;
    if(path === 'E1' && rgt.base === 0 && rgt.nu >= 2){ e1Base = addReagent(m, solvent.id === 'aprotic' ? 'sa' : 'sp', 's'); }
    K = initState(m);
    putReagent(m, K, 'r', front ? ENTER_F : ENTER, front ? [-1, 0.25, 0] : [1, 0, 0]);
    if(e1Base) putReagent(m, K, 's', vadd(ENTER, [0.3, 2.3, 0]), [1, 0, 0]);
    m.atoms.forEach(function(a){ if(a.rg) K.O[a.id] = 0; });
    frames.push(K);
    function next(kind, ms, edit, extra){
      var N = cloneS(frames[frames.length - 1]);
      if(edit) edit(N);
      frames.push(N);
      var s = { kind: kind, ms: ms, from: frames.length - 2, to: frames.length - 1 };
      if(extra) Object.keys(extra).forEach(function(k){ s[k] = extra[k]; });
      steps.push(s);
      return N;
    }
    next('enter', 520, function(N){
      if(front) putReagent(m, N, 'r', WAIT_F, [-1, 0.25, 0]);
      else putReagent(m, N, 'r', e1Base ? vadd(WAIT, [-0.4, -1.9, 0]) : WAIT, [1, 0, 0]);
      if(e1Base) putReagent(m, N, 's', vadd(WAIT, [0.3, 2.3, 0]), [1, 0, 0]);
      m.atoms.forEach(function(a){ if(a.rg) N.O[a.id] = 1; });
    });
    next('hold', 520, null, { names: 'start' });
    var A = m.by.a.p, rA = 'r0', shiftAt = null, shiftAx = null;
    var betaKey = (path === 'E2' && rgt.hofmann && m.beta.b2) ? 'b2' : 'b1', beta = m.beta[betaKey];
    // a bond a step makes is known to the molecule from the start (order 0 until that step)
    function link(a, b){ if(!m.bonds.some(function(x){ return key2(x.a, x.b) === key2(a, b); })) m.bonds.push({ a: a, b: b, o: 0 }); }
    // the leaving group leaves along its bond's axis (on a ring, a little toward the viewer, so it passes in front of the ring)
    var LB = m.by.lg.p[0], lgOff = sub.ring ? [LB + 0.5, 0.12, 0.7] : [LB + 0.5, 0.12, 0];
    var ring = !!m.fixed, eq = ring ? vnorm(vsub(m.by.ha.p, A)) : null;
    // the leaving group moves as one piece (a tosylate's Ts ball goes with its oxygen)
    function moveLG(N, to){ var d = vsub(to, N.P.lg); N.P.lg = to; if(m.by.lgT) N.P.lgT = vadd(N.P.lgT, d); }
    function lg(N){ N.B[key2('a', 'lg')] = 0; N.LP.lg += 1; N.Q.lg = -1; moveLG(N, vadd(A, lgOff)); }
    function attackSub(N, who, at){
      at = at || 'a';
      link(at, who); N.B[key2(at, who)] = 1; N.LP[who] = (N.LP[who] || 0) - 1; N.Q[who] = (N.Q[who] || 0) + 1;
    }
    // the ring's equatorial group (a hydrogen, or a methyl with its hydrogen) moves as one piece
    // (a methyl's hydrogen turns with it: it pointed back toward the leaving group's side and now points away from alpha)
    function moveEq(N, to){ var c0 = N.P.ha; m.atoms.forEach(function(a){ if(a.par === 'ha'){ var d = vsub(N.P[a.id], c0); N.P[a.id] = vadd(to, [-d[0], d[1], d[2]]); } }); N.P.ha = to; }
    var eqLen = m.by.ha && m.by.ha.el === 'C' ? BL.CC : BL.XH;
    function protonOff(base){
      // a neutral nucleophile that bonded keeps an extra H: it goes to the solvent
      var hId = base === 'r' ? m.atoms.filter(function(a){ return a.rg === 'r' && a.el === 'H'; })[0] : null;
      if(!hId) return;
      next('react', 1000, function(N){
        N.B[key2('r0', hId.id)] = 0; N.LP.r0 += 1; N.Q.r0 -= 1; N.Q[hId.id] = 1;
        N.P[hId.id] = vadd(N.P[hId.id], vmul(vnorm(vsub(N.P[hId.id], N.P.r0)), 0.75));   // straight out along its old bond
      }, { arrows: [{ from: { bond: ['r0', hId.id] }, to: { atom: 'r0' } }], say: 'H⁺ to the solvent' });
      next('drift', 520, function(N){ N.P[hId.id] = vadd(N.P[hId.id], vmul(vnorm(vsub(N.P[hId.id], N.P.r0)), 0.4)); N.O[hId.id] = 0; });
    }
    function neutralNu(){ return !RG3[rgt.id].a.q; }
    if(path === 'SN2'){
      next('approach', 520, function(N){ putReagent(m, N, 'r', vadd(A, [-2.05, 0, 0]), [1, 0, 0]); });
      next('react', 1500, function(N){
        attackSub(N, rA); lg(N);
        if(ring){
          /* on the ring the carbon inverts in place: the nucleophile ends in hydrogen's old equatorial slot and the
             hydrogen takes the axial one bromide left (Br up, Nu down: trans, as the backside attack makes it) */
          putReagent(m, N, 'r', vadd(A, eq), vnorm(vsub([1, 0, 0], eq))); moveEq(N, vadd(A, [eqLen, 0, 0]));
        } else { putReagent(m, N, 'r', vadd(A, [-1.0, 0, 0]), [1, 0, 0]); reshape(m, N, 'a', 1, { lg: 1, r0: 1 }); }   // the umbrella: each group swings through to the other side, its branch carried along
      }, { arrows: [{ from: { lp: rA }, to: { atom: 'a' } }, { from: { bond: ['a', 'lg'] }, to: { atom: 'lg' } }] });
      next('drift', 560, function(N){ moveLG(N, vadd(N.P.lg, [0.3, 0.06, 0])); });
      if(neutralNu()) protonOff('r');
    } else if(path === 'SN1' || path === 'E1'){
      var preIon = cloneS(frames[frames.length - 1]);   // the branches' shapes before the cation flattened them
      next('react', 1500, function(N){ lg(N); N.Q.a = 1; reshape(m, N, 'a', 'flat', { lg: 1 }); },
        { arrows: [{ from: { bond: ['a', 'lg'] }, to: { atom: 'lg' } }] });
      // bromide drifts off below the axis, so the cation's front face is open too
      next('drift', 520, function(N){ moveLG(N, vadd(N.P.lg, SN1_DRIFT)); });
      next('hold', 800, null, { names: 'cation' });
      /* A 1,2-shift (two skeletons): the group anti to the leaving group on the next carbon sits along the empty p
         orbital; it moves over with its bonding pair, alpha takes it (and goes tetrahedral), and the positive charge
         moves to the carbon it left, which goes flat. Everything after happens at that carbon (site). */
      if(sub.shift && m.mig){
        var mg = m.mig;
        shiftAt = mg.c;
        next('react', 1300, function(N){
          link('a', mg.g); N.B[key2(mg.c, mg.g)] = 0; N.B[key2('a', mg.g)] = 1; N.Q.a = 0; N.Q[mg.c] = 1;
          var gid = [mg.g].concat(m.atoms.filter(function(a){ return a.par === mg.g; }).map(function(a){ return a.id; }));
          var to = vadd(A, [-(mg.kind === 'H' ? BL.XH : BL.CC), 0, 0]);
          moveIds(N, gid, vsub(to, N.P[mg.g]));
          reshape(m, N, 'a', 1, mapOf([mg.g, 'lg']));   // alpha tetrahedral again: its three old groups lean +x, the new one at -x
          var u = vnorm(vsub(N.P.a, N.P[mg.c]));
          shiftAx = vnorm(vsub([1, 0, 0], vmul(u, u[0])));   // the new cation's p orbital: across its plane, which holds the bond to alpha
          reshape(m, N, mg.c, 'flat', mapOf(['a']), null, shiftAx);
        }, { arrows: [{ from: { bond: [mg.c, mg.g] }, to: { atom: 'a' } }], say: mg.kind === 'H' ? 'hydride shift' : 'methyl shift' });
        next('hold', 800, null, { names: 'shifted' });
      }
      var site = shiftAt || 'a', SP = function(N){ return N.P[site]; };
      if(path === 'SN1'){
        var sd = front ? 1 : -1;
        if(shiftAt){
          next('approach', 560, function(N){ putReagent(m, N, 'r', vadd(SP(N), vmul(shiftAx, 2.05 * sd)), vmul(shiftAx, -sd)); });
          next('react', 1300, function(N){
            attackSub(N, rA, site); N.Q[site] = 0;
            putReagent(m, N, 'r', vadd(SP(N), vmul(shiftAx, sd)), vmul(shiftAx, -sd)); reshape(m, N, site, -sd, mapOf(['r0', 'a']), null, shiftAx);
          }, { arrows: [{ from: { lp: rA }, to: { atom: site } }] });
        } else {
          next('approach', 560, function(N){ if(ring && !front) putReagent(m, N, 'r', vadd(A, vmul(eq, 2.05)), vnorm(vsub([1, 0, 0], eq))); else putReagent(m, N, 'r', vadd(A, [2.05 * sd, 0, 0]), [-sd, 0, 0]); });
          next('react', 1300, function(N){
            attackSub(N, rA); N.Q.a = 0;
            if(ring && !front){ putReagent(m, N, 'r', vadd(A, eq), vnorm(vsub([1, 0, 0], eq))); moveEq(N, vadd(A, [eqLen, 0, 0])); }
            else { putReagent(m, N, 'r', vadd(A, [1.0 * sd, 0, 0]), [-sd, 0, 0]); reshape(m, N, 'a', -sd, { r0: 1 }, preIon); }
          }, { arrows: [{ from: { lp: rA }, to: { atom: 'a' } }] });
        }
        if(neutralNu()) protonOff('r');
      } else {
        var bp = e1Base ? 's' : 'r', b0 = bp + '0';
        // after a shift the proton comes off alpha (its first hydrogen), next to the new cation: the double bond is alpha=site
        var hc = shiftAt ? 'a' : beta.c, hh = shiftAt ? 'x0' : beta.h;
        if(shiftAt) beta = { c: site, h: hh };
        var hdir = function(N){ return shiftAt ? vnorm(vsub(N.P[hh], N.P[hc])) : [-1, 0, 0]; };
        next('approach', 620, function(N){ var d = hdir(N); putReagent(m, N, bp, vadd(N.P[hh], vmul(d, 1.08)), vmul(d, -1)); });
        next('react', 1400, function(N){
          var d = hdir(N), at = vadd(N.P[hh], vmul(d, 0.3));
          N.B[key2(hc, hh)] = 0; N.B[key2(site, hc)] = 2; N.Q[site] = 0;
          link(b0, hh); N.B[key2(b0, hh)] = 1; N.LP[b0] -= 1; N.Q[b0] = (N.Q[b0] || 0) + 1;
          putReagent(m, N, bp, vadd(at, vmul(d, BL.XH)), vmul(d, -1)); N.P[hh] = at;
          reshape(m, N, hc, 'flat', mapOf([site, hh]), null, shiftAt ? shiftAx : null);
        }, { arrows: [{ from: { lp: b0 }, to: { atom: hh } }, { from: { bond: [hc, hh] }, to: { bond: [site, hc] } }] });
        next('drift', 560, function(N){ var d = hdir(N); moveIds(N, m.atoms.filter(function(a){ return a.rg === bp; }).map(function(a){ return a.id; }).concat([hh]), shiftAt ? vmul(d, 0.5) : [-0.45, -0.2, 0]); });
      }
    } else if(path === 'E2'){
      next('approach', 560, function(N){ putReagent(m, N, 'r', vadd(N.P[beta.h], [-1.1, 0, 0]), [1, 0, 0]); });
      next('react', 1600, function(N){
        var at = vadd(N.P[beta.h], [-0.3, 0, 0]);
        N.B[key2(beta.c, beta.h)] = 0; N.B[key2('a', beta.c)] = 2;
        link(rA, beta.h); N.B[key2(rA, beta.h)] = 1; N.LP[rA] -= 1; N.Q[rA] = (N.Q[rA] || 0) + 1;
        putReagent(m, N, 'r', vadd(at, [-BL.XH, 0, 0]), [1, 0, 0]); N.P[beta.h] = at;
        lg(N);
        reshape(m, N, 'a', 'flat', mapOf(['lg'].concat(m.fixed ? Object.keys(m.fixed) : [])));
        reshape(m, N, beta.c, 'flat', mapOf(['a', beta.h].concat(m.fixed ? Object.keys(m.fixed) : [])));
      }, { arrows: [{ from: { lp: rA }, to: { atom: beta.h } }, { from: { bond: [beta.c, beta.h] }, to: { bond: ['a', beta.c] } }, { from: { bond: ['a', 'lg'] }, to: { atom: 'lg' } }] });
      next('drift', 560, function(N){
        moveLG(N, vadd(N.P.lg, [0.3, 0.08, 0]));
        moveIds(N, rg.concat([beta.h]), [-0.45, -0.2, 0]);
      });
    } else {
      // no reaction: the reagent comes in to the back of the carbon and goes back
      next('approach', 620, function(N){ putReagent(m, N, 'r', vadd(A, [-2.0, 0, 0]), [1, 0, 0]); });
      next('bounce', 700, function(N){ putReagent(m, N, 'r', WAIT, [1, 0, 0]); }, { names: 'none' });
    }
    next('hold', 0, null, { names: 'end' });
    return { m: m, frames: frames, steps: steps, path: path, beta: beta, site: shiftAt || 'a', shift: !!shiftAt, face: path === 'SN1' ? (front ? 1 : -1) : 0, view: VIEW[skOf(sub)] || VIEW0 };
  }
  function mapOf(list){ var o = {}; list.forEach(function(k){ o[k] = 1; }); return o; }

  /* ---- Practice that does not run out ----------------------------------------------------

     Every flask the tool can call with confidence, grouped by the path that wins: skeleton x leaving group x reagent x
     solvent x heat, less the flasks a course would not set or grade: a weak nucleophile in an aprotic solvent (water
     is the solvent in a solvolysis), an ionization in an aprotic solvent, anything predict() marks contested (rules
     that courses teach differently, an identity swap). Test yourself draws the path first, each with equal weight
     (No reaction less often), then a flask from that path not seen in the last 40, with a named solvent. */
  var POOL = null;
  function pool(){
    if(POOL) return POOL;
    POOL = { SN1: [], SN2: [], E1: [], E2: [], 'No reaction': [] };
    SUBSTRATES.forEach(function(sub){ REAGENTS.forEach(function(rgt){ SOLVENTS.forEach(function(solvent){ [false, true].forEach(function(heat){
      var weak = rgt.nu <= 1 && rgt.base <= 1;
      if(weak && solvent.id !== 'protic') return;
      var c = { sub: sub, rgt: rgt, solvent: solvent, heat: heat }, p = predict(c);
      if(p.contested || !POOL[p.major]) return;
      if((p.major === 'SN1' || p.major === 'E1') && solvent.id !== 'protic') return;
      c.id = sub.id + '/' + rgt.id + '/' + solvent.id + (heat ? '/h' : '');
      POOL[p.major].push(c);
    }); }); }); });
    return POOL;
  }
  /* A solvent a chemist would name for this flask: the solvolysis reagent is its own solvent; an alkoxide goes in its
     alcohol; NaI goes in acetone; a flask whose E1 needs the solvent to take the proton in an aprotic solvent says
     DMSO (the picture draws it). */
  var PROTIC_NAMES = ['ethanol', 'methanol', 'water'], APROTIC_NAMES = ['DMSO', 'DMF', 'acetone', 'acetonitrile'];
  function solventName(c, rnd){
    rnd = rnd || Math.random;
    var r = c.rgt.id;
    if(c.solvent.id === 'protic'){
      var own = { h2o: 'water', meoh: 'methanol', etoh: 'ethanol', acoh: 'acetic acid', oet: 'ethanol', ome: 'methanol', otbu: 'tert-butanol', dbu: 'ethanol' }[r];
      return own || PROTIC_NAMES[Math.floor(rnd() * PROTIC_NAMES.length)];
    }
    var p = predict(c);
    if((p.major === 'E1' || p.minor === 'E1') && c.rgt.base === 0 && c.rgt.nu >= 2) return 'DMSO';
    if(r === 'i') return 'acetone';
    /* a strong base never in acetone or acetonitrile (it would take their α hydrogen or add to them): an acetylide in
       DMSO, DMF, THF or liquid ammonia; KOtBu and DBU in DMSO, DMF or THF; hydroxide and alkoxides in DMSO or DMF */
    var pick = function(list){ return list[Math.floor(rnd() * list.length)]; };
    if(r === 'acet') return pick(['DMSO', 'DMF', 'THF', 'liquid ammonia']);
    if(r === 'otbu' || r === 'dbu') return pick(['DMSO', 'DMF', 'THF']);
    if(c.rgt.base >= 3) return pick(['DMSO', 'DMF']);
    return APROTIC_NAMES[Math.floor(rnd() * APROTIC_NAMES.length)];
  }
  var PATH_W = [['SN1', 0.225], ['SN2', 0.225], ['E1', 0.225], ['E2', 0.225], ['No reaction', 0.1]];
  function drawFlask(recent, paths, rnd){
    rnd = rnd || Math.random;
    var P = pool(), ws = PATH_W.filter(function(w){ return !paths || paths.indexOf(w[0]) >= 0; }), tot = ws.reduce(function(t, w){ return t + w[1]; }, 0);
    var x = rnd() * tot, path = ws[ws.length - 1][0];
    for(var i = 0; i < ws.length; i++){ x -= ws[i][1]; if(x <= 0){ path = ws[i][0]; break; } }
    var list = P[path], pick = null;
    for(var t = 0; t < 60 && !pick; t++){ var c = list[Math.floor(rnd() * list.length)]; if(!recent || recent.indexOf(c.id) < 0) pick = c; }
    if(!pick) pick = list[Math.floor(rnd() * list.length)];
    var f = { sub: pick.sub, rgt: pick.rgt, solvent: pick.solvent, heat: pick.heat, id: pick.id };
    f.sname = solventName(f, rnd);
    return f;
  }
  function flaskWords(c){
    return upper0(c.sub.name) + ' + ' + c.rgt.name + ' in ' + (c.sname || c.solvent.example) + ' (' + c.solvent.name.toLowerCase() + '), ' + (c.heat ? 'heated' : 'room temperature');
  }
  function upper0(s){ s = String(s || ''); if(/^tert-/.test(s) || /^sec-/.test(s)) return s.slice(0, s.indexOf('-') + 1) + upper0(s.slice(s.indexOf('-') + 1)); if(/^[(0-9]/.test(s)) return s; return s.charAt(0).toUpperCase() + s.slice(1); }

  /* For scripts/test/ochem-tools-upgrade.test.mjs and tool-content.test.mjs: the engine, the drawings and the 3D
     sequences, so the products and every frame can be checked against the verdict they illustrate. */
  window.OchemReactionPredictor = { predict: predict, mixture: mixture, productDrawing: productDrawing, productOf: productOf,
    sequence: sequence, substrate3d: substrate3d,
    // for the view search (scripts): where the front face nucleophile waits and where bromide drifts in SN1 and E1
    tune: function(o){ if(o.waitF){ WAIT_F = o.waitF; ENTER_F = vadd(o.waitF, [0.5, 0, 0]); } if(o.drift) SN1_DRIFT = o.drift; }, sites: sites, build: build, DRAW: DRAW, SUBSTRATES: SUBSTRATES,
    REAGENTS: REAGENTS, SOLVENTS: SOLVENTS, MECH_LINK: MECH_LINK, VIEWS: VIEW, SKELETONS: SKELETONS, LGS: LGS, findSub: findSub,
    pool: pool, drawFlask: drawFlask, solventName: solventName, flaskWords: flaskWords };

  var quizMounted = false;
  function mountQuiz(){
    if(quizMounted) return; quizMounted = true;
    /* ---- Check yourself ---------------------------------------------------
       The tool already makes you commit before it reveals, which is most of the
       way to a quiz. What it cannot do is choose the hard combinations for you:
       left alone, people set the substrate once and then click through reagents,
       which drills one row of the table.

       So the quiz picks the combination, and it picks from the whole space —
       the same predict() that answers the main panel answers this, so there is
       no second decision procedure to keep in step. Combinations where the
       engine hedges are thrown back: a question whose honest answer is "it
       depends, you'd get a mixture" is a fine thing for the sandbox to show and
       a bad thing to score an answer against. */
    if(window.OchemToolQuiz){
      window.OchemToolQuiz.mount(document.getElementById('tool-quiz'), {
        slug: 'reaction-predictor',
        rounds: 6,
        intro: 'Substrate, reagent, solvent, heat: which mechanism wins?',
        make: function(recent){
          /* the path first (the four, equally), then a flask from the pool for it (not one of the recent ids) */
          var pick = drawFlask(recent, ['SN1', 'SN2', 'E1', 'E2']);
          if(!pick) return null;
          var res = predict(pick);
          pick._id = pick.id;
          if(!pick) return null;

          /* The deciding factor, in the engine's own words, is the thing worth
             carrying away — "SN2, because the substrate is primary and there is
             nowhere for a cation to form" teaches something that "SN2" does
             not. */
          var reasons = (res.reasons || []).filter(function(x){ return x.leans; });
          var why = reasons.length
            ? reasons.map(function(x){ return '<b>' + esc(x.factor) + ':</b> ' + esc(String(x.text).replace(/\s—\s/g, ': ').replace(/—/g, ', ')); }).join(' ')
            : '';

          return {
            id: pick._id,
            term: res.major.toLowerCase() + '-reaction', topic: res.major.toLowerCase(),
            prompt: '<span class="tformula">' + esc(pick.sub.formula) + '</span> (' + esc(pick.sub.name) + ') + <b>' +
                    esc(pick.rgt.name) + '</b>, in ' + esc(pick.sname) + ' (' + esc(pick.solvent.name.toLowerCase()) +
                    ')' + (pick.heat ? ', heated' : ', at room temperature') +
                    '. Which mechanism dominates?',
            options: ['SN1', 'SN2', 'E1', 'E2'].map(function(m){
              return { id:m, label:m, correct: m === res.major };
            }),
            explain: '<b>' + esc(res.major) + '</b>' +
                     (res.minor ? ', with some ' + esc(res.minor) + ' alongside it' : '') + '. ' + why
          };
        }
      });
    }


  }

  var K = window.LevlKit2, studio = window.OchemStudio || null, Kit = window.OchemStudioKit, PB = window.OchemPushBoard;
  if(!K || !studio || !Kit || !Kit.kit2 || !PB || !Chem || !B){
    mountQuiz();
    if(root.insertAdjacentHTML) root.insertAdjacentHTML('beforeend', '<p class="tnote tnote--info">This tool needs a newer copy of the page. Reload to get it.</p>');
    return;
  }
  var f1 = PB.f1, ease = PB.ease, seg = PB.seg;
  function mk(tag, cls, html){ var d = document.createElement(tag); if(cls) d.className = cls; if(html != null) d.innerHTML = html; return d; }
  function byId(id){ return document.getElementById(id); }
  function upper(s){ s = String(s || ''); if(/^tert-/.test(s)) return 'tert-' + upper(s.slice(5)); if(/^sec-/.test(s)) return 'sec-' + upper(s.slice(4)); return s.charAt(0).toUpperCase() + s.slice(1); }
  var PHONE = false;

  /* ---- words ---------------------------------------------------------------- */
  var CLS = { methyl: 'methyl C', '1': '1° carbon', '1-hindered': 'hindered 1°', '2': '2° carbon', '3': '3° carbon', benzylic: 'benzylic C', allylic: 'allylic C' };
  var KIND = { oh: 'strong base', oet: 'strong base', ome: 'strong base', acet: 'strong base', otbu: 'bulky base', dbu: 'bulky base', sh: 'good nucleophile',
    sme: 'good nucleophile', cn: 'good nucleophile', n3: 'good nucleophile', i: 'good nucleophile', nh3: 'fair nucleophile', oac: 'fair nucleophile',
    h2o: 'weak: solvent', meoh: 'weak: solvent', etoh: 'weak: solvent', acoh: 'weak: solvent' };
  var TITLE = { SN2: 'SN2: one step', E2: 'E2: one step', SN1: 'SN1: cation first', E1: 'E1: cation first' };
  var RGROUPS = [
    { label: 'Strong base and nucleophile', ids: ['oh', 'oet', 'ome', 'acet'] },
    { label: 'Bulky strong base', ids: ['otbu', 'dbu'] },
    { label: 'Good nucleophile, weak base', ids: ['sh', 'sme', 'cn', 'n3', 'i'] },
    { label: 'Fair nucleophile', ids: ['nh3', 'oac'] },
    { label: 'Weak (solvolysis)', ids: ['h2o', 'meoh', 'etoh', 'acoh'] }
  ];
  function isSub(m){ return m === 'SN1' || m === 'SN2'; }
  function whyNone(s){
    var c = s.sub.cls, r = s.rgt;
    if(r.protic === 'gone' && s.solvent.id === 'protic') return 'solvent protonates it';
    if(r.id === 'i' && s.sub.lg === 'I') return 'I⁻ for I⁻: no change';
    if(c === '1-hindered' || s.sub.slowSN2) return 'backside blocked';
    if((c === 'benzylic' || c === 'allylic') && r.nu === 0) return 'no β-H to take';
    if(r.nu === 0) return 'not a nucleophile';
    return 'too weak to attack';
  }
  function clean(t){ return String(t).replace(/\s—\s/g, ': ').replace(/—/g, ', '); }

  /* ---- state ---------------------------------------------------------------- */
  var state = { sub: findSub('bubr2'), rgt: REAGENTS[1], solvent: SOLVENTS[0], heat: false };
  var MODE = { mode: 'explore', part: null };
  var quiz = { flask: null, guess: null, revealed: false, score: { right: 0, total: 0 }, recent: [] };
  var RECENT = 40;
  function cur(){ return MODE.mode === 'quiz' && MODE.part === 'call' && quiz.flask ? quiz.flask : state; }

  /* ---- the stage ------------------------------------------------------------ */
  var stage = mk('div', 'rp2 pb2');
  var head = K.head({ purpose: 'Substrate and reagent decide SN1, SN2, E1 or E2.', how: { label: 'Show me how', onClick: function(){ startTour(); } } });
  stage.appendChild(head.el);
  var sceneBox = mk('div', 'rp2-scene');
  /* Two layers: the still backdrop and tray behind, the molecule and its arrows in front on a layer of its own, so a
     frame repaints only what moves (performance at CPU x4). */
  sceneBox.innerHTML = '<svg class="rp2-svg rp2-back" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep" aria-hidden="true"><defs>' + PB.defs() + '</defs>' +
    '<rect class="rp2-wall" x="0" y="0" width="100%" height="100%" fill="url(#rs2g-bg)"/><ellipse class="rp2-spot" fill="url(#rs2g-spot)"/>' +
    '<g class="rp2-trayg"></g></svg><svg class="rp2-svg rp2-front" xmlns="http://www.w3.org/2000/svg" data-ls-text="keep" aria-hidden="true"><g class="rp2-mol"><g class="rp2-gl"></g><g class="rp2-sh"></g><g class="rp2-bo"></g><g class="rp2-at"></g><g class="rp2-lp"></g><g class="rp2-ch"></g></g>' +
    '<g class="rp2-ar"></g><g class="rp2-fly"></g></svg><div class="rs2-labs" aria-hidden="true"></div>';
  stage.appendChild(sceneBox);
  var svg = sceneBox.querySelector('.rp2-front'), svgBack = sceneBox.querySelector('.rp2-back'), G = {};
  ['trayg', 'mol', 'gl', 'sh', 'bo', 'at', 'lp', 'ch', 'ar', 'fly'].forEach(function(n){ G[n] = sceneBox.querySelector('.rp2-' + n); });
  var spot = svgBack.querySelector('.rp2-spot'), labsEl = sceneBox.querySelector('.rs2-labs'), layer = K.layer(sceneBox);
  var bar = mk('div', 'rp2-bar');
  bar.innerHTML = '<div class="rp2-picks"><label class="rs2-pick rp2-pick"><span>Substrate</span><select id="rpSubSel" aria-label="Substrate"></select></label>' +
    '<label class="rs2-pick rp2-pick is-main"><span>Reagent</span><select id="rpRgtSel" aria-label="Reagent"></select></label></div>' +
    '<div class="rp2-cond"><div class="rp2-seg" role="group" aria-label="Solvent"><button type="button" data-solv="protic" title="EtOH, H₂O">Protic</button><button type="button" data-solv="aprotic" title="DMSO, DMF, acetone">Aprotic</button></div>' +
    '<button type="button" class="rp2-heat" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.4 1.2-3.9 2.4-5 .2 1.6 1 2.6 2 3 0-3 .2-5.6.6-8z"/></svg><span>Heat</span></button>' +
    '<button type="button" class="rp2-replay" aria-label="Play it again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg></button></div>';
  layer.el.appendChild(bar);
  var subSel = bar.querySelector('#rpSubSel'), rgtSel = bar.querySelector('#rpRgtSel'), segEl = bar.querySelector('.rp2-seg'),
    heatBtn = bar.querySelector('.rp2-heat'), replayBtn = bar.querySelector('.rp2-replay');
  var cardsEl = mk('div', 'rp2-cards'); layer.el.appendChild(cardsEl);
  var lines = mk('div', 'rp2-lines');
  var cause = K.cause({ label: 'Why' });
  lines.appendChild(cause.el);
  stage.appendChild(lines);
  var live = mk('p', 'tk2-sr'); live.setAttribute('aria-live', 'polite'); stage.appendChild(live);
  function say(t){ live.textContent = ''; setTimeout(function(){ live.textContent = t; }, 40); }

  function fillPickers(){
    var built = state.sub.generic ? state.sub : null;
    // the skeletons as bromides, grouped; a flask opened with another leaving group (a link, Call the path) is listed too
    var extra = !built && state.sub.lg && state.sub.lg !== 'Br' ? state.sub : null;
    subSel.innerHTML = SGROUPS.map(function(g){ return '<optgroup label="' + esc(g.label) + '">' + g.ids.map(function(id){ var s = findSub(id); return '<option value="' + s.id + '">' + esc(upper(s.name)) + '</option>'; }).join('') + '</optgroup>'; }).join('') +
      (extra ? '<optgroup label="This flask"><option value="' + extra.id + '">' + esc(upper(extra.name)) + '</option></optgroup>' : '') +
      (built ? '<optgroup label="Yours"><option value="__built">' + esc(built.name || 'Your substrate') + '</option></optgroup>' : '');
    rgtSel.innerHTML = RGROUPS.map(function(g){ return '<optgroup label="' + esc(g.label) + '">' + g.ids.map(function(id){ var r = find(REAGENTS, id); return '<option value="' + id + '">' + esc(r.name) + '</option>'; }).join('') + '</optgroup>'; }).join('');
  }
  function find(list, id){ for(var i = 0; i < list.length; i++) if(list[i].id === id) return list[i]; return null; }
  function paintControls(){
    subSel.value = state.sub.generic ? '__built' : state.sub.id;
    rgtSel.value = state.rgt.id;
    [].forEach.call(segEl.querySelectorAll('button'), function(b){ var on = b.getAttribute('data-solv') === state.solvent.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    heatBtn.setAttribute('aria-pressed', state.heat ? 'true' : 'false'); heatBtn.classList.toggle('on', state.heat);
  }

  /* ---- layout ----------------------------------------------------------------- */
  /* On a phone the stage is as tall as the first screen allows, so the tray and the cause line end at the fold
     (recheck 1): the screen's height less the stage's top on the page, the cause line and the gap. In Call the path
     the question comes first on a phone, so the stage keeps its own height there. */
  function sizeStage(){
    var phone = window.innerWidth <= 640, call = MODE.mode === 'quiz' && MODE.part === 'call';
    if(!phone || call){ if(sceneBox.style.height) sceneBox.style.height = ''; return; }
    var top = sceneBox.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
    var h = Math.round(Math.max(430, Math.min(884, window.innerHeight - top - lines.offsetHeight - 16)));
    if(sceneBox.style.height !== h + 'px'){ sceneBox.style.height = h + 'px'; if(cue && cue.active()) requestAnimationFrame(function(){ placeCue(); }); }
  }
  var LAY = null;
  function lay(){
    var W = sceneBox.clientWidth, H = sceneBox.clientHeight;
    PHONE = W < 560;
    var showBar = !bar.hidden, bh = showBar ? bar.offsetTop + bar.offsetHeight + 6 : 14;
    // on a phone the first visit cue sits under the controls: the molecule starts below it (it refits once the cue goes)
    if(showBar && cueBelow && cue && cue.active()) bh += 44;
    var trayH = PHONE ? 96 : 104;
    /* two fixed rows for names, outside the molecule's box (review round 1: names that found no room vanished): the
       path's title on top, and a row under the molecule for any name that cannot sit beside what it names. On a wide
       picture the title sits in the controls' row when there is room between them (recheck 1: more room for the
       molecule). On a phone the title row also holds Play it again, at its right end. */
    var TT = PHONE ? 36 : 30, NB = PHONE ? 0 : 22, tx = W / 2, ty = null;   // (a phone's spare names go beside the title)
    if(showBar && !PHONE && !(cue && cue.active())){   // (not while the first visit cue sits in that gap)
      var sr = sceneBox.getBoundingClientRect(), pr = bar.querySelector('.rp2-picks').getBoundingClientRect(), cr = bar.querySelector('.rp2-cond').getBoundingClientRect();
      if(Math.abs(pr.top - cr.top) < 8 && cr.left - pr.right >= 250){ tx = (pr.right + cr.left) / 2 - sr.left; ty = (pr.top + pr.bottom) / 2 - sr.top; TT = 0; }
    }
    LAY = { W: W, H: H, top: bh, trayH: trayH, titleX: tx, titleY: ty == null ? bh + TT / 2 : ty, box: { x: 12, y: bh + TT, w: W - 24, h: Math.max(120, H - bh - TT - NB - trayH - 8) }, trayY: H - trayH };
    LAY.bandY = LAY.box.y + LAY.box.h + NB / 2 + 2;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svgBack.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    return LAY;
  }

  /* ---- the 3D view ------------------------------------------------------------ */
  function viewOf(v){ var y = v[0] * Math.PI / 180, p = v[1] * Math.PI / 180; return { cy: Math.cos(y), sy: Math.sin(y), cp: Math.cos(p), sp: Math.sin(p), w: v[3] || 1, L: 1, ox: 0, oy: 0 }; }
  function proj(p0, V){
    var p = [p0[0], p0[1] * V.w, p0[2] * V.w];
    var x = p[0] * V.cy + p[2] * V.sy, z = -p[0] * V.sy + p[2] * V.cy, y = p[1] * V.cp - z * V.sp, z2 = p[1] * V.sp + z * V.cp;
    var k = 1 / (1 - z2 * 0.07);
    // a tall picture (a phone) turns the scene a quarter turn, so the reaction runs down it: reagent on top, bromide below
    if(V.rot){ var t = x; x = -y; y = t; }
    return { x: V.ox + x * V.L * k, y: V.oy + y * V.L * k, z: z2, k: k };
  }
  var RB = 0.25;
  function radOf(a){ return (a.R || RAD[a.el] || 1) * RB; }
  // the view that fits every frame of this sequence into the molecule's box (so the camera never moves while it plays)
  function fitView(S){
    var b = LAY.box, cap = PHONE ? 92 : 140, V = null, L = 0, x0, x1, y0, y1;
    [false, true].forEach(function(rot){
      var W0 = viewOf(S.view), a0 = Infinity, a1 = -Infinity, c0 = Infinity, c1 = -Infinity;
      W0.rot = rot;
      S.frames.forEach(function(F, fi){ S.m.atoms.forEach(function(a){ if(fi === 0 && a.rg) return; var q = proj(F.P[a.id], W0), r = radOf(a) * q.k + (a.el === 'H' ? 0.05 : (F.LP[a.id] || F.Q[a.id]) ? 0.24 : 0.12);   // room for lone pairs and charge badges
        a0 = Math.min(a0, q.x - r); a1 = Math.max(a1, q.x + r); c0 = Math.min(c0, q.y - r); c1 = Math.max(c1, q.y + r); }); });
      var l = Math.min(b.w / (a1 - a0), b.h / (c1 - c0), cap);
      // turned only when that draws the molecule clearly bigger
      if(!V || l > L * 1.04){ V = W0; L = l; x0 = a0; x1 = a1; y0 = c0; y1 = c1; }
    });
    V.L = L; V.ox = b.x + b.w / 2 - (x0 + x1) / 2 * L; V.oy = b.y + b.h / 2 - (y0 + y1) / 2 * L;
    return V;
  }

  /* ---- drawing one sequence: one element per drawn thing, moved every frame ---------- */
  var S = null, V = null, EL = null;
  function ballClass(a){ return a.el === 'G' ? 'c' : (BALLC[a.el] || 'x'); }
  function buildEls(){
    var m = S.m, L = V.L, h = { gl: '', sh: '', bo: '', at: '', lp: '', ch: '' };
    var maxLp = {}, qs = {}, maxO = {};
    S.frames.forEach(function(F){ m.atoms.forEach(function(a){ maxLp[a.id] = Math.max(maxLp[a.id] || 0, F.LP[a.id] || 0); if(F.Q[a.id]) (qs[a.id] = qs[a.id] || {})[F.Q[a.id] < 0 ? 'n' : 'p'] = 1; });
      Object.keys(F.B).forEach(function(k){ maxO[k] = Math.max(maxO[k] || 0, F.B[k]); }); });
    var stickW = Math.max(3, 0.06 * L), piW = Math.max(2.4, 0.045 * L), sp = Math.max(3, 0.042 * L), dr = Math.max(2.2, 0.032 * L);
    m.atoms.forEach(function(a){
      var r = radOf(a) * L, lab = a.lab, cls = ballClass(a);
      var fs = Math.min(r * 1.02, r * 2.5 / Math.max(1, lab.replace(/[₀-₉]/g, '').length * 0.78 + (lab.match(/[₀-₉]/g) || []).length * 0.45));
      if(fs < 11){ fs = 11; if(0.6 * 11 * lab.length > 2 * r * 0.98 && a.el !== 'G') lab = ''; }
      h.sh += '<circle class="rs2-shadow" data-k="' + a.id + '" r="' + f1(r * 1.1) + '"/>';
      h.at += '<g class="rp2-a" data-k="' + a.id + '"><circle class="rs2-ball is-' + cls + '" r="' + f1(r) + '" fill="url(#rs2g-' + cls + ')"/>' +
        '<ellipse class="rs2-shine" cx="' + f1(-r * 0.32) + '" cy="' + f1(-r * 0.38) + '" rx="' + f1(r * 0.34) + '" ry="' + f1(r * 0.22) + '"/>' +
        '<text class="rs2-al is-' + cls + '" y="' + f1(fs * 0.36) + '" font-size="' + f1(fs) + '" text-anchor="middle">' + esc(lab) + '</text></g>';
      for(var i = 0; i < (maxLp[a.id] || 0); i++) h.lp += '<g class="rs2-lp" data-k="' + a.id + '" data-i="' + i + '"><circle class="rs2-lpglow" r="' + f1(sp * 2.1) + '"/><circle class="rs2-e" cy="' + f1(-sp) + '" r="' + f1(dr) + '"/><circle class="rs2-e" cy="' + f1(sp) + '" r="' + f1(dr) + '"/></g>';
      if(qs[a.id]) ['n', 'p'].forEach(function(t){ if(!qs[a.id][t]) return; var br = Math.max(8, 0.1 * L);
        h.gl += '<circle class="rs2-glow" data-k="' + a.id + '" data-t="' + t + '" r="' + f1(r * 2.2) + '" fill="url(#rs2g-' + (t === 'n' ? 'neg' : 'pos') + ')"/>';
        h.ch += '<g class="rs2-badge is-' + (t === 'n' ? 'neg' : 'pos') + '" data-k="' + a.id + '" data-t="' + t + '"><circle r="' + f1(br) + '"/><text y="' + f1(br * 0.42) + '" font-size="' + f1(Math.max(11, br * 1.45)) + '" text-anchor="middle">' + (t === 'n' ? '−' : '+') + '</text></g>'; });
    });
    Object.keys(maxO).forEach(function(k){
      if(!maxO[k]) return;
      h.bo += '<line class="rs2-sig" data-b="' + k + '" stroke-width="' + f1(stickW) + '"/>';
      for(var i = 1; i < maxO[k]; i++) h.bo += '<line class="rs2-pi" data-b="' + k + '" data-i="' + i + '" stroke-width="' + f1(piW) + '"/>';
    });
    ['gl', 'sh', 'bo', 'at', 'lp', 'ch'].forEach(function(n){ G[n].innerHTML = h[n]; });
    EL = { atoms: {}, sh: {}, lps: {}, gl: {}, badge: {}, bpos: {}, lpos: [], sp: sp, bonds: [], order: null, br: Math.max(8, 0.1 * L) };
    [].forEach.call(G.at.children, function(g){ EL.atoms[g.getAttribute('data-k')] = g; });
    [].forEach.call(G.sh.children, function(c){ EL.sh[c.getAttribute('data-k')] = c; });
    [].forEach.call(G.lp.children, function(g){ (EL.lps[g.getAttribute('data-k')] = EL.lps[g.getAttribute('data-k')] || []).push(g); });
    [].forEach.call(G.gl.children, function(c){ EL.gl[c.getAttribute('data-k') + c.getAttribute('data-t')] = c; });
    [].forEach.call(G.ch.children, function(c){ EL.badge[c.getAttribute('data-k') + c.getAttribute('data-t')] = c; });
    var sigs = {};
    [].forEach.call(G.bo.children, function(l){ var k = l.getAttribute('data-b'), i = +(l.getAttribute('data-i') || 0); (sigs[k] = sigs[k] || [])[i] = l; });
    Object.keys(sigs).forEach(function(k){ var ab = k.split('|'); EL.bonds.push({ k: k, a: ab[0], b: ab[1], els: sigs[k] }); });
  }

  function slotAngles(occ, n){
    var out = [];
    for(var j = 0; j < n; j++){
      var best = 0, bd = -1;
      for(var i = 0; i < 36; i++){ var c = -Math.PI / 2 + i * Math.PI / 18;
        var d = Math.min.apply(null, occ.concat(out).map(function(o){ return PB.angDist(c, o); }).concat([Math.PI]));
        if(d > bd + 1e-6){ bd = d; best = c; } }
      out.push(best);
    }
    return out;
  }
  function lerp(a, b, t){ return a + (b - a) * t; }
  /* The picture between two states. t: 0..1 of the step; kind: how the parts of the change are timed. The positions
     returned are what is drawn, and every name and word is placed from them. */
  function frameAt(F0, F1, t, kind){
    var m = S.m, react = kind === 'react';
    var mv = react ? ease(seg(t, 0.32, 0.92)) : ease(t);
    var P = {}, scr = {};
    m.atoms.forEach(function(a){ var p0 = F0.P[a.id], p1 = F1.P[a.id]; P[a.id] = [lerp(p0[0], p1[0], mv), lerp(p0[1], p1[1], mv), lerp(p0[2], p1[2], mv)]; scr[a.id] = proj(P[a.id], V); });
    var bo = {};
    EL.bonds.forEach(function(b){ var o0 = F0.B[b.k] || 0, o1 = F1.B[b.k] || 0, w = o1 > o0 ? seg(t, 0.5, 0.9) : seg(t, 0.36, 0.78);
      if(!react) w = mv; bo[b.k] = { s: lerp(Math.min(o0, 1), Math.min(o1, 1), w), p1: lerp(o0 >= 2 ? 1 : 0, o1 >= 2 ? 1 : 0, w), p2: lerp(o0 >= 3 ? 1 : 0, o1 >= 3 ? 1 : 0, w) }; });
    return { P: P, scr: scr, bo: bo, t: t, F0: F0, F1: F1, react: react, mv: mv };
  }
  function paint(fr){
    var m = S.m, scr = fr.scr, L = V.L;
    EL.lpos = [];
    // atoms, back to front
    var order = m.atoms.map(function(a){ return a.id; }).sort(function(p, q){ return scr[p].z - scr[q].z; }).join(',');
    if(order !== EL.order){ EL.order = order; order.split(',').forEach(function(k){ G.at.appendChild(EL.atoms[k]); }); }
    m.atoms.forEach(function(a){
      var s = scr[a.id], op = lerp(fr.F0.O[a.id], fr.F1.O[a.id], fr.react ? seg(fr.t, 0.5, 1) : fr.mv), r = radOf(a) * L * s.k;
      EL.atoms[a.id].setAttribute('transform', 'translate(' + f1(s.x) + ' ' + f1(s.y) + ') scale(' + s.k.toFixed(3) + ')');
      EL.atoms[a.id].style.opacity = op < 0.999 ? f1(op) : '';
      var sh = EL.sh[a.id]; sh.setAttribute('cx', f1(s.x + r * 0.18)); sh.setAttribute('cy', f1(s.y + r * 0.42)); sh.style.opacity = op < 0.999 ? f1(op) : '';
      s.r = r; s.op = op;
    });
    EL.bonds.forEach(function(b){
      var A = scr[b.a], Z = scr[b.b], w = fr.bo[b.k], dx = Z.x - A.x, dy = Z.y - A.y, L0 = Math.hypot(dx, dy) || 1, nx = -dy / L0, ny = dx / L0;
      var vis = Math.min(A.op, Z.op);
      b.els.forEach(function(l, i){
        var o = i === 0 ? w.s : i === 1 ? w.p1 : w.p2;
        if(i === 0){ l.setAttribute('x1', f1(A.x)); l.setAttribute('y1', f1(A.y)); l.setAttribute('x2', f1(Z.x)); l.setAttribute('y2', f1(Z.y)); }
        else {
          var off = Math.max(5, 0.075 * L) * (i === 1 ? 1 : -1), side = piSideAt(b, scr, nx, ny);
          var ox = nx * off * side, oy = ny * off * side;
          l.setAttribute('x1', f1(A.x + dx * 0.2 + ox)); l.setAttribute('y1', f1(A.y + dy * 0.2 + oy)); l.setAttribute('x2', f1(A.x + dx * 0.8 + ox)); l.setAttribute('y2', f1(A.y + dy * 0.8 + oy));
        }
        var v = o * vis; l.style.opacity = v > 0.999 ? '' : f1(v); l.style.display = v < 0.01 ? 'none' : '';
      });
    });
    // lone pairs and charges: in the widest gaps between the bonds drawn at this moment
    var occ = {};
    EL.bonds.forEach(function(b){ if(fr.bo[b.k].s < 0.5) return; var A = scr[b.a], Z = scr[b.b];
      (occ[b.a] = occ[b.a] || []).push(Math.atan2(Z.y - A.y, Z.x - A.x)); (occ[b.b] = occ[b.b] || []).push(Math.atan2(A.y - Z.y, A.x - Z.x)); });
    var react = fr.react, t = fr.t;
    m.atoms.forEach(function(a){
      var s = scr[a.id], n0 = fr.F0.LP[a.id] || 0, n1 = fr.F1.LP[a.id] || 0, els = EL.lps[a.id] || [], nmax = Math.max(n0, n1);
      var q0 = fr.F0.Q[a.id] || 0, q1 = fr.F1.Q[a.id] || 0, hasQ = !!(EL.badge[a.id + 'n'] || EL.badge[a.id + 'p']);
      if(!els.length && !hasQ) return;
      var sl = slotAngles(occ[a.id] || [], nmax + 1), d = s.r + Math.max(6, 0.075 * V.L) * s.k;
      els.forEach(function(g, i){
        var v0 = i < n0 ? 1 : 0, v1 = i < n1 ? 1 : 0, op = v0 === v1 ? v0 : v0 > v1 ? 1 - seg(t, 0.26, 0.34) : seg(t, 0.84, 1);
        if(!react) op = v0 === v1 ? v0 : lerp(v0, v1, fr.mv);
        op *= s.op;
        var ang = sl[i] == null ? 0 : sl[i];
        g.setAttribute('transform', 'translate(' + f1(s.x + Math.cos(ang) * d) + ' ' + f1(s.y + Math.sin(ang) * d) + ') rotate(' + f1(ang * 180 / Math.PI) + ')');
        if(op > 0.3) EL.lpos.push({ x: s.x + Math.cos(ang) * d, y: s.y + Math.sin(ang) * d, r: EL.sp * 2.1 });
        g.style.opacity = op > 0.999 ? '' : f1(op); g.style.display = op < 0.01 ? 'none' : '';
      });
      if(!hasQ) return;
      var ba = sl[nmax] == null ? -Math.PI / 4 : sl[nmax], bd = s.r + EL.br * 0.6, bx = s.x + Math.cos(ba) * bd, by = s.y + Math.sin(ba) * bd;
      // a badge never sits on another atom's ball (recheck 1: a waiting anion close to the substrate): the free slot if
      // it is clear, else the clear direction farthest from this atom's bonds and pairs
      var onOther = function(x, y){ return m.atoms.some(function(o){ if(o.id === a.id) return false; var q = scr[o.id]; return q.op > 0.5 && Math.hypot(q.x - x, q.y - y) < q.r + EL.br + 1; }); };
      if(onOther(bx, by)){
        var taken = (occ[a.id] || []).concat(sl.slice(0, nmax)), bestA = null, bestS = -1;
        for(var ci = 0; ci < 24; ci++){ var ca = ci * Math.PI / 12, cx = s.x + Math.cos(ca) * bd, cy2 = s.y + Math.sin(ca) * bd; if(onOther(cx, cy2)) continue;
          var sc = Math.min.apply(null, taken.map(function(o){ return PB.angDist(ca, o); }).concat([Math.PI])); if(sc > bestS){ bestS = sc; bestA = ca; } }
        if(bestA != null){ ba = bestA; bx = s.x + Math.cos(ba) * bd; by = s.y + Math.sin(ba) * bd; }
      }
      EL.bpos[a.id] = { x: bx, y: by, r: EL.br, on: 0 };
      ['n', 'p'].forEach(function(tt){
        var g = EL.badge[a.id + tt]; if(!g) return;
        var v0 = (tt === 'n' ? q0 < 0 : q0 > 0) ? 1 : 0, v1 = (tt === 'n' ? q1 < 0 : q1 > 0) ? 1 : 0;
        var op = v0 === v1 ? v0 : react ? (v1 ? seg(t, 0.62, 0.9) : 1 - seg(t, 0.4, 0.66)) : lerp(v0, v1, fr.mv);
        op *= s.op;
        g.setAttribute('transform', 'translate(' + f1(bx) + ' ' + f1(by) + ')');
        if(op > 0.3) EL.bpos[a.id].on = 1;
        g.style.opacity = op > 0.999 ? '' : f1(op); g.style.display = op < 0.01 ? 'none' : '';
        var gl = EL.gl[a.id + tt]; gl.setAttribute('cx', f1(s.x)); gl.setAttribute('cy', f1(s.y)); gl.style.opacity = f1(op); gl.style.display = op < 0.01 ? 'none' : '';
      });
    });
  }
  function piSideAt(b, scr, nx, ny){
    var A = scr[b.a], Z = scr[b.b], mx = (A.x + Z.x) / 2, my = (A.y + Z.y) / 2, sc = 0;
    var ra = S.m.by[b.a].ring, rz = S.m.by[b.b].ring;
    if(ra && ra === rz){
      // inside a ring: the π stick goes toward the ring's middle
      var cx = 0, cy = 0, n = 0; S.m.atoms.forEach(function(a){ if(a.ring === ra){ cx += scr[a.id].x; cy += scr[a.id].y; n++; } });
      if(n){ sc = (cx / n - mx) * nx + (cy / n - my) * ny; return sc >= 0 ? 1 : -1; }
    }
    nbrs(S.m, S.frames[S.frames.length - 1], b.a).concat(nbrs(S.m, S.frames[S.frames.length - 1], b.b)).forEach(function(k){ if(k === b.a || k === b.b) return; var q = scr[k]; sc -= ((q.x - mx) * nx + (q.y - my) * ny) > 0 ? 1 : -1; });
    return sc >= 0 ? 1 : -1;
  }

  /* ---- arrows and the electrons that fly along them ------------------------------- */
  function anchor(end, other, fr){
    var s = fr.scr;
    if(end.lp){
      var a = s[end.lp], o = pt(other, fr), occ = [];
      EL.bonds.forEach(function(b){ if(fr.bo[b.k].s < 0.5) return; if(b.a === end.lp) occ.push(Math.atan2(s[b.b].y - a.y, s[b.b].x - a.x)); if(b.b === end.lp) occ.push(Math.atan2(s[b.a].y - a.y, s[b.a].x - a.x)); });
      var n = fr.F0.LP[end.lp] || 1, sl = slotAngles(occ, n), want = Math.atan2(o.y - a.y, o.x - a.x);
      var best = sl.slice().sort(function(p, q){ return PB.angDist(p, want) - PB.angDist(q, want); })[0], d = a.r + Math.max(6, 0.075 * V.L) * a.k;
      return { x: a.x + Math.cos(best) * d, y: a.y + Math.sin(best) * d };
    }
    if(end.bond){ var p = s[end.bond[0]], q = s[end.bond[1]]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }
    var t = s[end.atom], f = pt(other, fr), dx = f.x - t.x, dy = f.y - t.y, dl = Math.hypot(dx, dy) || 1;
    return { x: t.x + dx / dl * (t.r + 5), y: t.y + dy / dl * (t.r + 5) };
  }
  function pt(end, fr){ var s = fr.scr; if(end.bond){ var p = s[end.bond[0]], q = s[end.bond[1]]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; } var k = end.lp || end.atom; return { x: s[k].x, y: s[k].y }; }
  function curve(a, b, fr){
    var dx = b.x - a.x, dy = b.y - a.y, L0 = Math.hypot(dx, dy) || 1, nx = -dy / L0, ny = dx / L0, cx = 0, cy = 0, n = 0;
    S.m.atoms.forEach(function(x){ if(x.rg) return; cx += fr.scr[x.id].x; cy += fr.scr[x.id].y; n++; });
    cx /= n; cy /= n;
    var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, side = (mx - cx) * nx + (my - cy) * ny >= 0 ? 1 : -1, bow = Math.max(16, Math.min(44, L0 * 0.45));
    return { a: a, b: b, c: { x: mx + nx * bow * side, y: my + ny * bow * side } };
  }
  var AR = null;
  function startArrows(step, fr){
    G.ar.innerHTML = ''; G.fly.innerHTML = ''; AR = null;
    if(!step.arrows) return;
    var cvs = step.arrows.map(function(ar){ return curve(anchor(ar.from, ar.to, fr), anchor(ar.to, ar.from, fr), fr); });
    G.ar.innerHTML = cvs.map(function(cv){ var p = PB.arrowPath(cv); return '<g class="rs2-arrow"><path class="rs2-al-l" d="' + p.line + '"/><path class="rs2-al-h" d="' + p.head + '"/></g>'; }).join('');
    var sp = Math.max(3, 0.042 * V.L), dr = Math.max(2.2, 0.032 * V.L);
    G.fly.innerHTML = cvs.map(function(){ return '<g class="rs2-flyp"><circle class="rs2-lpglow" r="' + f1(sp * 2.1) + '"/><circle class="rs2-e" r="' + f1(dr) + '"/><circle class="rs2-e" r="' + f1(dr) + '"/></g>'; }).join('');
    AR = { cvs: cvs, sp: sp, g: [].slice.call(G.ar.children), fly: [].slice.call(G.fly.children) };
    AR.g.forEach(function(g){ var l = g.firstChild, len = l.getTotalLength ? l.getTotalLength() : 160; g.__len = len; l.style.strokeDasharray = f1(len); l.style.strokeDashoffset = f1(len); g.lastChild.style.opacity = '0'; });
  }
  function paintArrows(t){
    if(!AR) return;
    var a = ease(seg(t, 0, 0.26)), mv = ease(seg(t, 0.3, 0.86)), z = seg(t, 0.86, 1);
    AR.g.forEach(function(g){ g.firstChild.style.strokeDashoffset = f1(g.__len * (1 - a)); g.lastChild.style.opacity = a > 0.95 ? '1' : '0'; g.style.opacity = f1(1 - z); });
    AR.cvs.forEach(function(cv, i){
      var g = AR.fly[i], p = PB.bez(cv, mv), d = PB.bez(cv, Math.min(1, mv + 0.02)), ang = Math.atan2(d.y - p.y, d.x - p.x) + Math.PI / 2, px = -Math.sin(ang) * AR.sp, py = Math.cos(ang) * AR.sp;
      g.children[0].setAttribute('cx', f1(p.x)); g.children[0].setAttribute('cy', f1(p.y));
      g.children[1].setAttribute('cx', f1(p.x + px)); g.children[1].setAttribute('cy', f1(p.y + py));
      g.children[2].setAttribute('cx', f1(p.x - px)); g.children[2].setAttribute('cy', f1(p.y - py));
      g.style.opacity = t < 0.28 ? '0' : f1(1 - seg(t, 0.84, 0.94));
    });
  }

  /* ---- names on the picture ------------------------------------------------------- */
  function names(kind, fr){
    var c = cur(), m = S.m, out = [], s = fr.scr;
    if(S.generic) return;
    if(kind === 'start'){
      out.push({ t: CLS[c.sub.cls], k: 'a', cls: 'is-sub' });
      ['b1', 'b2'].forEach(function(b){ if(m.beta[b]) out.push({ t: 'β-H', k: m.beta[b].h, cls: 'is-tag' }); });
      out.push({ t: KIND[c.rgt.id], k: 'r0', cls: 'is-rgt' });
      if(m.by.s0) out.push({ t: 'solvent', k: 's0', cls: 'is-tag' });
    } else if(kind === 'cation'){
      out.push({ t: c.sub.shift ? '2° carbocation' : 'carbocation', k: 'a', cls: 'is-pos' });
      out.push({ t: lgIon(c.sub), k: 'lg', cls: 'is-tag' });
    } else if(kind === 'shifted'){
      out.push({ t: '3° carbocation', k: S.site, cls: 'is-pos' });
      out.push({ t: m.mig.kind === 'H' ? 'H shifted' : 'CH₃ shifted', k: m.mig.g, cls: 'is-tag' });
    } else if(kind === 'none'){
      out.push({ t: whyNone(c), at: proj(vadd(m.by.a.p, [-1.2, 0, 0]), V), cls: 'is-no' });
    } else if(kind === 'end'){
      var none = S.path === 'No reaction';
      out.push({ t: none ? 'No reaction' : TITLE[S.path] + (S.minor ? ' (minor)' : ''), head: 1, cls: 'is-head ' + (none ? 'is-none' : isSub(S.path) ? 'is-sn' : 'is-el') });
      if(none) out.push({ t: whyNone(c), at: proj(vadd(m.by.a.p, [-1.2, 0, 0]), V), cls: 'is-no' });
      else {
        var pr = productOf(c.sub, c.rgt, S.path);
        if(pr) out.push({ t: pr.name, k: isSub(S.path) ? S.site : S.beta.c, cls: 'is-prod' });
        out.push({ t: lgIon(c.sub), k: 'lg', cls: 'is-tag' });
        if(S.face) out.push({ t: S.face > 0 ? 'front face' : 'back face', k: 'r0', cls: 'is-tag' });
      }
    }
    placeNames(out, s);
  }
  function placeNames(list, s, known){
    labsEl.innerHTML = list.map(function(n){ return '<span class="rs2-lab ' + n.cls + '">' + esc(n.t) + '</span>'; }).join('');
    var els = [].slice.call(labsEl.children), placed = [], balls = [];
    S.m.atoms.forEach(function(a){ var q = s[a.id]; if(q && q.op > 0.5) balls.push({ x: q.x, y: q.y, r: q.r * 1.03 + 5 }); });
    var bx = LAY.box, avoid = [];
    var sr = sceneBox.getBoundingClientRect();
    // the controls, the first visit cue and every charge badge stay clear of the names
    // (the badges from where paint() put them, not from the page, so a name never trusts a stale box)
    if(EL && EL.bpos) Object.keys(EL.bpos).forEach(function(k){ var p = EL.bpos[k]; if(p.on) avoid.push({ l: p.x - p.r - 4, t: p.y - p.r - 4, r: p.x + p.r + 4, b: p.y + p.r + 4 }); });
    // lone pairs too (review round 1: "Br⁻" sat on its own pairs)
    if(EL && EL.lpos) EL.lpos.forEach(function(p){ avoid.push({ l: p.x - p.r - 3, t: p.y - p.r - 3, r: p.x + p.r + 3, b: p.y + p.r + 3 }); });
    [].forEach.call(sceneBox.querySelectorAll('.rp2-bar select, .rp2-bar button, .tk2-cue'), function(e){
      if(e.closest('[hidden]') || e.style.display === 'none') return;
      var r = e.getBoundingClientRect(); if(r.width) avoid.push({ l: r.left - sr.left - 4, t: r.top - sr.top - 4, r: r.right - sr.left + 4, b: r.bottom - sr.top + 4 }); });
    function clear(rc){
      if(rc.l < 4 || rc.r > LAY.W - 4 || rc.t < bx.y - 2 || rc.b > bx.y + bx.h + 2) return false;
      if(placed.some(function(p){ return !(rc.r + 5 <= p.l || p.r + 5 <= rc.l || rc.b + 5 <= p.t || p.b + 5 <= rc.t); })) return false;
      if(avoid.some(function(p){ return !(rc.r <= p.l || p.r <= rc.l || rc.b <= p.t || p.b <= rc.t); })) return false;
      // a ball's whole square (and 4 px) stays clear of a name
      return !balls.some(function(c){ return !(rc.r <= c.x - c.r || c.x + c.r <= rc.l || rc.b <= c.y - c.r || c.y + c.r <= rc.t); });
    }
    // every name measured first, then all placed (one layout, not one per name)
    var sizes = known || els.map(function(e){ var bb = e.getBoundingClientRect(); return [bb.width + 1, bb.height + 1]; }), spots = [];
    list.forEach(function(n, i){
      var e = els[i], w = sizes[i][0], h = sizes[i][1], spot = null;
      if(n.head){
        // the path's title has its own row above the molecule
        spot = { x: LAY.titleX, y: LAY.titleY };
      } else {
        var c = n.at || s[n.k], r0 = (n.at ? 0 : c.r) + 6;
        for(var ring = 0; ring < 5 && !spot; ring++){
          for(var j = 0; j < 16 && !spot; j++){
            var ang = [-Math.PI / 2, Math.PI / 2, 0, Math.PI][j] != null && j < 4 ? [-Math.PI / 2, Math.PI / 2, 0, Math.PI][j] : (j - 4) * Math.PI / 6 + Math.PI / 12;
            var dd = r0 + ring * 9, cx = c.x + Math.cos(ang) * (dd + w / 2 * Math.abs(Math.cos(ang))), cy = c.y + Math.sin(ang) * (dd + h / 2 * Math.abs(Math.sin(ang)));
            var rc = { l: cx - w / 2, t: cy - h / 2, r: cx + w / 2, b: cy + h / 2 };
            if(clear(rc)) spot = { x: cx, y: cy };
          }
        }
      }
      if(!spot && !n.head && PHONE){
        // a phone has no row under the molecule (recheck 2: its height goes to the molecule): beside the title instead,
        // in the title row's free space, then low in the molecule's box where no ball is
        var tyr = LAY.titleY;
        for(var tx2 = 6 + w / 2; tx2 <= LAY.W - 6 - w / 2 && !spot; tx2 += 6){
          var rct = { l: tx2 - w / 2, t: tyr - h / 2, r: tx2 + w / 2, b: tyr + h / 2 };
          if(!placed.some(function(p){ return !(rct.r + 5 <= p.l || p.r + 5 <= rct.l || rct.b + 5 <= p.t || p.b + 5 <= rct.t); }) &&
             !avoid.some(function(p){ return !(rct.r <= p.l || p.r <= rct.l || rct.b <= p.t || p.b <= rct.t); })) spot = { x: tx2, y: tyr };
        }
        for(var yy2 = bx.y + bx.h - h / 2; yy2 > bx.y + h && !spot; yy2 -= 6) for(var xx2 = 6 + w / 2; xx2 <= LAY.W - 6 - w / 2 && !spot; xx2 += 8){
          var rcl = { l: xx2 - w / 2, t: yy2 - h / 2, r: xx2 + w / 2, b: yy2 + h / 2 }; if(clear(rcl)) spot = { x: xx2, y: yy2 }; }
      }
      if(!spot && !n.head){
        // no room beside it: the row under the molecule, as near under it as the other names there allow
        var ax = (n.at || s[n.k]).x, xs = [0];
        for(var dx = 8; dx < LAY.W; dx += 8) xs.push(dx, -dx);
        for(var xi = 0; xi < xs.length && !spot; xi++){
          var bxc = Math.max(w / 2 + 6, Math.min(LAY.W - w / 2 - 6, ax + xs[xi])), rcb = { l: bxc - w / 2, t: LAY.bandY - h / 2, r: bxc + w / 2, b: LAY.bandY + h / 2 };
          if(!placed.some(function(p){ return !(rcb.r + 5 <= p.l || p.r + 5 <= rcb.l || rcb.b + 5 <= p.t || p.b + 5 <= rcb.t); })) spot = { x: bxc, y: LAY.bandY };
        }
      }
      spots.push(spot);
      if(spot) placed.push({ l: spot.x - w / 2, t: spot.y - h / 2, r: spot.x + w / 2, b: spot.y + h / 2 });
    });
    els.forEach(function(e, i){ var sp = spots[i]; if(!sp){ e.style.display = 'none'; return; } e.style.left = f1(sp.x) + 'px'; e.style.top = f1(sp.y) + 'px'; });
    // a name can render a little wider where it lands than where it was measured (its style settles once it is placed):
    // measured again, and placed once more with the real sizes if any grew
    if(!known){
      var real = els.map(function(e, i){ if(!spots[i]) return sizes[i]; var bb = e.getBoundingClientRect(); return [Math.max(sizes[i][0], bb.width + 1), Math.max(sizes[i][1], bb.height + 1)]; });
      if(real.some(function(z, i){ return z[0] > sizes[i][0] + 0.3 || z[1] > sizes[i][1] + 0.3; })) placeNames(list, s, real);
    }
  }

  /* ---- the tray: what is in the flask at the end, with its rough share ---------------- */
  var CARDS = [];
  function trayItems(c, p){
    if(c.sub.generic) return [{ path: null, pct: null, mine: true }];
    if(p.major === 'No reaction') return [{ path: null, pct: null }];
    var mix = mixture(c, p) || [{ path: p.major, pct: 100 }];
    return mix.slice(0, 2).filter(function(x){ return x.path; });
  }
  /* A small drawing in a card, turned so its letters stay apart (review round 1: the cyclohexyl ether drew CH₂ on O
     in a narrow card): of four turns, the first whose letters keep 2 px apart, else the one with the most room. */
  function turned(st, deg){
    var o = Chem.clone(st), a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    Object.keys(o.atoms).forEach(function(k){ var p = o.atoms[k], x = p.x, y = p.y; p.x = x * c - y * s; p.y = x * s + y * c; });
    return o;
  }
  var cardFits = {};
  function fitCard(st, box, key){
    var ck = key ? key + '|' + Math.round(box.w) + 'x' + Math.round(box.h) : null;
    if(ck && cardFits[ck]) return cardFits[ck];
    var best = null;
    [0, 90, -90, 180, 45, -45].some(function(deg){
      var o = deg ? turned(st, deg) : st, T = PB.fitFlat(o, o, box, { cap: 1.1 }), boxes = [], inRing = {};
      PB.sixRings(o).forEach(function(r){ r.forEach(function(k){ inRing[k] = 1; }); });
      var bl = 40; o.bonds.some(function(b){ var a1 = o.atoms[b.a], a2 = o.atoms[b.b]; if(b.order > 0 && a1.el && a2.el && a1.el !== 'H' && a2.el !== 'H'){ bl = Math.hypot(a2.x - a1.x, a2.y - a1.y) * T.s; return true; } return false; });
      var fs = Math.max(11, Math.min(15, bl * 0.42));
      Object.keys(o.atoms).forEach(function(k){ var a = o.atoms[k]; if(!a.el || a.el === 'H') return; var lab = PB.flatLabel(o, k); if(lab === 'C' || (a.el === 'C' && inRing[k])) return;
        var x = T.ox + a.x * T.s, y = T.oy + a.y * T.s, w = fs * 0.74 * lab.replace(/[₀-₉]/g, '').length + fs * 0.42 * (lab.match(/[₀-₉]/g) || []).length;
        boxes.push({ l: x - w / 2, r: x + w / 2, t: y - fs * 0.62, b: y + fs * 0.62 }); });
      var room = 99;
      for(var i = 0; i < boxes.length; i++) for(var j = i + 1; j < boxes.length; j++){ var A = boxes[i], Z = boxes[j]; room = Math.min(room, Math.max(Z.l - A.r, A.l - Z.r, Z.t - A.b, A.t - Z.b)); }
      if(!best || room > best.room) best = { st: o, T: T, room: room };
      return room >= 3;
    });
    if(ck) cardFits[ck] = best;
    return best;
  }
  function drawTray(c, p, show, from){
    var L0 = LAY, items = show ? trayItems(c, p) : [], y = L0.trayY, H = L0.trayH;
    var h = '<rect class="rp2-tray" x="0" y="' + f1(y) + '" width="' + L0.W + '" height="' + H + '" fill="url(#rs2g-tray)"/><line class="rs2-trayedge" x1="0" x2="' + L0.W + '" y1="' + f1(y) + '" y2="' + f1(y) + '"/>';
    CARDS = [];
    if(items.length){
      /* compact cards (recheck 1: the tray must fit on a phone's first screen): the product drawn on the left, its path,
         share and bar on the right */
      var gap = 12, cw = Math.min(PHONE ? 230 : 300, (L0.W - 24 - gap * (items.length - 1)) / items.length), ch = H - 14, x0 = L0.W / 2 - (cw * items.length + gap * (items.length - 1)) / 2;
      if(!PHONE && x0 - 24 >= 96) h += '<text class="rp2-trayh" x="' + f1(x0 - 16) + '" y="' + f1(y + H / 2 + 4) + '" text-anchor="end">In the flask</text>';
      items.forEach(function(it, i){
        var x = x0 + i * (cw + gap), cy = y + 7, pr = it.path ? productOf(c.sub, c.rgt, it.path) : it.mine ? { st: c.sub.st, name: 'yours' } : { st: subDrawing(c.sub), name: 'unchanged' };
        var dw = Math.round(cw * 0.68), box = { x: x + 6, y: cy + 5, w: dw - 8, h: ch - 10 };
        var major = i === 0 && !!it.path, rx = x + dw + (cw - dw) / 2 - 4, rw = cw - dw - 10;
        h += '<g class="rp2-card' + (major ? ' is-major' : '') + '"><rect class="rs2-thumb' + (major ? ' is-on' : '') + '" x="' + f1(x) + '" y="' + f1(cy) + '" width="' + f1(cw) + '" height="' + f1(ch) + '" rx="12"/>';
        if(pr && !pr.st && !it.path && c.sub.formula){
          // a tosylate is written, not drawn
          h += '<text class="rp2-cform" x="' + f1(box.x + box.w / 2) + '" y="' + f1(box.y + box.h / 2 + 4) + '" text-anchor="middle" font-size="12">' + esc(c.sub.formula) + '</text>';
        }
        if(pr && pr.st){
          var ft = fitCard(pr.st, box, c.sub.generic ? null : c.sub.id + '/' + c.rgt.id + '/' + (it.path || 'none')), form = pr.formula || (it.path ? null : c.sub.formula);
          // a card too small for the drawing's letters (a long ether on a phone) shows the condensed formula instead
          if(ft.room < 1 && form){
            var fs = 12, parts = 0.62 * fs * form.length > box.w ? form.split('–') : [form];
            if(parts.length > 1) parts = [parts[0] + '–', parts.slice(1).join('–')];
            h += '<text class="rp2-cform" x="' + f1(box.x + box.w / 2) + '" y="' + f1(box.y + box.h / 2 + 4 - (parts.length - 1) * 8) + '" text-anchor="middle" font-size="' + fs + '">' +
              parts.map(function(t, j){ return '<tspan x="' + f1(box.x + box.w / 2) + '"' + (j ? ' dy="1.35em"' : '') + '>' + esc(t) + '</tspan>'; }).join('') + '</text>';
          } else h += PB.drawFlat(ft.st, ft.T, box);
        }
        var l1 = it.path ? it.path : it.mine ? 'Work it' : 'No', l2 = it.path ? '≈' + it.pct + '%' : it.mine ? 'out' : 'reaction';
        h += '<text class="rp2-ctag ' + (it.path ? (isSub(it.path) ? 'is-sn' : 'is-el') : 'is-none') + '" x="' + f1(rx) + '" y="' + f1(cy + ch * 0.4) + '" text-anchor="middle">' +
          '<tspan class="rp2-cpath" x="' + f1(rx) + '">' + esc(l1) + '</tspan><tspan class="rp2-cpct" x="' + f1(rx) + '" dy="1.25em">' + esc(l2) + '</tspan></text>';
        if(it.path){
          var bx0 = rx - rw / 2, by0 = cy + ch - 14;
          h += '<rect class="rp2-sbar" x="' + f1(bx0) + '" y="' + f1(by0) + '" width="' + f1(rw) + '" height="4" rx="2"/>' +
            '<rect class="rp2-sfill ' + (isSub(it.path) ? 'is-sn' : 'is-el') + '" data-w="' + f1(rw * it.pct / 100) + '" x="' + f1(bx0) + '" y="' + f1(by0) + '" width="' + f1(rw * it.pct / 100) + '" height="4" rx="2"/>';
        }
        h += '</g>';
        CARDS.push({ x: x, y: cy, w: cw, h: ch, path: it.path, pct: it.pct, name: pr ? pr.name : '' });
      });
    }
    G.trayg.innerHTML = h;
    cardsEl.innerHTML = CARDS.map(function(cd, i){
      var lab = cd.path ? 'Show how the ' + cd.name + ' forms: ' + cd.path + ', about ' + cd.pct + '% of the product' : cd.name === 'yours' ? 'Your substrate: play the first arrow again' : 'No reaction: play it again';
      return '<button type="button" class="rs2-tb rp2-cb" data-i="' + i + '" aria-label="' + esc(lab) + '" style="left:' + f1(cd.x) + 'px;top:' + f1(cd.y) + 'px;width:' + f1(cd.w) + 'px;height:' + f1(cd.h) + 'px"></button>';
    }).join('');
    if(from && items.length){ shareTo(from); return; }
    // the cards arrive with the products: they rise in, and each share bar grows to its size
    if(show && items.length && !K.reduced() && svg.animate){
      [].forEach.call(G.trayg.querySelectorAll('.rp2-card'), function(g, i){ try{ g.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: i * 120, easing: 'ease-out', fill: 'backwards' }); }catch(e){} });
      [].forEach.call(G.trayg.querySelectorAll('.rp2-sfill'), function(r, i){ try{ r.animate([{ width: '0px' }, { width: r.getAttribute('data-w') + 'px' }], { duration: 520, delay: 160 + i * 120, easing: 'ease-out', fill: 'backwards' }); }catch(e){} });
    }
  }
  /* The shares move from where they were: each bar and its number together, so the two never disagree. */
  var shareRaf = 0;
  function shareTo(from){
    if(shareRaf) cancelAnimationFrame(shareRaf);
    var cards = [].slice.call(G.trayg.querySelectorAll('.rp2-card')).map(function(g, i){ var cd = CARDS[i]; return { cd: cd, tag: g.querySelector('.rp2-ctag'), fill: g.querySelector('.rp2-sfill'), bw: g.querySelector('.rp2-sbar') ? +g.querySelector('.rp2-sbar').getAttribute('width') : 0, a: from[cd.path] == null ? cd.pct : from[cd.path] }; });
    function set(f){ cards.forEach(function(x){ if(!x.cd.path || !x.fill) return; var v = x.a + (x.cd.pct - x.a) * f;
      x.fill.setAttribute('width', f1(x.bw * v / 100)); var pc = x.tag.querySelector('.rp2-cpct'); if(pc) pc.textContent = '≈' + Math.round(v) + '%'; }); }
    if(K.reduced()){ set(1); return; }
    var t0 = null;
    (function step(ts){ if(t0 == null) t0 = ts; var f = Math.min(1, (ts - t0) / 480); set(ease(f)); shareRaf = f < 1 ? requestAnimationFrame(step) : 0; })(performance.now());
  }
  cardsEl.addEventListener('click', function(e){
    var b = e.target.closest('.rp2-cb'); if(!b) return;
    var cd = CARDS[+b.getAttribute('data-i')]; if(!cd) return;
    hideCue(true);
    play(cd.path || 'No reaction', { minor: cd.path && cd.path !== predict(cur()).major });
  });

  /* ---- the cause line --------------------------------------------------------------- */
  function causeParts(c, p, done){
    var parts = [{ t: CLS[c.sub.cls], role: 'sub' }, { t: KIND[c.rgt.id], role: 'rgt', join: '+' }, { t: c.solvent.id, role: 'solv', join: '+' }];
    if(c.heat) parts.push({ t: 'heat', role: 'heat', join: '+' });
    if(!done) return parts;
    if(p.major === 'No reaction'){ parts.push({ t: 'no reaction', role: 'none' }); return parts; }
    parts.push({ t: p.major + (p.minor ? ' wins' : ''), role: isSub(p.major) ? 'sn' : 'el' });
    var pr = productOf(c.sub, c.rgt, p.major);
    if(pr) parts.push({ t: pr.name, role: 'prod' });
    return parts;
  }

  /* ---- playing ----------------------------------------------------------------------- */
  var run = null;   // { steps, i, t0, raf }
  function stopRun(settle){
    if(run && run.raf) cancelAnimationFrame(run.raf);
    var r = run; run = null;
    if(r){ G.ar.innerHTML = ''; G.fly.innerHTML = ''; AR = null; }
    labsEl.classList.remove('is-wait'); cause.el.classList.remove('is-wait');
    if(settle && r && S && !S.generic) finish(r.opts);
  }
  function settled(){ return !run; }
  var sn1Face = 1;
  function setSeq(path, opts){
    var c = cur();
    lay();
    if(c.sub.generic){ S = { generic: true, path: path, m: newMol(), frames: [], steps: [] }; return; }
    // SN1: the nucleophile comes from the back and the front in turn (opts.face, or the next of the two)
    var face = path === 'SN1' ? ((opts && opts.face) || ((opts && (opts.quiet || opts.still)) ? sn1Face : (sn1Face = -sn1Face))) : 0;
    S = sequence(c.sub, c.rgt, c.solvent, path, predict(c), null, null, face);
    S.minor = !!(opts && opts.minor);
    V = fitView(S);
    buildEls();
    spot.setAttribute('cx', f1(proj([-0.6, 0, 0], V).x)); spot.setAttribute('cy', f1(proj([0, 0, 0], V).y));
    var rx = V.L * 4.2, ry = V.L * 2.4; if(V.rot){ var t0 = rx; rx = ry; ry = t0; }
    spot.setAttribute('rx', f1(Math.min(LAY.W * 0.46, rx))); spot.setAttribute('ry', f1(Math.min(LAY.box.h * 0.62, ry)));
  }
  function showFrame(i, kindNames){
    var F = S.frames[i], fr = frameAt(F, F, 1, 'hold');
    paint(fr);
    if(kindNames) names(kindNames, fr); else labsEl.innerHTML = '';
    return fr;
  }
  function finish(opts){
    var c = cur(), p = predict(c);
    if(cue && cue.active() && MODE.mode === 'explore') placeCue();
    showFrame(S.frames.length - 1, 'end');
    labsEl.classList.remove('is-wait'); cause.el.classList.remove('is-wait');
    var quizHidden = MODE.mode === 'quiz' && MODE.part === 'call' && !quiz.revealed;
    // the tray's drawings a frame after the end picture, so the change's own frame stays light (recheck 2)
    if(K.reduced() || !window.requestAnimationFrame || (opts && opts.quiet)) drawTray(c, p, !quizHidden);
    else { drawTray(c, p, false); requestAnimationFrame(function(){ if(!run && S && !S.generic) drawTray(c, p, !quizHidden); }); }
    if(!quizHidden){
      cause.set(causeParts(c, p, true));
      if(!(opts && opts.quiet)) say(cause.text());
    }
    if(opts && opts.done) opts.done();
  }
  /* The flask plays its winning path (or the one asked for). With reduced motion: the end at once, after a short
     cross fade. */
  function play(path, opts){
    opts = opts || {};
    stopRun(false);
    // nothing to draw while the stage is not shown (the Premium gate, a hidden tab): it draws when it appears
    if(sceneBox.clientWidth < 60 || sceneBox.clientHeight < 60) return;
    var c = cur(), p = predict(c);
    path = path || p.major;
    setSeq(path, opts);
    if(S.generic){ paintGeneric(c, p); return; }
    drawTray(c, p, false);
    cause.set(causeParts(c, p, false));
    if(K.reduced() || opts.still){
      if(opts.still){ showFrame(1, 'start'); return; }
      finish(opts);
      try{ G.mol.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); }catch(e){}
      return;
    }
    var steps = S.steps.filter(function(s){ return s.ms > 0; });
    run = { steps: steps, i: -1, t0: 0, raf: 0, opts: opts, phase: null };
    labsEl.classList.add('is-wait'); labsEl.innerHTML = '';
    function startStep(i, ts){
      run.i = i; run.t0 = ts;
      var st = steps[i], F0 = S.frames[st.from], fr0 = frameAt(F0, F0, 0, 'hold');
      paint(fr0);
      if(st.kind === 'react') startArrows(st, fr0); else { G.ar.innerHTML = ''; G.fly.innerHTML = ''; AR = null; }
      if(st.kind === 'hold' && st.names){ names(st.names, fr0); labsEl.classList.remove('is-wait'); }
      else { labsEl.classList.add('is-wait'); }
    }
    function tick(ts){
      if(!run) return;
      if(run.i < 0) startStep(0, ts);
      var st = steps[run.i], t = Math.min(1, (ts - run.t0) / st.ms);
      if(st.kind !== 'hold'){ var fr = frameAt(S.frames[st.from], S.frames[st.to], t, st.kind); paint(fr); if(st.kind === 'react') paintArrows(t); }
      if(t >= 1){
        if(st.kind === 'bounce' || st.names === 'none'){ var Fb = S.frames[st.to]; names('none', frameAt(Fb, Fb, 1, 'hold')); labsEl.classList.remove('is-wait'); }
        if(run.i + 1 >= steps.length){ var o = run.opts; run = null; G.ar.innerHTML = ''; G.fly.innerHTML = ''; AR = null; finish(o); return; }
        startStep(run.i + 1, ts);
      }
      run.raf = requestAnimationFrame(tick);
    }
    run.raf = requestAnimationFrame(tick);
  }

  /* A substrate drawn in Build your own: read off the structure, so the picture is that structure (flat) with the
     first arrow (the bond to the leaving group breaking), and the product is left for the student to work out. */
  function paintGeneric(c, p){
    G.gl.innerHTML = ''; G.sh.innerHTML = ''; G.bo.innerHTML = ''; G.lp.innerHTML = ''; G.ch.innerHTML = ''; G.ar.innerHTML = ''; G.fly.innerHTML = '';
    var st = c.sub.st, at = sites(st), T = PB.fitT(st, LAY.box, { cap: PHONE ? 1.4 : 1.8 }), d = PB.draw(st, T);
    G.at.innerHTML = d.html;
    if(at && p.major !== 'No reaction'){
      var ar = { from: 'bond:' + at.alpha + '-' + at.lg, to: at.lg }, a = PB.anchorOf(ar, d.A, 'from'), b = PB.anchorOf(ar, d.A, 'to');
      var dx = b.x - a.x, dy = b.y - a.y, L0 = Math.hypot(dx, dy) || 1, cv = { a: a, b: b, c: { x: (a.x + b.x) / 2 - dy / L0 * 26, y: (a.y + b.y) / 2 + dx / L0 * 26 } }, pa = PB.arrowPath(cv);
      G.ar.innerHTML = '<g class="rs2-arrow"><path class="rs2-al-l" d="' + pa.line + '"/><path class="rs2-al-h" d="' + pa.head + '"/></g>';
      try{ if(!K.reduced()) G.ar.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); }catch(e){}
    }
    labsEl.innerHTML = '';
    var none = p.major === 'No reaction', sAt = { scr: {} };
    void sAt;
    placeNamesFlat([{ t: none ? 'No reaction' : TITLE[p.major], head: 1, cls: 'is-head ' + (none ? 'is-none' : isSub(p.major) ? 'is-sn' : 'is-el') }], d.A);
    drawTray(c, p, true);
    var parts = causeParts(c, p, true); parts.push({ t: 'product: work it out', role: 'prod' });
    cause.set(parts);
    say(cause.text());
  }
  function placeNamesFlat(list, A){
    var s = {}; S.m = { atoms: Object.keys(A.atoms).map(function(k){ s[k] = { x: A.atoms[k].x, y: A.atoms[k].y, r: A.atoms[k].r, op: 1 }; return { id: k }; }) };
    placeNames(list, s);
  }

  /* ---- Explore: the controls --------------------------------------------------------- */
  var changed = false;
  function onChange(what){
    hideCue(true);
    if(tour && tour.active()) tour.did(what);
    paintControls(); sync();
    setTimeout(refFill, 0);   // "?" is filled after the frame
    /* Heat or the solvent that leaves the same paths: the molecule stays still and only the shares move (review round
       1: replaying the whole mechanism for a share that went from 80 to 90 was motion with nothing happening) */
    if((what === 'heat' || what === 'solv') && S && !S.generic && !S.minor){
      var c = cur(), p = predict(c), items = trayItems(c, p);
      var same = p.major === S.path && items.length === CARDS.length && items.every(function(it, i){ return it.path === CARDS[i].path; });
      if(same){
        if(run) stopRun(true);
        var from = {}; CARDS.forEach(function(cd){ if(cd.path) from[cd.path] = cd.pct; });
        drawTray(c, p, true, from);
        cause.set(causeParts(c, p, true)); say(cause.text());
        return;
      }
    }
    play();
  }
  subSel.addEventListener('change', function(){
    var v = subSel.value;
    if(v === '__built'){ if(builtSub) state.sub = builtSub; } else state.sub = findSub(v) || state.sub;
    onChange('sub');
  });
  rgtSel.addEventListener('change', function(){ state.rgt = find(REAGENTS, rgtSel.value) || state.rgt; onChange('rgt'); });
  segEl.addEventListener('click', function(e){ var b = e.target.closest('[data-solv]'); if(!b) return; state.solvent = find(SOLVENTS, b.getAttribute('data-solv')) || state.solvent; onChange('solv'); });
  heatBtn.addEventListener('click', function(){ state.heat = !state.heat; onChange('heat'); });
  replayBtn.addEventListener('click', function(){ hideCue(true); play(); });
  void changed;

  function sync(){
    if(!window.OchemToolState || MODE.mode !== 'explore') return;
    window.OchemToolState.write({ sub: state.sub.generic ? null : state.sub.id, rgt: state.rgt.id, solv: state.solvent.id, heat: state.heat ? 1 : null, mode: null });
  }

  /* ---- the one first-visit cue, and Show me how ---------------------------------------- */
  var cue = null, cueBelow = false;
  function placeCue(){
    if(MODE.mode !== 'explore' || PHONE === null) return;
    var r = rgtSel.getBoundingClientRect(), sr = sceneBox.getBoundingClientRect();
    if(!r.width) return;
    // beside the reagent on a wide picture (the bar has room there), under the controls on a phone
    // beside it only when the bar has room to its right (the cue is about 200 px wide)
    var cb = bar.getBoundingClientRect(), cr = bar.querySelector('.rp2-cond').getBoundingClientRect();
    var roomEnd = cr.top < r.bottom - 2 && cr.bottom > r.top + 2 ? cr.left : cb.right;
    var wide = r.right + 230 < roomEnd;
    if(cue && cueBelow === wide){ cue.hide(false); cue = null; }
    cueBelow = !wide;
    // (under it, never so near the picture's edge that the bubble could stick out before the kit slides it in)
    var at = wide ? [r.right - sr.left + 8, r.top - sr.top + r.height / 2] : [Math.max(100, r.left - sr.left + r.width / 2), cb.bottom - sr.top - 24];
    if(!cue) cue = K.cue(layer, { key: 'ochem-rp-reagent', text: 'Pick a reagent', side: wide ? 'right' : 'below', at: function(){ return at; } });
    else cue.place();
    var was = cue.active();
    cue.show();
    if(!was && cue.active() && cueBelow){ lay(); if(S && !S.generic && !run){ play(null, { quiet: true }); stopRun(true); } }
  }
  function hideCue(used){ if(cue){ var was = cue.active(); cue.hide(used); if(was && cueBelow) lay(); } }
  var tour = K.tour ? K.tour({ key: 'ochem-rp', label: 'Show me how', steps: [
    { id: 'sub', text: 'Pick a substrate: look at the carbon that holds the leaving group.', target: function(){ return subSel; } },
    { id: 'rgt', text: 'Pick a reagent: it reacts with the molecule at once.', target: function(){ return rgtSel; } },
    { id: 'tray', text: 'The products land here, with their rough shares. Tap one to see how it forms.', target: function(){ var r = sceneBox.getBoundingClientRect(); return { left: r.left + 12, top: r.top + LAY.trayY, width: r.width - 24, height: LAY.trayH, right: r.right - 12, bottom: r.top + LAY.trayY + LAY.trayH }; } }
  ] }) : null;
  function startTour(){ if(tour){ hideCue(false); tour.start(true); } }

  /* ---- "?" ------------------------------------------------------------------------------ */
  var ref = mk('div', 'rp2-ref');
  ref.innerHTML = '<p class="rp2-ref-how"><button type="button" class="tk2-how" id="rpRefHow">Show me how</button></p>' +
    '<div id="rpRefFlask"></div>' +
    '<h3 class="rp2-ref-h">How to read the picture</h3>' +
    '<p class="rp2-ref-p">The molecule is a 3D sketch, not to scale: gray balls are carbon, white hydrogen, red oxygen, blue nitrogen, green chlorine, bromine, iodine and sulfur; a dark ball with letters on it is a whole group (Me, Et, tBu, Ac, DBU, Ts for the tosyl group of a tosylate, SMe₂ for DMSO). The hydrogens on the reacting carbon are drawn as balls, and so is one hydrogen on each kind of beta carbon (the one that can leave); the rest are in the labels (CH₃, CH₂). Na⁺ and K⁺ do nothing here and are not drawn. Violet dots are electron pairs, violet arrows move them; a red glow is a negative charge, a blue glow a positive one (the carbocation).</p>' +
    '<p class="rp2-ref-p">SN2 attacks the back of the carbon, so the three groups flip like an umbrella in the wind (inversion). SN1 and E1 wait for the leaving group to leave on its own: the carbon goes flat, and the nucleophile can then come from either face. Each play shows the other one (back face: the groups flip; front face: they do not), so a stereocenter comes out as a mix of both. E2 takes the beta hydrogen that sits anti to the leaving group. On a ring the ring itself stays still: in SN2 the new group ends equatorial and the hydrogen takes the axial place the leaving group left (trans to where it was). Two substrates rearrange under SN1 and E1: a hydrogen or a methyl on the next carbon moves over to the cation with its bonding pair (a 1,2-shift), the cation becomes tertiary, and the product forms there.</p>' +
    '<p class="rp2-ref-p">The shares in the tray are bands, not yields: they move with concentration, the exact solvent and the time.</p>' +
    '<h3 class="rp2-ref-h">A method</h3><ol class="rp2-steps">' +
    '<li><b>The carbon.</b> Methyl or primary leans SN2; tertiary cannot do SN2 at all.</li>' +
    '<li><b>The reagent.</b> A bulky strong base (KOtBu, DBU) gives E2, even on a primary carbon. A strong base that is also a good nucleophile (NaOH, NaOEt) gives SN2 on primary and E2 on secondary or tertiary. A good nucleophile that is a weak base (CN⁻, I⁻, N₃⁻, HS⁻) gives SN2. A weak nucleophile (water, an alcohol) needs a carbocation, so SN1 or E1, and only on secondary or tertiary.</li>' +
    '<li><b>Solvent and heat.</b> Polar protic helps a carbocation form; polar aprotic speeds SN2; heat favors elimination.</li></ol>' +
    '<details class="tool-more rp2-build" id="rpBuildBox"><summary>Build your own substrate</summary><div id="rpBuilder"></div><div id="rpBuildMsg"></div><div id="rpSend"></div></details>';
  function loses(m, c, p){
    var r = c.rgt, weak = r.nu <= 1 && r.base <= 1;
    if(p.major === 'No reaction') return 'loses: nothing here can make it go';
    if(m === 'SN1' || m === 'E1') return weak ? (m === 'E1' ? 'loses: at room temperature the cation mostly takes the solvent' : 'loses: heat sends the cation to the alkene') : 'loses: the reagent acts before a cation can form';
    if(m === 'SN2') return r.bulky ? 'loses: too bulky to reach the carbon' : r.nu <= 1 ? 'loses: too weak a nucleophile' : 'loses: the base takes a proton first';
    return r.base < 3 ? 'loses: too weak a base to take a proton' : 'loses: substitution is faster here';
  }
  function refFill(){
    var el = ref.querySelector('#rpRefFlask'); if(!el) return;
    var c = state, p = predict(c), mix = mixture(c, p), none = p.major === 'No reaction';
    var sh = { SN1: 0, SN2: 0, E1: 0, E2: 0 }; (mix || []).slice(0, 2).forEach(function(x){ if(x.path in sh) sh[x.path] = x.pct; });
    var why = mix && mix[2] && mix[2].why && mix[2].why.length ? mix[2].why.join(', and ') : null;
    var title = none ? 'Why nothing happens here' : p.minor ? 'Why ' + p.major + ' wins, with some ' + p.minor : 'Why ' + p.major + ' wins here';
    var link = MECH_LINK[p.major];
    var html = '<h3 class="rp2-ref-h">' + esc(title) + '</h3><p class="rp2-ref-p tmuted">' + esc(upper(c.sub.name)) + ' + ' + esc(c.rgt.name) + ', ' + esc(c.solvent.name.toLowerCase()) + ' solvent (' + esc(c.solvent.example) + '), ' + (c.heat ? 'heated' : 'room temperature') + '.</p>' +
      '<ol class="rp2-steps">' + p.reasons.map(function(r){ return '<li><b>' + esc(r.factor) + '</b> argues ' + esc(r.leans) + '. ' + esc(clean(r.text)) + '</li>'; }).join('') + '</ol>' +
      '<p class="rp2-ref-p">' + esc(clean(p.verdict)) + '</p>' +
      (mix && mix.length > 1 ? '<p class="rp2-ref-p tmuted"><b>Roughly what you get.</b> These are competitions, not switches: a real flask gives you both, and the useful question is how lopsided. ' + (why ? 'Here ' + esc(why) + '. ' : '') + 'Treat the split as a band rather than a yield.</p>' : '') +
      (p.product && p.product !== '—' ? '<p class="rp2-ref-p"><b>Major product' + (p.alkene ? ' (' + esc(p.alkene) + ')' : '') + ':</b> <span class="tformula">' + esc(p.product) + '</span> + ' + esc(lgIon(c.sub)) + '</p>' : '') +
      (p.productNote ? '<p class="rp2-ref-p">' + esc(clean(p.productNote)) + '</p>' : '') +
      '<table class="ttable rp2-tbl"><caption class="sr-only">Each path: its share of the product and what argues for it</caption><thead><tr><th scope="col">Path</th><th scope="col">Share</th><th scope="col">Driven by, or why not</th></tr></thead><tbody>' +
      ['SN1', 'SN2', 'E1', 'E2'].map(function(m){
        var blocked = p.blocked && p.blocked[m], pulls = (p.reasons || []).filter(function(r){ return r.votes && r.votes[m]; }).map(function(r){ return r.factor === 'Temperature' ? (c.heat ? 'heat' : 'room temp') : r.factor.toLowerCase(); });
        // a path with no share says why it loses, not what argued for it (review round 1)
        var why = blocked || (sh[m] || (none && m === p.major) ? (pulls.length ? pulls.join(', ') : 'nothing here') : loses(m, c, p));
        return '<tr' + (m === p.major ? ' class="hl"' : '') + '><th scope="row">' + m + '</th><td>' + (blocked ? 'blocked' : sh[m] ? '≈' + sh[m] + '%' : '0') + '</td><td>' + esc(why) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<p class="rp2-ref-p"><b>' + esc(c.rgt.name) + '</b>: ' + esc(c.rgt.kind) + '. <span class="tmuted">Nucleophile ' + c.rgt.nu + ' of 4, base ' + c.rgt.base + ' of 4.</span></p>' +
      '<p class="rp2-ref-p tmuted">' + esc(clean(c.sub.note)) + '</p><p class="rp2-ref-p tmuted">' + esc(clean(c.solvent.note)) + '</p>' +
      (link ? '<p class="rp2-ref-p"><a href="arrow-pusher.html?start=' + encodeURIComponent(link.id) + '">' + esc(link.label) + ' in Arrow Pusher &rarr;</a></p>' : '');
    el.innerHTML = html;
  }

  /* Build your own substrate (was behind "Solvent and heat"): the builder, the hand-off row and the message, here. */
  var builderApi = null, sendApi = null, lastBuilt = null, builtSub = null;
  function openBuilder(){
    if(builderApi || !window.OchemBuilderUI) return builderApi;
    var box = ref.querySelector('#rpBuilder'), msg = ref.querySelector('#rpBuildMsg');
    if(window.OchemToolHandoff) sendApi = window.OchemToolHandoff.mountSend(ref.querySelector('#rpSend'), function(){ return lastBuilt; });
    builderApi = window.OchemBuilderUI.mount(box, {
      onChange: function(st, rep){
        lastBuilt = (rep.empty || !rep.ok) ? null : st;
        if(sendApi) sendApi.refresh();
        if(rep.empty){ msg.innerHTML = ''; return; }
        if(!rep.ok){ msg.innerHTML = '<div class="tnote tnote--bad" style="margin-top:12px;">Fix what is flagged below first.</div>'; return; }
        var sub = classifySubstrate(st);
        if(sub.error){ msg.innerHTML = '<div class="tnote tnote--warn" style="margin-top:12px;"><span class="tnote__k">Not a substrate yet</span>' + esc(clean(sub.error)) + '</div>'; return; }
        msg.innerHTML = '<div class="tnote tnote--good" style="margin-top:12px;"><span class="tnote__k">Loaded</span>' + esc(sub.note) + ' It is on the picture now, under Substrate: Yours.</div>';
        sub.st = Chem.clone(st);
        builtSub = sub; state.sub = sub;
        fillPickers(); paintControls(); refFill();
        if(MODE.mode === 'explore') play();
      }
    });
    return builderApi;
  }
  ref.querySelector('#rpBuildBox').addEventListener('toggle', function(){ if(this.open) openBuilder(); });

  /* ---- Test yourself: Call the path (the old Predict first) ----------------------------- */
  var callBox = mk('div', 'rp2-dock');
  callBox.innerHTML = '<div class="rp2-calls" role="group" aria-label="Your call">' +
    ['SN1', 'SN2', 'E1', 'E2', 'No reaction'].map(function(m){ return '<button type="button" class="tchip rp2-call" data-path="' + m + '">' + m + '</button>'; }).join('') + '</div>' +
    '<div class="rp2-res" id="rpRes"></div><div class="rp2-why" id="rpWhy"></div>' +
    '<div class="trow rp2-next-row"><button type="button" class="ls-btn ls-pri" id="rpNext" hidden>Next flask</button></div>' +
    '<p class="rp2-score tmuted" id="rpScore"></p>';
  var resEl = callBox.querySelector('#rpRes'), whyEl = callBox.querySelector('#rpWhy'), nextBtn = callBox.querySelector('#rpNext'), scoreEl = callBox.querySelector('#rpScore');
  /* the path first (each of the four equally, No reaction less often), then a flask from the pool for it */
  function newQuizFlask(){
    var f = drawFlask(quiz.recent);
    quiz.recent.push(f.id); if(quiz.recent.length > RECENT) quiz.recent.shift();
    quiz.flask = f; quiz.guess = null; quiz.revealed = false;
  }
  // the flask in words: a weak nucleophile is the solvent, so it is named once, as the solvent
  function flaskHtml(c){
    var weak = c.rgt.nu <= 1 && c.rgt.base <= 1 && c.solvent.id === 'protic';
    var cond = (c.heat ? 'heated' : 'room temperature');
    if(weak) return esc(upper(c.sub.name)) + ' in <b>' + esc(c.sname || c.rgt.name) + '</b> (' + esc(c.rgt.name) + ', the solvent, is the nucleophile), ' + cond;
    return esc(upper(c.sub.name)) + ' + <b>' + esc(c.rgt.name) + '</b> in ' + esc(c.sname || c.solvent.example) + ' (' + esc(c.solvent.name.toLowerCase()) + '), ' + cond;
  }
  function callTask(){
    var c = quiz.flask;
    if(!c) return { kicker: 'Test yourself', title: 'Call the path', todo: '' };
    return { kicker: 'Test yourself', title: flaskHtml(c) + '. Which path wins?',
      todo: 'Read the carbon and the reagent on the picture, then make your call.' };
  }
  function paintCall(){
    var c = quiz.flask, p = predict(c), right = quiz.guess === p.major;
    [].forEach.call(callBox.querySelectorAll('.rp2-call'), function(b){
      var m = b.getAttribute('data-path');
      b.disabled = quiz.revealed;
      b.classList.toggle('is-right', quiz.revealed && m === p.major);
      b.classList.toggle('is-wrong', quiz.revealed && m === quiz.guess && !right);
      b.setAttribute('aria-pressed', m === quiz.guess ? 'true' : 'false');
    });
    nextBtn.hidden = !quiz.revealed;
    scoreEl.textContent = quiz.score.total ? quiz.score.right + ' of ' + quiz.score.total + ' right' : '';
    if(!quiz.revealed){ resEl.innerHTML = ''; whyEl.innerHTML = ''; return; }
    resEl.innerHTML = '<div class="tnote ' + (right ? 'tnote--good' : 'tnote--bad') + '"><span class="tnote__k">' + (right ? 'Right: ' + esc(p.major) : 'Not quite: it is ' + esc(p.major) + ', not ' + esc(quiz.guess)) + '</span>' +
      (p.minor ? 'With some ' + esc(p.minor) + ' alongside it.' : p.major === 'No reaction' ? 'Nothing worth writing down happens here.' : 'One clear winner.') + '</div>';
    var link = MECH_LINK[p.major];
    whyEl.innerHTML = '<p>' + esc(clean(p.verdict)) + '</p><ol class="rp2-steps">' + p.reasons.map(function(r){ return '<li><b>' + esc(r.factor) + '</b> argues ' + esc(r.leans) + '. ' + esc(clean(r.text)) + '</li>'; }).join('') + '</ol>' +
      (link ? '<p><a href="arrow-pusher.html?start=' + encodeURIComponent(link.id) + '">' + esc(link.label) + ' in Arrow Pusher &rarr;</a></p>' : '');
  }
  callBox.querySelector('.rp2-calls').addEventListener('click', function(e){
    var b = e.target.closest('.rp2-call'); if(!b || quiz.revealed) return;
    var p = predict(quiz.flask);
    quiz.guess = b.getAttribute('data-path'); quiz.revealed = true; quiz.score.total++;
    if(quiz.guess === p.major) quiz.score.right++;
    paintCall();
    // on a phone the picture sits under the question: bring it into view to watch the run
    if(PHONE && window.LevlMotion && window.LevlMotion.scrollIntoView) window.LevlMotion.scrollIntoView(sceneBox, { block: 'nearest' });
    play();
  });
  nextBtn.addEventListener('click', function(){ newQuizFlask(); studio.task(callTask(), 'quiz'); paintCall(); play(null, { still: true }); });

  /* ---- modes ------------------------------------------------------------------------------ */
  function onShow(mode, part){
    stopRun(false);
    MODE.mode = mode; MODE.part = part; sizeStage();
    hideCue(false);
    if(tour && tour.active()) tour.stop();
    MODE.mode = mode; MODE.part = part;
    stage.setAttribute('data-part', mode === 'quiz' ? part : 'explore');
    head.el.hidden = mode !== 'explore';
    var call = mode === 'quiz' && part === 'call';
    bar.hidden = call;
    if(call){
      if(!quiz.flask) newQuizFlask();
      studio.task(callTask(), 'quiz');
      paintCall();
      if(quiz.revealed) play(null, { quiet: true, settle: true }); else play(null, { still: true });
      if(run && quiz.revealed){ stopRun(true); }
      return;
    }
    // Explore (and Check yourself, where the Explore picture stays live): settled on the flask as it was
    play(null, { quiet: true });
    stopRun(true);
    if(mode === 'explore') placeCue();
  }

  root.hidden = true;
  mountQuiz();
  fillPickers();
  var q = window.OchemToolState ? window.OchemToolState.read() : {};
  (function(){
    var qs = q.sub ? findSub(q.sub) : null, qr = find(REAGENTS, q.rgt), qv = find(SOLVENTS, q.solv);
    if(qs) state.sub = qs; if(qr) state.rgt = qr; if(qv) state.solvent = qv;
    state.heat = q.heat === '1';
  })();
  fillPickers();
  paintControls();
  refFill();
  var kitApi = Kit.kit2({
    stage: stage, ref: ref, onShow: onShow,
    parts: [{ value: 'call', label: 'Call the path', dock: callBox, task: function(){ return callTask(); } }],
    check: { label: 'Check yourself: 6 questions', task: { kicker: 'Test yourself', title: 'Check yourself', todo: 'Six flasks, one call each. The picture stays live, so try a flask there first if you like.' } }
  });
  void kitApi;
  byId('rpRefHow').addEventListener('click', function(){ studio.close(); if(MODE.mode === 'explore') startTour(); });

  /* "?" on a phone covers the whole stage, and a mode change hides it: a run in progress stops there and the picture
     settles on its end (no timer keeps going behind a sheet). */
  (function(){
    var sheet = studio.root.querySelector('.ls-sheet');
    if(!sheet || !window.MutationObserver) return;
    function check(){
      var open = studio.root.classList.contains('is-sheet') && !sheet.hidden;
      if(!open || !run) return;
      var r = sceneBox.getBoundingClientRect(), qq = sheet.getBoundingClientRect();
      if((qq.left <= r.left + 1 && qq.right >= r.right - 1) || PHONE) stopRun(true);
    }
    var mo = new MutationObserver(check);
    mo.observe(studio.root, { attributes: true, attributeFilter: ['class'] });
    mo.observe(sheet, { attributes: true, attributeFilter: ['hidden'] });
  })();
  document.addEventListener('visibilitychange', function(){ if(document.hidden && run) stopRun(true); });

  // a substrate drawn in another tool and sent here
  if(q.build && window.OchemToolHandoff){
    var bbox = ref.querySelector('#rpBuildBox');
    if(bbox){
      bbox.open = true;
      var api = openBuilder(), got = window.OchemToolHandoff.decode ? window.OchemToolHandoff.decode(q.build) : null;
      // the link carries the builder's own text form (another tool's Send); a typed formula also works
      if(api){ if(got && api.load) api.load(got); else api.build(q.build); }
    }
  }
  // a new size draws the picture again, settled
  var lastW = 0, lastH = 0;
  function resized(){
    var w = sceneBox.clientWidth, h = sceneBox.clientHeight;
    if(!w || (w === lastW && h === lastH)) return;
    var first = !lastW; lastW = w; lastH = h;
    if(first && S) return;
    var call = MODE.mode === 'quiz' && MODE.part === 'call';
    if(run){ stopRun(false); }
    if(call && !quiz.revealed) play(null, { still: true }); else { play(null, { quiet: true }); stopRun(true); }
    if(cue && MODE.mode === 'explore') placeCue();
  }
  if(window.ResizeObserver) new ResizeObserver(resized).observe(sceneBox); else window.addEventListener('resize', resized);
  window.addEventListener('resize', sizeStage);
  sizeStage();
  lastW = sceneBox.clientWidth; lastH = sceneBox.clientHeight;
  if(MODE.mode === 'explore'){ play(); placeCue(); }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(!run && S){ if(MODE.mode === 'explore' || quiz.revealed){ play(null, { quiet: true }); stopRun(true); } } });

  window.OchemReactionPredictor.view = { state: state, quiz: quiz, mode: function(){ return MODE; }, play: play, settled: settled,
    S: function(){ return S; }, V: function(){ return V; }, LAY: function(){ return LAY; }, frameAt: function(i){ return S && S.frames[i]; } };
})();
