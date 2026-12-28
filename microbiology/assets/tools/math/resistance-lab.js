/* Resistance Lab model: MbiMath.resistanceLab (docs/tools-v2-resistance-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/microbiology-tool-checks/resistance-lab.mjs) and the
   test run this code.

   One flask of broth, cells per mL, hours, stepped every 0.01 h. Four groups:
     S   ordinary cells of our species
     R   cells of our species with a resistance mutation in the chromosome (a lineage that started at a drawn time)
     D   donor cells of another species, each carrying a resistance plasmid (they keep it)
     T   cells of our species that received the plasmid (transconjugants)

   Growth, per hour, in natural logs:
     g_x(t) = ln(10) * psi(a(t) / zMIC_x) * food/(KS + food) * (1 - cost for R, T)
     psi(c) = psiMax - (psiMax - psiMin) * c^k / (c^k - psiMin/psiMax)          Regoes and others 2004, equation 3
   with psiMax 0.75, psiMin -4.0, k 0.75 and zMIC 3.4 mg/L: their fitted values for Escherichia coli O18:K1:H7 under
   ampicillin (Antimicrob Agents Chemother 48:3670, PMC521919, Table 1; their rates are change per hour in log10, so
   every rate here is multiplied by ln 10). A resistance mutation or the plasmid multiplies zMIC by MULT.

   Mutation: births of S times mu per division. The lineages are drawn one at a time from the Luria-Delbruck process
   (rate mu * births(t)), so each resistant lineage has a birth time, and that time never depends on the drug.
   Conjugation: dT/dt = gD * D * (S + R) + gT * T * (S + R). A donor keeps its plasmid, so D never falls by transfer.

     run(o) -> { t[], S[], R[], D[], T[], a[], food[], events[], o }      o: see DEF below
     at(run, t) -> { S, R, D, T, a, food, res, frac }                     res = R + T
     events(run) -> [{ t, i }]            when each resistant lineage started, in order
     psi(c), zOf(kind), fateWord(run, t), TYPES, generate(r, type), grade(p, answer)                                  */
