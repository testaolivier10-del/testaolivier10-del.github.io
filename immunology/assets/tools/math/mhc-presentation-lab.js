/* MHC Presentation Lab model: ImmMath.mhcPresentationLab (docs/tools-v2-mhc-presentation-lab-brief.md).
   OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the page, the validator
   (scripts/lib/immunology-tool-checks/mhc-presentation-lab.mjs) and the test all run this code.

   One idea: where a protein was made decides which class carries it, and the groove decides which pieces fit.

   One cell, hour by hour for a day. A protein is either made in the cytosol or taken in from outside, and the
   route it then takes is drawn station by station:
     made here      protein -> proteasome -> peptides in the cytosol -> TAP -> peptides in the ER ->
                    loaded on class I (heavy chain with beta-2 microglobulin) -> surface -> read by a CD8 T cell
     taken in       protein -> acid endosome -> cathepsins -> peptides in the endosome, where class II arrives
                    with its invariant chain, CLIP is swapped out by HLA-DM -> surface -> read by a CD4 T cell
   Take a part out and the traffic stops at exactly its step: the pool in front of it rises and nothing comes
   out behind it. That pile-up is what the picture draws.

   Where the numbers come from (each one is on the tool's "?" sheet with its source):
     the two routes, their machines in order, what is missing when each part is gone, the three mice told apart
     by adding a ready-cut peptide, an empty class I molecule falling apart within minutes, class II stable for
     days, class I peptides of 8 to 10 and class II of 13 to 25, TAP carrying 8 to 16, the anchor rule, the
     HLA-A*02:01 and HLA-B*27:05 motifs, the window count N - k + 1, the H-2 haplotype table and the specific
     killing sum: the course notes, MHC class I and II structure, Class I presentation, Class II presentation
     and MHC restriction.
     The supply arithmetic is the notes' own worked problem: 4,000 copies a minute, a quarter destroyed at once,
     one in 2,000 destroyed copies giving a peptide on class I, so 30 complexes in the first hour.
     The anchor scores for HLA-A*02:01 are measured relative binding (RB) values, positional scanning combinatorial
     peptide library, affinity readout: Rasmussen et al., "Uncovering the Peptide-Binding Specificities of HLA-C",
     J Immunol 2014;193(10):4790, Table I. Its own rule is used here: RB above 2 is a favored residue at that
     position, RB below 0.5 is disfavored, in between is accepted. Position 2 and position 9 carry the anchors
     (AP values 64 and 74); L 5.0 and M 6.9 at position 2, V 8.4, L 2.7, I 2.5 and M 2.1 at position 9.
   Chosen for this tool, not measured: how fast each step runs (TAP, loading, the swap, the trip to the surface),
   how much a swallowed load supplies, how much of it a dendritic cell cross-presents, and the HLA-B*27:05 and
   class II grooves, which follow the course notes' rule and carry no measured table. They are named on "?".
   Every cell, mouse and sample here is invented. Nothing here is advice.

     run(o) -> { o, ser, at(t) } through at(run, t) -> { pools, cls1, cls2, clip, stop, ... }
     fit(seq, allele), shownIn(made, frac, per, minutes), windows(n, k), specific(spon, test, max)
     TYPES, generate(rng, type), grade(p, answer)                                                              */
