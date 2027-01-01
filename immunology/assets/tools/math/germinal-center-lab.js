/* Germinal Center Lab model: ImmMath.germinalCenterLab (docs/tools-v2-germinal-center-lab-brief.md).
   OWNED BY THIS TOOL ONLY. Pure functions, no DOM: the page, the validator
   (scripts/lib/immunology-tool-checks/germinal-center-lab.mjs) and the test all run this code.

   One germinal center, in rounds. A round is: every B cell in the dark zone divides twice, picking up mutations in
   its V region genes as it goes; then in the light zone the cells compete for the antigen held on follicular
   dendritic cells, and only as many as there are places get T cell help and go round again. The rest die.

   A cell's state is one number: g, how much tighter it binds than a naive receptor, as log10. Kd = KD0 / 10^g.

     mutations per division   Poisson with mean VBP x AID = 700 x 1e-3 = 0.7
     each mutation            silent with probability PSILENT, else a replacement drawn from the measured landscape:
                              PDEL = 31.4% lose at least 0.3 log10, PENH = 4.3% gain at least 0.3 log10, the rest
                              are small; the best replacement is +0.91 and the worst -3.0 log10. A replacement
                              that costs BREAK = 2 log10 or more is read as a spoiled fold: the receptor is gone
                              and the cell dies.
     gathering                a = A / (A + Kd): how much antigen a cell pulls off the dendritic arms
     selection                the PLACES best gatherers (with a little noise) get help and go round again

   Where the numbers come from (each one is on the tool's "?" sheet with its source):
     V exons about 700 bp, AID about 1e-3 per bp per division (1e-9 elsewhere), two divisions a round, 1,000 in
     and 1,000 of 4,000 picked to hold the size, a ceiling near Kd 0.1 nM     the course notes, Somatic
                                                                             hypermutation and Germinal centers
     naive clone 2.1 binds at about 40 nM; of 1,272 single-nucleotide-accessible
     replacements 400 (31.4%) lose at least 0.3 log10 of affinity or expression
     and 55 (4.3%) gain at least 0.3; the best is +0.91 and the worst -3.0
     log10; 3 to 4 enhancing replacements reach the top stratum; a matured
     Fab binds at 6.2e-11 M                                                  Replaying germinal center evolution
                                                                             on a quantified affinity landscape,
                                                                             PMC12258878
   Chosen for this tool, not measured: the quarter of mutations that are silent, the noise in who is picked, and
   that a round is drawn as half a day. They are named on "?".

     run(o) -> { o, rounds: [{ r, A, n, grown, picked, med, p10, p90, best, kd, sil, rep, cdr, fw, dead, sample }] }
     at(run, r), kd(g), fold(g), TYPES, generate(rng, type), grade(p, answer)                                   */