(function(G){
  'use strict';
  var M = G.MbiMath;
  if(!M) return;
  var LN10 = Math.LN10, LN2 = Math.LN2;
  var PD = { max: 0.75, min: -4.0, k: 0.75, z: 3.4 };     // Regoes 2004, Table 1, ampicillin
  var MULT = 64;                                          // a resistant cell needs 64 times as much drug: chosen, see "?"
  var TOP = 2e9, DT = 0.01, END = 24;
  var DEF = { mu: 1e-8, cost: 0.05, dose: 8, at: 6, course: 6, N0: 1e5, donors: 0, cross: true, T: END, seed: 7 };

  function psi(c){ // net growth in log10 per hour at c times the strain's own zMIC
    if(c <= 0) return PD.max;
    var p = Math.pow(c, PD.k);
    return PD.max - (PD.max - PD.min) * p / (p - PD.min / PD.max);
  }
  function zOf(kind){ return kind === 's' ? PD.z : PD.z * MULT; }

  function run(opt){
    var o = {}, k; for(k in DEF) o[k] = DEF[k]; for(k in opt || {}) if(opt[k] != null) o[k] = opt[k];
    var N = Math.round(o.T / DT), i, t, r = M.rng(o.seed), out = { o: o, t: [], S: [], R: [], D: [], T: [], a: [], food: [], ev: [] };
    var S = o.N0, R = 0, D = o.donors || 0, Tc = 0, lam = 0, next = -Math.log(1 - r()) ; // first mutation event
    var gD = o.cross ? 1e-11 : 1e-9;                      // mL per cell per hour, see the brief
    for(i = 0; i <= N; i++){
      t = i * DT;
      var on = o.dose > 0 && t >= o.at && t < o.at + o.course, a = on ? o.dose * PD.z : 0;
      var live = S + R + D + Tc, room = Math.max(0, 1 - live / TOP);  // the flask holds TOP cells per mL
      // growth slows as the flask fills; killing does not, so clearing the ordinary cells makes room for the rest
      var bs = LN10 * PD.max * room, br = LN10 * PD.max * room * (1 - o.cost);
      var ks = LN10 * Math.min(0, psi(a / PD.z) - PD.max), kr = LN10 * Math.min(0, psi(a / (PD.z * MULT)) - PD.max);
      var gs = bs + ks, gr = br + kr;
      out.t.push(t); out.S.push(S); out.R.push(R); out.D.push(D); out.T.push(Tc); out.a.push(a); out.food.push(room);
      if(i === N) break;
      var bS = bs * S, bR = br * R, bD = br * D, bT = br * Tc;        // births per hour
      lam += o.mu * bS * DT;                              // expected mutation events so far
      while(lam >= next){                                 // a new resistant lineage starts, with one cell
        out.ev.push({ t: t, i: out.ev.length }); R += 1; next += -Math.log(1 - r());
      }
      var tr = (gD * D + 1e-9 * Tc) * (S + R) * DT;       // plasmid transfer: donors keep theirs
      tr = Math.min(tr, S * 0.5);
      // the rate hardly changes inside one step, so each group is moved by its exact factor over the step
      var es = Math.exp(gs * DT), er = Math.exp(gr * DT), sh = S + R > 0 ? S / (S + R) : 0;
      S = Math.max(0, S * es - tr * sh); R = Math.max(0, R * er - tr * (1 - sh)); D = D * er; Tc = Tc * er + tr;
      // fewer than one cell per mL is no cells: a group that falls that low is gone from this flask
      if(S < 1) S = 0; if(R < 1) R = 0; if(D < 1) D = 0; if(Tc < 1) Tc = 0;
    }
    return out;
  }
  function idx(run, t){ return Math.max(0, Math.min(run.t.length - 1, Math.round(t / DT))); }
  function at(run, t){
    var i = idx(run, t), S = run.S[i], R = run.R[i], D = run.D[i], Tc = run.T[i], res = R + Tc, all = S + res;
    return { S: S, R: R, D: D, T: Tc, a: run.a[i], food: run.food[i], res: res, all: all + D, frac: all > 0 ? res / all : 0 };
  }
  function events(r){ return r.ev.map(function(e){ return { t: e.t, i: e.i }; }); }
  /* the one sentence under the picture */
  function fateWord(r, t){
    var p = at(r, t), on = p.a > 0, first = r.ev.length ? r.ev[0].t : null;
    if(!on && p.res <= 0) return 'no drug yet, and no resistant cell yet';
    if(!on && first != null && t < r.o.at) return 'a resistant cell is already here, hours before any drug';
    if(on) return p.S > p.res ? 'the drug is killing the ordinary cells' : 'only the resistant cells are left to grow';
    return p.res > p.S ? 'the resistant cells are filling the flask' : 'the ordinary cells are growing back';
  }

  /* ---------------------------------------------------------------- words */
  var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function parts(x){ var e = Math.floor(Math.log10(x) + 1e-9), m = Math.round(x / Math.pow(10, e) * 10) / 10; if(m >= 10){ m = 1; e++; } return [m, e]; }
  function sup(e){ return String(e).split('').map(function(d){ return d === '-' ? '⁻' : SUP[+d]; }).join(''); }
  function sci(x){ var p = parts(x); return (p[0] === 1 ? '' : p[0].toFixed(1) + ' × ') + '10<sup>' + p[1] + '</sup>'; }
  function sciT(x){ var p = parts(x); return (p[0] === 1 ? '' : p[0].toFixed(1) + ' × ') + '10' + sup(p[1]); }
  function sciSay(x){ var p = parts(x); return (p[0] === 1 ? '' : p[0].toFixed(1) + ' times ') + '10 to the ' + p[1]; }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  function pw(e){ return '10' + sup(e); }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'already', label: 'How many were resistant before' },
    { value: 'arise', label: 'How often the mutation arises' },
    { value: 'two', label: 'Two drugs at once' },
    { value: 'window', label: 'Which cells grow at this dose' },
    { value: 'why', label: 'Why the resistant cells took over' },
    { value: 'transfer', label: 'A plasmid passes on' },
    { value: 'route', label: 'Which route moved the gene' },
    { value: 'persist', label: 'Resistant or only resting' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  function shuffle(r, list){ var a = list.slice(), i, j, z; for(i = a.length - 1; i > 0; i--){ j = r.int(0, i); z = a[i]; a[i] = a[j]; a[j] = z; } return a; }
  function opts(r, list, key){ var a = shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.why, ok: o.ok }; }); return a; }

  /* 1. a culture of N cells, 1 cell in 10^e is resistant: how many are resistant before any drug? */
  function genAlready(r){
    var q = base('already', 'antibiotic-resistance', '4', 'apply'), e = r.int(6, 9), m = r.pick([1, 2, 3, 4, 5, 8]), en = r.int(8, 11);
    var N = m * Math.pow(10, en), key = N * Math.pow(10, -e);
    q.N = N; q.e = e; q.key = key; q.unit = 'cells';
    q.text = 'An infection holds ' + sciT(N) + ' cells. Before any drug is given, 1 cell in ' + pw(e) + ' already carries a resistance mutation. How many of those cells are resistant?';
    q.todo = 'Type the number of resistant cells. A power of ten is fine.';
    q.hints = ['The share does not change because a drug is or is not there. Multiply the count by the share.',
      sciT(N) + ' × ' + pw(-e) + '. Subtract the powers: ' + en + ' − ' + e + '.'];
    q.solution = ['<b>The share is already set:</b> 1 in ' + pw(e) + ', that is ' + pw(-e) + ' of the cells.',
      '<b>Multiply:</b> ' + sciT(N) + ' × ' + pw(-e) + ' = ' + sciT(key) + '.',
      '<b>Read it:</b> about ' + com(key) + ' cells are resistant, and they are resistant before the drug arrives. The drug does not make them.'];
    return q;
  }
  /* 2. how many separate times did the mutation arise while a culture grew to N? */
  function genArise(r){
    var q = base('arise', 'bacterial-mutation', '4', 'apply'), e = r.int(7, 10), m = r.pick([1, 2, 4, 5, 8]), en = r.int(8, 11);
    var N = m * Math.pow(10, en), key = N * Math.pow(10, -e);
    q.N = N; q.e = e; q.key = key; q.unit = 'times';
    q.text = 'A culture grows from one cell to ' + sciT(N) + ' cells. The mutation arises once in ' + pw(e) + ' divisions. About how many separate times does it arise?';
    q.todo = 'Type how many separate times. A power of ten is fine.';
    q.hints = ['Every division adds one cell, so growing to N cells takes about N divisions.',
      'About ' + sciT(N) + ' divisions × ' + pw(-e) + ' per division.'];
    q.solution = ['<b>Count the divisions:</b> every division adds one cell, so about ' + sciT(N) + ' divisions.',
      '<b>Multiply by the rate:</b> ' + sciT(N) + ' × ' + pw(-e) + ' = ' + sciT(key) + ' separate events.',
      '<b>Families, not cells:</b> an event early in growth leaves a large family, so the number of resistant <i>cells</i> is larger than ' + sciT(key) + '.'];
    return q;
  }
  /* 3. two drugs at once (the notes' worked problem) */
  function genTwo(r){
    var q = base('two', 'antibiotic-resistance', '4', 'analyze'), ea = r.int(6, 9), eb = r.int(6, 9), en = r.int(8, 11), m = r.pick([1, 2, 5]);
    var N = m * Math.pow(10, en), key = N * Math.pow(10, -(ea + eb));
    q.N = N; q.ea = ea; q.eb = eb; q.key = key; q.unit = 'cells';
    q.text = 'An infection holds ' + sciT(N) + ' cells. One cell in ' + pw(ea) + ' resists drug A, and, separately, one in ' + pw(eb) + ' resists drug B. How many cells resist both?';
    q.todo = 'Type the expected number of cells that resist both drugs.';
    q.hints = ['The two mutations are separate events, so the chances multiply.', pw(-ea) + ' × ' + pw(-eb) + ' = ' + pw(-(ea + eb)) + '. Then multiply by the count.'];
    q.solution = ['<b>Multiply the two shares:</b> ' + pw(-ea) + ' × ' + pw(-eb) + ' = ' + pw(-(ea + eb)) + '.',
      '<b>Multiply by the count:</b> ' + sciT(N) + ' × ' + pw(-(ea + eb)) + ' = ' + sciT(key) + ' cells.',
      '<b>Why it matters:</b> ' + (key < 1 ? 'fewer than one such cell is expected, so two drugs together leave nothing behind to grow.' : 'such cells are expected, so even two drugs together would leave some.') + ' This is why tuberculosis is treated with several drugs at once.'];
    return q;
  }
  /* 4. dose between the two MICs */
  function genWindow(r){
    var q = base('window', 'antibiotic-resistance', '4', 'analyze'), ms = r.pick([2, 4, 8]), fold = r.pick([16, 32, 64]), mr = ms * fold;
    var kind = r.pick(['between', 'under', 'over']), dose = kind === 'between' ? ms * r.pick([2, 4, 8]) : kind === 'under' ? ms / 2 : mr * 2;
    if(kind === 'between' && dose >= mr) dose = ms * 2;
    q.ms = ms; q.mr = mr; q.dose = dose; q.kind = kind;
    var want = kind === 'between' ? 'res' : kind === 'under' ? 'both' : 'none';
    q.text = 'The ordinary cells stop growing at ' + num(ms) + ' mg/L of the drug. The resistant cells need ' + num(mr) + ' mg/L. The flask is held at ' + num(dose) + ' mg/L. Which cells keep growing?';
    q.todo = 'Choose what happens in the flask.';
    q.options = opts(r, [
      { t: 'Only the resistant cells', ok: want === 'res', why: 'That happens only when the dose is above what stops the ordinary cells and below what stops the resistant ones.' },
      { t: 'Both kinds keep growing', ok: want === 'both', why: 'Both grow only when the dose is below ' + num(ms) + ' mg/L.' },
      { t: 'Neither kind grows', ok: want === 'none', why: 'Neither grows only when the dose is above ' + num(mr) + ' mg/L.' },
      { t: 'Only the ordinary cells', ok: false, why: 'The resistant cells stand every dose the ordinary cells stand, so they are never the only ones left growing.' }
    ]);
    q.answer = q.options.filter(function(o){ return o.ok; })[0].id;
    q.hints = ['Compare the dose with each number: a kind of cell grows while the dose is below its own.',
      num(dose) + ' mg/L against ' + num(ms) + ' and ' + num(mr) + '.'];
    q.solution = ['<b>Ordinary cells:</b> ' + num(dose) + ' mg/L is ' + (dose >= ms ? 'at or above' : 'below') + ' ' + num(ms) + ', so they ' + (dose >= ms ? 'stop' : 'grow') + '.',
      '<b>Resistant cells:</b> ' + num(dose) + ' mg/L is ' + (dose >= mr ? 'at or above' : 'below') + ' ' + num(mr) + ', so they ' + (dose >= mr ? 'stop' : 'grow') + '.',
      '<b>So:</b> ' + ({ res: 'only the resistant cells grow. With the others gone they have the whole flask.', both: 'both kinds grow, and the resistant cells stay rare because they grow a little slower.', none: 'nothing grows at this dose.' })[want]];
    return q;
  }
  /* 5. why did the resistant cells take over: the misconceptions as the wrong options */
  var WHY = [
    { t: 'The cells that were already resistant survived and the rest died, so their share rose', ok: true, why: '' },
    { t: 'The drug changed the cells, and the change made them resistant', ok: false, why: 'The drug does not write the DNA. The mutation was already there before the drug went in: the picture dates it.' },
    { t: 'The cells needed to survive, so they became resistant', ok: false, why: 'A cell cannot mutate because it needs to. The mutations arise whether a drug ever comes or not.' },
    { t: 'The person became resistant to the drug', ok: false, why: 'The bacteria are resistant, not the person. A resistance test is run on the bacteria.' },
    { t: 'The cells grew tired of the drug and built up a tolerance to it', ok: false, why: 'Cells do not build up tolerance by being exposed. A resistant cell got its gene by a copying error or from another cell.' },
    { t: 'Every cell was equally likely to die, and the survivors were just lucky', ok: false, why: 'The cells were not all alike. The ones that lived carried a gene the others did not, and their offspring carry it too.' }
  ];
  function genWhy(r){
    var q = base('why', 'antibiotic-resistance', '3', 'analyze'), dm = r.pick([6, 7, 8, 9, 10, 11, 12]), e = r.int(6, 9);
    var N = r.pick([1, 2, 3, 5, 8]) * Math.pow(10, r.int(8, 10));
    // the flask the page draws is this one, so the two times in the question are the ones on the picture
    var seed = 1 + r.int(0, 60), tm = null, guard = 0;
    while(tm == null && guard++ < 70){
      var ru = run({ mu: 1e-8, dose: 8, at: dm, course: 18, seed: seed });
      if(ru.ev.length && ru.ev[0].t <= dm - 1.2 && ru.ev[0].t >= 0.6) tm = Math.round(ru.ev[0].t * 10) / 10; else seed = seed % 97 + 1;
    }
    if(tm == null){ tm = 2; seed = 7; }
    q.seed = seed;
    var wrong = shuffle(r, WHY.slice(1)).slice(0, 3);
    q.first = tm; q.atDrug = dm; q.e = e;
    q.N = N;
    q.text = 'A flask of ' + sciT(N) + ' cells. One of them carried the resistance gene at ' + num(tm) + ' hours. The drug went in at ' + num(dm) + ' hours. By ' + num(dm + 8) + ' hours almost every living cell is resistant. Why?';
    q.todo = 'Choose the explanation that fits what the picture shows.';
    q.options = opts(r, [WHY[0]].concat(wrong));
    q.options.forEach(function(o){ if(o.t === WHY[0].t) o.why = ''; });
    q.answer = q.options.filter(function(o){ return o.ok; })[0].id;
    q.hints = ['Look at the two times. Which came first, the gene or the drug?',
      'The gene was there at ' + num(tm) + ' hours, ' + num(dm - tm) + ' hours before the drug.'];
    q.solution = ['<b>The gene came first:</b> at ' + num(tm) + ' hours, with no drug in the flask.',
      '<b>The drug removed the rest:</b> the ordinary cells died, and the food and room they were using were free.',
      '<b>So the share rose:</b> the resistant cells were not made by the drug. They were already there, and the drug cleared their competition.'];
    return q;
  }
  /* 6. conjugation: who holds the plasmid afterwards */
  // all Enterobacterales, between which conjugative resistance plasmids are known to move
  var PAIRS = [['Escherichia coli', 'Klebsiella pneumoniae'], ['Klebsiella pneumoniae', 'Escherichia coli'], ['Escherichia coli', 'Salmonella enterica'], ['Enterobacter cloacae', 'Escherichia coli'],
    ['Salmonella enterica', 'Escherichia coli'], ['Klebsiella pneumoniae', 'Enterobacter cloacae'], ['Escherichia coli', 'Citrobacter freundii'], ['Serratia marcescens', 'Klebsiella pneumoniae']];
  function genTransfer(r){
    var q = base('transfer', 'horizontal-gene-transfer', '3', 'apply'), p = r.pick(PAIRS), ask = r.pick(['donor', 'count', 'species']);
    q.donor = p[0]; q.rec = p[1]; q.ask = ask;
    var list;
    if(ask === 'donor'){
      q.text = 'A ' + p[0] + ' cell with a resistance plasmid meets a ' + p[1] + ' cell without one. They conjugate. What does the donor hold afterwards?';
      list = [{ t: 'The plasmid, still: it kept one strand and built the other again', ok: true },
        { t: 'Nothing: it handed the plasmid over', ok: false, why: 'Only one strand crosses. Each cell then builds the missing strand, so both cells end with a whole plasmid.' },
        { t: 'Half a plasmid, which it cannot use', ok: false, why: 'Each cell finishes its single strand into a double one, so neither is left with half.' },
        { t: 'Two plasmids, one for each cell', ok: false, why: 'It makes one new strand on the one it kept. It does not end with two.' }];
    } else if(ask === 'count'){
      q.text = 'One ' + p[0] + ' cell with a resistance plasmid conjugates with one ' + p[1] + ' cell. How many cells hold the plasmid afterwards?';
      list = [{ t: 'Two', ok: true }, { t: 'One', ok: false, why: 'The donor keeps its copy, so the plasmid is now in two cells.' },
        { t: 'None, until they divide', ok: false, why: 'Both cells hold a whole plasmid as soon as each finishes its second strand.' },
        { t: 'Four', ok: false, why: 'Conjugation is not reproduction. There are two cells before and two after.' }];
    } else {
      q.text = 'Can a resistance plasmid pass from ' + p[0] + ' to ' + p[1] + ', which is another species?';
      list = [{ t: 'Yes, many plasmids cross between species', ok: true },
        { t: 'No, conjugation works only within one species', ok: false, why: 'Many conjugative plasmids move between species and even between genera. That is one reason resistance spreads so fast.' },
        { t: 'Only if the two cells are the same shape', ok: false, why: 'Shape has nothing to do with it. What matters is whether the plasmid can enter and be kept.' },
        { t: 'Only through a phage', ok: false, why: 'A phage carries DNA in transduction. Conjugation needs contact between two cells, no phage.' }];
    }
    q.options = opts(r, list); q.answer = q.options.filter(function(o){ return o.ok; })[0].id;
    q.todo = 'Choose one answer.';
    q.hints = ['In conjugation one strand of the plasmid crosses, and each cell builds the missing strand.',
      'Count the cells and the copies before and after.'];
    q.solution = ['<b>One strand crosses:</b> the donor keeps the other.',
      '<b>Each cell fills in:</b> both end with a whole double-stranded plasmid.',
      '<b>So:</b> ' + (ask === 'species' ? 'the gene can cross to another species, and the donor is not emptied by giving it.' : 'two cells hold the plasmid, and the donor still has its own.')];
    return q;
  }
  /* 7. which route (the notes' two tests) */
  function genRoute(r){
    var q = base('route', 'horizontal-gene-transfer', '5', 'analyze'), route = r.pick(['transformation', 'transduction', 'conjugation']);
    var base0 = r.pick([60, 80, 90, 120, 150]), drop = function(on){ return on ? Math.round(base0 * (0.01 + 0.02 * r())) : Math.round(base0 * (0.92 + 0.1 * r())); };
    var dnase = drop(route === 'transformation'), filt = drop(route === 'conjugation');
    q.base = base0; q.dnase = dnase; q.filter = filt; q.answer = route;
    q.text = 'A mix of two strains gives ' + base0 + ' changed recipients per mL. With DNase added it gives ' + dnase + '. With a filter that keeps cells apart but lets viruses through it gives ' + filt + '. Which route moved the gene?';
    q.todo = 'Choose the route.';
    q.options = opts(r, [
      { t: 'Transformation, loose DNA', ok: route === 'transformation', why: 'DNase would destroy loose DNA, so transformation would nearly stop when DNase is added.' },
      { t: 'Transduction, a phage carries it', ok: route === 'transduction', why: 'A phage protects the DNA from DNase and passes a filter, so transduction survives both tests.' },
      { t: 'Conjugation, contact between cells', ok: route === 'conjugation', why: 'Conjugation needs contact, so a filter that keeps the cells apart would nearly stop it.' },
      { t: 'The cells divided and passed it to their offspring', ok: false, why: 'That is vertical, down to offspring. Here a gene reached a different strain in the same mixture.' }
    ]);
    q.answer = q.options.filter(function(o){ return o.ok; })[0].id;
    q.hints = ['DNase destroys loose DNA. A filter stops contact between cells but lets phages through.',
      'A count that falls almost to nothing means that test blocked the route.'];
    q.solution = ['<b>DNase:</b> ' + base0 + ' to ' + dnase + ', ' + (route === 'transformation' ? 'almost nothing left, so the DNA was loose. Transformation.' : 'little change, so the DNA was not loose. Transformation is out.'),
      '<b>Filter:</b> ' + base0 + ' to ' + filt + ', ' + (route === 'conjugation' ? 'almost nothing left, so contact was needed. Conjugation.' : 'little change, so contact was not needed. Conjugation is out.'),
      '<b>What is left:</b> ' + ({ transformation: 'loose DNA taken up by the cell.', conjugation: 'contact between two cells, through a pilus.', transduction: 'protected DNA that moves without contact, that is a phage. Look for phages in the liquid to confirm it.' })[route]];
    return q;
  }
  /* 8. resistant or only resting (persisters) */
  function genPersist(r){
    var q = base('persist', 'antibiotic-resistance', '5', 'analyze'), was = r.pick([0.5, 1, 2, 4, 8, 16, 32]), same = r.pick([true, false]);
    var now = same ? was : was * r.pick([16, 32, 64, 128, 256]), who = r.pick(['A culture', 'A biofilm on a catheter', 'A culture from a blood bottle', 'A broth culture', 'A culture from a wound swab']);
    var n = r.pick([2, 5, 10, 20, 50]);
    q.was = was; q.now = now; q.answer = same ? 'persist' : 'res';
    q.text = who + ' is given the drug, and about ' + n + ' cells in a million live through it. The strain had an MIC of ' + num(was) + ' mg/L before. The survivors are grown up and tested: their MIC is ' + num(now) + ' mg/L. What were they?';
    q.todo = 'Choose what the survivors were.';
    q.options = opts(r, [
      { t: 'Resting cells that the drug could not touch, not resistant ones', ok: q.answer === 'persist', why: 'That is the answer only when the MIC of the offspring has not changed.' },
      { t: 'Resistant cells, and their offspring are resistant too', ok: q.answer === 'res', why: 'That is the answer only when the MIC of the offspring is higher than before.' },
      { t: 'Cells of another species that got in', ok: false, why: 'Nothing here points at another species. The test to run is the MIC of the offspring.' },
      { t: 'Cells that used up the drug so it ran out', ok: false, why: 'The MIC of the offspring is what tells resistant cells from survivors, not how much drug was left.' }
    ]);
    q.answer = q.options.filter(function(o){ return o.ok; })[0].id;
    q.hints = ['Measure the MIC of what grew from the survivors and compare it with the MIC before.',
      num(now) + ' mg/L against ' + num(was) + ' mg/L.'];
    q.solution = ['<b>Compare the two MICs:</b> ' + num(was) + ' before, ' + num(now) + ' after.',
      '<b>' + (same ? 'No change:' : 'Higher:') + '</b> ' + (same ? 'the offspring are as sensitive as the strain always was.' : 'the offspring need far more drug than the strain did.'),
      '<b>So:</b> ' + (same ? 'these were persisters, cells that were resting when the drug was there. Most drugs need a busy target.' : 'these were resistant cells, and they pass the trait to their offspring.')];
    return q;
  }
  var GEN = { already: genAlready, arise: genArise, two: genTwo, window: genWindow, why: genWhy, transfer: genTransfer, route: genRoute, persist: genPersist };
  function generate(r, type){ return GEN[type](r); }

  /* answer: an option id, or { v, unit } for the typed ones */
  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number. A power of ten such as 1e3 or 10^3 is fine.'] };
    var v = a.v, key = p.key, rel = key > 0 ? v / key : (v === 0 ? 1 : 0);
    if(Math.abs(Math.log10(Math.max(rel, 1e-300))) < 0.06) return { ok: true, why: [] };
    if(key > 0 && Math.abs(Math.log10(Math.max(v, 1e-300)) - Math.log10(key)) < 1.2)
      return { ok: false, why: ['Close. Check the powers of ten: subtract the power of the share from the power of the count.'] };
    if(p.type === 'two' && Math.abs(v / (p.N * Math.pow(10, -p.ea)) - 1) < 0.06) return { ok: false, why: ['That is how many resist drug A alone. Both drugs together need the two shares multiplied.'] };
    if(p.type === 'already' || p.type === 'arise') { if(Math.abs(v / p.N - 1) < 0.06) return { ok: false, why: ['That is the whole count. Multiply it by the share that carries the mutation.'] }; }
    return { ok: false, why: ['Not yet. Multiply the count by the share, and keep the powers of ten in line.'] };
  }

  M.resistanceLab = { DEF: DEF, PD: PD, MULT: MULT, TOP: TOP, DT: DT, psi: psi, zOf: zOf, run: run, at: at, idx: idx, events: events, fateWord: fateWord,
    sci: sci, sciT: sciT, sciSay: sciSay, com: com, num: num, pw: pw, TYPES: TYPES, generate: generate, grade: grade };
})(typeof window !== 'undefined' ? window : globalThis);
