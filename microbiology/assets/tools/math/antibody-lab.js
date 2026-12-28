/* Antibody Lab model: MbiMath.antibodyLab (docs/tools-v2-antibody-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/microbiology-tool-checks/antibody-lab.mjs) and the
   test all run this code.

   One lymph node and the blood it drains, days, stepped every 0.02 d. Compartments:
     A    antigen in the body (arbitrary units; it multiplies in an infection, not in a vaccine)
     Bn   responding B cells that came from naive cells (none of them has met this antigen)
     Bm   responding B cells that came from memory cells (they have)
     Pm   short-lived plasma cells making IgM        Pg  short-lived plasma cells making IgG
     L    long-lived plasma cells in the bone marrow (they hold the plateau for years)
     Mem  memory B cells left behind
     Gm   IgM in the blood, Gg IgG in the blood, in units where 1 unit = a reported titer of 1:10

   Growth, per day, with ln 2 / doubling time:
     dA/dt  = (gA*(1 - A/Amax)*[infection only] - kA - kN*(Gm + Gg)) * A
     dBx/dt = rB * gate_x(t) * A/(A + Ka) * Bx - dB * Bx          rB = ln2/0.5 d (one division every 12 hours)
     dPm/dt = cP * Bn * (1 - sw(t)) - dP*Pm
     dPg/dt = cP * (Bn * sw(t) + Bm) - dP*Pg                      memory cells have already switched class
     dL/dt  = cL * (Bn + Bm) - dL*L                               dL = ln2 / 11 years
     dMem/dt= cM * (Bn + Bm) - dMem*Mem
     dGm/dt = sM*Pm - ln2/5 * Gm        dGg/dt = sG*(Pg + L) - ln2/21 * Gg

   gate_n ramps 4 days after an exposure and gate_m 1.5 days after it: a naive cell has to be found, helped and
   switched on, a memory cell is already waiting. Each exposure seeds Bm with match x Mem, so a strain that
   shares only some of its epitopes gets only some of the memory.

   Where the numbers come from (every one is in the tool's "?" sheet with its source):
     IgM appears 1 to 4 days after symptoms, peaks in the first week, gone by 6 to 8 weeks;
     IgG is detectable 7 to 10 days in and peaks about two weeks in           CDC, Manual for the Surveillance of
                                                                             Vaccine-Preventable Diseases, ch. 7
     a repeat exposure gives a fourfold rise in IgG by day 7 (an anamnestic
     response), and IgG can start rising 6 days after the exposure           Kabuga and others, Vaccines 2025;13(1):4;
                                                                             CDC ch. 7
     the second peak is 10 to 100 times the first                            the course notes, Memory and the
                                                                             secondary response
     serum half-life: IgM about 5 days, IgG about 21 days                     Baldwin, Valujskikh and Fairchild 2019 (PMC6591018);
                                                                             Bohlaender and others 2026 (PMC13614601)
     the plateau that is left decays over years (tetanus 11 years)           Amanna, Carlson and Slifka, N Engl J Med
                                                                             2007;357:1903
     200 cells in the body fit a new antigen at the start                    the course notes, Antigens and lymphocytes

     run(o) -> { t[], A[], Bn[], Bm[], Pm[], Pg[], L[], Mem[], Gm[], Gg[], ev[], o }
     at(run, t) -> { A, Gm, Gg, tot, mem, ill, Bn, Bm, tm, tg }      tm, tg: the titer a lab would report
     titer(units) -> 10, 20, 40 ... or 0      fold(a, b), TYPES, generate(r, type), grade(p, answer)              */
