/* Two Signal Lab model: ImmMath.twoSignalLab (docs/tools-v2-two-signal-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/immunology-tool-checks/two-signal-lab.mjs) and the
   test all run this code.

   One naive T cell in the paracortex of a lymph node, hour by hour for a week. It reads two signals:
     signal 1   peptide on MHC, read by the T cell receptor. It says WHAT.
     signal 2   CD80 and CD86 (B7), read by CD28. It says DANGEROUS. A cell that has not sensed a microbe shows none.
   The cell starts only if both clear their thresholds inside one contact. Signal 1 alone does not leave the cell
   where it was: it silences it (anergy), and a later contact with both signals gets nothing.

     B7 on the surface        L, in µM, from how much microbe the dendritic cell has sensed
     who holds the B7         occupancy = L / (L + Kd): CD28 4 µM, CTLA-4 0.42 µM (van der Merwe 1997)
     CTLA-4                   reaches the surface about a day after the cell starts, and takes B7 off the other cell,
                              so the free B7 falls and CD28 is the first to go quiet
     IL-2 message             copies = production x half-life / 0.693 (the course notes' steady state rule):
                              200 an hour with a half-life of 0.5 h on signal 1 alone (144 copies), 600 an hour with
                              a half-life of 2 h once CD28 is in (1,732 copies), a rise of twelve times
     growth                   once started, one division every DIV hours to day 5, then the usual contraction
     PD-1                     the tissue it reaches puts up PD-L1 as interferon gamma arrives, which slows the
                              killing; blocking PD-1 takes that brake off

   Where the numbers come from (each one is on the tool's "?" sheet with its source):
     the two signal rule, what CD28 adds, the IL-2 worked problem (200 and 600 copies an hour, half-lives of 0.5 and
     2 hours, 144 against 1,732), signal 1 alone silencing the cell (Jenkins and Schwartz 1987), CTLA-4 reaching the
     surface a day or more after activation and taking CD80 and CD86 off the other cell, the Kd worked problem
     (CTLA-4 0.4 µM, CD28 4 µM), PD-L1 rising with interferon gamma, and the checkpoint inhibitor dates: the course
     notes, Costimulation and CD28, CTLA-4, PD-1 and anergy, and Checkpoint inhibitors.
     The two Kd values measured: soluble CD80 bound CTLA-4 with a Kd of 0.42 µM and CD28 with 4 µM at 37 °C by
     surface plasmon resonance. van der Merwe, Bodian, Daenke, Linsley and Davis, J Exp Med 1997;185(3):393.
   Chosen for this tool, not measured: the two thresholds, how fast CTLA-4 takes B7 away, the division time, the size
   of the contraction, and how much a PD-1 blocker gives back. They are named on "?". Every T cell, tumour and
   patient here is invented, and none of it is advice.

     run(o) -> { o, ev, at(t) } through at(run, t) -> { b7, free, occ28, occCt, il2, n, state, pdl1, kill }
     TYPES, generate(rng, type), grade(p, answer)                                                                */