(function(G){
  'use strict';
  var M = G.ImmMath;
  if(!M) return;

  var P = {
    KD0: 40,            // nM, the naive clone (PMC12258878)
    VBP: 700, AID: 1e-3, BG: 1e-9,
    DIV: 2,             // divisions per round, the notes' worked problem
    PSILENT: 0.25,      // assumed, said on "?"
    PDEL: 0.314, PENH: 0.043, DBEST: 0.91, DWORST: -3.0, BREAK: -2.0,
    CEIL: 2.6,          // Kd 0.1 nM: the notes' ceiling, and about two orders above naive
    N0: 400,            // cells entering the dark zone each round (drawn as SHOW of them)
    NOISE: 0.5,         // the spread in who is picked, multiplicative
    SHOW: 30            // cells drawn in the picture
  };
  var ROUNDS = 10;
  var DEF = { a: 1, rounds: ROUNDS, seed: 7, aid: 1, help: 1, fade: 0 };

  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function kd(g){ return P.KD0 / Math.pow(10, Math.min(g, P.CEIL)); }
  function fold(g){ return Math.pow(10, Math.min(g, P.CEIL)); }

  /* the antigen left on the dendritic arms at the start of round r (nM) */
  function antigenAt(o, r){
    if(!o.fade) return o.a;
    return o.a * Math.pow(10, -2.5 * clamp((r - 1) / Math.max(1, o.rounds - 1), 0, 1));
  }

  function poisson(rng, mean){
    var L = Math.exp(-mean), k = 0, p = 1;
    do { k++; p *= rng(); } while(p > L);
    return k - 1;
  }

  /* one mutation: { s: silent, cdr: in a CDR, d: log10 change, br: broke the fold } */
  function mutate(rng){
    var s = rng() < P.PSILENT, cdr = false, u, d = 0, br = false;
    if(!s){
      cdr = rng() < 0.4; u = rng();
      if(u < P.PDEL){ d = -(0.3 + (-P.DWORST - 0.3) * Math.pow(rng(), 2.2)); br = d <= P.BREAK; }
      else if(u < P.PDEL + P.PENH) d = 0.3 + (P.DBEST - 0.3) * Math.pow(rng(), 2);
      else d = (rng() - 0.5) * 0.3;
    }
    return { s: s, cdr: cdr, d: d, br: br };
  }

  function quantiles(sorted, n){
    var out = [], i;
    if(!sorted.length) return out;
    for(i = 0; i < n; i++) out.push(sorted[Math.min(sorted.length - 1, Math.round(i / Math.max(1, n - 1) * (sorted.length - 1)))]);
    return out;
  }
  function pct(sorted, q){
    if(!sorted.length) return null;
    var i = clamp(Math.round(q * (sorted.length - 1)), 0, sorted.length - 1);
    return sorted[i];
  }

  function run(opt){
    var o = {}, k;
    for(k in DEF) o[k] = DEF[k];
    for(k in opt || {}) if(opt[k] != null) o[k] = opt[k];
    var rng = M.rng(o.seed), mu = o.aid ? P.VBP * P.AID : 0, N = P.N0, W = 4 * N;
    // the cells are flat arrays (the whole run is redrawn on every drag of the antigen, so it has to be quick):
    // pg, pb, pm are the parents' affinity, broken receptor and mutations carried; kg, kb, km, ks the daughters'.
    var pg = new Float64Array(N), pb = new Uint8Array(N), pm = new Int32Array(N), pn = N;
    var kg = new Float64Array(W), kb = new Uint8Array(W), km = new Int32Array(W), ks = new Float64Array(W), ix = new Int32Array(W);
    var i, j, r, out = { o: o, P: P, rounds: [] };
    out.rounds.push(record(0, antigenAt(o, 1), pg, pb, pm, pn, N, N, 0));
    for(r = 1; r <= o.rounds; r++){
      var A = antigenAt(o, r), grown = 0, sil = 0, rep = 0, cdrN = 0, fwN = 0;
      for(i = 0; i < pn; i++){
        for(j = 0; j < 4; j++){                                   // two divisions: four daughters
          var g = pg[i], b = pb[i], nm = pm[i], d2, n2, m;
          for(d2 = 0; d2 < P.DIV; d2++){
            n2 = mu > 0 ? poisson(rng, mu) : 0;
            for(m = 0; m < n2; m++){
              var z = mutate(rng);
              nm++;
              if(z.s) sil++;
              else {
                rep++; if(z.cdr) cdrN++; else fwN++;
                if(z.br) b = 1; else g += z.d;
              }
            }
          }
          kg[grown] = g; kb[grown] = b; km[grown] = nm;
          ks[grown] = (b ? 0 : A / (A + kd(g))) * (1 - P.NOISE / 2 + P.NOISE * rng());
          ix[grown] = grown; grown++;
        }
      }
      // the light zone has room for N0 cells, and only this share of the daughters finds a Tfh cell to help it
      var places = Math.min(N, Math.round(grown * o.help)), order = ix.subarray(0, grown);
      Array.prototype.sort.call(order, function(a, b2){ return ks[b2] - ks[a]; });
      pn = 0;
      for(i = 0; i < grown && pn < places; i++){
        var q = order[i];
        if(!(ks[q] > 0)) break;
        pg[pn] = kg[q]; pb[pn] = kb[q]; pm[pn] = km[q]; pn++;
      }
      out.rounds.push(record(r, A, pg, pb, pm, pn, grown, places, grown - pn, sil, rep, cdrN, fwN));
    }
    return out;
  }

  function record(r, A, pg, pb, pm, pn, grown, places, dead, sil, rep, cdrN, fwN){
    var gs = [], tot = 0, broken = 0, i;
    for(i = 0; i < pn; i++){ tot += pm[i]; if(pb[i]) broken++; else gs.push(pg[i]); }
    gs.sort(function(a, b){ return a - b; });
    var med = pct(gs, 0.5);                                 // null once the center has emptied: the line stops there
    return { r: r, A: A, n: pn, grown: grown, places: places, picked: pn, dead: dead || 0,
      med: med, p10: pct(gs, 0.1), p90: pct(gs, 0.9), best: gs.length ? gs[gs.length - 1] : null,
      kd: med == null ? null : kd(med), fold: med == null ? null : fold(med),
      sil: sil || 0, rep: rep || 0, cdr: cdrN || 0, fw: fwN || 0, broken: broken,
      sample: quantiles(gs, P.SHOW), muts: pn ? Math.round(tot / pn * 10) / 10 : 0 };
  }

  function at(res, r){ return res.rounds[clamp(Math.round(r), 0, res.rounds.length - 1)]; }

  /* ---------------------------------------------------------------- words */
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function kdText(v){
    if(v >= 10) return num(v, 0) + ' nM';
    if(v >= 1) return num(v, 1) + ' nM';
    if(v >= 0.1) return num(v, 2) + ' nM';
    return num(v * 1000, 0) + ' pM';
  }
  /* the Kd a cell is shown with, so that every number in a problem's words is the number its key is worked out from
     (kdText prints 12.5 nM as "13 nM", and the fold question used to divide by the 12.5) */
  function snapKd(v){
    if(v >= 10) return Math.round(v);
    if(v >= 1) return Math.round(v * 10) / 10;
    if(v >= 0.1) return Math.round(v * 100) / 100;
    return Math.round(v * 1000) / 1000;
  }
  function foldText(g){
    var f = fold(g);
    if(f < 0.85) return num(1 / f, 1) + ' times weaker than the start';
    if(f < 1.15) return 'no tighter than the start';
    if(f < 10) return num(f, 1) + ' times tighter';
    return com(f) + ' times tighter';
  }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'grip', label: 'Which cell gets the help' },
    { value: 'hold', label: 'Does the center hold its size' },
    { value: 'switch', label: 'Turn one part off' },
    { value: 'order', label: 'Put the mutations in order' },
    { value: 'trace', label: 'Replacement or silent, CDR or framework' },
    { value: 'count', label: 'How many mutations' },
    { value: 'ceiling', label: 'How far affinity can go' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  function shuffle(r, list){ var a = list.slice(), i, j, z; for(i = a.length - 1; i > 0; i--){ j = r.int(0, i); z = a[i]; a[i] = a[j]; a[j] = z; } return a; }
  function opts(r, list){ return shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.ok ? '' : o.why, ok: !!o.ok }; }); }   // a why says what is wrong with a choice, so the right one carries none
  function pickOk(q){ q.answer = q.options.filter(function(o){ return o.ok; })[0].id; return q; }

  var WHO = ['one week after a vaccine', 'ten days after an infection', 'two weeks into a response',
    'three weeks after the antigen arrived', 'in the second week of a germinal center'];

  /* 1. two cells at the same dendritic arm: which one gathers more and gets the help */
  function genGrip(r){
    var q = base('grip', 'somatic-hypermutation', '4', 'apply');
    var kdA = [400, 200, 120, 80, 40, 20][r.int(0, 5)], step = r.pick([3, 4, 6, 8, 10, 20]);
    var kdB = Math.round(kdA / step * 10) / 10;
    // scarce: far below both Kd values, so each cell gathers in proportion to its grip.
    // plentiful: far above both, so every receptor is nearly full whatever the grip.
    var lean = r.pick([0, 0, 1]), f = r.pick([10, 30, 100]);
    var A = lean ? Math.round(kdA * f * 10) / 10 : Math.round(kdB / f * 1000) / 1000;
    var ga = A / (A + kdA), gb = A / (A + kdB), ratio = gb / ga, scarce = ratio >= 2;
    q.kdA = kdA; q.kdB = kdB; q.A = A; q.ga = ga; q.gb = gb; q.ratio = ratio; q.scarce = scarce;
    q.text = 'Two B cells of one clone reach the same follicular dendritic cell. Cell A binds the antigen with a Kd of ' +
      kdText(kdA) + ', cell B with a Kd of ' + kdText(kdB) + '. The antigen left on the arms is at ' + kdText(A) + '. ' +
      'Who pulls off more antigen, and by how much?';
    q.todo = 'Choose what happens at this amount of antigen.';
    q.options = opts(r, [
      { t: 'Cell B, by a wide margin: it is the one that gets help', ok: scarce,
        why: 'That is what happens when antigen is scarce, where a cell gathers roughly in proportion to its grip.' },
      { t: 'Cell B, but by so little that the two are hard to tell apart', ok: !scarce,
        why: 'That is what happens when antigen is plentiful: both receptors are nearly full whatever their Kd.' },
      { t: 'Cell A, because a larger Kd means a tighter grip', ok: false,
        why: 'The other way round. A Kd is the amount of antigen that fills half the receptors, so a small Kd is a tight grip.' },
      { t: 'Neither: how much a cell gathers does not depend on its Kd', ok: false,
        why: 'It does. A cell gathers A / (A + Kd) of what it could hold, so the Kd decides everything when antigen is scarce.' }
    ]);
    q.hints = ['The share of a cell\u2019s receptors that is filled is A / (A + Kd).',
      'Put the numbers in for both cells and compare the two shares. Is the antigen above or below their Kd values?'];
    q.solution = ['<b>Cell A:</b> ' + kdText(A) + ' / (' + kdText(A) + ' + ' + kdText(kdA) + ') = ' + num(ga, 3) + ' of its receptors filled.',
      '<b>Cell B:</b> ' + kdText(A) + ' / (' + kdText(A) + ' + ' + kdText(kdB) + ') = ' + num(gb, 3) + ', which is ' + num(ratio, 2) + ' times cell A.',
      '<b>Read it:</b> ' + (scarce
        ? 'with antigen this scarce both cells are far below their Kd, so each gathers roughly in proportion to its grip and cell B wins the help.'
        : 'with antigen this plentiful both are nearly full, the difference almost vanishes, and the contest stops sorting the cells.')];
    return pickOk(q);
  }

  /* 2. the notes' worked problem, generated fresh: does the center hold its size */
  function genHold(r){
    var q = base('hold', 'germinal-centers', '4', 'apply');
    var n0 = r.pick([400, 500, 800, 1000, 1200, 2000]), div = r.pick([2, 2, 2, 3]), grown = n0 * Math.pow(2, div);
    var ask = r.pick(['share', 'after', 'after']);
    q.n0 = n0; q.div = div; q.grown = grown; q.ask = ask;
    if(ask === 'share'){
      q.key = 100 / Math.pow(2, div); q.unit = '%';
      q.text = com(n0) + ' B cells enter the dark zone and each divides ' + (div === 2 ? 'twice' : div + ' times') +
        '. In the light zone some are picked and go round again. What share of them has to be picked for the number of cells to stay the same?';
      q.todo = 'Type the share that has to be picked, as a percent.';
      q.hints = ['Work out how many cells there are after the divisions first.',
        'The center holds its size when the number picked equals the number that came in: ' + com(n0) + ' of ' + com(grown) + '.'];
      q.solution = ['<b>After ' + (div === 2 ? 'two divisions' : div + ' divisions') + ':</b> ' + com(n0) + ' \u00d7 ' + Math.pow(2, div) + ' = ' + com(grown) + ' cells.',
        '<b>Steady number:</b> ' + com(n0) + ' of ' + com(grown) + ' have to be picked, which is ' + num(q.key, 1) + '%.',
        '<b>Read it:</b> ' + num(100 - q.key, 1) + '% can die in every round with no loss of size at all. Heavy losses and fast division go together.'];
      return q;
    }
    var share = r.pick([15, 20, 25, 30, 35, 40, 50]), rounds = r.int(2, 4);
    var mult = Math.pow(2, div) * share / 100, end = Math.round(n0 * Math.pow(mult, rounds));
    q.share = share; q.rounds = rounds; q.mult = mult; q.key = end; q.unit = 'cells';
    q.text = com(n0) + ' B cells enter the dark zone and each divides ' + (div === 2 ? 'twice' : div + ' times') +
      ', and then ' + share + '% of them are picked in the light zone. How many cells are there after ' + rounds + ' rounds of that?';
    q.todo = 'Type the number of cells after ' + rounds + ' rounds.';
    q.hints = ['Work out what one round does to the number: multiply by ' + Math.pow(2, div) + ', then take ' + share + '%.',
      'One round multiplies the number by ' + Math.pow(2, div) + ' \u00d7 ' + num(share / 100, 2) + ' = ' + num(mult, 2) + '. Do that ' + rounds + ' times.'];
    q.solution = ['<b>One round:</b> ' + Math.pow(2, div) + ' \u00d7 ' + num(share / 100, 2) + ' = ' + num(mult, 2) + ' times as many.',
      '<b>' + rounds + ' rounds:</b> ' + com(n0) + ' \u00d7 ' + num(mult, 2) + '<sup>' + rounds + '</sup> = ' + com(end) + ' cells.',
      '<b>Read it:</b> the center ' + (mult > 1.02 ? 'grows' : mult < 0.98 ? 'shrinks' : 'holds its size') + ' at this share. The picking is what decides it, not the dividing.'];
    return q;
  }

  /* 3. turn one part off and say what the center does */
  function genSwitch(r){
    var q = base('switch', 'somatic-hypermutation', '6', 'analyze');
    var kind = r.pick(['aid', 'help', 'plenty', 'fade']);
    q.kind = kind;
    var lead = r.pick(WHO), days = r.pick(['four', 'five', 'six', 'eight', 'ten']);
    var texts = {
      aid: ['A germinal center is watched ' + lead + ', in a person whose B cells cannot make AID. Antigen is scarce and T cell help is normal. What happens to the affinity of the cells in it?',
        'AID is missing from the B cells of a germinal center seen ' + lead + '. Everything else works: they divide, they compete for scarce antigen, the best are helped. After ' + days + ' rounds, what has affinity done?'],
      help: ['A germinal center is watched ' + lead + ', in a person whose T cells carry no CD40 ligand, so no B cell gets help in the light zone. Antigen is scarce. What happens over ' + days + ' rounds?',
        'The Tfh cells are taken out of a germinal center ' + lead + '. The dark zone still divides and still mutates. What happens to the center over ' + days + ' rounds?'],
      plenty: ['A germinal center runs ' + lead + ' with the dendritic arms flooded: far more antigen than any cell\u2019s receptors can hold, for ' + days + ' rounds. Mutation and help are normal. What happens to the middle of the population?',
        'Antigen on the arms is kept far above the Kd of every cell in a germinal center ' + lead + ', for ' + days + ' rounds. Nothing else is changed. Where does the middle of the population end up?'],
      fade: ['The antigen on the dendritic arms of a germinal center fades round by round ' + lead + '. Mutation and help are normal. What happens to affinity?',
        'A germinal center runs ' + lead + ' while the antigen held on the arms gets scarcer every round. What happens to affinity over ' + days + ' rounds?']
    };
    q.text = r.pick(texts[kind]);
    q.todo = 'Choose what the center does.';
    var right = {
      aid: { t: 'Affinity hardly moves: the cells divide and are picked, but nothing new is tried',
        why: 'That is a center with no mutation: selection has nothing new to choose between.' },
      help: { t: 'The center empties: cells divide, find no help and die',
        why: 'That is what happens when the help is missing. Cells are still made and still mutate, but nothing survives the light zone.' },
      plenty: { t: 'Affinity stalls, and the middle can even drift down: with plenty for everyone the contest sorts nobody',
        why: 'That is a flooded center: every receptor is nearly full whatever its grip, so nothing is sorted, and most replacements make binding worse.' },
      fade: { t: 'Affinity climbs, and goes on climbing as the antigen gets scarcer',
        why: 'That is a center whose antigen is running out: the contest gets stricter, so the climb continues.' }
    };
    var pool = ['aid', 'help', 'plenty', 'fade'].filter(function(k){ return k !== kind; });
    var wrong = shuffle(r, pool).slice(0, 3).map(function(k){ return { t: right[k].t, ok: false, why: right[k].why }; });
    q.options = opts(r, [{ t: right[kind].t, ok: true, why: right[kind].why }].concat(wrong));
    q.hints = ['Affinity maturation needs both halves: something to make change, and something to choose between the changes.',
      'Ask which half this is missing, or whether the contest is strict or slack.'];
    q.solution = [
      '<b>What is changed:</b> ' + ({ aid: 'the enzyme that writes the changes is gone.', help: 'the cells that give help are gone.',
        plenty: 'the antigen is flooded for several rounds.', fade: 'the antigen is running out.' })[kind],
      '<b>Which half that is:</b> ' + ({ aid: 'change. Selection still runs, but every cell is the same as its parent.',
        help: 'neither half: the cells are made and mutated, but no cell survives being picked, so the center runs out of cells.',
        plenty: 'choice. Mutation still runs, but A / (A + Kd) is near 1 for everybody, so the contest cannot tell them apart, and about seven replacements lose affinity for every one that gains.',
        fade: 'choice, getting stricter. A smaller A makes the gap between two grips wider.' })[kind],
      '<b>So:</b> ' + ({ aid: 'random change plus a contest raises affinity. Take the change away and the contest has nothing to work on.',
        help: 'the cells die in the light zone, and the center empties. Lasting, well-fitting IgG is what is missing in such a person.',
        plenty: 'selection is not a polish applied at the end. Without a contest the population stops improving, and can get worse.',
        fade: 'the contest gets harder as the prize gets scarcer, so the climb keeps going until the ceiling.' })[kind]];
    return pickOk(q);
  }

  /* 4. the notes' p, q, s problem, generated fresh */
  function genOrder(r){
    var q = base('order', 'somatic-hypermutation', '5', 'analyze');
    var L = ['p', 'q', 's', 't', 'v', 'w'], names = shuffle(r, L).slice(0, 3);
    var kd0 = r.pick([150, 200, 120, 90, 300]), f1 = r.pick([3, 4, 5, 6]), f2 = r.pick([4, 6, 8, 10]);
    var kd1 = Math.round(kd0 / f1 * 10) / 10, kd2 = Math.round(kd1 / f2 * 10) / 10;
    var silent = r.pick([0, 1, 2]);                        // which of the three is the silent one, by position in time
    var ask = r.pick(['order', 'which', 'gain']);
    q.names = names; q.silent = silent; q.ask = ask; q.f1 = f1; q.f2 = f2;
    // cells A to D: A no mutation, B the first only, C the first two, D all three. The silent one changes nothing;
    // the first mutation that is not silent gains f1 and the second gains f2.
    var kds = [kd0, 0, 0, 0], i, cur = kd0, gains = [], used = 0;
    for(i = 0; i < 3; i++){
      var gain = i === silent ? 1 : (used++ === 0 ? f1 : f2);
      cur = snapKd(cur / gain); kds[i + 1] = cur; gains.push(gain);
    }
    q.kds = kds; q.gains = gains;
    // the four cells are read in a random order, so the lineage has to come from what they share, not from the row
    q.cells = shuffle(r, [0, 1, 2, 3]).map(function(j, k){ return { n: 'ABCD'.charAt(k), has: names.slice(0, j), kd: kds[j], step: j }; });
    var rows = q.cells.map(function(c){ return 'Cell ' + c.n + ': ' + (c.has.length ? c.has.join(', ') : 'no mutation') + ', Kd ' + kdText(c.kd); }).join('. ');
    if(ask === 'order'){
      q.text = 'Four B cells of one clone are read. ' + rows + '. In which order did the three mutations arise?';
      q.todo = 'Choose the order the mutations arose in.';
      var right = names.join(', then ');
      q.options = opts(r, [
        { t: right, ok: true },
        { t: names.slice().reverse().join(', then '), ok: false, why: 'That is back to front. A mutation shared by more cells of the clone is the older one.' },
        { t: [names[1], names[0], names[2]].join(', then '), ok: false, why: 'Count how many cells carry each mutation: the one in three cells came first.' },
        { t: 'It cannot be told from these four cells', ok: false, why: 'It can. Each daughter keeps what its parent had, so what is shared is old and what is rare is new.' }
      ]);
      q.hints = ['A daughter keeps every mutation its parent had and adds its own.',
        'Count the cells carrying each one: ' + names.map(function(n, j){ return n + ' is in ' + (3 - j) + ' cell' + (3 - j === 1 ? '' : 's'); }).join(', ') + '.'];
      q.solution = ['<b>Shared means early:</b> ' + names.map(function(n, j){ return n + ' in ' + (3 - j); }).join(', ') + ' of the cells.',
        '<b>So the order is ' + right + '.</b> Each cell is a descendant of the one before it.',
        '<b>Read it:</b> this is a family tree, not a list. The clone keeps a record of its own history in its V region.'];
      return pickOk(q);
    }
    if(ask === 'which'){
      q.text = 'Four B cells of one clone are read. ' + rows + '. Which of the three mutations did nothing to the affinity?';
      q.todo = 'Choose the mutation that changed nothing.';
      q.options = names.map(function(n){ return { t: n, ok: n === names[silent], why: 'Compare the Kd before and after this mutation was added.' } })
        .concat([{ t: 'All three improved it', ok: false, why: 'One of the steps leaves the Kd exactly where it was.' }]);
      q.options = opts(r, q.options);
      q.hints = ['Line the four cells up in the order the mutations arose and look at the Kd at each step.',
        'A mutation that changes nothing is usually a silent one: the DNA changed, the amino acid did not.'];
      q.solution = ['<b>In order:</b> ' + kds.map(function(k, j){ return (j ? names[j - 1] + ': ' : 'start: ') + kdText(k); }).join(', then '),
        '<b>The step with no change:</b> ' + names[silent] + '. The Kd before and after it are the same.',
        '<b>Read it:</b> a silent mutation changes a base and not an amino acid, so it rides along with the winners by chance, not because it helped.'];
      return pickOk(q);
    }
    q.key = Math.round(kd0 / kds[3] * 10) / 10; q.unit = 'times';
    var most = q.cells.filter(function(c){ return c.step === 3; })[0].n, none = q.cells.filter(function(c){ return c.step === 0; })[0].n;
    q.most = most; q.none = none;
    q.text = 'Four B cells of one clone are read. ' + rows + '. How many times more tightly does cell ' + most + ' bind than cell ' + none + '?';
    q.todo = 'Type how many times more tightly cell ' + most + ' binds.';
    q.hints = ['Affinity rises as the Kd falls, so divide the larger Kd by the smaller one.',
      kdText(kd0) + ' \u00f7 ' + kdText(kds[3]) + '.'];
    q.solution = ['<b>Divide:</b> cell ' + none + ' at ' + kdText(kd0) + ' \u00f7 cell ' + most + ' at ' + kdText(kds[3]) + ' = ' + num(q.key, 1) + ' times.',
      '<b>Which steps did it:</b> ' + names.filter(function(n, j){ return j !== silent; }).join(' and ') + '. The third left the Kd where it was.',
      '<b>Read it:</b> affinity rises and the Kd falls. Saying that the Kd rose is the commonest slip here.'];
    return q;
  }

  /* 5. replacement against silent, CDR against framework */
  function genTrace(r){
    var q = base('trace', 'somatic-hypermutation', '5', 'analyze');
    var ask = r.pick(['read', 'where', 'why']);
    q.ask = ask;
    // a real trace of selection: replacements pile up in the CDRs and are rare in the framework
    var cdrS = r.int(0, 3), cdrR = cdrS + r.int(4, 8), fwR = r.int(0, 2), fwS = fwR + r.int(2, 5);
    q.cdrR = cdrR; q.cdrS = cdrS; q.fwR = fwR; q.fwS = fwS;
    if(ask === 'read'){
      q.text = 'The V regions of surviving B cells from one germinal center are sequenced. In the CDRs there are ' +
        cdrR + ' replacement and ' + cdrS + ' silent mutations; in the framework there are ' + fwR + ' replacement and ' +
        fwS + ' silent ones. What does this pattern say?';
      q.todo = 'Choose what the pattern says.';
      q.options = opts(r, [
        { t: 'These cells were selected on how well they bind', ok: true },
        { t: 'AID worked only on the CDRs and left the framework alone', ok: false,
          why: 'AID writes changes across the V exon. What differs is which cells carrying them survived.' },
        { t: 'Nothing: the counts are what random mutation gives', ok: false,
          why: 'Random mutation would give a similar mix of replacement and silent in both parts. These do not match.' },
        { t: 'The framework mutated first and the CDRs later', ok: false,
          why: 'Sequences of survivors say which changes were kept, not when they arose.' }
      ]);
      q.hints = ['A replacement changes an amino acid, a silent one does not. Mutation makes both everywhere.',
        'Compare the two parts: where are replacements common among survivors, and where are they rare?'];
      q.solution = ['<b>In the CDRs:</b> ' + cdrR + ' replacements against ' + cdrS + ' silent. The CDRs touch the antigen, so a replacement there can improve binding and its cell is kept.',
        '<b>In the framework:</b> ' + fwR + ' replacements against ' + fwS + ' silent. The framework holds the fold, so most replacements there spoil it and those cells are gone.',
        '<b>So:</b> the pattern is a record of selection, not of where AID worked.'];
      return pickOk(q);
    }
    if(ask === 'where'){
      var part = r.pick(['cdr', 'fw']);
      q.part = part;
      q.text = 'A single base change lands in the ' + (part === 'cdr' ? 'CDR' : 'framework') +
        ' of a germinal center B cell\u2019s heavy chain V exon and changes an amino acid. What does that change chiefly do to the cell\u2019s chances?';
      q.todo = 'Choose what the change chiefly does.';
      q.options = opts(r, [
        { t: 'It changes what the receptor binds, and the cell is kept only if it binds better', ok: part === 'cdr',
          why: 'The CDRs are the loops that touch the antigen, so a change there is read by the contest in the light zone.' },
        { t: 'It risks spoiling the fold, so the cell can lose its receptor and die', ok: part === 'fw',
          why: 'The framework holds the shape of the domain, and a replacement there often costs the cell its receptor.' },
        { t: 'Nothing at all: the receptor is unchanged', ok: false,
          why: 'That is a silent mutation. This one changes an amino acid.' },
        { t: 'The cell switches to another class of antibody', ok: false,
          why: 'Class switching is a different process, in the constant region. These changes are in and near the V exon.' }
      ]);
      q.hints = ['Ask what that part of the receptor is for.',
        'The CDRs make the binding site; the framework holds the fold that carries them.'];
      q.solution = ['<b>Where it landed:</b> the ' + (part === 'cdr' ? 'CDRs, the loops that touch the antigen.' : 'framework, which holds the fold.'),
        '<b>What a replacement does there:</b> ' + (part === 'cdr' ? 'it changes the grip, up or down, and the light zone judges it.' : 'it can spoil the fold, and a cell with no working receptor gathers nothing and dies. That risk is why replacements are rare in the framework among the survivors.'),
        '<b>Read it:</b> about seven replacements lose affinity or expression for every one that gains, which is why most daughters die.'];
      return pickOk(q);
    }
    q.text = 'A silent mutation is found in nearly all the late cells of one clone. It changes no amino acid. Why is it there?';
    q.todo = 'Choose why a silent mutation can end up in nearly every cell.';
    q.options = opts(r, [
      { t: 'It was carried along by a cell that won for another reason', ok: true },
      { t: 'It must have improved binding in a way the sequence does not show', ok: false,
        why: 'A silent change leaves the protein exactly as it was, so it cannot change the grip.' },
      { t: 'AID prefers to make silent changes', ok: false,
        why: 'AID does not know the reading frame. Which changes are silent is decided by the code, not by the enzyme.' },
      { t: 'Silent mutations are repaired more slowly, so they build up', ok: false,
        why: 'The repair at this spot is sloppy for all of them. Nothing sorts them by whether they are silent.' }
    ]);
    q.hints = ['Selection acts on the cell, not on one base.',
      'If a cell wins the contest, everything in its V region comes with it.'];
    q.solution = ['<b>What selection sees:</b> one whole cell, kept or not kept.',
      '<b>What comes with it:</b> every mutation that cell carries, helpful, harmful or neutral.',
      '<b>So:</b> the silent change hitched a ride. That is why counting replacement against silent changes is how selection is read, instead of counting any one mutation.'];
    return pickOk(q);
  }

  /* 6. how many mutations: the notes' worked problem, generated fresh */
  function genCount(r){
    var q = base('count', 'somatic-hypermutation', '4', 'apply');
    var bp = r.pick([500, 600, 700, 800, 1000, 1200]), div = r.pick([4, 6, 8, 10, 12, 14, 20]);
    var ask = r.pick(['total', 'total', 'normal']);
    q.bp = bp; q.div = div; q.ask = ask;
    if(ask === 'normal'){
      q.key = bp * P.BG * div; q.unit = 'mutations'; q.tol = 0.02;
      q.text = 'A B cell\u2019s V exons hold about ' + com(bp) + ' base pairs. Outside the germinal center, DNA is copied with about ' +
        '10<sup>\u22129</sup> mistakes per base pair per division. How many mutations would ' + div + ' divisions put in those ' + com(bp) + ' base pairs at that rate?';
      q.todo = 'Type the number of mutations. A power of ten is fine.';
      q.hints = ['One division: the number of base pairs times the rate.',
        com(bp) + ' \u00d7 10<sup>\u22129</sup> \u00d7 ' + div + '.'];
      q.solution = ['<b>One division:</b> ' + com(bp) + ' \u00d7 10<sup>\u22129</sup> = ' + (bp * P.BG).toExponential(1) + '.',
        '<b>' + div + ' divisions:</b> ' + (bp * P.BG * div).toExponential(1) + ' mutations.',
        '<b>Read it:</b> you would have to look at about ' + com(1 / (bp * P.BG * div)) + ' cells to find one. In a germinal center the rate at this one place is a million times higher.'];
      return q;
    }
    q.key = Math.round(bp * P.AID * div * 100) / 100; q.unit = 'mutations'; q.tol = 0.03;
    q.text = 'A B cell\u2019s V exons hold about ' + com(bp) + ' base pairs, and in a germinal center they pick up about 10<sup>\u22123</sup> mutations per base pair per division. ' +
      'A cell divides ' + div + ' times. How many mutations does one of its descendants carry?';
    q.todo = 'Type the number of mutations.';
    q.hints = ['Work out one division first: base pairs times the rate.',
      com(bp) + ' \u00d7 10<sup>\u22123</sup> = ' + num(bp * P.AID, 2) + ' per division, then \u00d7 ' + div + '.'];
    q.solution = ['<b>One division:</b> ' + com(bp) + ' \u00d7 10<sup>\u22123</sup> = ' + num(bp * P.AID, 2) + ' mutations.',
      '<b>' + div + ' divisions:</b> ' + num(bp * P.AID, 2) + ' \u00d7 ' + div + ' = ' + num(q.key, 2) + ' mutations.',
      '<b>Read it:</b> under one per division, which is the point. Enough to try something new, few enough that most of the receptor is left alone.'];
    return q;
  }

  /* 7. the ceiling */
  function genCeiling(r){
    var q = base('ceiling', 'somatic-hypermutation', '6', 'analyze');
    var ask = r.pick(['why', 'fold', 'enh']);
    q.ask = ask;
    if(ask === 'fold'){
      var start = r.pick([40, 50, 60, 80, 100, 120, 150, 200, 250, 300]), end = r.pick([0.06, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5]);
      var when = r.pick(['two weeks', 'three weeks', 'ten days', 'a month', 'several rounds']);
      q.start = start; q.end = end; q.key = Math.round(start / end); q.unit = 'times';
      q.text = 'A naive B cell of a clone binds its antigen with a Kd of ' + kdText(start) + '. After ' + when + ' in a germinal center the best of its descendants binds at ' +
        kdText(end) + '. How many times tighter is that?';
      q.todo = 'Type how many times tighter the matured receptor binds.';
      q.hints = ['Affinity goes up as the Kd goes down.', kdText(start) + ' \u00f7 ' + kdText(end) + '.'];
      q.solution = ['<b>Divide:</b> ' + kdText(start) + ' \u00f7 ' + kdText(end) + ' = ' + com(q.key) + ' times tighter.',
        '<b>In log terms:</b> about ' + num(Math.log10(q.key), 1) + ' orders of magnitude, which is roughly where affinity maturation levels off.',
        '<b>Read it:</b> below a Kd of about 0.1 nM a B cell gains almost nothing more, because the receptor is taken into the cell, antigen and all, before it would let go.'];
      return q;
    }
    if(ask === 'enh'){
      var n = r.pick([3, 4]), tot = r.pick([800, 1000, 1272]);
      q.n = n; q.tot = tot; q.key = Math.round(tot * P.PENH); q.unit = 'replacements'; q.tol = 0.06;
      q.text = 'In one measured clone, ' + com(tot) + ' single-base replacements were tested and 4.3% of them raised affinity. ' +
        'About how many of the ' + com(tot) + ' were the improving ones?';
      q.todo = 'Type about how many replacements raised affinity.';
      q.hints = ['A percent of a count: multiply.', com(tot) + ' \u00d7 0.043.'];
      q.solution = ['<b>Multiply:</b> ' + com(tot) + ' \u00d7 0.043 = ' + com(q.key) + ' replacements.',
        '<b>Against them:</b> 31.4% of the same set, about ' + com(Math.round(tot * P.PDEL)) + ', lost at least 0.3 log10 of affinity or expression: roughly ten bad for every good one.',
        '<b>Read it:</b> only ' + n + ' or so of the good ones, picked out one after another, take a clone to the top of the measured range. The contest has to find them among all the rest.'];
      return q;
    }
    q.text = 'A clone in a germinal center has been improving for several rounds and its Kd is now about 0.1 nM. It keeps mutating and keeps being selected, but affinity hardly rises any further. Why not?';
    q.todo = 'Choose why the climb levels off.';
    q.options = opts(r, [
      { t: 'The receptor is taken into the cell before it would let go, so a tighter grip gathers no more antigen', ok: true },
      { t: 'AID stops working once the receptor is good enough', ok: false,
        why: 'AID has no way of knowing how good the receptor is. The changes keep coming.' },
      { t: 'The cell runs out of bases that can still be changed', ok: false,
        why: 'There are hundreds of base pairs in the V exons and most are untouched.' },
      { t: 'Tfh cells stop giving help to cells that bind too well', ok: false,
        why: 'Help follows how much peptide is shown. Nothing turns it off for binding well.' }
    ]);
    q.hints = ['What the light zone measures is not the Kd. It is how much antigen a cell pulls off the arm and shows to a Tfh cell.',
      'Ask what sets the speed once the receptor almost never lets go on its own.'];
    q.solution = ['<b>What is being measured:</b> how much antigen a cell gathers, which decides how much peptide it shows and how much help it gets.',
      '<b>What limits it:</b> once a receptor holds on for longer than it takes the cell to pull the whole complex inside, letting go more slowly adds nothing.',
      '<b>So:</b> the climb flattens near a Kd of about 0.1 nM, roughly two orders of magnitude above where it started. A ceiling, not a loss of selection.'];
    return pickOk(q);
  }

  var GEN = { grip: genGrip, hold: genHold, switch: genSwitch, order: genOrder, trace: genTrace, count: genCount, ceiling: genCeiling };
  function generate(r, type){ return GEN[type](r); }

  /* answer: an option id, or { v, unit } for the typed ones */
  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number. A power of ten such as 1e-6 is fine.'] };
    var v = a.v, key = p.key, tol = p.tol == null ? 0.04 : p.tol;
    if(key !== 0 && Math.abs(v / key - 1) <= tol) return { ok: true, why: [] };
    if(p.type === 'hold'){
      if(p.ask === 'share'){
        if(Math.abs(v - (100 - key)) < 0.51) return { ok: false, why: ['That is the share that dies. The question asks for the share that is picked.'] };
        if(Math.abs(v - Math.pow(2, p.div)) < 1e-9) return { ok: false, why: ['That is how many cells each one becomes, not a percent.'] };
        return { ok: false, why: ['Not yet. How many are there after the divisions, and how many of those have to be picked?'] };
      }
      if(Math.abs(v / (p.n0 * Math.pow(2, p.div) * p.rounds) - 1) < 0.02) return { ok: false, why: ['Each round multiplies the number; the rounds are not added.'] };
      return { ok: false, why: ['Not yet. Work out what one round does to the number, then apply it ' + p.rounds + ' times.'] };
    }
    if(p.type === 'count'){
      if(Math.abs(v / (p.bp * (p.ask === 'normal' ? P.BG : P.AID)) - 1) < 0.02) return { ok: false, why: ['That is one division. The cell divides ' + p.div + ' times.'] };
      return { ok: false, why: ['Not yet. Base pairs \u00d7 the rate per base pair per division \u00d7 the number of divisions.'] };
    }
    if((p.type === 'order' || p.type === 'ceiling') && key > 0){
      if(Math.abs(v - 1 / key) / (1 / key) < 0.05) return { ok: false, why: ['That is the Kd ratio the other way up. A tighter grip means a smaller Kd, so divide the larger Kd by the smaller one.'] };
      return { ok: false, why: ['Not yet. Divide the larger Kd by the smaller one.'] };
    }
    return { ok: false, why: ['Not yet. Check the two numbers you are comparing.'] };
  }

  M.register('germinalCenterLab', { snapKd: snapKd, P: P, DEF: DEF, ROUNDS: ROUNDS, run: run, at: at, kd: kd, fold: fold,
    antigenAt: antigenAt, mutate: mutate, poisson: poisson, num: num, com: com, kdText: kdText, foldText: foldText,
    TYPES: TYPES, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