(function(G){
  'use strict';
  var M = G.MbiMath;
  if(!M) return;
  var LN2 = Math.LN2;

  var P = {
    gA: 2.0, Amax: 1e6, kA: 0.5, kN: 0.25,              // antigen: grows in an infection, cleared by antibody that binds it
    rB: LN2 / 0.5, dB: 0.40, Bn0: 200, W: 6,            // one division every 12 hours, for a burst of W days; 200 cells fit at the start
    Ln: 4, Lm: 1.5, Ls: 3.5, ramp: 0.6,                 // days before naive (4) and memory (1.5) cells get going, and before class switching
    cP: 0.55, dP: 1.0,                                  // short-lived plasma cells
    cL: 0.0017, dL: LN2 / (11 * 365),                   // long-lived plasma cells: an 11 year plateau
    cM: 0.05, dMem: LN2 / (30 * 365),
    sM: 0.26, sG: 0.00105, hM: 5, hG: 21,               // secretion per plasma cell per day; serum half-lives, days
    Asupp: 1.0,                                         // antibody already there hides the antigen from naive cells
    Asick: 300                                          // antigen above this is an illness that shows
  };
  var DT = 0.02, END = 220;
  var DEF = { T: END, first: 0, firstKind: 'infection', second: null, secondKind: 'infection', match: 1, dose: 1 };

  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  function ramp(x){ return clamp(x / P.ramp, 0, 1); }

  /* o.exposures: [{ t, kind: 'infection' | 'vaccine', match: 0..1, dose }] in order, or the shorthand in DEF. */
  function exposuresOf(opt){
    var o = {}, k; for(k in DEF) o[k] = DEF[k]; for(k in opt || {}) if(opt[k] != null) o[k] = opt[k];
    var list = o.exposures ? o.exposures.slice() : [{ t: o.first, kind: o.firstKind, match: 1, dose: o.dose }]
      .concat(o.second == null ? [] : [{ t: o.second, kind: o.secondKind, match: o.match, dose: o.dose }]);
    return list.map(function(e){ return { t: e.t, kind: e.kind || 'infection', match: e.match == null ? 1 : e.match, dose: e.dose == null ? 1 : e.dose }; })
      .sort(function(a, b){ return a.t - b.t; });
  }

  function run(opt){
    var o = {}, k; for(k in DEF) o[k] = DEF[k]; for(k in opt || {}) if(opt[k] != null) o[k] = opt[k];
    var ex = exposuresOf(opt), N = Math.round(o.T / DT), i, j;
    var A = 0, Bn = 0, Bm = 0, Pm = 0, Pg = 0, L = 0, Mem = 0, Gm = 0, Gg = 0, Gp = 0;
    var out = { o: o, ex: ex, t: [], A: [], Bn: [], Bm: [], Pm: [], Pg: [], L: [], Mem: [], Gm: [], Gg: [], Gp: [], ev: [] };
    var done = ex.map(function(){ return false; });
    for(i = 0; i <= N; i++){
      var t = i * DT;
      // an exposure puts antigen in and calls up whatever memory matches it
      for(j = 0; j < ex.length; j++) if(!done[j] && t >= ex[j].t - 1e-9){
        done[j] = true;
        var mt = ex[j].match == null ? 1 : ex[j].match;
        // antibody that already binds this antigen hides it from naive cells, so a repeat makes little new IgM
        var supp = 1 / (1 + mt * (Gm + Gg) / P.Asupp);
        A += (ex[j].dose == null ? 1 : ex[j].dose);
        Bn += P.Bn0 * supp;
        Bm += mt * Mem;
        Gp = Gm + Gg;                                   // the antibody that was already there when this one arrived
        out.ev.push({ t: ex[j].t, kind: ex[j].kind, match: mt, mem: Mem, supp: supp, G0: Gp });
      }
      out.t.push(t); out.A.push(A); out.Bn.push(Bn); out.Bm.push(Bm); out.Pm.push(Pm); out.Pg.push(Pg);
      out.L.push(L); out.Mem.push(Mem); out.Gm.push(Gm); out.Gg.push(Gg); out.Gp.push(Gp);
      if(i === N) break;
      var y = [A, Bn, Bm, Pm, Pg, L, Mem, Gm, Gg, Gp], d = der(t, y, ex), h = DT, k;
      // midpoint step: the rates hardly change inside 0.02 d, and the validator re-solves the same system with RK4
      var ym = y.map(function(v, q){ return v + d[q] * h / 2; }), mid = der(t + h / 2, ym, ex);
      A += mid[0] * h; Bn += mid[1] * h; Bm += mid[2] * h; Pm += mid[3] * h; Pg += mid[4] * h;
      L += mid[5] * h; Mem += mid[6] * h; Gm += mid[7] * h; Gg += mid[8] * h; Gp += mid[9] * h;
      if(A < 1e-9) A = 0; if(Bn < 1e-9) Bn = 0; if(Bm < 1e-9) Bm = 0;
      if(Pm < 1e-12) Pm = 0; if(Pg < 1e-12) Pg = 0; if(Gm < 1e-9) Gm = 0; if(Gg < 1e-9) Gg = 0;
      if(A > P.Amax) A = P.Amax;
    }
    return out;
  }

  /* the right hand sides, shared with the validator through M.antibodyLab.der */
  function der(t, y, ex){
    var A = y[0], Bn = y[1], Bm = y[2], Pm = y[3], Pg = y[4], L = y[5], Mem = y[6], Gm = y[7], Gg = y[8], Gp = y[9] || 0;
    var last = null, j;
    for(j = 0; j < ex.length; j++) if(t >= ex[j].t - 1e-9) last = ex[j];
    // an: a naive cell is switched on 4 days after the exposure, am: a memory cell after 1.5 days; each then divides
    // for a burst of W days (dn, dm) and keeps making plasma cells after it. sw: the clone has switched class.
    var an = 0, am = 0, dn = 0, dm = 0, sw = 0, grow = 0, mt = 1;
    if(last){
      an = ramp(t - last.t - P.Ln); am = ramp(t - last.t - P.Lm); sw = ramp(t - last.t - P.Ln - P.Ls);
      dn = an * (1 - ramp(t - last.t - P.Ln - P.W)); dm = am * (1 - ramp(t - last.t - P.Lm - P.W));
      grow = last.kind === 'infection' ? P.gA * (1 - A / P.Amax) : 0;
      mt = last.match == null ? 1 : last.match;
    }
    // only the antibody that binds THIS strain clears it: the antibody that was already there counts in proportion
    // to how much of the strain it matches, and everything made since this exposure counts in full
    var Gt = Gm + Gg, old = Math.min(Gt, Gp), neut = mt * old + Math.max(0, Gt - old);
    var dA = A > 0 ? (grow - P.kA - P.kN * neut) * A : 0;
    var dBn = P.rB * dn * Bn - P.dB * Bn;
    var dBm = P.rB * dm * Bm - P.dB * Bm;
    var wn = an * Bn, wm = am * Bm;
    return [dA, dBn, dBm,
      P.cP * wn * (1 - sw) - P.dP * Pm,
      P.cP * (wn * sw + wm) - P.dP * Pg,
      P.cL * (wn + wm) - P.dL * L,
      P.cM * (wn + wm) - P.dMem * Mem,
      P.sM * Pm - LN2 / P.hM * Gm,
      P.sG * (Pg + L) - LN2 / P.hG * Gg,
      -LN2 / P.hG * Gp];
  }

  function idx(r, t){ return Math.max(0, Math.min(r.t.length - 1, Math.round(t / DT))); }
  function at(r, t){
    var i = idx(r, t), Gm = r.Gm[i], Gg = r.Gg[i];
    return { t: r.t[i], A: r.A[i], Bn: r.Bn[i], Bm: r.Bm[i], Pm: r.Pm[i], Pg: r.Pg[i], L: r.L[i], mem: r.Mem[i],
      Gm: Gm, Gg: Gg, tot: Gm + Gg, tm: titer(Gm), tg: titer(Gg), ill: r.A[i] >= P.Asick };
  }
  /* what a lab reports: the last tube of a two-fold dilution series that still shows antibody, 0 for none */
  function titer(units){ if(!(units >= 1)) return 0; return 10 * Math.pow(2, Math.floor(Math.log2(units))); }
  function fold(a, b){ return a > 0 ? b / a : (b > 0 ? Infinity : 1); }
  function peak(r, key, t0, t1){
    var best = { t: t0 == null ? 0 : t0, v: -1 }, i0 = idx(r, t0 == null ? 0 : t0), i1 = idx(r, t1 == null ? r.o.T : t1), i;
    for(i = i0; i <= i1; i++) if(r[key][i] > best.v){ best = { t: r.t[i], v: r[key][i] }; }
    return best;
  }
  /* the first day on or after t0 when a curve is at or above v */
  function firstDay(r, key, v, t0){
    var i, i0 = idx(r, t0 || 0);
    for(i = i0; i < r.t.length; i++) if(r[key][i] >= v) return r.t[i];
    return null;
  }
  function illDays(r, t0, t1){
    var i, i0 = idx(r, t0 || 0), i1 = idx(r, t1 == null ? r.o.T : t1), n = 0;
    for(i = i0; i <= i1; i++) if(r.A[i] >= P.Asick) n++;
    return n * DT;
  }

  /* ---------------------------------------------------------------- words */
  function num(x, d){ return String(+(+x).toFixed(d == null ? 1 : d)); }
  function tt(v){ return v > 0 ? '1:' + com(v) : 'none found'; }
  function com(x){ return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function lc(s){ return s.charAt(0).toLowerCase() + s.slice(1); }
  function dayWord(d){ return num(d, d < 10 ? 1 : 0) + (Math.abs(d - 1) < 1e-9 ? ' day' : ' days'); }

  /* ---------------------------------------------------------------- problems */
  var TYPES = [
    { value: 'firstrepeat', label: 'First meeting or a repeat' },
    { value: 'howlong', label: 'How long ago was it' },
    { value: 'fourfold', label: 'Paired samples: is the rise real' },
    { value: 'vaccine', label: 'What a vaccine would have done' },
    { value: 'readcurve', label: 'Read the two curves' },
    { value: 'newstrain', label: 'A strain that only partly matches' },
    { value: 'class', label: 'Which class and why' },
    { value: 'clone', label: 'From a few cells to a clone' }
  ];
  function base(type, topic, practice, level){ return { type: type, topic: topic, practice: practice, level: level, hints: [], solution: [] }; }
  function shuffle(r, list){ var a = list.slice(), i, j, z; for(i = a.length - 1; i > 0; i--){ j = r.int(0, i); z = a[i]; a[i] = a[j]; a[j] = z; } return a; }
  function opts(r, list){ return shuffle(r, list).map(function(o, i){ return { id: 'o' + i, t: o.t, why: o.why, ok: !!o.ok }; }); }
  function pickOk(q){ q.answer = q.options.filter(function(o){ return o.ok; })[0].id; return q; }

  var BUGS = [
    { n: 'measles', w: 'a rash illness' }, { n: 'mumps', w: 'a swollen jaw' }, { n: 'rubella', w: 'a rash illness' },
    { n: 'hepatitis A', w: 'yellow eyes' }, { n: 'hepatitis B', w: 'yellow eyes' }, { n: 'dengue', w: 'a fever' },
    { n: 'chickenpox', w: 'a rash illness' }, { n: 'parvovirus B19', w: 'a rash illness' },
    { n: 'cytomegalovirus', w: 'a fever' }, { n: 'Epstein-Barr virus', w: 'a sore throat and swollen glands' },
    { n: 'West Nile virus', w: 'a fever and headache' }, { n: 'Toxoplasma gondii', w: 'swollen glands' },
    { n: 'Coxiella burnetii', w: 'a fever and a cough' }, { n: 'Bordetella pertussis', w: 'a long cough' }
  ];
  var WHO = ['A nurse', 'A traveller', 'A student', 'A farm worker', 'A child', 'A teacher', 'A hospital cleaner',
    'A vet', 'A soldier', 'A camp counsellor', 'A laboratory worker', 'A nursery worker'];

  /* 1. read a patient's IgM and IgG and say whether this is a first meeting or a repeat */
  function genFirstRepeat(r){
    var q = base('firstrepeat', 'immune-memory', '5', 'analyze'), bug = r.pick(BUGS), who = r.pick(WHO);
    var kind = r.pick(['first', 'repeat', 'none', 'old']);
    // titers on the two-fold ladder a lab reports
    var m = kind === 'first' ? 10 * Math.pow(2, r.int(3, 6)) : kind === 'none' ? 0 : 0;
    var g1 = kind === 'first' ? 10 * Math.pow(2, r.int(0, 2)) : kind === 'repeat' ? 10 * Math.pow(2, r.int(4, 6)) : kind === 'old' ? 10 * Math.pow(2, r.int(1, 3)) : 0;
    var g2 = kind === 'first' ? g1 * Math.pow(2, r.int(3, 5)) : kind === 'repeat' ? g1 * Math.pow(2, r.int(2, 4)) : g1;
    if(kind === 'none'){ g1 = 0; g2 = 0; }
    q.bug = bug.n; q.kind = kind; q.igm = m; q.g1 = g1; q.g2 = g2; q.gap = r.pick([14, 16, 18, 21, 28]);                  // CDC ch. 7: the second serum at least two weeks after the first
    q.text = who + ' with ' + bug.w + ' has two blood samples taken ' + q.gap + ' days apart and tested for ' + bug.n + '. ' +
      'IgM: ' + (m > 0 ? tt(m) + ' in both samples' : 'none found in either sample') + '. IgG: ' +
      (g1 === 0 && g2 === 0 ? 'none found in either sample' : tt(g1) + ', then ' + tt(g2)) + '. What does this say?';
    q.todo = 'Choose what the two samples show.';
    q.options = opts(r, [
      { t: 'A first meeting with ' + bug.n + ', days ago', ok: kind === 'first',
        why: 'A first meeting shows IgM, and IgG that climbs from almost nothing. Here it does not look like that.' },
      { t: 'A repeat meeting: this person had met ' + bug.n + ' before', ok: kind === 'repeat',
        why: 'A repeat shows IgG that is already there and climbs fast, with little or no IgM.' },
      { t: 'A meeting long ago, and nothing new now', ok: kind === 'old',
        why: 'That is IgG that stays at the same level in both samples, with no IgM.' },
      { t: 'No meeting with ' + bug.n + ' at all', ok: kind === 'none',
        why: 'That is no IgM and no IgG in either sample.' }
    ]);
    q.hints = ['IgM says the meeting is recent. IgG that was already there before the illness says the body had met it before.',
      'Compare the two IgG results as well: a rise of four times or more over ' + q.gap + ' days is a real rise.'];
    q.solution = ['<b>IgM:</b> ' + (m > 0 ? tt(m) + ', so this is the first time this person has made antibody against ' + bug.n + '.' : 'none found, so no first response is under way.'),
      '<b>IgG:</b> ' + (g1 === 0 && g2 === 0 ? 'none in either sample, so no IgG against ' + bug.n + ' has ever been made.'
        : tt(g1) + ' then ' + tt(g2) + ', ' + (g1 > 0 && g2 >= g1 * 4 ? 'a rise of ' + Math.round(g2 / g1) + ' times, so antibody is being made right now.' : 'no real change, so nothing new is being made.')),
      '<b>So:</b> ' + ({ first: 'IgM with IgG climbing from a low start is a first meeting. The clone had to be found and grown first.',
        repeat: 'IgG already high and climbing, with no IgM, is a repeat. The memory cells were there and started making IgG at once.',
        old: 'IgG that sits still and no IgM is a meeting that happened long ago. The plateau is held by long-lived plasma cells.',
        none: 'no antibody of either class means this person has not met ' + bug.n + '. Something else caused the illness.' })[kind]];
    return pickOk(q);
  }

  /* 2. how long ago, from what is in the blood */
  function genHowLong(r){
    var q = base('howlong', 'antibodies', '5', 'analyze'), bug = r.pick(BUGS);
    var kind = r.pick(['week', 'month', 'years']);
    var m = kind === 'week' ? 10 * Math.pow(2, r.int(4, 6)) : kind === 'month' ? 10 * Math.pow(2, r.int(0, 2)) : 0;
    var g = kind === 'week' ? 10 * Math.pow(2, r.int(1, 3)) : kind === 'month' ? 10 * Math.pow(2, r.int(5, 7)) : 10 * Math.pow(2, r.int(2, 4));
    q.bug = bug.n; q.kind = kind; q.igm = m; q.igg = g;
    q.text = 'One blood sample, tested for ' + bug.n + '. IgM ' + tt(m) + ', IgG ' + tt(g) + '. ' +
      'How long ago did this person meet ' + bug.n + '?';
    q.todo = 'Choose how long ago.';
    q.options = opts(r, [
      { t: 'Within the last week or two', ok: kind === 'week',
        why: 'That is high IgM with IgG only starting to climb. IgM is the first class out and it goes again in 6 to 8 weeks.' },
      { t: 'About a month or two ago', ok: kind === 'month',
        why: 'That is IgM almost gone with IgG high: the IgM is running out and the IgG has reached its peak.' },
      { t: 'Years ago', ok: kind === 'years',
        why: 'That is no IgM at all and a steady, moderate IgG: the plateau that long-lived plasma cells hold.' },
      { t: 'It cannot be told from antibody at all', ok: false,
        why: 'It can, roughly. The two classes run on different clocks, and that is what dates the meeting.' }
    ]);
    q.hints = ['IgM is the class of a new response. Its half-life in blood is about 5 days and it is gone 6 to 8 weeks after the meeting.',
      'IgG comes later, peaks about two weeks in, and then settles to a plateau that lasts for years.'];
    q.solution = ['<b>IgM ' + (m > 0 ? tt(m) : 'none') + ':</b> ' + (m > 0 ? (kind === 'week' ? 'high, so the meeting is very recent.' : 'low, so the IgM is on its way out.') : 'none, so the meeting was not in the last couple of months.'),
      '<b>IgG ' + tt(g) + ':</b> ' + (kind === 'week' ? 'only starting, as IgG lags IgM by a few days.' : kind === 'month' ? 'at or near its peak.' : 'at the long plateau.'),
      '<b>So:</b> ' + ({ week: 'within the last week or two.', month: 'about a month or two ago.', years: 'years ago. Only the plateau is left, and it falls so slowly that it is still there.' })[kind]];
    return pickOk(q);
  }

  /* 3. paired samples: work out the fold change and say whether it counts */
  function genFourfold(r){
    var q = base('fourfold', 'immune-memory', '4', 'apply'), bug = r.pick(BUGS);
    var a = 10 * Math.pow(2, r.int(0, 5)), steps = r.pick([0, 1, 2, 3, 4, 5]), b = a * Math.pow(2, steps);
    q.bug = bug.n; q.a = a; q.b = b; q.key = b / a; q.steps = steps; q.unit = 'times';
    q.gap = r.pick([14, 17, 21, 28]);                      // the paired samples are at least two weeks apart
    q.text = 'Two blood samples taken ' + q.gap + ' days apart, tested for ' + bug.n + ' IgG. The first gives a titer of ' +
      tt(a) + ', the second ' + tt(b) + '. How many times higher is the second?';
    q.todo = 'Type how many times higher the second titer is.';
    q.hints = ['A titer is the last tube of a two-fold dilution series that still shows antibody, so each step up the ladder doubles it.',
      'Divide: ' + com(b) + ' \u00f7 ' + com(a) + '.'];
    q.solution = ['<b>Divide the two titers:</b> ' + com(b) + ' \u00f7 ' + com(a) + ' = ' + com(b / a) + ' times.',
      '<b>That is ' + steps + ' step' + (steps === 1 ? '' : 's') + ' up the two-fold ladder.</b> A rise of four times or more between paired samples is the line laboratories use for a real rise.',
      '<b>So:</b> ' + (b / a >= 4 ? 'this is a real rise, and antibody was being made between the two samples.' :
        'this is not a real rise. One step, or none, is within what the same sample can give twice, so it does not show a new response.')];
    return q;
  }

  /* 4. what a vaccine before the exposure would have done */
  function genVaccine(r){
    var q = base('vaccine', 'vaccines', '5', 'analyze'), bug = r.pick(BUGS), who = r.pick(WHO);
    var ask = r.pick(['curve', 'why', 'what', 'passive', 'booster', 'timing']);
    q.bug = bug.n; q.ask = ask; q.who = who;
    var list;
    if(ask === 'passive'){
      var days = r.pick([3, 5, 7, 10]);
      q.text = who + ' may have been exposed to ' + bug.n + ' ' + days + ' days ago and has never been vaccinated. They are given ready-made antibody against ' + bug.n + ' instead of a vaccine. What does that do, and what does it not do?';
      q.todo = 'Choose what the ready-made antibody does.';
      list = [{ t: 'It protects at once, and leaves no memory', ok: true },
        { t: 'It protects at once, and leaves memory for years', ok: false, why: 'Borrowed antibody leaves no memory cells. Memory comes only from this person\u2019s own lymphocytes being selected.' },
        { t: 'It protects only after a week, and leaves memory', ok: false, why: 'Ready-made antibody is already made, so it works as soon as it is in the blood. That is the point of it.' },
        { t: 'It does nothing, because antibody from someone else is destroyed at once', ok: false, why: 'Antibody from another person works in this one. Its IgG half-life is still about three weeks.' }];
      q.hints = ['Active immunity is built by your own lymphocytes. Passive immunity is borrowed.',
        'Ask two questions of anything given: does it start working at once, and does it leave memory?'];
      q.solution = ['<b>Borrowed, not built:</b> the antibody was made by someone else, so it is in the blood from the first hour.',
        '<b>No memory:</b> no lymphocyte of this person has been selected, so nothing is left behind once the antibody runs down.',
        '<b>So:</b> it covers the next weeks and nothing after that. A vaccine would be given as well, for later.'];
      q.options = opts(r, list); return pickOk(q);
    }
    if(ask === 'booster'){
      var yrs = r.pick([5, 8, 10, 12, 20]);
      q.text = who + ' was vaccinated against ' + bug.n + ' ' + yrs + ' years ago. Their antibody level has fallen a long way since. A booster dose is given. What happens over the next week?';
      q.todo = 'Choose what happens.';
      list = [{ t: 'Antibody climbs fast, because the memory cells are still there even though the antibody fell', ok: true },
        { t: 'Nothing, because the immunity has run out', ok: false, why: 'The antibody ran down, not the memory. Memory cells rest for years and answer at once.' },
        { t: 'A slow first response again, taking a week or more', ok: false, why: 'That would be true only if the memory cells were gone. They outlast the antibody by a long way.' },
        { t: 'Antibody falls further, because the dose uses it up', ok: false, why: 'A dose of antigen does bind some antibody, but the response that follows raises the level far above where it started.' }];
      q.hints = ['Separate two things that fade at different speeds: the antibody in the blood, and the memory cells.',
        'IgG in the blood has a half-life of about three weeks. Memory cells rest for years.'];
      q.solution = ['<b>What fell:</b> the antibody. IgG runs down with a half-life of about three weeks once the plasma cells making it are gone.',
        '<b>What stayed:</b> the memory cells, and the long-lived plasma cells that hold a plateau.',
        '<b>So:</b> the booster meets a body that is already primed, and gives a second response: days, not weeks, and far higher than the first.'];
      q.options = opts(r, list); return pickOk(q);
    }
    if(ask === 'timing'){
      var d = r.pick([1, 2, 3]);
      q.text = who + ' has never been vaccinated against ' + bug.n + ' and is vaccinated ' + d + ' day' + (d === 1 ? '' : 's') + ' before travelling into an outbreak of it. Why may this not protect them on the journey?';
      q.todo = 'Choose the reason.';
      list = [{ t: 'A first response needs about a week or more before antibody appears', ok: true },
        { t: 'A vaccine never works in an adult', ok: false, why: 'Adults make first responses. What they cannot do is make one instantly.' },
        { t: 'The vaccine has to be given twice before anything at all happens', ok: false, why: 'Some vaccines need more than one dose, but even one dose gives a first response. The problem here is the clock.' },
        { t: 'Travelling stops the response from starting', ok: false, why: 'Nothing about travelling stops a response. The problem is that it is not finished yet.' }];
      q.hints = ['A first meeting takes days: a few cells have to be found, switched on and divided many times.',
        'IgG is detectable about 7 to 10 days after a first meeting, and peaks about two weeks in.'];
      q.solution = ['<b>Count the days:</b> the few cells that fit have to be selected, helped and divided before any antibody is poured out.',
        '<b>What that means:</b> antibody shows about a week in and peaks about two weeks in.',
        '<b>So:</b> a vaccine given ' + d + ' day' + (d === 1 ? '' : 's') + ' before is not yet a second meeting. Ready-made antibody is what works at once, and it leaves no memory.'];
      q.options = opts(r, list); return pickOk(q);
    }
    if(ask === 'curve'){
      q.text = who + ' meets ' + bug.n + ' for the first time and is ill for several days. Suppose they had been vaccinated against ' + bug.n + ' ' + r.pick(['two', 'three', 'five', 'eight']) + ' years earlier. What would the antibody curve of this meeting have looked like instead?';
      list = [{ t: 'Antibody rising within a day or two, mostly IgG, to a much higher peak', ok: true },
        { t: 'The same curve, because the vaccine only works against the vaccine itself', ok: false, why: 'A vaccine carries the antigen, so the memory cells it leaves fit the real microbe.' },
        { t: 'A flat line, because the vaccine would have blocked the microbe from entering', ok: false, why: 'A vaccine does not keep a microbe out of the body. It makes the answer to it fast enough to matter.' },
        { t: 'A slower, smaller rise, because the vaccine uses the memory up', ok: false, why: 'Memory is not used up. A second meeting leaves more memory cells than the first did.' }];
    } else if(ask === 'why'){
      q.text = 'A vaccine against ' + bug.n + ' is given to ' + lc(who) + ' who has never met it. Why does the real microbe, met ' + r.pick(['a year', 'two years', 'four years', 'ten years']) + ' later, cause less illness?';
      list = [{ t: 'The memory cells are already there, so antibody climbs before the microbe can build up', ok: true },
        { t: 'The vaccine leaves antibody in the blood that never runs out', ok: false, why: 'Antibody does run down. What lasts is the memory cells, and the long-lived plasma cells that hold a plateau.' },
        { t: 'The vaccine makes the microbe weaker', ok: false, why: 'The vaccine changes the person, not the microbe.' },
        { t: 'The vaccine kills the microbe on contact at the skin', ok: false, why: 'Antibody acts inside the body, not as a barrier at the skin.' }];
    } else {
      q.text = 'What does a vaccine against ' + bug.n + ' leave behind in ' + lc(who) + ' who has never met it?';
      list = [{ t: 'Memory cells and a level of antibody, built by their own lymphocytes', ok: true },
        { t: 'Ready-made antibody from someone else, and no memory', ok: false, why: 'That is passive immunity, such as an antitoxin. It works at once and leaves no memory.' },
        { t: 'A live copy of the microbe that stays for life', ok: false, why: 'Even a live attenuated vaccine is cleared. What stays is memory.' },
        { t: 'Nothing until the real microbe arrives', ok: false, why: 'The response to the vaccine is a real primary response: it makes antibody and memory at the time.' }];
    }
    q.options = opts(r, list);
    q.todo = 'Choose one answer.';
    q.hints = ['A vaccine makes the first meeting a safe one. The real microbe is then the second meeting.',
      'A second meeting starts in 1 to 3 days instead of a week or more, and climbs 10 to 100 times higher.'];
    q.solution = ['<b>The vaccine is the first meeting:</b> lymphocytes are selected, divide, and leave memory cells.',
      '<b>The microbe is then the second:</b> antibody climbs within a day or two, mostly IgG, far higher than a first response.',
      '<b>So:</b> the microbe is held down before it can build up. This is a model of antibody levels, not advice about any vaccine.'];
    return pickOk(q);
  }

  /* 5. read two drawn curves: when did the second meeting come, how many times higher, which class */
  function genReadCurve(r){
    var q = base('readcurve', 'immune-memory', '2', 'apply');
    var first = 0, second = r.pick([60, 70, 80, 90, 100, 110, 120, 130, 140, 150]), ask = r.pick(['day', 'fold', 'class', 'lag']);
    var ru = run({ T: 220, first: first, second: second, match: 1 });
    var p1 = peak(ru, 'Gg', 0, second - 1), p2 = peak(ru, 'Gg', second, 220);
    var rise = firstDay(ru, 'Gg', ru.Gg[idx(ru, second)] * 4, second);
    q.second = second; q.ask = ask;
    q.p1 = p1; q.p2 = p2; q.riseDay = rise == null ? null : Math.round((rise - second) * 10) / 10;
    var foldV = p1.v > 0 ? p2.v / p1.v : 0;
    if(ask === 'day'){
      q.text = 'The picture shows one person meeting the same antigen twice, the first time on day 0. On about which day did the second meeting happen?';
      q.todo = 'Type the day of the second meeting.';
      q.key = second; q.unit = 'days'; q.tol = 0.12;
      q.hints = ['The second meeting is where the IgG line turns sharply upward after sitting flat.',
        'Read the day off the bottom axis, under the foot of the steep climb.'];
      q.solution = ['<b>Find the turn:</b> the IgG line sits at its plateau, then turns up sharply.',
        '<b>Read the axis under it:</b> day ' + num(second, 0) + '.',
        '<b>Why it is sharp:</b> memory cells are already there, so there is almost no lag to wait through.'];
      return q;
    }
    if(ask === 'fold'){
      q.text = 'The picture shows the same antigen met on day 0 and again on day ' + num(second, 0) + '. The first IgG peak is about ' + tt(titer(p1.v)) + ' and the second about ' + tt(titer(p2.v)) + '. How many times higher is the second peak?';
      q.todo = 'Type how many times higher the second peak is.';
      q.key = titer(p2.v) / titer(p1.v); q.unit = 'times'; q.tol = 0.1;
      q.hints = ['Divide the second peak by the first. The scale is a ladder of doublings, so each rung is two times.',
        com(titer(p2.v)) + ' \u00f7 ' + com(titer(p1.v)) + '.'];
      q.solution = ['<b>Divide:</b> ' + com(titer(p2.v)) + ' \u00f7 ' + com(titer(p1.v)) + ' = ' + com(q.key) + ' times.',
        '<b>Check it against what is expected:</b> a second response usually peaks 10 to 100 times higher than the first.',
        '<b>Why:</b> the clone starts from many memory cells instead of the few hundred that fit at the beginning.'];
      return q;
    }
    if(ask === 'lag'){
      q.text = 'In the picture, the first meeting is on day 0 and the second on day ' + num(second, 0) + '. The first time, IgG took more than a week to appear. How long does the IgG take to rise fourfold after the second meeting?';
      q.todo = 'Choose how long.';
      q.options = opts(r, [
        { t: 'Within about a week', ok: true },
        { t: 'About the same as the first time, 2 to 3 weeks', ok: false, why: 'The whole point of memory is that the second response does not wait that long.' },
        { t: 'Several months', ok: false, why: 'That is slower than even a first response.' },
        { t: 'Instantly, on the same day', ok: false, why: 'Even memory cells have to be woken, divide and secrete. That takes a day or more.' }
      ]);
      q.hints = ['Find the second meeting on the axis, then count the days until the IgG line has climbed two rungs of the ladder.',
        'A fourfold rise by day 7 is the usual test of a repeat response.'];
      q.solution = ['<b>Find the second meeting:</b> day ' + num(second, 0) + '.',
        '<b>Count up two rungs:</b> the line passes four times its starting level about ' + dayWord(q.riseDay == null ? 7 : q.riseDay) + ' later.',
        '<b>Why:</b> memory cells need no selecting and no class switching. They are already there and already making IgG.'];
      return pickOk(q);
    }
    q.text = 'The picture shows the same antigen met on day 0 and again on day ' + num(second, 0) + '. Which class carries most of the antibody after the second meeting?';
    q.todo = 'Choose the class.';
    q.options = opts(r, [
      { t: 'IgG', ok: true },
      { t: 'IgM', ok: false, why: 'IgM leads the first response. By the second meeting the clone has already switched class.' },
      { t: 'IgE', ok: false, why: 'IgE sits on mast cells and acts against worms and in allergy. It is not the class of a memory response.' },
      { t: 'IgD', ok: false, why: 'IgD works as a receptor on the surface of B cells. Little of it is free in blood.' }
    ]);
    q.hints = ['The first response leads with IgM and switches later. Ask what the memory cells have already done.',
      'Memory cells carry a constant region that was already swapped during the first response.'];
    q.solution = ['<b>First meeting:</b> IgM first, then IgG as the clone switches class.',
      '<b>What is left:</b> memory cells that have already switched.',
      '<b>Second meeting:</b> they make IgG from the start, so the second response is mostly IgG, and the IgM barely moves.'];
    return pickOk(q);
  }

  /* 6. a strain that shares only some epitopes */
  function genNewStrain(r){
    var q = base('newstrain', 'antigens-lymphocytes', '5', 'analyze');
    var share = r.pick(['none', 'some', 'all']), bug = r.pick(BUGS), ask = r.pick(['curve', 'curve', 'remade', 'epitope']);
    q.share = share; q.bug = bug.n; q.ask = ask;
    if(ask === 'remade'){
      var yrs = r.pick([1, 2, 3, 5]);
      q.text = 'A vaccine against ' + bug.n + ' is given once and holds for life. A vaccine against influenza has to be made again every ' + (yrs === 1 ? 'year' : yrs + ' years') + ' for some people. What is the difference?';
      q.todo = 'Choose the difference.';
      q.options = opts(r, [
        { t: 'The patches that antibody binds change in influenza, so old memory fits the new strain less well', ok: true },
        { t: 'Influenza memory cells die within a year', ok: false, why: 'Memory against a given influenza strain lasts. The strain is what changes, not the memory.' },
        { t: 'Influenza antibody has a much shorter half-life than other antibody', ok: false, why: 'IgG is IgG: about three weeks, whatever it binds.' },
        { t: 'Influenza is a bacterium, so antibody works differently on it', ok: false, why: 'Influenza is a virus, and antibody works on it the same way. What changes is its surface.' }
      ]);
      q.hints = ['A receptor and an antibody bind one small patch, an epitope, not the whole microbe.',
        'Ask what memory is made of, and whether the new strain still carries the patch that memory fits.'];
      q.solution = ['<b>Memory is made against patches:</b> every memory cell binds one epitope.',
        '<b>Influenza changes its surface:</b> the patches that the old antibodies bind are altered, so less of the old memory fits.',
        '<b>So:</b> the vaccine is remade to carry the patches that are about now. A microbe whose surface stays the same needs no remaking.'];
      return pickOk(q);
    }
    if(ask === 'epitope'){
      var n = r.pick([4, 5, 6, 8, 10]), keep = r.int(1, n - 1);
      q.n = n; q.keep = keep; q.key = keep / n; q.tol = 0.05; q.unit = '';
      q.text = 'Someone met ' + bug.n + ' years ago, and their memory cells are spread evenly over the ' + n + ' patches on its surface that antibody binds. A new strain still carries ' + keep + ' of those ' + n + ' patches. What share of their memory cells can answer this strain at once? Give it as a decimal.';
      q.todo = 'Type the share as a decimal, for example 0.25.';
      q.hints = ['Only a memory cell whose receptor fits a patch that is still there can bind this strain.',
        keep + ' patches out of ' + n + '.'];
      q.solution = ['<b>Count what still fits:</b> ' + keep + ' of the ' + n + ' patches are still on the new strain.',
        '<b>Divide:</b> ' + keep + ' \u00f7 ' + n + ' = ' + num(keep / n, 3) + '.',
        '<b>What that does to the curve:</b> about ' + num(keep / n * 100, 0) + '% of the memory answers at once, so the response is faster than a first meeting and smaller than a full repeat. For the other patches the body starts from naive cells again.'];
      return q;
    }
    var wording = { none: 'shares none of the patches that the old antibodies bind', some: 'shares about half of the patches that the old antibodies bind', all: 'is the same strain again' };
    q.text = 'Someone met ' + bug.n + ' years ago. A strain arrives that ' + wording[share] + '. What happens to the antibody level this time?';
    q.todo = 'Choose what the curve does.';
    q.options = opts(r, [
      { t: 'It climbs fast and very high, as a second meeting does', ok: share === 'all',
        why: 'That needs the memory cells to fit. Memory only helps for the patches it already binds.' },
      { t: 'Part of the memory fits, so it climbs faster than a first meeting but not as high as a repeat', ok: share === 'some',
        why: 'That is what a half-matching strain gives. Here the match is different.' },
      { t: 'It behaves like a first meeting: slow, and mostly IgM', ok: share === 'none',
        why: 'That is what happens when nothing matches. Here some of it does.' },
      { t: 'No antibody is made at all, because the old memory blocks the new response', ok: false,
        why: 'Old memory does not block a new response. Naive cells that fit the new patches are selected as they always are.' }
    ]);
    q.hints = ['A receptor binds one small patch of a molecule, an epitope, not the whole microbe.',
      'Memory cells answer only the patches they already bind. For the rest, the body starts from naive cells again.'];
    q.solution = ['<b>What memory can do:</b> only the memory cells whose receptor fits a patch on this strain can answer fast.',
      '<b>' + ({ none: 'Nothing fits:', some: 'About half fits:', all: 'Everything fits:' })[share] + '</b> ' +
        ({ none: 'the body starts from naive cells again, so this is a first meeting all over again, with its week of waiting and its IgM.',
          some: 'the cells that fit the shared patches answer fast, and naive cells have to be found for the rest. The curve lands between the two.',
          all: 'every memory cell fits, so this is a full second response: days, not weeks, and 10 to 100 times higher.' })[share],
      '<b>Why it matters:</b> this is why some vaccines are made again for a changed strain, while others are given once and hold.'];
    return pickOk(q);
  }

  /* 7. which class, and why */
  var CLASSES = [
    { ask: 'The first antibody to appear in a brand new infection', ok: 'IgM', why: 'IgM is the class a B cell makes before it switches, so it leads a first response.' },
    { ask: 'Most of the antibody in blood, and the class of a second response', ok: 'IgG', why: 'IgG is about three quarters of the antibody in blood and the class memory cells have already switched to.' },
    { ask: 'The class that crosses the placenta to a baby', ok: 'IgG', why: 'IgG crosses the placenta. IgA comes in milk.' },
    { ask: 'The class in tears, saliva, milk and the lining of the gut', ok: 'IgA', why: 'IgA is the class of wet surfaces: it stops microbes from attaching there.' },
    { ask: 'The class with ten binding sites, which clumps microbes well', ok: 'IgM', why: 'Secreted IgM is five units joined together, so it has ten binding sites.' },
    { ask: 'The class bound to mast cells, which acts against worms and causes common allergies', ok: 'IgE', why: 'IgE sits on mast cells. Very little of it is free in blood.' },
    { ask: 'The class that works as a receptor on the surface of a B cell', ok: 'IgD', why: 'IgD sits on the B cell surface as a receptor. Little of it is free.' },
    { ask: 'The class with the longest stay in blood, about three weeks', ok: 'IgG', why: 'IgG has a serum half-life of about 21 days. IgM lasts about 5 days and IgA about 6.' },
    { ask: 'The class a baby receives in its mother\u2019s milk', ok: 'IgA', why: 'IgA comes in milk and protects the lining of the gut.' },
    { ask: 'The class a newborn has in its blood before it has made any of its own', ok: 'IgG', why: 'The IgG in a newborn\u2019s blood came across the placenta from the mother.' },
    { ask: 'The class that is five units joined together when it is secreted', ok: 'IgM', why: 'Secreted IgM is a pentamer: five Y units joined, so ten binding sites.' },
    { ask: 'The class secreted as two joined units at a wet surface', ok: 'IgA', why: 'Secreted IgA is two units joined, so four binding sites.' },
    { ask: 'The class that memory cells have already switched to, so a second response leads with it', ok: 'IgG', why: 'Class switching happens during the first response, so the memory cells left behind already make IgG.' },
    { ask: 'The class that is high in a brand new infection and gone again 6 to 8 weeks later', ok: 'IgM', why: 'IgM has a short half-life in blood, about 5 days, and its plasma cells are short-lived.' },
    { ask: 'The class whose level in blood dates a meeting as recent rather than old', ok: 'IgM', why: 'IgM is the class of a response that has just started, so finding it says the meeting is recent.' },
    { ask: 'The class that sets off complement most strongly on a surface', ok: 'IgM', why: 'Ten stems close together on one surface start the complement cascade strongly.' },
    { ask: 'The class an antivenom or an antitoxin is mostly made of', ok: 'IgG', why: 'Ready-made antibody given as medicine is IgG, which lasts about three weeks in the blood.' },
    { ask: 'The class that stops microbes from attaching to the lining of the gut', ok: 'IgA', why: 'IgA guards wet surfaces, which is where most microbes try to attach.' },
    { ask: 'The class bound to mast cells in the skin and airway', ok: 'IgE', why: 'IgE sits on mast cells and is the class behind common allergies.' }
  ];
  var CWHY = { IgM: 'IgM leads a first response and has ten binding sites, but it is short-lived and does not cross the placenta.',
    IgG: 'IgG is most of the antibody in blood, lasts about three weeks, crosses the placenta, and is the class of a second response.',
    IgA: 'IgA guards wet surfaces: tears, saliva, milk, mucus and the gut.',
    IgE: 'IgE sits on mast cells and acts against worms and in allergy.',
    IgD: 'IgD works as a receptor on the B cell surface.' };
  function genClass(r){
    var q = base('class', 'antibodies', '2', 'recall'), c = r.pick(CLASSES);
    q.ask = c.ask; q.cls = c.ok;
    var frame = r.pick(['which', 'name', 'lab']);
    q.text = frame === 'which' ? c.ask + '. Which class is it?'
      : frame === 'name' ? 'Name the antibody class: ' + lc(c.ask) + '.'
      : 'A laboratory is asked for ' + lc(c.ask) + '. Which class should it measure?';
    q.todo = 'Choose the class.';
    var wrong = shuffle(r, ['IgM', 'IgG', 'IgA', 'IgE', 'IgD'].filter(function(x){ return x !== c.ok; })).slice(0, 3);
    q.options = opts(r, [{ t: c.ok, ok: true }].concat(wrong.map(function(x){ return { t: x, ok: false, why: CWHY[x] }; })));
    q.hints = ['The five classes differ in their constant region, which is the stem, not the tips. The stem decides where the antibody goes and who grips it.',
      c.why.split('.')[0] + '.'];
    q.solution = ['<b>The question is about the stem:</b> the constant region is what tells the classes apart.',
      '<b>' + c.ok + ':</b> ' + c.why,
      '<b>Keep apart:</b> ' + CWHY[c.ok === 'IgG' ? 'IgM' : 'IgG']];
    return pickOk(q);
  }

  /* 8. clonal expansion: from the few cells that fit to a clone */
  function genClone(r){
    var q = base('clone', 'antigens-lymphocytes', '4', 'apply');
    var ask = r.pick(['cells', 'start', 'rounds']);
    var n0 = r.pick([20, 40, 50, 80, 100, 200, 250, 400, 500]), hours = r.pick([8, 12, 24]), days = r.pick([3, 4, 5, 6]);
    var rounds = Math.round(days * 24 / hours), end = n0 * Math.pow(2, rounds);
    q.n0 = n0; q.hours = hours; q.days = days; q.rounds = rounds; q.end = end; q.ask = ask; q.tol = 0.06;
    if(ask === 'cells'){
      q.key = end; q.unit = 'cells';
      q.text = 'An antigen arrives and ' + com(n0) + ' B cells in the body fit it. Each selected cell divides every ' + hours + ' hours and none die. How many cells of that clone are there after ' + days + ' days?';
      q.todo = 'Type the number of cells. A power of two or of ten is fine.';
      q.hints = ['Count the rounds of division first: ' + days + ' days is ' + (days * 24) + ' hours, and each round takes ' + hours + '.',
        com(n0) + ' \u00d7 2 to the power of ' + rounds + '.'];
      q.solution = ['<b>Rounds:</b> ' + (days * 24) + ' \u00f7 ' + hours + ' = ' + rounds + ' rounds of division.',
        '<b>Multiply:</b> ' + com(n0) + ' \u00d7 2<sup>' + rounds + '</sup> = ' + com(end) + ' cells.',
        '<b>Read it:</b> the start is the bottleneck. The antigen did not make these receptors. It picked the cells that already had them, and they divided.'];
      return q;
    }
    if(ask === 'start'){
      q.key = n0; q.unit = 'cells';
      q.text = 'After ' + days + ' days of dividing every ' + hours + ' hours, a clone holds ' + com(end) + ' cells. None died. How many cells did the antigen select at the start?';
      q.todo = 'Type how many cells were selected at the start.';
      q.hints = ['Work out the rounds of division first, then divide instead of multiplying.',
        com(end) + ' \u00f7 2 to the power of ' + rounds + '.'];
      q.solution = ['<b>Rounds:</b> ' + (days * 24) + ' \u00f7 ' + hours + ' = ' + rounds + '.',
        '<b>Divide:</b> ' + com(end) + ' \u00f7 2<sup>' + rounds + '</sup> = ' + com(n0) + ' cells.',
        '<b>Why it is so few:</b> each B cell builds its receptor partly at random, so only a handful in the whole body fit any one new patch.'];
      return q;
    }
    q.key = rounds; q.unit = 'rounds';
    q.text = com(n0) + ' selected B cells grow into a clone of ' + com(end) + ' cells, with none dying. How many rounds of division is that?';
    q.todo = 'Type the number of rounds of division.';
    q.hints = ['Each round doubles the number. Ask how many doublings take ' + com(n0) + ' to ' + com(end) + '.',
      com(end) + ' \u00f7 ' + com(n0) + ' = ' + com(end / n0) + ', and ' + com(end / n0) + ' is 2 to the power of what?'];
    q.solution = ['<b>Divide:</b> ' + com(end) + ' \u00f7 ' + com(n0) + ' = ' + com(end / n0) + ' times as many.',
      '<b>Count the doublings:</b> ' + com(end / n0) + ' = 2<sup>' + rounds + '</sup>, so ' + rounds + ' rounds.',
      '<b>In days:</b> at one round every ' + hours + ' hours that is ' + days + ' days, which is why a first response takes about a week to show.'];
    return q;
  }

  var GEN = { firstrepeat: genFirstRepeat, howlong: genHowLong, fourfold: genFourfold, vaccine: genVaccine,
    readcurve: genReadCurve, newstrain: genNewStrain, class: genClass, clone: genClone };
  function generate(r, type){ return GEN[type](r); }

  /* answer: an option id, or { v, unit } for the typed ones */
  function grade(p, a){
    if(p.options){
      if(a == null) return { blank: true, why: ['Choose one answer.'] };
      var o = p.options.filter(function(x){ return x.id === a; })[0];
      return { ok: !!(o && o.ok), why: [o && o.why ? o.why : 'Not that one.'] };
    }
    if(!a || a.v == null || !isFinite(a.v)) return { blank: true, why: ['Type a number. A power of ten such as 1e5, or 2^10, is fine.'] };
    var v = a.v, key = p.key, tol = p.tol == null ? 0.06 : p.tol;
    if(key > 0 && Math.abs(Math.log10(Math.max(v, 1e-300) / key)) < tol / 2.3) return { ok: true, why: [] };
    if(key > 0 && Math.abs(v / key - 1) < tol) return { ok: true, why: [] };
    if(p.type === 'fourfold'){
      if(Math.abs(v - (p.b - p.a)) < 1e-6) return { ok: false, why: ['That is the difference between the two titers. A fold change is a division, not a subtraction.'] };
      return { ok: false, why: ['Not yet. Divide the second titer by the first.'] };
    }
    if(p.type === 'clone'){
      if(p.ask === 'cells' && Math.abs(v / (p.n0 * p.rounds) - 1) < 0.02) return { ok: false, why: ['That multiplies by the number of rounds. Each round doubles, so it is 2 to the power of the rounds.'] };
      if(p.ask !== 'rounds' && Math.abs(v - p.rounds) < 1e-9) return { ok: false, why: ['That is the number of rounds of division, not the number of cells.'] };
      return { ok: false, why: ['Not yet. Count the rounds of division, then double once for each round.'] };
    }
    if(p.type === 'readcurve' && p.ask === 'day') return { ok: false, why: ['Not yet. Read the day on the bottom axis under the foot of the steep climb.'] };
    return { ok: false, why: ['Not yet. Check the two numbers you are comparing.'] };
  }

  M.antibodyLab = { P: P, DT: DT, DEF: DEF, run: run, der: der, at: at, idx: idx, titer: titer, fold: fold,
    peak: peak, firstDay: firstDay, illDays: illDays, exposuresOf: exposuresOf,
    num: num, tt: tt, com: com, dayWord: dayWord, TYPES: TYPES, generate: generate, grade: grade };
})(typeof window !== 'undefined' ? window : globalThis);