(function(G){
  'use strict';
  var M = G.ImmMath;
  if(!M) return;

  var P = {
    KD28: 4, KDCT: 0.42,          // µM, CD80 binding CD28 and CTLA-4 (van der Merwe 1997)
    T1: 0.3,                      // the peptide a T cell receptor needs to read anything
    T2: 0.2,                      // the share of CD28 that has to be filled for signal 2 to count
    WIN: 18,                      // hours of one contact: both signals have to be there inside it
    P1: 200, P2: 600, H1: 0.5, H2: 2,   // IL-2 message: copies an hour, and its half-life in hours
    CT0: 24, CTR: 12, CTK: 6,     // CTLA-4: when it reaches the surface, how fast, and how hard it strips B7
    DIV: 10, LAG: 12, PEAK: 120,  // hours: one division every DIV from LAG after the start, to day 5
    FALL: 36, MEM: 0.07,          // the contraction after the peak, and the share left as memory
    OUT: 72,                      // when the first effectors reach the tissue
    PDL1: 0.75, BLOCK: 0.85,      // how much PD-L1 slows the killing, and how much of that a blocker gives back
    KILL: 24,                     // hours of work to clear the tissue cell with no brake on
    END: 168
  };
  var DEF = { alarm: 1, peptide: 1, later: null, tissue: 'healthy', blocker: 0, ctla4: 1 };

  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function mixv(a, b, t){ return a + (b - a) * t; }
  function ramp(x){ return clamp(x, 0, 1); }
  /* how much B7 a dendritic cell puts up, from how much microbe it has sensed: 0.01 to 10 µM */
  function b7Of(alarm){ return Math.pow(10, -2 + 3 * clamp(alarm, 0, 1)); }
  function occ(L, kd){ return L / (L + kd); }
  /* the course notes' steady state rule */
  function steady(prod, half){ return prod * half / Math.LN2; }

  function run(opt){
    var o = {}, k;
    for(k in DEF) o[k] = DEF[k];
    for(k in opt || {}) if(opt[k] != null) o[k] = opt[k];
    var L0 = o.tissue === 'none' ? 0 : b7Of(o.alarm), s1 = o.peptide;
    // a tissue cell or a tumour cell shows the peptide and never puts up B7
    var out = { o: o, L0: L0, s1: s1, start: null, anergy: null, ctla: null, peak: null, kill: null, later: o.later };
    // a second meeting: a dendritic cell that has sensed a microbe arrives at hour `later` with B7 up
    out.put = function(t){ return o.later != null && t >= o.later ? Math.max(L0, b7Of(1)) : L0; };
    // the first contact: is there enough of both signals inside the window?
    if(s1 >= P.T1 && occ(L0, P.KD28) >= P.T2) out.start = 2;           // the cell commits inside the first hours
    else if(s1 >= P.T1) out.anergy = P.WIN;                            // signal 1 without signal 2: silenced
    // an anergic cell cannot answer the second meeting; a cell that read nothing the first time can
    if(out.start == null && out.anergy == null && o.later != null && s1 >= P.T1 && occ(out.put(o.later), P.KD28) >= P.T2)
      out.start = o.later + 2;
    if(out.start != null){
      out.ctla = o.ctla4 ? out.start + P.CT0 : null;
      out.peak = P.PEAK;
    }
    // step the message: dC/dt = production - ln2 / half-life x C, every quarter hour
    var C = 0, step = 0.25, i, n = Math.round(P.END / step), ser = new Float64Array(n + 1);
    for(i = 0; i <= n; i++){
      ser[i] = C;
      var q = rates(out, i * step);
      C += (q.prod - Math.LN2 / q.half * C) * step;
      if(C < 0) C = 0;
    }
    out.ser = ser; out.step = step;
    out.at = function(t){ return at(out, t); };
    return out;
  }

  /* B7 still free on the dendritic cell: CTLA-4 takes it off from a day after the cell starts */
  function freeB7(r, t){
    var L = r.put ? r.put(t) : r.L0;
    if(r.ctla == null) return L;
    var c = ramp((t - r.ctla) / P.CTR);
    return L / (1 + P.CTK * c);
  }
  /* what the cell is being told at this hour: how fast the message is made, and how long a copy lasts */
  function rates(r, t){
    var free = freeB7(r, t), o28 = occ(free, P.KD28);
    var silenced = r.anergy != null && t >= r.anergy, reading = r.s1 >= P.T1;
    var both = reading && o28 >= P.T2 && !silenced;
    // production and half-life both rise with CD28, so the steady number rises twelvefold
    var f = both ? clamp(o28 / 0.5, 0, 1) : 0;
    return { free: free, o28: o28, silenced: silenced, reading: reading, both: both,
      prod: !reading || silenced ? 0 : P.P1 + (P.P2 - P.P1) * f, half: P.H1 + (P.H2 - P.H1) * f };
  }
  function at(r, t){
    t = clamp(t, 0, P.END);
    var q = rates(r, t), free = q.free, o28 = q.o28, silenced = q.silenced, reading = q.reading, both = q.both;
    var oct = r.ctla != null && t >= r.ctla ? occ(free, P.KDCT) : 0;
    var il2 = steady(q.prod, q.half);
    if(r.ser){                                            // the message as it really stands, stepped from hour 0
      var x = clamp(t / r.step, 0, r.ser.length - 1), i0 = Math.floor(x);
      il2 = mixv(r.ser[i0], r.ser[Math.min(i0 + 1, r.ser.length - 1)], x - i0);
    }
    var n = 1, state = 'waiting';
    if(silenced) state = 'anergic';
    if(r.start != null && t >= r.start){
      var g = (t - r.start - P.LAG) / P.DIV;
      if(t <= P.PEAK) n = Math.pow(2, clamp(g, 0, 20));
      else {
        var top = Math.pow(2, clamp((P.PEAK - r.start - P.LAG) / P.DIV, 0, 20));
        n = top * (P.MEM + (1 - P.MEM) * Math.pow(0.5, (t - P.PEAK) / P.FALL));
      }
      state = t >= r.start + P.OUT ? 'effector' : 'started';
    }
    // what reaches the tissue, and what the tissue does about it
    var pdl1 = 0, work = 0, kill = null;
    if(state === 'effector' && r.o.tissue !== 'none'){
      pdl1 = r.o.tissue === 'tumour' ? 1 : ramp((t - r.start - P.OUT) / 24) * 0.5;
      var brake = pdl1 * P.PDL1 * (r.o.blocker ? 1 - P.BLOCK : 1);
      work = (t - (r.start + P.OUT)) * (1 - brake) / P.KILL;
      if(work >= 1) kill = t;
    }
    return { t: t, b7: r.L0, free: free, occ28: o28, occCt: oct, il2: il2, steady: steady(q.prod, q.half), n: n, state: state, silenced: silenced,
      pdl1: pdl1, work: clamp(work, 0, 1), kill: kill, reading: reading, both: both };
  }
  /* the first hour the tissue or tumour cell is cleared, or null */
  function killTime(r){
    for(var t = 0; t <= P.END; t += 0.5) if(at(r, t).work >= 1) return t;
    return null;
  }
  function peakN(r){
    var best = 1, t;
    for(t = 0; t <= P.END; t += 1) best = Math.max(best, at(r, t).n);
    return best;
  }

  /* ---------------------------------------------------------------- words */
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function pc(x){ return num(x * 100, x < 0.1 ? 1 : 0) + '%'; }
  function hours(t){ return t < 48 ? com(t) + ' hours' : num(t / 24, t % 24 ? 1 : 0) + ' days'; }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'cases', label: 'Will this T cell start' },
    { value: 'il2', label: 'How much IL-2 message' },
    { value: 'ligand', label: 'Who gets the B7' },
    { value: 'brake', label: 'Which brake, and where' },
    { value: 'effector', label: 'What an effector needs' },
    { value: 'anergy', label: 'Anergic, exhausted or naive' },
    { value: 'tumour', label: 'Will a checkpoint blocker help' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  function shuffle(r, list){ var a = list.slice(), i, j, z; for(i = a.length - 1; i > 0; i--){ j = r.int(0, i); z = a[i]; a[i] = a[j]; a[j] = z; } return a; }
  function opts(r, list){ return shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.ok ? '' : o.why, ok: !!o.ok }; }); }   // a why says what is wrong with a choice, so the right one carries none
  function pickOk(q){ q.answer = q.options.filter(function(o){ return o.ok; })[0].id; return q; }

  var TISSUE = ['skin', 'pancreas', 'liver', 'thyroid', 'gut lining', 'kidney', 'lung'];
  var BUGS = ['influenza', 'a cold virus', 'Listeria', 'Salmonella', 'a measles virus', 'a herpes virus'];
  var SELF = ['insulin', 'a thyroid protein', 'a skin protein', 'a liver enzyme', 'a protein of the gut lining'];

  /* 1. the notes' three cases, generated fresh */
  function genCases(r){
    var q = base('cases', 'costimulation-cd28', '6', 'analyze');
    var kind = r.pick(['self', 'dc', 'effector', 'quiet']);
    var tis = r.pick(TISSUE), bug = r.pick(BUGS), prot = r.pick(SELF);
    var texts = {
      self: 'A ' + tis + ' cell shows a piece of ' + prot + ', one of the body\u2019s own proteins, to a naive T cell whose receptor fits it. The ' + tis + ' cell has met no microbe. What happens to that T cell?',
      dc: 'A dendritic cell in a lymph node has sensed ' + bug + ' and shows a piece of it to a naive T cell whose receptor fits. What happens to that T cell?',
      effector: 'A ' + tis + ' cell is infected with ' + bug + ' and shows a piece of it. An effector T cell made days earlier in the lymph node arrives. The ' + tis + ' cell has no CD80 or CD86. What happens?',
      quiet: 'A dendritic cell that has sensed nothing shows a piece of ' + bug + ' to a naive T cell whose receptor fits it. What happens to that T cell?'
    };
    q.kind = kind; q.text = texts[kind];
    q.todo = 'Choose what happens.';
    q.options = opts(r, [
      { t: 'Signal 1 without signal 2: no response now, and the cell is silenced for a long time afterwards', ok: kind === 'self' || kind === 'quiet',
        why: 'That is what a cell with no CD80 or CD86 does to a naive T cell. The peptide is read, the danger signal is missing, and the cell is left unable to answer.' },
      { t: 'Both signals: the cell starts, makes IL-2 and divides', ok: kind === 'dc',
        why: 'That needs a cell that has sensed a microbe and put CD80 and CD86 up, meeting a naive T cell whose receptor fits.' },
      { t: 'It attacks, because an effector cell has already passed the two signal check', ok: kind === 'effector',
        why: 'That is an effector cell, which needs only signal 1. A naive cell is not there yet.' },
      { t: 'Nothing at all: the T cell is unchanged and can answer the same peptide later', ok: false,
        why: 'Signal 1 alone is not nothing. Jenkins and Schwartz showed in 1987 that those cells later failed to answer the same peptide even on a proper antigen-presenting cell.' }
    ]);
    q.hints = ['Ask two questions: can the T cell read the peptide, and has the cell showing it met a microbe?',
      'Then ask one more: is this T cell naive, or has it already passed the check?'];
    q.solution = ['<b>Signal 1:</b> ' + (kind === 'quiet' || kind === 'dc' ? 'the peptide is shown and the receptor fits.' : kind === 'self' ? 'the peptide is shown and the receptor fits, and it is one of the body\u2019s own proteins.' : 'the peptide is shown and the receptor fits.'),
      '<b>Signal 2:</b> ' + (kind === 'dc' ? 'the dendritic cell has sensed a microbe, so CD80 and CD86 are up and CD28 reads them.' : 'there is none. ' + (kind === 'effector' ? 'An effector cell does not need any.' : 'A cell that has met no microbe puts none up.')),
      '<b>So:</b> ' + ({ self: 'no attack on the tissue, and that T cell is silenced. This is how a T cell the thymus missed is held back.',
        dc: 'the cell starts: IL-2, survival and growth, and then division.',
        effector: 'it kills the infected cell. The check is made once, at the start, so an infected ' + tis + ' cell can be killed without ever showing CD80.',
        quiet: 'nothing starts, and the cell is silenced. A peptide with no danger behind it is probably one of the body\u2019s own.' })[kind]];
    return pickOk(q);
  }

  /* 2. the IL-2 steady state, the notes' worked problem generated fresh */
  function genIl2(r){
    var q = base('il2', 'costimulation-cd28', '4', 'apply');
    var ask = r.pick(['with', 'without', 'fold']);
    var p1 = r.pick([100, 150, 200, 250, 300]), h1 = r.pick([0.5, 0.75, 1]);
    var pf = r.pick([2, 3, 4]), hf = r.pick([2, 3, 4]);
    var p2 = p1 * pf, h2 = h1 * hf;
    var s1 = steady(p1, h1), s2 = steady(p2, h2);
    q.p1 = p1; q.h1 = h1; q.p2 = p2; q.h2 = h2; q.s1 = s1; q.s2 = s2; q.ask = ask;
    var lead = 'With signal 1 alone a T cell makes ' + com(p1) + ' copies of the IL-2 message an hour, and each copy lasts a half-life of ' +
      num(h1, 2) + ' hour' + (h1 === 1 ? '' : 's') + '. CD28 raises production to ' + com(p2) + ' an hour and the half-life to ' + num(h2, 2) + ' hours. ';
    if(ask === 'fold'){
      q.key = (p2 * h2) / (p1 * h1); q.unit = 'times'; q.tol = 0.03;
      q.text = lead + 'By what factor does the steady number of copies in the cell rise?';
      q.todo = 'Type how many times higher the steady number is.';
      q.hints = ['In a steady state, copies = production \u00d7 half-life / 0.693.',
        'The 0.693 is in both, so the factor is ' + pf + ' times more made and ' + hf + ' times longer lasting.'];
      q.solution = ['<b>Without CD28:</b> ' + com(p1) + ' \u00d7 ' + num(h1, 2) + ' / 0.693 = ' + com(s1) + ' copies.',
        '<b>With CD28:</b> ' + com(p2) + ' \u00d7 ' + num(h2, 2) + ' / 0.693 = ' + com(s2) + ' copies.',
        '<b>Factor:</b> ' + com(s2) + ' / ' + com(s1) + ' = ' + num(q.key, 0) + ' times. ' + pf + ' times the production and ' + hf + ' times the life multiply.'];
      return q;
    }
    var want = ask === 'with' ? s2 : s1;
    q.key = Math.round(want); q.unit = 'copies'; q.tol = 0.02;
    q.text = lead + 'How many copies of the message are in the cell in a steady state ' + (ask === 'with' ? 'with CD28' : 'on signal 1 alone') + '?';
    q.todo = 'Type the number of copies.';
    q.hints = ['In a steady state, copies = production \u00d7 half-life / 0.693.',
      'Put in ' + com(ask === 'with' ? p2 : p1) + ' an hour and a half-life of ' + num(ask === 'with' ? h2 : h1, 2) + ' hours.'];
    q.solution = ['<b>The rule:</b> copies = production \u00d7 half-life / 0.693.',
      '<b>Put the numbers in:</b> ' + com(ask === 'with' ? p2 : p1) + ' \u00d7 ' + num(ask === 'with' ? h2 : h1, 2) + ' / 0.693 = ' + com(want) + ' copies.',
      '<b>Read it:</b> CD28 does not start a different program. It makes more message and makes it last, and the two multiply: ' +
        com(s1) + ' against ' + com(s2) + ', ' + num(s2 / s1, 0) + ' times.'];
    return q;
  }

  /* 3. who gets the ligand: occupancy at a given amount of B7 */
  function genLigand(r){
    var q = base('ligand', 'ctla4-pd1-anergy', '4', 'apply');
    var which = r.pick(['cd28', 'ctla4', 'drop']);
    var L = which === 'drop' ? r.pick([0.4, 1, 2, 4, 10]) : r.pick([0.05, 0.1, 0.2, 0.4, 1, 2, 4, 10]);
    q.L = L; q.which = which;
    if(which === 'drop'){
      var L2 = r.pick([0.02, 0.05, 0.1, 0.2].filter(function(v){ return v < L / 2; }));
      var a1 = occ(L, P.KD28), a2 = occ(L2, P.KD28);
      q.L2 = L2; q.key = a2 * 100; q.unit = '%'; q.tol = 0.04;
      q.text = 'CTLA-4 has a Kd of ' + num(P.KDCT, 2) + ' µM for CD80 and CD28 has 4 µM. The free CD80 falls from ' + num(L, 2) + ' µM to ' + num(L2, 2) +
        ' µM as CTLA-4 strips it off the other cell. What share of CD28 is filled at ' + num(L2, 2) + ' µM?';
      q.todo = 'Type the share of CD28 that is filled, as a percent.';
      q.hints = ['The share filled is L / (L + Kd).', num(L2, 2) + ' / (' + num(L2, 2) + ' + 4).'];
      q.solution = ['<b>Rule:</b> share = L / (L + Kd).',
        '<b>CD28 at ' + num(L2, 2) + ' µM:</b> ' + num(L2, 2) + ' / ' + num(L2 + 4, 2) + ' = ' + pc(a2) + '.',
        '<b>Read it:</b> it was ' + pc(a1) + ' at ' + num(L, 2) + ' µM. CTLA-4, with its ten times tighter grip, is still at ' + pc(occ(L2, P.KDCT)) +
          '. When the ligand gets scarce, CD28 is the first to fall silent, which is how the brake wins.'];
      return q;
    }
    var kd = which === 'cd28' ? P.KD28 : P.KDCT, a = occ(L, kd);
    q.key = a * 100; q.unit = '%'; q.tol = 0.04;
    q.text = 'CD80 is on the dendritic cell at ' + num(L, 2) + ' µM. ' + (which === 'cd28' ? 'CD28 binds it with a Kd of 4 µM' : 'CTLA-4 binds it with a Kd of ' + num(P.KDCT, 2) + ' µM') +
      '. What share of ' + (which === 'cd28' ? 'CD28' : 'CTLA-4') + ' is filled?';
    q.todo = 'Type the share that is filled, as a percent.';
    q.hints = ['The share filled is L / (L + Kd): the amount of ligand against the amount that fills half of them.',
      num(L, 2) + ' / (' + num(L, 2) + ' + ' + num(kd, 2) + ').'];
    q.solution = ['<b>Rule:</b> share = L / (L + Kd).',
      '<b>Put the numbers in:</b> ' + num(L, 2) + ' / ' + num(L + kd, 2) + ' = ' + pc(a) + '.',
      '<b>Read it:</b> at this amount CTLA-4 is ' + pc(occ(L, P.KDCT)) + ' filled and CD28 ' + pc(occ(L, P.KD28)) +
        '. The brake binds the same two molecules about ten times more tightly than the gas pedal does.'];
    return q;
  }

  /* 4. which brake, where, and how */
  function genBrake(r){
    var q = base('brake', 'ctla4-pd1-anergy', '6', 'analyze');
    var ask = r.pick(['where', 'how', 'time', 'partner']);
    q.ask = ask;
    if(ask === 'partner'){
      var who = r.pick(['ctla4', 'pd1']), lead = r.pick(['A T cell has been working for two days. ', 'A T cell is being held back. ',
        'Look at one brake on a T cell. ', 'A drug is being designed against one brake. ', '']);
      q.who = who;
      q.text = lead + 'Which molecules does ' + (who === 'ctla4' ? 'CTLA-4' : 'PD-1') + ' bind?';
      q.todo = 'Choose its partners.';
      q.options = opts(r, [
        { t: 'CD80 and CD86', ok: who === 'ctla4', why: 'Those are CD28\u2019s partners, and CTLA-4 takes them from it.' },
        { t: 'PD-L1 and PD-L2', ok: who === 'pd1', why: 'Those are PD-1\u2019s partners. Many kinds of cell can show PD-L1.' },
        { t: 'MHC class II', ok: false, why: 'That is LAG-3, a third brake, and it is read by the T cell receptor with CD4.' },
        { t: 'IL-2 and its receptor', ok: false, why: 'IL-2 is a cytokine the cell makes once it has started, not a brake\u2019s partner.' }
      ]);
      q.hints = ['Keep the two pairs apart: one brake competes for the gas pedal\u2019s own ligands, the other has its own.',
        'CTLA-4 looks like CD28, so it binds what CD28 binds.'];
      q.solution = ['<b>CTLA-4</b> binds CD80 and CD86, the same two molecules as CD28.',
        '<b>PD-1</b> binds PD-L1 and PD-L2, which are different molecules on different cells.',
        '<b>So:</b> ' + (who === 'ctla4' ? 'CTLA-4 goes with CD80 and CD86.' : 'PD-1 goes with PD-L1 and PD-L2.') + ' Swapping the pairs is the commonest slip here.'];
      return pickOk(q);
    }
    if(ask === 'how'){
      var who2 = r.pick(['ctla4', 'pd1']), tis2 = r.pick(TISSUE), lead2 = r.pick(['', 'A clone is working in the ' + tis2 + '. ',
        'A response in a lymph node is slowing down. ', 'A T cell that started two days ago is quieter today. ']);
      q.who = who2;
      q.text = lead2 + 'How does ' + (who2 === 'ctla4' ? 'CTLA-4' : 'PD-1') + ' hold a T cell back?';
      q.todo = 'Choose how this brake works.';
      q.options = opts(r, [
        { t: 'It takes the ligand away from CD28, and even pulls CD80 and CD86 off the other cell', ok: who2 === 'ctla4',
          why: 'That is CTLA-4: the same partners as CD28, about ten times more tightly held.' },
        { t: 'It brings a phosphatase that wipes off the phosphates the kinases have just added', ok: who2 === 'pd1',
          why: 'That is PD-1: a phosphatase docks on its tail, and CD28 looks like its main target.' },
        { t: 'It kills the T cell outright', ok: false, why: 'Neither brake kills the cell. They turn the signal down.' },
        { t: 'It stops the T cell receptor from binding peptide at all', ok: false, why: 'The receptor still binds. What is damped is the signal that follows.' }
      ]);
      q.hints = ['One brake is about who holds the ligand. The other is about what happens inside the cell.',
        'Kinases write the signal. Something has to wipe it off.'];
      q.solution = ['<b>CTLA-4:</b> it competes for CD80 and CD86 and removes them from the antigen-presenting cell. The brake uses up what the gas pedal needs.',
        '<b>PD-1:</b> a phosphatase docks on its tail and takes off the phosphates that kinases have just put on, with CD28 as a main target.',
        '<b>So:</b> ' + (who2 === 'ctla4' ? 'CTLA-4 works on the ligand outside.' : 'PD-1 works on the signal inside.')];
      return pickOk(q);
    }
    if(ask === 'time'){
      var hrs = r.pick([2, 4, 6, 8, 10, 12]), bug3 = r.pick(BUGS);
      q.hrs = hrs;
      q.text = 'A naive T cell meets a dendritic cell that has sensed ' + bug3 + '. ' + hrs + ' hours later, which of these is on the T cell\u2019s surface?';
      q.todo = 'Choose what is on the surface this early.';
      q.options = opts(r, [
        { t: 'CD28, but not yet CTLA-4', ok: true },
        { t: 'CTLA-4, but not yet CD28', ok: false, why: 'CD28 is on a naive T cell all along. CTLA-4 is the one that has to be made and brought up.' },
        { t: 'Both, in the same amounts', ok: false, why: 'CTLA-4 reaches the surface a day or more after the cell is activated, not in the first hours.' },
        { t: 'Neither: both arrive only after the first division', ok: false, why: 'CD28 is there before anything happens. That is what lets the cell read signal 2 at all.' }
      ]);
      q.hints = ['One of the two is waiting on a naive cell before it meets anything.',
        'The other has to be made first, and it appears a day or more into the response.'];
      q.solution = ['<b>CD28:</b> on a naive T cell all along, which is how signal 2 can be read in the first contact.',
        '<b>CTLA-4:</b> reaches the surface a day or more after activation. One group of CD4 T cells that holds others back carries it all the time.',
        '<b>So:</b> at ' + hrs + ' hours it is CD28 that is reading the B7. The brake comes later, and then it takes the ligand away.'];
      return pickOk(q);
    }
    var place = r.pick(['node', 'tissue']), tis3 = r.pick(TISSUE), bug4 = r.pick(BUGS);
    q.place = place;
    q.text = 'A T cell response against ' + bug4 + ' is held back ' + (place === 'node' ? 'in the lymph node, at the start, where naive cells are being switched on' :
      'in the ' + tis3 + ', late in the response, where effector cells are working') + '. Which brake is most likely at work?';
    q.todo = 'Choose the brake.';
    q.options = opts(r, [
      { t: 'CTLA-4, taking CD80 and CD86 from CD28', ok: place === 'node',
        why: 'CTLA-4 does its work mainly where naive cells meet antigen-presenting cells: the lymph node, at the start.' },
      { t: 'PD-1, meeting PD-L1 on the cells around it', ok: place === 'tissue',
        why: 'PD-1 does its work mainly in the tissue, later on, where interferon gamma has raised PD-L1.' },
      { t: 'Neither: a T cell that has started cannot be held back', ok: false,
        why: 'It can, and that is the point of both brakes. Without them a won battle would go on and wreck the tissue.' },
      { t: 'Both work only on memory cells', ok: false, why: 'Both act on cells that are responding now.' }
    ]);
    q.hints = ['Ask where the cell is and how far along the response is.',
      'One brake belongs to the start, in the node. The other belongs to the work site, later.'];
    q.solution = ['<b>Where:</b> ' + (place === 'node' ? 'the lymph node, where naive cells are switched on.' : 'the tissue, where effector cells are working.'),
      '<b>When:</b> ' + (place === 'node' ? 'the start of the response, as CTLA-4 reaches the surface.' : 'later, as interferon gamma raises PD-L1 on the cells around.'),
      '<b>So:</b> ' + (place === 'node' ? 'CTLA-4.' : 'PD-1.') + ' The harder T cells work in a tissue, the more PD-L1 they meet: that is feedback, not a fault.'];
    return pickOk(q);
  }

  /* 5. what an effector needs */
  function genEffector(r){
    var q = base('effector', 'costimulation-cd28', '6', 'analyze');
    var tis = r.pick(TISSUE), bug = r.pick(BUGS);
    q.tis = tis; q.bug = bug;
    q.text = 'An infected ' + tis + ' cell shows a piece of ' + bug + ' and has no CD80 or CD86 at all. An effector cytotoxic T cell kills it. Why does that not break the two signal rule?';
    q.todo = 'Choose why no second signal is needed here.';
    q.options = opts(r, [
      { t: 'The check is made once, at the start: an effector cell has already passed it', ok: true },
      { t: 'Infected cells put up CD80 as soon as they are infected', ok: false,
        why: 'Most cells never put up CD80. If a killer needed it, an infected ' + tis + ' cell could never be killed.' },
      { t: 'Cytotoxic T cells have no CD28 and so ignore the rule', ok: false,
        why: 'Naive cytotoxic T cells do carry CD28 and do need signal 2 to start. What changes is their state, not the molecule.' },
      { t: 'The rule applies only to CD4 T cells', ok: false,
        why: 'It applies to naive T cells of both kinds. The difference here is naive against effector.' }
    ]);
    q.hints = ['Ask what the second signal is for: it decides whether to start a response at all.',
      'Where was this cell when it started, and where is it now?'];
    q.solution = ['<b>Where the check happens:</b> in the lymph node, when a naive cell meets a mature dendritic cell.',
      '<b>What an effector cell needs:</b> mostly signal 1 alone, from any cell showing the peptide.',
      '<b>Why it has to be that way:</b> an infected ' + tis + ' cell has no CD80. If a killer needed one, the infection could not be reached.'];
    return pickOk(q);
  }

  /* 6. the notes' three clones: anergic, exhausted or still naive */
  function genAnergy(r){
    var q = base('anergy', 'ctla4-pd1-anergy', '5', 'analyze');
    var kind = r.pick(['anergic', 'exhausted', 'naive']);
    var weeks = r.pick([6, 8, 10, 12]), tis = r.pick(TISSUE);
    q.kind = kind; q.weeks = weeks;
    var about = {
      anergic: 'carries little PD-1, fails to answer a mature dendritic cell, and divides again when IL-2 is added from outside',
      exhausted: 'carries a great deal of PD-1, comes from a mouse infected for ' + weeks + ' weeks, and has lost its functions one after another',
      naive: 'carries no sign of ever having been activated, and answers a mature dendritic cell fully'
    };
    q.text = 'A T cell clone ignores a ' + tis + ' that shows its peptide. In the laboratory it ' + about[kind] + '. What is this clone?';
    q.todo = 'Choose what the clone is.';
    q.options = opts(r, [
      { t: 'Anergic: it met signal 1 without signal 2', ok: kind === 'anergic',
        why: 'An anergic cell makes almost no IL-2 even when both signals come, and adding IL-2 from outside can bring many of them back.' },
      { t: 'Exhausted: it worked, and then the antigen never went away', ok: kind === 'exhausted',
        why: 'An exhausted cell was activated properly and then kept at it for weeks, with PD-1 and other brakes staying high.' },
      { t: 'Still naive: it has never met its peptide in a way that counted', ok: kind === 'naive',
        why: 'A naive cell has no sign of activation and answers a mature dendritic cell in full.' },
      { t: 'A regulatory T cell holding others back', ok: false,
        why: 'A regulatory cell is a separate kind of cell that suppresses others; it is not what a quiet clone with this history is.' }
    ]);
    q.hints = ['Ask about the history first: was this cell ever properly activated?',
      'Then ask what brings it back: IL-2 from outside, or taking a brake off.'];
    q.solution = ['<b>The history:</b> ' + ({ anergic: 'signal 1 with no signal 2. The cell was switched off, not worn out.',
      exhausted: 'a proper start, then weeks of antigen that never cleared.', naive: 'no activation at all.' })[kind],
      '<b>The test that separates them:</b> an anergic cell divides again when IL-2 is added; an exhausted cell carries much PD-1 and a blocker brings part of its work back; a naive cell answers a mature dendritic cell at once.',
      '<b>So:</b> ' + ({ anergic: 'anergic.', exhausted: 'exhausted.', naive: 'still naive.' })[kind] + ' Not every quiet T cell is anergic: ask about its history.'];
    return pickOk(q);
  }

  /* 7. the notes' three tumour samples */
  function genTumour(r){
    var q = base('tumour', 'checkpoint-inhibitors', '5', 'analyze');
    var kind = r.pick(['good', 'nob2m', 'cold']);
    var muts = kind === 'cold' ? r.int(8, 40) : r.int(300, 1400);
    q.kind = kind; q.muts = muts;
    var about = {
      good: 'CD8 T cells inside the tumour, PD-L1 high on the tumour cells, ' + com(muts) + ' mutations, and MHC class I present',
      nob2m: 'CD8 T cells inside the tumour, PD-L1 high, ' + com(muts) + ' mutations, but both copies of the beta-2 microglobulin gene are broken',
      cold: 'no T cells inside the tumour, PD-L1 low, and ' + com(muts) + ' mutations'
    };
    q.text = 'An invented tumour sample is described: ' + about[kind] + '. Is a PD-1 blocker on its own likely to help this one?';
    q.todo = 'Choose the best reading of this sample.';
    q.options = opts(r, [
      { t: 'Yes: there is something to see, it can be shown, and T cells are there and being held back', ok: kind === 'good',
        why: 'That needs all three: neoantigens, class I to show them on, and T cells already in the tumour.' },
      { t: 'No: without beta-2 microglobulin there is no class I, so nothing can be shown to a T cell', ok: kind === 'nob2m',
        why: 'Beta-2 microglobulin is part of every class I molecule. Without it the peptides never reach the surface.' },
      { t: 'No: with few mutations and no T cells there is little to see and nobody there to hold back', ok: kind === 'cold',
        why: 'A blocked brake helps only if T cells are already pushing.' },
      { t: 'It cannot be told from a tumour sample at all', ok: false,
        why: 'These three signs do raise or lower the odds, even though none of them decides it on its own.' }
    ]);
    q.hints = ['Ask three questions in order: is there something to see, can it be shown, and is anyone being held back?',
      'A checkpoint blocker takes a foot off a brake. It cannot push.'];
    q.solution = ['<b>Something to see:</b> ' + (kind === 'cold' ? com(muts) + ' mutations is few, so there are few neoantigens.' : com(muts) + ' mutations gives plenty of neoantigens.'),
      '<b>Can it be shown:</b> ' + (kind === 'nob2m' ? 'no. Both copies of beta-2 microglobulin are broken, so there is no MHC class I.' : 'yes, class I is there.'),
      '<b>Is anyone held back:</b> ' + (kind === 'cold' ? 'no T cells are in the tumour at all.' : 'T cells are inside and meeting PD-L1.'),
      '<b>So:</b> ' + ({ good: 'the best odds of the three. PD-L1 is a weak sign on its own: some tumours without it respond, and many with it do not.',
        nob2m: 'a PD-1 blocker alone is unlikely to help. Such a tumour may need NK cells, or an antibody that brings T cells without class I.',
        cold: 'a PD-1 blocker alone is unlikely to help. This one needs new T cells first.' })[kind],
      '<b>Invented:</b> this sample is made up for the question. Nothing here is advice about any real patient.'];
    return pickOk(q);
  }

  var GEN = { cases: genCases, il2: genIl2, ligand: genLigand, brake: genBrake, effector: genEffector, anergy: genAnergy, tumour: genTumour };
  function generate(r, type){ return GEN[type](r); }

  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number.'] };
    var v = a.v, key = p.key, tol = p.tol == null ? 0.03 : p.tol;
    if(key !== 0 && Math.abs(v / key - 1) <= tol) return { ok: true, why: [] };
    if(p.type === 'il2'){
      if(p.ask !== 'fold' && Math.abs(v / ((p.ask === 'with' ? p.p2 * p.h2 : p.p1 * p.h1)) - 1) < 0.02)
        return { ok: false, why: ['You multiplied production by the half-life but did not divide by 0.693.'] };
      if(p.ask === 'fold' && Math.abs(v - (p.p2 / p.p1)) < 1e-9) return { ok: false, why: ['That is the rise in production alone. The half-life rises too, and the two multiply.'] };
      return { ok: false, why: ['Not yet. Copies = production \u00d7 half-life / 0.693.'] };
    }
    if(p.type === 'ligand'){
      var L = p.which === 'drop' ? p.L2 : p.L, kd = p.which === 'ctla4' ? P.KDCT : P.KD28;
      if(Math.abs(v - L / kd * 100) < 1) return { ok: false, why: ['That is L divided by the Kd. The share filled is L / (L + Kd).'] };
      if(Math.abs(v - (100 - p.key)) < 1) return { ok: false, why: ['That is the share that is empty. The question asks for the share that is filled.'] };
      return { ok: false, why: ['Not yet. The share filled is L / (L + Kd), as a percent.'] };
    }
    return { ok: false, why: ['Not yet. Check the two numbers you are comparing.'] };
  }

  M.register('twoSignalLab', { P: P, DEF: DEF, run: run, at: at, occ: occ, steady: steady, b7Of: b7Of,
    killTime: killTime, peakN: peakN, rates: rates, num: num, com: com, pc: pc, hours: hours,
    TYPES: TYPES, generate: generate, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