(function(G){
  'use strict';
  var M = G.ImmMath;
  if(!M) return;

  var P = {
    MADE: 4000, DESTROY: 0.25, PER: 2000,   // the notes' supply problem: 30 class I complexes in the first hour
    IN2: 30,                                // a swallowed load, in peptides an hour (chosen for this tool)
    CROSS: 0.15,                            // what a dendritic cell sends from a swallowed protein to class I
    PROT: 2.5, TAP: 3, LOAD: 2.2,           // per hour: cutting, pumping, loading (chosen)
    CATH: 2.5, SWAP: 2.2,                   // per hour: cutting in the endosome, swapping CLIP out (chosen)
    II: 0.15, DM: 0.12,                     // what is left of the class II route with no invariant chain, no HLA-DM
    RESC: 20,                               // a ready-cut peptide added from outside, in complexes an hour (chosen)
    HALF1: 12, HALF2: 48, EMPTY: 0.08,      // hours a complex lasts: class I, class II, and an empty class I
    END: 24, STEP: 0.05
  };
  var DEF = { route: 'cytosol', ko: '', add: 0, allele: 'A*02:01' };
  var PARTS = ['prot', 'tap', 'b2m', 'ii', 'dm', 'cath'];
  var PART_NAME = { prot: 'the proteasome', tap: 'TAP', b2m: 'beta-2 microglobulin', ii: 'the invariant chain',
    dm: 'HLA-DM', cath: 'the cathepsins' };

  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mixv(a, b, t){ return a + (b - a) * t; }

  /* ---------------------------------------------------------------- the supply, from the notes' arithmetic */
  function shownPerMin(made, frac, per){ return made * frac / per; }
  function shownIn(made, frac, per, minutes){ return shownPerMin(made, frac, per) * minutes; }
  function supplyOf(){ return shownPerMin(P.MADE, P.DESTROY, P.PER) * 60; }   // peptides an hour

  /* ---------------------------------------------------------------- the two routes, station by station */
  function out(o, part){ return (o.ko || '').split(',').indexOf(part) >= 0; }
  function rates(o){
    var inside = o.route === 'cytosol', cross = o.route === 'cross';
    var S = supplyOf(o);
    return {
      in1: inside ? S : cross ? S * P.CROSS : 0,          // protein on its way to the proteasome
      in2: inside ? 0 : S,                                // protein swallowed into an endosome
      prot: out(o, 'prot') ? 0 : P.PROT,
      tap: out(o, 'tap') ? 0 : P.TAP,
      load: out(o, 'b2m') ? 0 : P.LOAD,                   // no beta-2 microglobulin, no class I molecule to load
      cath: out(o, 'cath') ? 0 : P.CATH,
      // every peptide that leaves the endosome either goes onto class II, goes onto it behind CLIP, or is lost
      swap: P.SWAP * (out(o, 'ii') ? P.II : 1) * (out(o, 'dm') ? P.DM : 1),
      clip: P.SWAP * (out(o, 'dm') ? 1 - P.DM : 0) * (out(o, 'ii') ? P.II : 1),  // class II that reaches the surface still holding CLIP
      lose: P.SWAP * (out(o, 'ii') ? 1 - P.II : 0),      // with no invariant chain, class II never comes: the peptides are destroyed
      // and the class II molecules themselves go straight to the surface, carrying something else
      bypass: out(o, 'ii') ? (inside ? 0 : S) * (1 - P.II) : 0,
      resc: o.add && !out(o, 'b2m') ? P.RESC : 0          // a ready-cut peptide steadies class I only if it can fold
    };
  }
  function run(opt){
    var o = {}, k;
    for(k in DEF) o[k] = DEF[k];
    for(k in opt || {}) if(opt[k] != null) o[k] = opt[k];
    var R = rates(o), n = Math.round(P.END / P.STEP), i;
    var s = { protein: 0, cyt: 0, er: 0, cls1: 0, swal: 0, end: 0, cls2: 0, clip: 0 };
    var keys = ['protein', 'cyt', 'er', 'cls1', 'swal', 'end', 'cls2', 'clip'];
    var ser = {}; keys.forEach(function(q){ ser[q] = new Float64Array(n + 1); });
    var d1 = Math.LN2 / P.HALF1, d2 = Math.LN2 / P.HALF2;
    for(i = 0; i <= n; i++){
      keys.forEach(function(q){ ser[q][i] = s[q]; });
      var h = P.STEP;
      var cut = R.prot * s.protein, pump = R.tap * s.cyt, load = R.load * s.er;
      var chew = R.cath * s.swal, swap = R.swap * s.end, clip = R.clip * s.end, lost = R.lose * s.end;
      var ns = {
        protein: s.protein + (R.in1 - cut) * h,
        cyt: s.cyt + (cut - pump) * h,
        er: s.er + (pump - load) * h,
        cls1: s.cls1 + (load + R.resc - d1 * s.cls1) * h,
        swal: s.swal + (R.in2 - chew) * h,
        end: s.end + (chew - swap - clip - lost) * h,
        cls2: s.cls2 + (swap - d2 * s.cls2) * h,
        clip: s.clip + (clip + R.bypass - d2 * s.clip) * h
      };
      keys.forEach(function(q){ s[q] = Math.max(0, ns[q]); });
    }
    var r = { o: o, R: R, ser: ser, n: n };
    r.at = function(t){ return at(r, t); };
    return r;
  }
  function pick(ser, t){
    var x = clamp(t / P.STEP, 0, ser.length - 1), i0 = Math.floor(x);
    return mixv(ser[i0], ser[Math.min(i0 + 1, ser.length - 1)], x - i0);
  }
  /* where the traffic has stopped: the first station on an open route whose way out is shut */
  function stopOf(o){
    if(o.route === 'cytosol' || o.route === 'cross'){
      if(out(o, 'prot')) return 'prot';
      if(out(o, 'tap')) return 'tap';
      if(out(o, 'b2m')) return 'b2m';
    }
    if(o.route === 'outside' || o.route === 'cross'){
      if(out(o, 'cath')) return 'cath';
      if(out(o, 'ii')) return 'ii';
      if(out(o, 'dm')) return 'dm';
    }
    return '';
  }
  function at(r, t){
    t = clamp(t, 0, P.END);
    var o = r.o, q = {}, keys = ['protein', 'cyt', 'er', 'cls1', 'swal', 'end', 'cls2', 'clip'];
    keys.forEach(function(k){ q[k] = pick(r.ser[k], t); });
    q.t = t;
    q.cd8 = q.cls1 >= 20;                 // enough complexes for a cytotoxic T cell to read (chosen, on "?")
    q.cd4 = q.cls2 >= 20;
    q.stop = stopOf(o);
    q.rescued = !!r.R.resc;
    q.route = o.route;
    return q;
  }
  function cls1At(r, t){ return at(r, t).cls1; }
  function cls2At(r, t){ return at(r, t).cls2; }

  /* ---------------------------------------------------------------- the groove */
  /* measured relative binding values for HLA-A*02:01, positions 2 and 9 (J Immunol 2014;193:4790, Table I,
     affinity readout). Its own rule: above 2 favored, below 0.5 disfavored, in between accepted. */
  var RB2 = { A: 0.5, C: 0.1, D: 0.0, E: 0.0, F: 0.2, G: 0.3, H: 0.1, I: 1.8, K: 0.1, L: 5.0, M: 6.9, N: 0.1,
    P: 0.0, Q: 1.8, R: 0.1, S: 0.1, T: 1.0, V: 1.6, W: 0.1, Y: 0.2 };
  var RB9 = { A: 1.9, C: 0.2, D: 0.0, E: 0.0, F: 1.0, G: 0.5, H: 0.0, I: 2.5, K: 0.0, L: 2.7, M: 2.1, N: 0.1,
    P: 0.1, Q: 0.1, R: 0.1, S: 0.1, T: 0.1, V: 8.4, W: 0.0, Y: 0.1 };
  var AA = 'ACDEFGHIKLMNPQRSTVWY'.split('');
  var ALLELES = [
    { id: 'A*02:01', label: 'HLA-A*02:01', cls: 1, len: 9, p2: RB2, p9: RB9, say: 'leucine or methionine at position 2, valine or leucine at the end' },
    { id: 'B*27:05', label: 'HLA-B*27:05', cls: 1, len: 9, need2: ['R'], ok9: ['L', 'F', 'Y', 'I', 'M', 'V', 'K', 'R'], say: 'arginine at position 2' }
  ];
  function alleleOf(id){ return ALLELES.filter(function(a){ return a.id === id; })[0] || ALLELES[0]; }
  /* does this peptide fit this groove? { verdict: 'fits' | 'weak' | 'no', rb2, rb9, why } */
  function fit(seq, id){
    var a = alleleOf(id), s = String(seq || '').toUpperCase(), L = s.length;
    if(L !== a.len) return { verdict: 'no', why: 'it is ' + L + ' long, and this groove grips both ends of a peptide of ' + a.len, len: false };
    var c2 = s.charAt(1), c9 = s.charAt(L - 1);
    if(a.p2){
      var r2 = a.p2[c2] == null ? 0 : a.p2[c2], r9 = a.p9[c9] == null ? 0 : a.p9[c9];
      // the paper's own rule: RB above 2 is favored at that position, below 0.5 is turned away
      var v = r2 >= 2 && r9 >= 2 ? 'fits' : (r2 >= 0.5 && r9 >= 0.5 ? 'weak' : 'no');
      return { verdict: v, rb2: r2, rb9: r9, score: r2 * r9, p2: c2, p9: c9, len: true,
        why: 'position 2 is ' + c2 + ' (RB ' + num(r2, 1) + ') and the last position is ' + c9 + ' (RB ' + num(r9, 1) + ')' };
    }
    var ok2 = a.need2.indexOf(c2) >= 0, ok9 = a.ok9.indexOf(c9) >= 0;
    return { verdict: ok2 && ok9 ? 'fits' : 'no', p2: c2, p9: c9, len: true,
      why: 'this groove wants ' + a.say + ', and position 2 is ' + c2 };
  }
  function windows(n, k){ return n - k + 1; }
  function specific(spon, test, max){ return (test - spon) / (max - spon) * 100; }

  /* ---------------------------------------------------------------- words */
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pc(x){ return num(x * 100, x < 0.1 ? 1 : 0) + '%'; }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'route', label: 'Which class carries it' },
    { value: 'mice', label: 'Find the broken step' },
    { value: 'anchors', label: 'Which peptides fit' },
    { value: 'windows', label: 'How many windows' },
    { value: 'restrict', label: 'Read the killing pattern' },
    { value: 'killing', label: 'Specific killing' },
    { value: 'shown', label: 'How soon is it visible' },
    { value: 'parts', label: 'Which part belongs where' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  function shuffle(r, list){ var a = list.slice(), i, j, z; for(i = a.length - 1; i > 0; i--){ j = r.int(0, i); z = a[i]; a[i] = a[j]; a[j] = z; } return a; }
  function opts(r, list){ return shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.ok ? '' : o.why, ok: !!o.ok }; }); }   // a why says what is wrong with a choice, so the right one carries none
  function pickOk(q){ q.answer = q.options.filter(function(o){ return o.ok; })[0].id; return q; }

  var VIRUS = ['influenza', 'a measles virus', 'a herpes virus', 'a cold virus', 'a hepatitis virus'];
  var EATEN = ['a yeast', 'a dead bacterium', 'tetanus toxoid', 'a protein from the fluid around it', 'a swallowed Salmonella'];
  var CELLS = ['a skin cell', 'a liver cell', 'a muscle cell', 'a lung cell', 'a gut lining cell'];
  var APC = ['a dendritic cell', 'a macrophage', 'a B cell'];

  /* 1. which class, which T cell */
  function genRoute(r){
    var q = base('route', 'class-i-presentation', '6', 'analyze');
    var kind = r.pick(['inside', 'eaten', 'eatenVirus', 'cross']);
    var vir = r.pick(VIRUS), eat = r.pick(EATEN), cell = r.pick(CELLS), apc = r.pick(APC);
    q.kind = kind;
    var texts = {
      inside: cell.charAt(0).toUpperCase() + cell.slice(1) + ' is infected with ' + vir + ', and the virus is making its proteins inside the cell. Which route do those proteins take, and which T cell reads the result?',
      eaten: apc.charAt(0).toUpperCase() + apc.slice(1) + ' has taken in ' + eat + ' and broken it up in its endosomes. Which route do those proteins take, and which T cell reads the result?',
      eatenVirus: 'A macrophage swallows a whole particle of ' + vir + ' from the fluid around it. The particle is broken up in the endosome, and the macrophage is not infected. Which route, and which T cell?',
      cross: 'A dendritic cell takes in a dead cell that was infected with ' + vir + '. It shows pieces of the viral protein to a CD8 T cell, and the dendritic cell itself was never infected. What is this?'
    };
    q.text = texts[kind];
    q.todo = 'Choose the route and the T cell.';
    q.options = opts(r, [
      { t: 'Proteasome, TAP, loaded in the ER on class I, read by a CD8 T cell', ok: kind === 'inside',
        why: 'That is the route for a protein made in the cytosol of this cell.' },
      { t: 'Endosome and cathepsins, loaded on class II in the late endosome, read by a CD4 T cell', ok: kind === 'eaten' || kind === 'eatenVirus',
        why: 'That is the route for a protein the cell took in from outside, whatever kind of microbe it came from.' },
      { t: 'Cross-presentation: material taken in reaches class I, so a CD8 T cell can be primed', ok: kind === 'cross',
        why: 'That is the exception, and dendritic cells are the cells that do it.' },
      { t: 'Both classes carry it equally, because MHC molecules cannot tell proteins apart', ok: false,
        why: 'The two routes are kept apart by where the protein is cut and where each molecule is loaded, not by the molecules sorting proteins.' }
    ]);
    q.hints = ['Ask one question first: where was this protein when the cell got hold of it?',
      'Then use the rule of 8: CD8 with class I, CD4 with class II.'];
    q.solution = ['<b>Where it was:</b> ' + (kind === 'inside' ? 'in the cytosol, because the virus is making it there.' :
      kind === 'cross' ? 'outside the cell, in material the dendritic cell took in.' : 'outside the cell, in something the cell swallowed.'),
      '<b>The route:</b> ' + (kind === 'inside' ? 'proteasome, TAP, loading in the ER with beta-2 microglobulin, then the surface.' :
        kind === 'cross' ? 'taken in, but routed to class I anyway. Dendritic cells can do this, which is how they prime CD8 T cells against a virus that never infected them.' :
        'acid endosome, cathepsins, class II with its invariant chain, CLIP swapped out by HLA-DM, then the surface.'),
      '<b>Read by:</b> ' + (kind === 'inside' || kind === 'cross' ? 'a CD8 T cell, on class I.' : 'a CD4 T cell, on class II.') +
        ' What counts is where the protein was, not whether it came from a virus or a bacterium.'];
    return pickOk(q);
  }

  /* 2. the notes' three mice, generated fresh */
  function genMice(r){
    var q = base('mice', 'class-ii-presentation', '6', 'analyze');
    var ask = r.pick(['what', 'tell']);
    // the "tell them apart" test is the notes' own, and it only tells TAP from beta-2 microglobulin
    var missing = ask === 'tell' ? r.pick(['tap', 'b2m']) : r.pick(['tap', 'ii', 'b2m', 'cath', 'dm']);
    var name = r.pick(['P', 'Q', 'R', 'S', 'T']);
    q.missing = missing; q.ask = ask; q.name = name;
    var lead = 'Dendritic cells of mouse ' + name + ' have swallowed a yeast and are also infected with a virus. Mouse ' + name + ' lacks ' + PART_NAME[missing] + '. ';
    if(ask === 'tell'){
      // the notes' own trick: a ready-cut peptide added from outside tells TAP from beta-2 microglobulin
      var other = missing === 'tap' ? 'b2m' : 'tap';
      q.other = other;
      q.text = lead + 'Another mouse lacks ' + PART_NAME[other] + '. Both show little class I. Which test tells the two apart?';
      q.todo = 'Choose the test.';
      q.options = opts(r, [
        { t: 'Add a ready-cut fitting peptide from outside: it steadies class I on the cells that still have beta-2 microglobulin, and does nothing on the ones that do not', ok: true },
        { t: 'Count the class II molecules at the surface', ok: false,
          why: 'Neither part belongs to the class II route, so class II looks the same on both.' },
        { t: 'Measure how much heavy chain the cells make', ok: false,
          why: 'Both make normal heavy chain. That is why both have to be told apart by what the molecule can do, not by how much is made.' },
        { t: 'Infect them with a different virus', ok: false,
          why: 'The block is in the route, not in the virus. A second virus takes the same blocked route.' }
      ]);
      q.hints = ['Both faults end the same way: little class I at the surface. So ask what each one can still do.',
        'One of the two can still fold a class I molecule if a peptide arrives. The other cannot fold one at all.'];
      q.solution = ['<b>Why they look alike:</b> an empty class I molecule is unstable, so any fault on the way shows as little class I at the surface.',
        '<b>The test:</b> add a ready-cut peptide of the right length from outside. It can slip into empty molecules at the surface.',
        '<b>Read it:</b> cells with no TAP still have heavy chain and beta-2 microglobulin, so the added peptide steadies them. Cells with no beta-2 microglobulin have nothing to steady.'];
      return pickOk(q);
    }
    q.text = lead + 'Which peptides are missing from the surface?';
    q.todo = 'Choose what is missing.';
    var vClass1 = missing === 'tap' || missing === 'b2m';
    q.options = opts(r, [
      { t: 'The viral peptides, on class I. The yeast peptides are still shown on class II', ok: vClass1,
        why: 'That is what happens when a part of the class I route is gone. The class II route never needed it.' },
      { t: 'The yeast peptides, on class II. The viral peptides are still shown on class I', ok: !vClass1,
        why: 'That is what happens when a part of the class II route is gone. The class I route never needed it.' },
      { t: 'Both, because the two routes share every step after cutting', ok: false,
        why: 'They share almost nothing. Different place of cutting, different enzymes, different loading compartment.' },
      { t: 'Neither: another part takes over the job', ok: false,
        why: 'No part stands in for these. Each one is the only way through its step, which is why the block is so clean.' }
    ]);
    q.hints = ['Put ' + PART_NAME[missing] + ' on one of the two routes first.',
      'Then ask which protein travels that route: the virus is made inside, the yeast was swallowed.'];
    q.solution = ['<b>Where the part works:</b> ' + PART_NAME[missing] + ' belongs to the ' + (vClass1 ? 'class I' : 'class II') + ' route' +
      ({ tap: ', pumping peptides from the cytosol into the ER.', b2m: ', the small partner a class I heavy chain has to fold with.',
         ii: ', which covers the groove in the ER and steers class II to the late endosome.',
         dm: ', which opens class II so that CLIP can leave and a real peptide can take its place.',
         cath: ', the enzymes that cut a swallowed protein in the acid endosome.' })[missing],
      '<b>Which protein takes that route:</b> ' + (vClass1 ? 'the virus, which is made in the cytosol.' : 'the yeast, which was swallowed.'),
      '<b>So:</b> the ' + (vClass1 ? 'viral peptides are missing and the yeast peptides are still there' : 'yeast peptides are missing and the viral peptides are still there') +
        '. The other route runs on, because it never used this part.'];
    return pickOk(q);
  }

  /* 3. which peptides fit the groove */
  function makePeptide(r, want){
    // want: 'good' (favored at both anchors), 'weak' (favored at 2, only accepted at 9), 'bad2', 'bad9'
    var good2 = ['L', 'M'], good9 = ['V'], weak9 = ['L', 'I', 'M'], bad2 = ['D', 'K', 'R', 'S', 'G', 'P'], bad9 = ['K', 'R', 'D', 'E', 'T', 'S', 'Q'];
    var mid = 'GNKTSEDPQHRFWYA'.split(''), s = [], i;
    for(i = 0; i < 9; i++) s.push(r.pick(mid));
    s[0] = r.pick(['G', 'S', 'A', 'T', 'K', 'Y', 'F']);
    if(want === 'good'){ s[1] = r.pick(good2); s[8] = r.pick(good9); }
    else if(want === 'weak'){ s[1] = r.pick(good2); s[8] = r.pick(weak9); }
    else if(want === 'bad2'){ s[1] = r.pick(bad2); s[8] = r.pick(good9.concat(weak9)); }
    else { s[1] = r.pick(good2); s[8] = r.pick(bad9); }
    return s.join('');
  }
  function genAnchors(r){
    var q = base('anchors', 'mhc-class-i-ii-structure', '4', 'apply');
    var allele = 'A*02:01';
    var wants = shuffle(r, ['good', 'weak', 'bad2', 'bad9']), seqs = [], guard = 0;
    wants.forEach(function(w){
      var s = makePeptide(r, w);
      while(seqs.indexOf(s) >= 0 && guard++ < 40) s = makePeptide(r, w);
      seqs.push(s);
    });
    q.allele = allele; q.seqs = seqs;
    q.text = 'A peptide has to fit the groove of ' + alleleOf(allele).label + ', which takes a peptide of nine and prefers ' +
      alleleOf(allele).say + '. Which one of these four binds it best?';
    q.todo = 'Choose the peptide that fits best.';
    q.options = opts(r, seqs.map(function(s, i){
      var f = fit(s, allele), w = wants[i];
      return { t: s, ok: w === 'good',
        why: w === 'weak' ? 'Both anchors are allowed, but the last position is ' + f.p9 + ' at RB ' + num(f.rb9, 1) + ', well under valine\u2019s 8.4. It binds, less well than one of the others.' :
          w === 'bad2' ? 'The last position is fine, but position 2 is ' + f.p2 + ' (RB ' + num(f.rb2, 1) + '), which the pocket turns away.' :
          'Position 2 is fine, but the last position is ' + f.p9 + ' (RB ' + num(f.rb9, 1) + '), which the pocket at that end turns away.' };
    }));
    q.hints = ['Only two positions decide it: the second, and the last. Ignore the middle, which is what the T cell reads.',
      'Look for ' + alleleOf(allele).say + '.'];
    var best = seqs[wants.indexOf('good')], bf = fit(best, allele);
    q.solution = ['<b>Check position 2:</b> the pocket takes leucine (RB 5.0) or methionine (RB 6.9) and turns most others away.',
      '<b>Check the last position:</b> the pocket takes valine (RB 8.4) best, then leucine (2.7), isoleucine (2.5) and methionine (2.1).',
      '<b>So:</b> ' + best + ' fits best, with ' + bf.p2 + ' at position 2 and ' + bf.p9 + ' at the end. The middle residues can be almost anything, which is how one groove holds thousands of different peptides.'];
    return pickOk(q);
  }

  /* 4. how many windows of length k in a protein of N */
  function genWindows(r){
    var q = base('windows', 'mhc-class-i-ii-structure', '2', 'apply');
    var n = r.int(8, 60) * 5, k = r.pick([8, 9, 10, 13, 15, 18]);
    q.n = n; q.k = k; q.key = windows(n, k); q.unit = 'stretches'; q.tol = 0.001;
    q.text = 'A protein is ' + com(n) + ' amino acids long. How many different stretches of ' + k + ' amino acids in a row does it hold?';
    q.todo = 'Type how many stretches of ' + k + ' there are.';
    q.hints = ['A stretch of length k can start at any position from 1 to N minus k plus 1.',
      com(n) + ' minus ' + k + ' plus 1.'];
    q.solution = ['<b>The rule:</b> a stretch of length k in a chain of N starts anywhere from 1 to N - k + 1.',
      '<b>Put the numbers in:</b> ' + com(n) + ' - ' + k + ' + 1 = ' + com(q.key) + '.',
      '<b>Read it:</b> ' + (k <= 10 ? 'that is the whole pool a class I groove could choose from, and only a handful have the right anchors.' :
        'class II peptides are longer and their ends hang out of the groove, so the nine in the middle are what the molecule really grips.')];
    return q;
  }

  /* 5. MHC restriction, read from a killing pattern (the notes' H-2 problem, generated fresh) */
  var HAP = ['b', 'd', 'k'];
  function genRestrict(r){
    var q = base('restrict', 'mhc-restriction', '6', 'analyze');
    var mine = r.pick(HAP), other = r.pick(HAP.filter(function(h){ return h !== mine; }));
    var locus = r.pick(['K', 'D']), third = locus === 'K' ? 'D' : 'K';
    q.mine = mine; q.other = other; q.locus = locus;
    // three targets: two killed (both carry the restricting molecule), one spared (lacks it but carries the rest)
    function row(name, atLocus, atThird, I, killed){
      var x = { name: name, I: I, killed: killed };
      x[locus] = atLocus; x[third] = atThird;
      return x;
    }
    var names = shuffle(r, ['P', 'Q', 'R', 'S', 'T']).slice(0, 3);
    var rows = shuffle(r, [row(names[0], mine, other, mine, true), row(names[1], other, mine, mine, false), row(names[2], mine, other, other, true)]);
    var killed = rows.filter(function(x){ return x.killed; }), spared = rows.filter(function(x){ return !x.killed; })[0];
    var vir = r.pick(VIRUS), strain = { b: 'C57BL/6', d: 'BALB/c', k: 'CBA' };
    q.rows = rows; q.killed = killed; q.spared = spared;
    q.text = 'Cytotoxic T cells from a ' + strain[mine] + ' mouse (H-2 ' + mine + ') infected with ' + vir + ' are tested on infected target cells. ' +
      rows.map(function(x){ return 'Target ' + x.name + ' (K<sup>' + x.K + '</sup>, I-A<sup>' + x.I + '</sup>, D<sup>' + x.D + '</sup>) is ' + (x.killed ? 'killed' : 'not killed') + '.'; }).join(' ') +
      ' Which molecule restricts these T cells?';
    q.todo = 'Choose the restricting molecule.';
    q.options = opts(r, [
      { t: locus + '<sup>' + mine + '</sup>', ok: true },
      { t: third + '<sup>' + mine + '</sup>', ok: false, why: 'Look again at the target that was spared: it carries that one, and it was still spared.' },
      { t: 'I-A<sup>' + mine + '</sup>', ok: false, why: 'I-A is class II, read by CD4 T cells. These are cytotoxic T cells, and the spared target carries I-A' + mine + ' as well.' },
      { t: locus + '<sup>' + other + '</sup>', ok: false, why: 'A T cell is restricted by a molecule of its own mouse. This one is H-2 ' + mine + '.' }
    ]);
    q.hints = ['List what the killed targets share, then check it against the target that was spared.',
      'Remember what kind of T cell this is: K and D are class I, I-A is class II.'];
    q.solution = ['<b>What the killed targets share:</b> ' + killed[0].name + ' and ' + killed[1].name + ' both carry ' + locus + '<sup>' + mine + '</sup>. They also share ' + third + '<sup>' + other + '</sup>, which is not from the mouse the T cells came from, so it is not the one.',
      '<b>Check the spared target:</b> ' + spared.name + ' lacks ' + locus + '<sup>' + mine + '</sup>, although it does carry ' + third + '<sup>' + mine + '</sup> and I-A<sup>' + mine + '</sup>, and those were not enough.',
      '<b>So:</b> these T cells are restricted by ' + locus + '<sup>' + mine + '</sup>. That fits, because cytotoxic T cells read class I, and K and D are class I while I-A is class II.'];
    return pickOk(q);
  }

  /* 6. specific killing from release counts */
  function genKilling(r){
    var q = base('killing', 'mhc-restriction', '4', 'apply');
    var spon = r.int(3, 9) * 50, max = spon + r.int(20, 40) * 100;
    var share = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]);
    var test = Math.round(spon + share * (max - spon));
    q.spon = spon; q.test = test; q.max = max;
    q.key = specific(spon, test, max); q.unit = '%'; q.tol = 0.02;
    q.text = 'Target cells are loaded with a label that dead cells release. Targets left alone release ' + com(spon) +
      ' counts. Targets with the T cells release ' + com(test) + '. Targets broken open release ' + com(max) + '. What is the specific killing?';
    q.todo = 'Type the specific killing, as a percent.';
    q.hints = ['Some label leaks out without any T cells, so take that leak off both numbers.',
      '(' + com(test) + ' minus ' + com(spon) + ') divided by (' + com(max) + ' minus ' + com(spon) + ').'];
    q.solution = ['<b>Take the leak off the top:</b> ' + com(test) + ' - ' + com(spon) + ' = ' + com(test - spon) + '.',
      '<b>Take it off the bottom:</b> ' + com(max) + ' - ' + com(spon) + ' = ' + com(max - spon) + '.',
      '<b>Divide:</b> ' + com(test - spon) + ' / ' + com(max - spon) + ' = ' + num(q.key, 0) + '%. Without the correction the number would read ' +
        num(test / max * 100, 0) + '%, which counts label that no T cell released.'];
    return q;
  }

  /* 7. how soon is the virus visible (the notes' supply problem) */
  function genShown(r){
    var q = base('shown', 'class-i-presentation', '4', 'apply');
    var made, frac, per, mins, ask, guard = 0;
    do {
      made = r.pick([1000, 2000, 3000, 4000, 6000, 8000]); frac = r.pick([0.1, 0.2, 0.25, 0.4, 0.5]);
      per = r.pick([1000, 2000, 2500, 4000, 5000]); mins = r.pick([30, 60, 90, 120]);
      ask = r.pick(['total', 'rate']);
      // keep the answer a whole number of complexes, so a typed answer is not a rounding argument
    } while(guard++ < 60 && (shownIn(made, frac, per, ask === 'total' ? mins : 60) % 1 !== 0 || shownIn(made, frac, per, 60) < 2));
    q.made = made; q.frac = frac; q.per = per; q.mins = mins; q.ask = ask;
    q.key = ask === 'total' ? shownIn(made, frac, per, mins) : shownPerMin(made, frac, per) * 60;
    q.unit = ask === 'total' ? 'complexes' : 'complexes an hour'; q.tol = 0.02;
    q.text = 'A cell makes ' + com(made) + ' copies of a viral protein a minute, and ' + pc(frac) +
      ' of them are destroyed at once. One in ' + com(per) + ' destroyed copies gives a peptide that ends up on class I. ' +
      (ask === 'total' ? 'How many complexes are shown after ' + mins + ' minutes?' : 'How many complexes are made an hour?');
    q.todo = 'Type the number of complexes' + (ask === 'total' ? '' : ' an hour') + '.';
    q.hints = ['Work down the chain a minute at a time: made, destroyed, shown.',
      com(made) + ' x ' + num(frac, 2) + ' = ' + com(made * frac) + ' destroyed a minute, then divide by ' + com(per) + '.'];
    q.solution = ['<b>Destroyed a minute:</b> ' + com(made) + ' x ' + num(frac, 2) + ' = ' + com(made * frac) + '.',
      '<b>Shown a minute:</b> ' + com(made * frac) + ' / ' + com(per) + ' = ' + num(shownPerMin(made, frac, per), 2) + '.',
      '<b>' + (ask === 'total' ? 'In ' + mins + ' minutes:' : 'In an hour:') + '</b> ' + num(shownPerMin(made, frac, per), 2) + ' x ' +
        (ask === 'total' ? mins : 60) + ' = ' + com(q.key) + ' complexes. A handful among the tens of thousands of class I molecules on the cell is enough for a cytotoxic T cell that is already working.'];
    return q;
  }

  /* 8. which part belongs where */
  function genParts(r){
    var q = base('parts', 'mhc-class-i-ii-structure', '3', 'recall');
    var which = r.pick(['b2m', 'beta', 'ends', 'read', 'where', 'length', 'names', 'empty', 'ifn']);
    q.which = which;
    var sets = {
      b2m: { text: 'Which molecule is beta-2 microglobulin part of?', todo: 'Choose where it belongs.', list: [
        { t: 'MHC class I, as the small partner of the heavy chain', ok: true },
        { t: 'MHC class II, as its beta chain', ok: false, why: 'The beta chain of class II is a different protein. Beta-2 microglobulin belongs to class I.' },
        { t: 'The T cell receptor, as its beta chain', ok: false, why: 'That is a third protein with beta in its name. Keep the three apart.' },
        { t: 'Both classes, as a shared part', ok: false, why: 'Class II is two chains of similar length, alpha and beta, and neither is beta-2 microglobulin.' }],
        sol: ['<b>Class I:</b> one long heavy chain plus beta-2 microglobulin, a small separate protein.',
          '<b>Class II:</b> an alpha chain and a beta chain of similar length, each giving half the groove.',
          '<b>The trap:</b> three different proteins carry beta in their names: beta-2 microglobulin (class I), the class II beta chain, and the beta chain of the T cell receptor.'] },
      beta: { text: 'Which chains make the groove of an MHC class II molecule?', todo: 'Choose the chains.', list: [
        { t: 'An alpha chain and a beta chain, each giving one half', ok: true },
        { t: 'One heavy chain, whose first two domains make the whole groove', ok: false, why: 'That is class I.' },
        { t: 'A heavy chain and beta-2 microglobulin', ok: false, why: 'That is class I again. Beta-2 microglobulin does not line the groove at all.' },
        { t: 'Two identical chains', ok: false, why: 'The two chains are different proteins, alpha and beta, from different genes.' }],
        sol: ['<b>Class II:</b> alpha and beta, of similar length, half a groove each.',
          '<b>Class I:</b> one heavy chain with three outer domains; the first two make the groove.',
          '<b>Why it matters:</b> because the two chains come from different genes, a cell with alleles from both parents can pair them in new ways.'] },
      ends: { text: 'Why is a class I peptide nearly always 8 to 10 amino acids long, while a class II peptide can be 13 to 25?', todo: 'Choose the reason.', list: [
        { t: 'The class I groove is closed at both ends and grips them; the class II groove is open, so the peptide can hang out at both ends', ok: true },
        { t: 'Class I is loaded in the ER, where only short peptides are made', ok: false, why: 'TAP carries peptides of about 8 to 16, and ERAP trims the long ones. The length is set by the groove, not by what arrives.' },
        { t: 'Cathepsins cut longer pieces than the proteasome does', ok: false, why: 'They do cut differently, but a long peptide on class I would still have nowhere to put its ends.' },
        { t: 'CD8 reads short peptides and CD4 reads long ones', ok: false, why: 'Neither coreceptor touches the peptide at all. CD8 binds the third domain of class I, CD4 the lower part of class II.' }],
        sol: ['<b>Class I:</b> the ends of the groove are closed, so both ends of the peptide are held. Length is nearly fixed.',
          '<b>Class II:</b> the ends are open, so a longer peptide lies through the groove and hangs out at both ends.',
          '<b>Read it:</b> this is also why class II peptides have a core of about nine in the groove, with the rest outside.'] },
      read: { text: 'A CD4 T cell reads a peptide on which molecule, and where does its coreceptor bind?', todo: 'Choose the molecule and the place.', list: [
        { t: 'Class II, and CD4 binds the lower part of the class II molecule, not the peptide', ok: true },
        { t: 'Class I, and CD4 binds the third domain of the heavy chain', ok: false, why: 'That is CD8 on class I. Use the rule of 8: 4 x 2 and 8 x 1.' },
        { t: 'Class II, and CD4 binds the peptide itself', ok: false, why: 'Neither coreceptor touches the peptide. The T cell receptor reads that.' },
        { t: 'Either class, as long as the peptide fits', ok: false, why: 'The coreceptor decides which class a T cell can read, which is what makes CD4 and CD8 T cells different jobs.' }],
        sol: ['<b>The rule of 8:</b> CD4 x class II = 8, CD8 x class I = 8.',
          '<b>Where it binds:</b> CD8 binds the third domain of class I; CD4 binds the lower part of class II.',
          '<b>What it does not do:</b> neither touches the peptide. They hold on to the MHC molecule and help to start the signal.'] },
      where: { text: 'Which cells carry MHC class II?', todo: 'Choose the cells.', list: [
        { t: 'B cells, macrophages, dendritic cells and some cells of the thymus', ok: true },
        { t: 'Almost every cell that has a nucleus', ok: false, why: 'That is class I. Class II is the narrower list.' },
        { t: 'Only dendritic cells', ok: false, why: 'Macrophages and B cells carry it too, and interferon gamma can bring it up on other cells.' },
        { t: 'Red blood cells and platelets', ok: false, why: 'Red blood cells have no nucleus and show no MHC at all, which is why blood groups, not MHC, decide a transfusion.' }],
        sol: ['<b>Class I:</b> almost every cell with a nucleus, because any of them can be infected.',
          '<b>Class II:</b> B cells, macrophages, dendritic cells and some thymic cells, the cells whose job is to talk to CD4 T cells.',
          '<b>And:</b> interferon gamma raises both, and can bring class II up on cells that normally lack it.'] },
      length: { text: 'TAP carries peptides of about 8 to 16 amino acids into the ER, but class I holds 8 to 10. What happens to the long ones?', todo: 'Choose what happens.', list: [
        { t: 'ERAP trims them in the ER, from the front end', ok: true },
        { t: 'TAP cuts them as it pumps', ok: false, why: 'TAP pumps. It does no cutting. Keep TAP and ERAP apart.' },
        { t: 'They are loaded anyway, hanging out of both ends', ok: false, why: 'That is class II. A class I groove is closed at both ends.' },
        { t: 'They go back to the proteasome', ok: false, why: 'The proteasome works in the cytosol, and a peptide that has crossed into the ER does not go back.' }],
        sol: ['<b>TAP:</b> pumps peptides of about 8 to 16 across the ER membrane, using ATP.',
          '<b>ERAP:</b> trims the long ones in the ER, from the front end.',
          '<b>The trap:</b> TAP pumps, ERAP trims. Mixing the two up is the commonest slip on this route.'] },
      names: { text: 'Which human molecules are MHC class II?', todo: 'Choose the class II molecules.', list: [
        { t: 'HLA-DR, HLA-DQ and HLA-DP', ok: true },
        { t: 'HLA-A, HLA-B and HLA-C', ok: false, why: 'Those are the class I molecules, the ones CD8 T cells read.' },
        { t: 'K, D and L', ok: false, why: 'Those are the mouse class I genes. The mouse MHC is called H-2.' },
        { t: 'I-A and I-E', ok: false, why: 'Those are the mouse class II molecules. The question asks for the human names, and the I in I-A does not mean class I.' }],
        sol: ['<b>Human class I:</b> HLA-A, HLA-B, HLA-C.',
          '<b>Human class II:</b> HLA-DR, HLA-DQ, HLA-DP.',
          '<b>In the mouse:</b> class I is K, D and L; class II is I-A and I-E. Do not read that I as class I.'] },
      empty: { text: 'A class I heavy chain folds in the ER but no peptide ever arrives. What happens to it?', todo: 'Choose what happens.', list: [
        { t: 'It is unstable: most never leave the ER, and the few that reach the surface fall apart within minutes', ok: true },
        { t: 'It sits at the surface with an empty groove, waiting for a peptide from outside', ok: false,
          why: 'An empty molecule is not a patient one. That is why every fault on this route shows up the same way: little class I at the surface.' },
        { t: 'It is sent to the endosome and loaded on the class II route instead', ok: false,
          why: 'The two routes are kept apart. A class I molecule is not finished in the endosome.' },
        { t: 'It pairs with the class II alpha chain instead', ok: false, why: 'The chains of the two classes do not swap. Class I needs beta-2 microglobulin.' }],
        sol: ['<b>What holds a class I molecule together:</b> the heavy chain, beta-2 microglobulin and a peptide in the groove.',
          '<b>Without a peptide:</b> most are held back in the ER, and those that reach the surface fall apart within minutes.',
          '<b>Why that matters:</b> a block anywhere on the route, early or late, ends in the same outward sign, so the steps have to be told apart by test, not by looking.'] },
      ifn: { text: 'What does interferon gamma do to antigen presentation?', todo: 'Choose what it does.', list: [
        { t: 'It raises the whole route: more class I, more TAP, and it swaps three cutting parts of the proteasome for the immunoproteasome', ok: true },
        { t: 'It lowers class I, so that infected cells hide less', ok: false, why: 'It raises class I. Lowering it is what several viruses do.' },
        { t: 'It loads peptides onto class I directly', ok: false, why: 'It changes how much machinery the cell has. The loading is still done by the loading complex in the ER.' },
        { t: 'It works only on class II, never on class I', ok: false, why: 'It raises both, and can bring class II up on cells that normally lack it.' }],
        sol: ['<b>More machinery:</b> more class I, more TAP, and CIITA switched on so that class II appears on cells that normally lack it.',
          '<b>Different cutting:</b> the immunoproteasome leaves more peptides whose last amino acid fits a class I pocket.',
          '<b>Read it:</b> a tissue under attack becomes easier to read, which is also why PD-L1 rises there.'] }
    };
    var s = sets[which];
    q.text = s.text; q.todo = s.todo;
    q.options = opts(r, s.list);
    q.hints = ['Put the molecule on its route first: class I is made in the ER and read by CD8, class II is loaded in the endosome and read by CD4.',
      'Then check the part itself: what is it a part of, and what does it do there?'];
    q.solution = s.sol;
    return pickOk(q);
  }

  function generate(r, type){
    if(type === 'mice') return genMice(r);
    if(type === 'anchors') return genAnchors(r);
    if(type === 'windows') return genWindows(r);
    if(type === 'restrict') return genRestrict(r);
    if(type === 'killing') return genKilling(r);
    if(type === 'shown') return genShown(r);
    if(type === 'parts') return genParts(r);
    return genRoute(r);
  }

  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number.'] };
    var v = a.v, key = p.key, tol = p.tol == null ? 0.02 : p.tol;
    if(key !== 0 && Math.abs(v / key - 1) <= tol) return { ok: true, why: [] };
    if(p.type === 'windows'){
      if(v === p.n - p.k) return { ok: false, why: ['Nearly. Count the starts, not the gaps: a stretch can start at position 1 as well, so it is N - k + 1.'] };
      if(v === Math.floor(p.n / p.k)) return { ok: false, why: ['That cuts the protein into separate blocks. The stretches overlap: one can start at every position.'] };
      return { ok: false, why: ['Not yet. A stretch of k in a chain of N can start anywhere from 1 to N - k + 1.'] };
    }
    if(p.type === 'killing'){
      if(Math.abs(v - p.test / p.max * 100) < 1) return { ok: false, why: ['You divided the two readings straight. Take the leak off both of them first.'] };
      if(Math.abs(v - (p.test - p.spon) / p.max * 100) < 1) return { ok: false, why: ['The leak has to come off the bottom number as well as the top.'] };
      return { ok: false, why: ['Not yet. Specific killing is (test - leak) / (maximum - leak), as a percent.'] };
    }
    if(p.type === 'shown'){
      if(Math.abs(v - p.made * p.frac) < 1) return { ok: false, why: ['That is how many copies are destroyed. Only one in ' + com(p.per) + ' of those ends up shown.'] };
      if(Math.abs(v - p.made / p.per * (p.ask === 'total' ? p.mins : 60)) < 1) return { ok: false, why: ['You used every copy made. Only the ones that are destroyed give peptides.'] };
      return { ok: false, why: ['Not yet. Work down the chain: made a minute, destroyed a minute, shown a minute, then multiply by the time.'] };
    }
    return { ok: false, why: ['Not yet. Check the two numbers you are comparing.'] };
  }

  M.register('mhcPresentationLab', { P: P, DEF: DEF, PARTS: PARTS, PART_NAME: PART_NAME, ALLELES: ALLELES,
    run: run, at: at, rates: rates, stopOf: stopOf, cls1At: cls1At, cls2At: cls2At, supplyOf: supplyOf,
    shownPerMin: shownPerMin, shownIn: shownIn, windows: windows, specific: specific, fit: fit, alleleOf: alleleOf,
    RB2: RB2, RB9: RB9, AA: AA, num: num, com: com, pc: pc,
    TYPES: TYPES, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
