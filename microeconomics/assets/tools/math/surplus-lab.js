/* Surplus and Policy Lab model: ApMicroMath.surplusLab (docs/apmicro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T3, docs/apmicro-briefs/t3.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmicro-tool-checks/surplus-lab.mjs) and the
   test (scripts/test/apmicro-tool-surplus-lab.test.mjs) run exactly this code.

   The market is ApMicroGraph's sd-micro graph: D and S straight, slope -1 and
   +1 in graph units (0-10 on both axes), D and S moved by whole steps with
   `start` (0, -1 or -2, so demand meets the price axis inside the box and
   supply starts at a price of zero or more). A market adds a scale: kP
   dollars per graph unit of price, kQ units per graph unit of quantity. So
   every dollar value is a graph point times its scale, and every area is
   ApMicroCalc's (consumerSurplus, producerSurplus, taxRevenue, subsidyCost,
   tariffRevenue, dwl, trapezoid, triangle) on those dollars: the area the
   picture shades and the number agree (the test multiplies each region's
   polygon area from ApMicroGraph.areas by kP x kQ and gets the same value).

     POLICIES                    none, ceiling, floor, tax, subsidy, world, tariff
     market(m)                   { choke, floor, slope, qe, pe } in dollars and units
     spec(m, pol)                the sd-micro spec (pol in dollars: { type, at?, amount? })
     values(m, pol)              every area and quantity in dollars and units
     partition(spec)             cell -> the area it is colored as (cs, ps, rev, gain, dwl)
     incidence(o)                a tax on a linear market Qd = a - bP, Qs = c + dP
     generate(r, ctx, type)      a drill problem for ApMicroTools.drill; types
                                 surplus, control, tax, incidence, subsidy, trade, tariff
                                 (trade deals exports about 2 in 5 times and tariff an import quota
                                 about 2 in 5 times: p.variant 'exports' or 'quota')

   A graph step is ApMicroTools.drill's "graph" kind with a shade task: drill()
   grades it with ApMicroGrade.graph (exact cells, the slip named) and records
   it as "surplus-lab:<context>:<step>". */
(function(root){
  'use strict';
  var M = root.ApMicroMath;
  if(!M) return;
  function G(){ return root.ApMicroGraph; }
  function C(){ return root.ApMicroCalc; }
  var R6 = function(v){ return Math.round(v * 1e6) / 1e6; };

  /* ------------------------------------------------------------ market */
  var POLICIES = ['none', 'ceiling', 'floor', 'tax', 'subsidy', 'world', 'tariff'];
  function start(m){ var s = {}; if(m.sD) s.D = m.sD; if(m.sS) s.S = m.sS; return s; }
  // pol in dollars -> the engine's policy in graph units
  function spec(m, pol){
    var sp = { kind: 'sd-micro' }, st = start(m);
    if(Object.keys(st).length) sp.start = st;
    if(pol && pol.type && pol.type !== 'none'){
      var P = { type: pol.type };
      if(pol.at != null) P.at = R6(pol.at / m.kP);
      if(pol.amount != null) P.amount = R6(pol.amount / m.kP);
      sp.policy = P;
    }
    return sp;
  }
  // A drawable policy graph (the engine's checker, with a task so it reads the policy rules).
  function bad(sp){ return G().check(Object.assign({}, sp, { do: ['label'] })).length > 0; }
  function curvesOf(m){ var cs = G().curves(spec(m), {}); return { D: G().find(cs, 'D'), S: G().find(cs, 'S') }; }
  function market(m){
    var c = curvesOf(m), e = G().eq(spec(m), {});
    return { choke: R6(G().y(c.D, 0) * m.kP), floor: R6(G().y(c.S, 0) * m.kP), slope: m.kP / m.kQ, qe: R6(e[0] * m.kQ), pe: R6(e[1] * m.kP), eqG: e };
  }
  // dollars <-> graph
  function qAtD(m, p){ return R6(G().xAt(curvesOf(m).D, p / m.kP) * m.kQ); }
  function qAtS(m, p){ return R6(G().xAt(curvesOf(m).S, p / m.kP) * m.kQ); }
  function pD(m, q){ return R6(G().y(curvesOf(m).D, q / m.kQ) * m.kP); }
  function pS(m, q){ return R6(G().y(curvesOf(m).S, q / m.kQ) * m.kP); }
  function ev(fn, args){ return C().evaluate({ fn: fn, args: args }); }

  /* Every value a policy produces, each from its ApMicroCalc recipe. */
  function values(m, pol){
    var k = market(m), t = (pol && pol.type) || 'none', v = { type: t, choke: k.choke, floor: k.floor, qe: k.qe, pe: k.pe };
    v.cs0 = ev('consumerSurplus', [k.qe, k.choke, k.pe]); v.ps0 = ev('producerSurplus', [k.qe, k.pe, k.floor]); v.ts0 = ev('add', [v.cs0, v.ps0]);
    v.rev = 0; v.dwl = 0; v.gain = 0;
    if(t === 'none'){ v.q = k.qe; v.cs = v.cs0; v.ps = v.ps0; }
    else if(t === 'ceiling'){
      var pc = pol.at, qs = qAtS(m, pc), qd = qAtD(m, pc), pt = pD(m, qs);
      v.at = pc; v.qs = qs; v.qd = qd; v.q = qs; v.pdem = pt;
      v.shortage = ev('shortage', [qd, qs]);
      v.cs = ev('trapezoid', [ev('sub', [k.choke, pc]), ev('sub', [pt, pc]), qs]);
      v.ps = ev('producerSurplus', [qs, pc, k.floor]);
      v.dwl = ev('dwl', [ev('sub', [k.qe, qs]), ev('sub', [pt, pc])]);
      v.transfer = ev('rectangle', [qs, ev('sub', [k.pe, pc])]);
    } else if(t === 'floor'){
      var pf = pol.at, qd2 = qAtD(m, pf), qs2 = qAtS(m, pf), psup = pS(m, qd2);
      v.at = pf; v.qs = qs2; v.qd = qd2; v.q = qd2; v.psup = psup;
      v.surplusQty = ev('surplusQty', [qs2, qd2]);
      v.cs = ev('consumerSurplus', [qd2, k.choke, pf]);
      // PS under the floor: a trapezoid with parallel sides (Pf - floor) at Q = 0 and (Pf - S(Qd)) at Qd.
      v.ps = ev('trapezoid', [ev('sub', [pf, k.floor]), ev('sub', [pf, psup]), qd2]);
      v.dwl = ev('dwl', [ev('sub', [k.qe, qd2]), ev('sub', [pf, psup])]);
      v.transfer = ev('rectangle', [qd2, ev('sub', [pf, k.pe])]);
    } else if(t === 'tax'){
      var tx = pol.amount, qt = R6((G().eq(spec(m), { S: -tx / m.kP }) || [0])[0] * m.kQ), pb = pD(m, qt), ps = R6(pb - tx);
      v.amount = tx; v.q = qt; v.pb = pb; v.psell = ps;
      v.cs = ev('consumerSurplus', [qt, k.choke, pb]);
      v.ps = ev('producerSurplus', [qt, ps, k.floor]);
      v.rev = ev('taxRevenue', [tx, qt]);
      v.dwl = ev('dwl', [ev('sub', [k.qe, qt]), tx]);
      // The Explore animation grows the tax from 0: no split to report until there is a tax.
      if(tx > 1e-9){ var inc = C().incidence(k.pe, pb, ps); v.buyers = R6(inc.buyers); v.sellers = R6(inc.sellers); } else { v.buyers = 0; v.sellers = 0; }
    } else if(t === 'subsidy'){
      var sb = pol.amount, q2 = R6((G().eq(spec(m), { S: sb / m.kP }) || [0])[0] * m.kQ), pbu = pD(m, q2), pse = R6(pbu + sb);
      v.amount = sb; v.q = q2; v.pb = pbu; v.psell = pse;
      v.cs = ev('consumerSurplus', [q2, k.choke, pbu]);
      v.ps = ev('producerSurplus', [q2, pse, k.floor]);
      v.rev = ev('subsidyCost', [sb, q2]);
      v.dwl = ev('dwl', [ev('sub', [q2, k.qe]), sb]);
    } else if(t === 'world'){
      var pw = pol.at, wd = qAtD(m, pw), ws = qAtS(m, pw);
      v.at = pw; v.qd = wd; v.qs = ws; v.q = wd;
      v.cs = ev('consumerSurplus', [wd, k.choke, pw]);
      v.ps = ev('producerSurplus', [ws, pw, k.floor]);
      if(pw < k.pe){ v.imports = ev('imports', [wd, ws]); v.gain = ev('triangle', [v.imports, ev('sub', [k.pe, pw])]); }
      else { v.exports = ev('exports', [ws, wd]); v.gain = ev('triangle', [v.exports, ev('sub', [pw, k.pe])]); }
    } else if(t === 'tariff'){
      var w = pol.at, tf = pol.amount, pt2 = R6(w + tf), d1 = qAtD(m, w), s1 = qAtS(m, w), d2 = qAtD(m, pt2), s2 = qAtS(m, pt2);
      v.at = w; v.amount = tf; v.pt = pt2; v.qd1 = d1; v.qs1 = s1; v.qd2 = d2; v.qs2 = s2; v.q = d2;
      v.imports1 = ev('imports', [d1, s1]); v.imports = ev('imports', [d2, s2]);
      v.cs = ev('consumerSurplus', [d2, k.choke, pt2]);
      v.ps = ev('producerSurplus', [s2, pt2, k.floor]);
      v.rev = ev('tariffRevenue', [tf, v.imports]);
      v.dwlS = ev('dwl', [ev('sub', [s2, s1]), tf]); v.dwlD = ev('dwl', [ev('sub', [d1, d2]), tf]);
      v.dwl = ev('add', [v.dwlS, v.dwlD]);
    }
    // Total surplus: buyers and sellers, plus revenue the government collects, minus what a subsidy costs it.
    v.ts = ev('add', [v.cs, v.ps, t === 'tax' || t === 'tariff' ? v.rev : 0, t === 'subsidy' ? -v.rev : 0]);
    return v;
  }

  /* The color of each cell in the "all areas" view: the first of these
     regions that holds it (a subsidy's cost overlaps CS and PS, so it is
     drawn as its own outline, not a fill). */
  var ORDER = ['dwl', 'tax-revenue', 'tariff-revenue', 'gain', 'cs', 'ps'];
  var CLASS = { dwl: 'dwl', 'tax-revenue': 'rev', 'tariff-revenue': 'rev', 'subsidy-cost': 'rev', gain: 'gain', cs: 'cs', ps: 'ps' };
  function partition(sp){
    var R = G().areas(sp).regions, out = {};
    G().areas(sp).cells.forEach(function(c){
      for(var i = 0; i < ORDER.length; i++) if((R[ORDER[i]] || []).indexOf(c.id) > -1){ out[c.id] = CLASS[ORDER[i]]; return; }
    });
    return out;
  }

  /* ------------------------------------------------------ incidence */
  /* A per-unit tax t on sellers in Qd = a - bP, Qs = c + dP (ApMicroCalc
     linearMarket before and after: with the tax Qs = c + d(P - t)). */
  function incidence(o){
    var before = C().linearMarket(o.a, o.b, o.c, o.d), after = C().linearMarket(o.a, o.b, o.c - o.d * o.t, o.d);
    var pb = R6(after.p), ps = R6(after.p - o.t), inc = C().incidence(R6(before.p), pb, ps);
    return { p0: R6(before.p), q0: R6(before.q), pb: pb, ps: ps, q1: R6(after.q), buyers: R6(inc.buyers), sellers: R6(inc.sellers), buyerShare: R6(inc.buyerShare), ed: R6(o.b * before.p / before.q), es: R6(o.d * before.p / before.q) };
  }

  /* ------------------------------------------------------ text helpers */
  function money(x){ var r = M.round(x, 2), s = Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(2); return (r < 0 ? '−' : '') + '$' + s.replace('-', '').replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function units(x){ var r = M.round(x, 2); return String(Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : r).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sub(a, s){ return a + '<sub>' + s + '</sub>'; }

  /* ------------------------------------------------------ steps */
  function numStep(key, label, answer, mistakes, practice, o){
    o = o || {};
    var s = { key: key, kind: 'num', label: label, cell: M.cell(answer, 1e-4, mistakes, 0.006), unit: o.unit || '', d: o.d != null ? o.d : (Math.abs(answer - Math.round(answer)) < 1e-9 ? 0 : 2), practice: practice, level: o.level || 'apply' };
    if(o.hint) s.hint = o.hint;
    return s;
  }
  function choice(key, label, options, correct, why, practice){ return { key: key, kind: 'choice', label: label, options: options, correct: correct, why: why, practice: practice, level: 'apply' }; }
  function shadeStep(key, label, sp, region, practice, okWhy, slips){
    var g = JSON.parse(JSON.stringify(sp));
    g.do = ['shade']; g.key = { shade: region }; g.letters = true;
    if(slips && Object.keys(slips).length) g.slips = slips;
    return { key: key, kind: 'graph', spec: g, label: label, explain: okWhy, practice: practice, level: 'apply' };
  }
  /* Options with wordings (tools v2 depth pass): each option is [[wording, ...], why]; one wording is picked for each
     by balanceWords below. The drill shuffles the options (no step is fixed). */
  /* Review fix (docs/tools-v2-reviews/micro2-review-2026-12-23.md): the wordings are picked so that the key's place,
     when the options are sorted by length, is spread evenly: a target place is drawn at random and a combination of
     wordings that puts the key there, untied, is chosen (every combination is tried, or 512 drawn at random when there are more; with none, the nearest place).
     So neither the longest, the shortest nor any middle place finds the key more often than chance. */
  function balanceWords(r, opts, correct){
    var W = opts.map(function(o){ return Array.isArray(o[0]) ? o[0] : [o[0]]; });
    return balanceSlots(r, W, function(c){ return c.map(function(w, i){ return W[i][w]; }); }, correct);
  }
  /* The same, over slots (recheck 2026-12-23, N2 to N4): a slot is one part with its wordings (a head, a reason, a
     frame) that several options share, so the options that share a part share its words and no wording word belongs
     to one option alone. make(choice) builds the options from one wording index per slot. Also kept off: the key
     alone in the openings (first two words) while other options open alike. */
  function balanceSlots(r, S, make, correct){
    var L = function(t){ return String(t).replace(/<[^>]+>/g, '').length; };
    var n0 = S.length, combos = [], idx = S.map(function(){ return 0; });
    var all = S.reduce(function(a, w){ return a * w.length; }, 1);
    if(all <= 512) for(;;){
      combos.push(idx.slice());
      var j = n0 - 1; while(j >= 0 && ++idx[j] >= S[j].length){ idx[j] = 0; j--; }
      if(j < 0) break;
    } else for(var t = 0; t < 512; t++) combos.push(S.map(function(w){ return r.int(0, w.length - 1); }));
    // and the key does not alone share the most or the fewest parts (split at the connectors) with the other options
    var cut = /\s*(?:,\s*)?\b(?:because|since)\b\s*|,\s*(?:as|which|so|and)\b\s*|\s*:\s*|\s*;\s*|\s+\u2192\s+|\s+and\s+(?:so\s+)?/i;
    var parts = function(t){ return String(t).replace(/<[^>]+>/g, '').split(cut).map(function(x){ return x.trim().toLowerCase(); }).filter(Boolean); };
    var open2 = function(t){ return String(t).replace(/<[^>]+>/g, '').toLowerCase().split(/\s+/).slice(0, 2).join(' ').replace(/[,:;]$/, ''); };
    // the target place is drawn from the places some combination can give the key untied (with none, any place)
    var reach = {};
    combos.forEach(function(c){ var ls = make(c).map(L), k = ls[correct]; if(ls.filter(function(x){ return x === k; }).length === 1) reach[ls.filter(function(x){ return x > k; }).length] = 1; });
    var n = make(combos[0]).length, places = Object.keys(reach).map(Number), target = places.length ? r.pick(places) : r.int(0, n - 1), best = [], bestD = 1e9;
    combos.forEach(function(c){
      var O = make(c), ls = O.map(L), k = ls[correct];
      var above = ls.filter(function(x){ return x > k; }).length, tie = ls.filter(function(x){ return x === k; }).length > 1;
      var P = O.map(parts), sc = P.map(function(ps, i){ return ps.reduce(function(a, x){ return a + P.filter(function(q, j){ return j !== i && q.indexOf(x) > -1; }).length; }, 0); });
      var hi = Math.max.apply(null, sc), lo = Math.min.apply(null, sc), alone = hi > lo && ((sc[correct] === hi && sc.filter(function(x){ return x === hi; }).length === 1) || (sc[correct] === lo && sc.filter(function(x){ return x === lo; }).length === 1));
      var op = O.map(open2), og = op.map(function(x){ return op.filter(function(y){ return y === x; }).length; }), odd = og[correct] === 1 && Math.max.apply(null, og) > 1;
      var d = Math.abs(above - target) * 4 + (alone ? 2 : 0) + (odd ? 2 : 0) + (tie ? 1 : 0);
      if(d < bestD){ bestD = d; best = [c]; } else if(d === bestD) best.push(c);
    });
    return make(r.pick(best));
  }

  function dealW(r, opts){
    var pick = balanceWords(r, opts, 0);
    return deal(r, opts.map(function(o, i){ return [pick[i], o[1]]; }));
  }

  // Options in a random order with the key tracked.
  // slotted options (recheck 2026-12-23): make(c) builds the options (key first) from one wording index per slot
  function dealS(r, S, make, whys){
    var o = balanceSlots(r, S, make, 0);
    return deal(r, o.map(function(t, i){ return [t, whys[i]]; }));
  }
  function deal(r, opts){
    var idx = M.shuffle(r, opts.map(function(x, i){ return i; }));
    return { options: idx.map(function(i){ return opts[i][0]; }), why: idx.map(function(i){ return opts[i][1]; }), correct: idx.indexOf(0) };
  }

  /* ------------------------------------------------------ the markets */
  var GOODS = [
    { one: 'kelp bar', many: 'kelp bars' }, { one: 'bike lock', many: 'bike locks' }, { one: 'rain poncho', many: 'rain ponchos' },
    { one: 'solar lantern', many: 'solar lanterns' }, { one: 'phone case', many: 'phone cases' }, { one: 'water filter', many: 'water filters' },
    { one: 'notebook', many: 'notebooks' }, { one: 'yoga mat', many: 'yoga mats' }, { one: 'hand fan', many: 'hand fans' }
  ];
  // dollars per graph step and units per graph step (the depth pass widened these from 7 pairs to 18)
  var SCALES = [[2, 10], [2, 20], [4, 10], [2, 100], [10, 10], [4, 50], [6, 10], [1, 10], [1, 50], [3, 10], [3, 20], [5, 10], [5, 20], [8, 10], [6, 50], [4, 20], [1, 20], [10, 20]];
  function drawMarket(r){
    var sc = r.pick(SCALES);
    return { sD: r.pick([0, -1, -2]), sS: r.pick([0, -1, -2]), kP: sc[0], kQ: sc[1], good: r.pick(GOODS) };
  }
  // The values the graph marks, as a legend under the figure.
  function baseLegend(m, k){
    return [['D', 'starts at ' + money(k.choke)], ['S', 'starts at ' + money(k.floor)], [sub('P', 'E') + ', ' + sub('Q', 'E'), money(k.pe) + ', ' + units(k.qe)]];
  }
  function fig(m, sp, rows, alt){ return { spec: sp, legend: rows, alt: alt }; }

  /* ------------------------------------------------- type: surplus */
  function genSurplus(r, ctx){
    var m = drawMarket(r), k = market(m), v = values(m, { type: 'none' }), sp = spec(m), g = m.good;
    var first = r.pick(['cs', 'ps']);
    var text = '<p>The graph shows the market for ' + g.many + ' with no government policy. Each unit on the quantity axis is a ' + g.one + '; prices are in dollars.</p>';
    var steps = [
      shadeStep('shade', 'Shade ' + (first === 'cs' ? 'consumer surplus' : 'producer surplus') + '.', sp, first, '4.B',
        first === 'cs' ? 'Consumer surplus is the triangle under demand and above the price, out to the quantity traded.' : 'Producer surplus is the triangle above supply and below the price, out to the quantity traded.',
        first === 'cs' ? { ps: 'That is producer surplus, the area above supply. Consumer surplus is under demand and above the price.' } : { cs: 'That is consumer surplus, the area under demand. Producer surplus is above supply and below the price.' }),
      numStep('cs', 'Calculate consumer surplus, in dollars.', v.cs, [
        { value: k.qe * (k.choke - k.pe), why: 'That is the whole rectangle. Consumer surplus is a triangle: multiply by one half.' },
        { value: v.ps, why: 'That is producer surplus. Consumer surplus uses the demand curve: from ' + money(k.choke) + ' down to the price.' },
        { value: 0.5 * k.qe * k.choke, why: 'The height is the price-axis intercept of demand minus the price, not the intercept alone.' }
      ], '3.A', { unit: 'dollars', hint: 'Consumer surplus = ½ × quantity × (where demand meets the price axis − price).' }),
      numStep('ps', 'Calculate producer surplus, in dollars.', v.ps, [
        { value: k.qe * (k.pe - k.floor), why: 'That is the whole rectangle. Producer surplus is a triangle: multiply by one half.' },
        { value: v.cs, why: 'That is consumer surplus. Producer surplus lies above the supply curve, below the price.' },
        { value: 0.5 * k.qe * k.pe, why: 'The height is the price minus where supply meets the price axis (' + money(k.floor) + ').' }
      ], '3.A', { unit: 'dollars' })
    ];
    if(Math.abs(k.floor) < 1e-9) steps[2].cell.mistakes = steps[2].cell.mistakes.filter(function(x){ return !/meets the price axis \(/.test(x.why); });
    return {
      type: 'surplus', ctx: ctx.id, topic: ctx.topic, text: text,
      figure: fig(m, sp, baseLegend(m, k), 'Supply and demand for ' + g.many + ' crossing at ' + money(k.pe) + ' and ' + units(k.qe) + ' units.'),
      steps: steps,
      solution: [
        'At the equilibrium, ' + units(k.qe) + ' ' + g.many + ' sell at ' + money(k.pe) + '.',
        'Consumer surplus = ½ × ' + units(k.qe) + ' × (' + money(k.choke) + ' − ' + money(k.pe) + ') = ' + money(v.cs) + '.',
        'Producer surplus = ½ × ' + units(k.qe) + ' × (' + money(k.pe) + ' − ' + money(k.floor) + ') = ' + money(v.ps) + '.',
        'Total surplus is ' + money(v.ts) + ', the largest it can be: every unit whose value to buyers is at least its cost is traded.'
      ],
      answer: { m: m, v: v, first: first }
    };
  }

  /* ------------------------------------------------- type: control */
  function genControl(r, ctx){
    var m, k, kind, gap, sp, at, tries = 0;
    do {
      m = drawMarket(r); k = market(m); kind = r.pick(['ceiling', 'floor']); gap = r.pick([1, 1.5, 2, 2.5]);
      at = kind === 'ceiling' ? k.eqG[1] - gap : k.eqG[1] + gap;
      sp = spec(m, { type: kind, at: at * m.kP });
    } while((bad(sp) || !(at - (-m.sS) >= 1) || !(10 + m.sD - at >= 1)) && ++tries < 60);
    var v = values(m, { type: kind, at: at * m.kP }), g = m.good, ceil = kind === 'ceiling';
    var word = ceil ? 'ceiling' : 'floor', gapQ = ceil ? v.shortage : v.surplusQty;
    var text = '<p>The government sets a price ' + word + ' of <b>' + money(v.at) + '</b> in the market for ' + g.many + '. Without it, ' + units(k.qe) + ' would sell at ' + money(k.pe) + '.</p>';
    // a two-by-two: (a shortage, a surplus) by (the quantities compared, the right reading; or a curve said to have
    // moved, the content trap "demand is greater than supply"): the curves do not move under a price control
    var QSH = ['A shortage, as quantity demanded is greater than quantity supplied', 'A shortage, since buyers want more units than sellers offer', 'A shortage, as buyers want more than sellers offer'],
      QSU = ['A surplus, as quantity supplied is greater than quantity demanded', 'A surplus, since sellers offer more units than buyers want', 'A surplus, as sellers offer more than buyers want'],
      CSH = ['A shortage, because demand increased', 'A shortage, because the demand curve shifted to the right', 'A shortage, because the ' + word + ' made demand increase and shift right'],
      CSU = ['A surplus, because supply increased', 'A surplus, because the supply curve shifted to the right', 'A surplus, because the ' + word + ' made supply increase and shift right'];
    var curveWhy = 'Neither curve moves under a price control: compare the quantities at the ' + word + '. Quantity ' + (ceil ? 'demanded' : 'supplied') + ' is greater.';
    var QK = ceil ? QSH : QSU, QO = ceil ? QSU : QSH, CK = ceil ? CSH : CSU, CO = ceil ? CSU : CSH;
    // the two quantity readings share one wording and the two curve readings another (recheck: no wording word alone)
    var kindC = dealS(r, [[0, 1, 2], [0, 1, 2]], function(c){ return [QK[c[0]], QO[c[0]], CK[c[1]], CO[c[1]]]; }, [
      ceil ? 'Right. Below the equilibrium price buyers want ' + units(v.qd) + ' but sellers offer only ' + units(v.qs) + '.' : 'Right. Above the equilibrium price sellers offer ' + units(v.qs) + ' but buyers want only ' + units(v.qd) + '.',
      ceil ? 'A ceiling below the equilibrium price makes sellers offer less and buyers want more: a shortage, not a surplus.' : 'A floor above the equilibrium price makes buyers want less and sellers offer more: a surplus, not a shortage.',
      curveWhy,
      curveWhy + ' And it is a ' + (ceil ? 'shortage' : 'surplus') + ', not a ' + (ceil ? 'surplus' : 'shortage') + '.'
    ]);
    var steps = [
      choice('kind', 'At the ' + word + ', what does the market have? Pick the statement that is right, reason and all.', kindC.options, kindC.correct, kindC.why, '2.B'),
      numStep('gap', 'How many units is the ' + (ceil ? 'shortage' : 'surplus') + '?', gapQ, [
        { value: Math.abs(k.qe - (ceil ? v.qs : v.qd)), why: 'Measure from quantity supplied to quantity demanded at the ' + word + ', not from the equilibrium quantity.' },
        { value: ceil ? v.qd : v.qs, why: 'That is one quantity. The ' + (ceil ? 'shortage' : 'surplus') + ' is the gap between quantity demanded and quantity supplied.' }
      ], '3.A', { unit: 'units' }),
      shadeStep('shade', 'Shade the deadweight loss of the price ' + word + '.', sp, 'dwl', '4.B',
        'The deadweight loss is the triangle between demand and supply from the quantity traded (' + units(v.q) + ') out to the equilibrium quantity (' + units(k.qe) + ').',
        { transfer: 'That rectangle is surplus moved from ' + (ceil ? 'sellers to buyers' : 'buyers to sellers') + ', not lost. The loss is the triangle of trades that no longer happen.' }),
      numStep('dwl', 'Calculate the deadweight loss, in dollars.', v.dwl, [
        { value: 2 * v.dwl, why: 'That is the rectangle around the triangle. Multiply by one half.' },
        { value: v.transfer, why: 'That is the rectangle of surplus that changes hands. Deadweight loss is the triangle between demand and supply.' },
        { value: 0.5 * gapQ * Math.abs(v.at - k.pe), why: 'The base is the units no longer traded (equilibrium quantity minus the quantity traded), not the whole ' + (ceil ? 'shortage' : 'surplus') + '.' }
      ], '3.A', { unit: 'dollars', hint: 'DWL = ½ × (units no longer traded) × (the gap between demand and supply at the quantity traded).' })
    ];
    var wedge = ceil ? v.pdem - v.at : v.at - v.psup;
    return {
      type: 'control', ctx: ctx.id, topic: ctx.topic, text: text,
      figure: fig(m, sp, baseLegend(m, k).concat([[ceil ? sub('P', 'C') : sub('P', 'F'), money(v.at)], [sub('Q', 'S') + ', ' + sub('Q', 'D'), units(v.qs) + ', ' + units(v.qd)]]), 'A price ' + word + ' at ' + money(v.at) + ' on the market for ' + g.many + '.'),
      steps: steps,
      solution: [
        'At ' + money(v.at) + ' buyers want ' + units(v.qd) + ' and sellers offer ' + units(v.qs) + ': a ' + (ceil ? 'shortage' : 'surplus') + ' of ' + units(gapQ) + ' units.',
        'Only ' + units(v.q) + ' units are traded (the smaller quantity), so ' + units(k.qe - v.q) + ' units that were worth more to buyers than they cost are not traded.',
        'At ' + units(v.q) + ' units the gap between demand and supply is ' + money(wedge) + '. DWL = ½ × ' + units(k.qe - v.q) + ' × ' + money(wedge) + ' = ' + money(v.dwl) + '.'
      ],
      answer: { m: m, v: v, kind: kind }
    };
  }

  /* ------------------------------------------------- type: tax */
  function genTax(r, ctx){
    var m, k, a, sp, tries = 0;
    do { m = drawMarket(r); k = market(m); a = r.pick([1, 2, 3]); sp = spec(m, { type: 'tax', amount: a * m.kP }); } while((bad(sp) || k.eqG[0] - a / 2 < 1) && ++tries < 60);
    var v = values(m, { type: 'tax', amount: a * m.kP }), g = m.good;
    var text = '<p>The government puts a tax of <b>' + money(v.amount) + ' per unit</b> on sellers of ' + g.many + '. Before the tax, ' + units(k.qe) + ' sold at ' + money(k.pe) + '.</p>';
    var steps = [
      shadeStep('shade-rev', 'Shade the tax revenue.', sp, 'tax-revenue', '4.B', 'Tax revenue is the rectangle between the price buyers pay (' + money(v.pb) + ') and the price sellers keep (' + money(v.psell) + '), out to the quantity after the tax (' + units(v.q) + ').',
        { dwl: 'That triangle is the deadweight loss: the trades the tax stops. Tax revenue is the rectangle between the two prices, out to the quantity after the tax.', 'buyer-burden': 'That is only the buyers’ part of the tax. Tax revenue also includes the sellers’ part below the old price.', 'seller-burden': 'That is only the sellers’ part of the tax. Tax revenue also includes the buyers’ part above the old price.' }),
      numStep('rev', 'Calculate the tax revenue, in dollars.', v.rev, [
        { value: v.amount * k.qe, why: 'Tax revenue uses the quantity after the tax (' + units(v.q) + '), not the quantity before it.' },
        { value: v.pb * v.q, why: 'That is what buyers spend. Tax revenue is only the tax per unit times the units sold.' },
        { value: 0.5 * v.amount * v.q, why: 'Tax revenue is a rectangle, not a triangle: no one half.' }
      ], '3.A', { unit: 'dollars', hint: 'Tax revenue = tax per unit × quantity after the tax.' }),
      shadeStep('shade-dwl', 'Now shade the deadweight loss of the tax.', sp, 'dwl', '4.B', 'The deadweight loss is the triangle between demand and supply from the quantity after the tax out to the old equilibrium quantity.',
        { 'tax-revenue': 'That is the tax revenue, which goes to the government: it is not lost. The loss is the triangle of trades the tax stops.' }),
      numStep('dwl', 'Calculate the deadweight loss, in dollars.', v.dwl, [
        { value: 2 * v.dwl, why: 'A deadweight loss triangle is half of its rectangle: multiply by one half.' },
        { value: 0.5 * v.amount * v.q, why: 'The base is the drop in quantity (' + units(k.qe) + ' − ' + units(v.q) + '), not the quantity after the tax.' },
        { value: v.rev, why: 'That is the tax revenue. The deadweight loss is the triangle beside it.' }
      ], '3.A', { unit: 'dollars', hint: 'DWL = ½ × (the drop in quantity) × (the tax per unit).' }),
      numStep('burden', 'Of the ' + money(v.amount) + ' tax, how much more per unit do buyers now pay than before?', v.buyers, [
        { value: v.amount, why: 'Buyers do not pay the whole tax: the price they pay rose from ' + money(k.pe) + ' to ' + money(v.pb) + '. Sellers bear the rest.' },
        { value: v.pb, why: 'That is the whole price buyers pay. The question asks how much it rose.' }
      ], '3.A', { unit: 'dollars' })
    ];
    return {
      type: 'tax', ctx: ctx.id, topic: ctx.topic, text: text,
      figure: fig(m, sp, baseLegend(m, k).concat([[sub('P', 'B') + ', ' + sub('P', 'S'), money(v.pb) + ' buyers, ' + money(v.psell) + ' sellers'], [sub('Q', 'T'), units(v.q)]]), 'A per-unit tax shifts supply up by ' + money(v.amount) + '.'),
      steps: steps,
      solution: [
        'The tax shifts supply up by ' + money(v.amount) + '. The new quantity is ' + units(v.q) + '; buyers pay ' + money(v.pb) + ' and sellers keep ' + money(v.psell) + '.',
        'Tax revenue = ' + money(v.amount) + ' × ' + units(v.q) + ' = ' + money(v.rev) + '.',
        'DWL = ½ × (' + units(k.qe) + ' − ' + units(v.q) + ') × ' + money(v.amount) + ' = ' + money(v.dwl) + '.',
        'Buyers pay ' + money(v.buyers) + ' more per unit and sellers keep ' + money(v.sellers) + ' less. Here demand and supply are equally steep, so the tax splits evenly; the less elastic side bears more.'
      ],
      answer: { m: m, v: v }
    };
  }

  /* ------------------------------------------------- type: incidence */
  function genIncidence(r, ctx){
    var o, I, tries = 0;
    do {
      var b = r.pick([1, 2, 3, 4]), d = r.pick([1, 2, 3, 4]), k = r.pick([1, 2]), p0 = r.pick([10, 12, 15, 20, 24, 30]), q0 = r.pick([60, 80, 90, 120]);
      o = { a: q0 + b * p0, b: b, c: q0 - d * p0, d: d, t: (b + d) * k };
      I = incidence(o);
    } while((!(I.q1 > 0) || o.c < -o.d * 1000 || Math.abs(I.p0 - Math.round(I.p0)) > 1e-9) && ++tries < 60);
    var g = r.pick(GOODS), even = o.b === o.d, buyersMore = o.b < o.d;
    var rows = [I.p0 - 4, I.p0 - 2, I.p0, I.p0 + 2, I.p0 + 4].filter(function(p){ return p > 0; }).map(function(p){ return { p: p, qd: o.a - o.b * p, qs: o.c + o.d * p }; });
    var table = '<table class="ls-tbl sl-tbl"><caption>Market for ' + g.many + ' (invented data)</caption><thead><tr><th scope="col">Price</th><th scope="col">Quantity demanded</th><th scope="col">Quantity supplied</th></tr></thead><tbody>' +
      rows.map(function(x){ return '<tr' + (x.p === I.p0 ? ' class="is-eq"' : '') + '><th scope="row">' + money(x.p) + '</th><td>' + units(x.qd) + '</td><td>' + units(x.qs) + '</td></tr>'; }).join('') + '</tbody></table>';
    // The equations as the stem writes them (no "1P", no "0 +", a minus sign for a negative intercept).
    var dTxt = o.a + ' − ' + (o.b === 1 ? '' : o.b) + 'P', sHead = o.c < 0 ? '−' + (-o.c) + ' + ' : o.c === 0 ? '' : o.c + ' + ';
    var sTax = 'Qs = ' + sHead + (o.d === 1 ? '' : o.d) + '(P − ' + o.t + ')';
    var text = '<p>Demand for ' + g.many + ' is Q<sub>d</sub> = ' + dTxt + ' and supply is Q<sub>s</sub> = ' + sHead + (o.d === 1 ? '' : o.d) + 'P. The government puts a tax of <b>' + money(o.t) + ' per unit</b> on sellers, so sellers keep P − ' + o.t + ' of each sale.</p>';
    /* Review fix M2 (docs/tools-v2-reviews/micro2-review-2026-12-23.md): a balanced two-by-two plus "evenly".
       Buyers and sellers are each named in two options, once with the elasticity reason and once with a reason that
       does not decide the burden (who sends the tax, or which price is posted); "evenly" is always the fifth. So no
       count of sides or reasons points at the key, and the stem asks for the statement right, reason and all. */
    /* Recheck N4: in each problem both sides' elasticity options take the same form ("less elastic" or "responds less
       to price"), both "who collects" options the same frame, and the "equally" option says "equally" in every
       problem (the even key matches the elasticity form), so no single word marks the key. */
    var BE = ['Buyers, because demand is less elastic than supply', 'Buyers, since quantity demanded responds less to price than quantity supplied'],
      SE = ['Sellers, because supply is less elastic than demand', 'Sellers, since quantity supplied responds less to price than quantity demanded'],
      BL = ['Buyers, because they pay the higher price at the register', 'Buyers, since the price they pay is the one that goes up'],
      SL = ['Sellers, because the tax is collected from them', 'Sellers, since they are the ones who send the tax to the government'],
      EVK = ['They split it equally: demand and supply are equally elastic', 'They split it equally: each quantity responds equally to price'],
      EVW = ['They split it equally, whatever the elasticities', 'They split it equally: a tax always falls half on each side'];
    var lawWhy = 'Who sends the tax, or which price is posted, does not decide who bears it: the burden falls more on the less elastic side' + (even ? '; here the two are equally elastic, so it splits evenly.' : ', here ' + (buyersMore ? 'buyers' : 'sellers') + '.');
    var SLOTS = [[0, 1], [0, 1], [0, 1]];
    var whoC = even ? dealS(r, SLOTS, function(c){ return [EVK[c[0]], BE[c[0]], SE[c[0]], BL[c[1]], SL[c[1]]]; }, [
      'Right. Each quantity changes by the same amount per dollar, so at the starting point the two elasticities are equal and the tax splits evenly.',
      'Here the two quantities change by the same amount per dollar, so neither side is less elastic: the tax splits evenly.',
      'Here the two quantities change by the same amount per dollar, so neither side is less elastic: the tax splits evenly.',
      lawWhy, lawWhy
    ]) : dealS(r, SLOTS, function(c){ var KE = buyersMore ? BE : SE, OE = buyersMore ? SE : BE, KL = buyersMore ? BL : SL, OL = buyersMore ? SL : BL; return [KE[c[0]], OE[c[0]], KL[c[1]], OL[c[1]], EVW[c[2]]]; }, [
      buyersMore ? 'Right. Quantity demanded changes by ' + o.b + ' per dollar and quantity supplied by ' + o.d + ', so demand is less elastic: buyers cannot easily cut back, and they bear more.' : 'Right. Quantity supplied changes by ' + o.d + ' per dollar and quantity demanded by ' + o.b + ', so supply is less elastic: sellers cannot easily cut back, and they bear more.',
      buyersMore ? 'Supply is the more elastic side here (' + o.d + ' units per dollar against ' + o.b + '), so sellers can cut back more easily and bear less.' : 'Demand is the more elastic side here (' + o.b + ' units per dollar against ' + o.d + '), so buyers can cut back more easily and bear less.',
      (buyersMore ? 'Buyers' : 'Sellers') + ' do bear more here, but not for that reason. ' + lawWhy,
      lawWhy,
      'The split depends on elasticity: the less elastic side bears more of the tax.'
    ]);
    var steps = [
      numStep('p0', 'Before the tax, what is the equilibrium price?', I.p0, [{ value: I.q0, why: 'That is the equilibrium quantity. Set Qₑ equal to Qₛ and solve for P.'.replace('Qₑ', 'Qd').replace('Qₛ', 'Qs') }], '3.A', { unit: 'dollars' }),
      numStep('pb', 'After the tax, what price do buyers pay?', I.pb, [
        { value: I.p0 + o.t, why: 'Buyers do not pay the whole tax: as the price rises they buy less, so sellers absorb part of it.' },
        { value: I.p0 + o.t / 2, why: 'An even split happens only when demand and supply are equally elastic. Solve Qd = ' + dTxt + ' against ' + sTax + '.' },
        { value: I.ps, why: 'That is the price sellers keep (the buyers’ price minus the tax).' }
      ].filter(function(x){ return !(even && Math.abs(x.value - I.pb) < 1e-9); }), '3.A', { unit: 'dollars', hint: 'With the tax, supply is ' + sTax + '. Set it equal to demand.' }),
      choice('who', 'Who bears more of this tax? Pick the statement that is right, reason and all.', whoC.options, whoC.correct, whoC.why, '2.B')
    ];
    return {
      type: 'incidence', ctx: ctx.id, topic: ctx.topic, text: text, table: table,
      steps: steps,
      solution: [
        'Before the tax: ' + dTxt + ' = ' + sHead + (o.d === 1 ? '' : o.d) + 'P, so P = ' + money(I.p0) + ' and Q = ' + units(I.q0) + '.',
        'With the tax sellers keep P − ' + o.t + ': ' + dTxt + ' = ' + sTax.slice(5) + ', so buyers pay ' + money(I.pb) + ' and sellers keep ' + money(I.ps) + '.',
        'Buyers pay ' + money(I.buyers) + ' more per unit; sellers keep ' + money(I.sellers) + ' less: buyers bear ' + M.fmt(I.buyerShare, 3) + '% of the tax.',
        even ? 'The quantities respond equally to price, so the split is even.' : 'The less elastic side (' + (buyersMore ? 'demand' : 'supply') + ') bears more: it cannot cut back as easily when its price changes.'
      ],
      answer: { o: o, I: I }
    };
  }

  /* ------------------------------------------------- type: subsidy */
  function genSubsidy(r, ctx){
    var m, k, a, sp, tries = 0;
    do { m = drawMarket(r); k = market(m); a = r.pick([1, 2, 3]); sp = spec(m, { type: 'subsidy', amount: a * m.kP }); } while((bad(sp) || k.eqG[0] + a / 2 > 9 || k.eqG[1] - a / 2 < 0.6) && ++tries < 60);
    var v = values(m, { type: 'subsidy', amount: a * m.kP }), g = m.good;
    var text = '<p>The government pays sellers of ' + g.many + ' a subsidy of <b>' + money(v.amount) + ' per unit</b>. Before the subsidy, ' + units(k.qe) + ' sold at ' + money(k.pe) + '.</p>';
    var whyC = dealW(r, [
      [['The subsidy adds units whose cost exceeds their value to buyers', 'With the subsidy, extra units are made that cost more than buyers value them', 'The subsidy pays for units whose cost is above their value to buyers'], 'Right. Beyond ' + units(k.qe) + ' units, supply (the cost of each unit) is above demand (its value to buyers): those trades lose value.'],
      [['Buyers and sellers trade fewer units than at the equilibrium', 'The subsidy cuts the units buyers and sellers trade below the old equilibrium'], 'A subsidy raises the quantity traded, to ' + units(v.q) + '. The loss comes from units that should not be made.'],
      [['Buyers pay a higher price than before', 'Buyers now pay more for each unit than they did before the subsidy'], 'Buyers pay less with a subsidy (' + money(v.pb) + ' instead of ' + money(k.pe) + ').'],
      [['Every dollar the government spends on the subsidy is lost to society', 'All the money spent on the subsidy is a loss to society'], 'Spending moves money from taxpayers to buyers and sellers. Only part of it, the triangle beyond the equilibrium quantity, is lost.']
    ]);
    var steps = [
      shadeStep('shade-cost', 'Shade the cost of the subsidy to the government.', sp, 'subsidy-cost', '4.B', 'The cost is the whole rectangle between the price sellers receive (' + money(v.psell) + ') and the price buyers pay (' + money(v.pb) + '), out to the new, larger quantity (' + units(v.q) + ').',
        { dwl: 'That triangle is the deadweight loss, only part of the cost. The cost is the whole rectangle between the two prices, out to the new quantity.', cs: 'That is consumer surplus after the subsidy. The cost is the rectangle between the price sellers receive and the price buyers pay.' }),
      numStep('cost', 'Calculate the cost of the subsidy, in dollars.', v.rev, [
        { value: v.amount * k.qe, why: 'Use the new, larger quantity (' + units(v.q) + '): the government pays the subsidy on every unit sold after it.' },
        { value: v.psell * v.q, why: 'That is everything sellers receive. The subsidy cost is only the subsidy per unit times the units sold.' },
        { value: 0.5 * v.amount * v.q, why: 'The cost is a rectangle, not a triangle: no one half.' }
      ], '3.A', { unit: 'dollars', hint: 'Cost = subsidy per unit × the new quantity.' }),
      shadeStep('shade-dwl', 'Now shade the deadweight loss of the subsidy.', sp, 'dwl', '4.B', 'The deadweight loss is the triangle beyond the equilibrium quantity, between supply (above) and demand (below), out to the new quantity.',
        { 'subsidy-cost': 'That is the whole cost of the subsidy. Most of it moves to buyers and sellers; only the triangle beyond the equilibrium quantity is lost.' }),
      numStep('dwl', 'Calculate the deadweight loss, in dollars.', v.dwl, [
        { value: 2 * v.dwl, why: 'A deadweight loss triangle is half of its rectangle: multiply by one half.' },
        { value: v.rev, why: 'That is the whole cost of the subsidy. The loss is only the triangle beyond the equilibrium quantity.' }
      ], '3.A', { unit: 'dollars', hint: 'DWL = ½ × (the rise in quantity) × (the subsidy per unit).' }),
      choice('why', 'Why does the subsidy cause a deadweight loss?', whyC.options, whyC.correct, whyC.why, '2.B')
    ];
    return {
      type: 'subsidy', ctx: ctx.id, topic: ctx.topic, text: text,
      figure: fig(m, sp, baseLegend(m, k).concat([[sub('P', 'S') + ', ' + sub('P', 'B'), money(v.psell) + ' sellers, ' + money(v.pb) + ' buyers'], [sub('Q', 'SUB'), units(v.q)]]), 'A per-unit subsidy shifts supply down by ' + money(v.amount) + '.'),
      steps: steps,
      solution: [
        'The subsidy shifts supply down by ' + money(v.amount) + '. The quantity rises to ' + units(v.q) + '; buyers pay ' + money(v.pb) + ' and sellers receive ' + money(v.psell) + '.',
        'Cost = ' + money(v.amount) + ' × ' + units(v.q) + ' = ' + money(v.rev) + ': the rectangle between the two prices out to the new quantity.',
        'DWL = ½ × (' + units(v.q) + ' − ' + units(k.qe) + ') × ' + money(v.amount) + ' = ' + money(v.dwl) + ': the units past ' + units(k.qe) + ' cost more than buyers value them.'
      ],
      answer: { m: m, v: v }
    };
  }

  /* Free trade, who gains (recheck N2): the reversed comparison and a "total falls" option that also says who loses
     more, so three options say "lose" and three name both groups; one frame for the key and its reverse. */
  function tradeWho(r, imp, v, k){
    var G = imp ? 'consumers' : 'producers', Lo = imp ? 'producers' : 'consumers';
    var TAIL = ['', ', so total surplus rises', ': total surplus rises', ', and total surplus rises by the gain from trade'];
    var F = function(g, l, f){ return 'Domestic ' + g + ' gain more than domestic ' + l + ' lose' + TAIL[f]; };
    var BOTH = ['Domestic ' + G + ' and domestic ' + Lo + ' both gain', 'Domestic ' + G + ' and domestic ' + Lo + ' both come out ahead', 'Domestic ' + G + ' and domestic ' + Lo + ' both gain from trade, so total surplus rises'];
    var TOT = ['Domestic ' + Lo + ' lose more than domestic ' + G + ' gain, so total surplus falls', 'Domestic ' + Lo + ' lose more than domestic ' + G + ' gain: total surplus falls', 'Domestic ' + Lo + ' lose more than domestic ' + G + ' gain'];
    return dealS(r, [[0, 1, 2, 3], [0, 1, 2], [0, 1, 2]], function(c){ return [F(G, Lo, c[0]), F(Lo, G, c[0]), BOTH[c[1]], TOT[c[2]]]; }, [
      imp ? 'Right. Producer surplus shrinks to the triangle below ' + money(v.at) + '; consumer surplus grows by more, so total surplus rises by the gain from trade.' : 'Right. Consumer surplus shrinks to the triangle above ' + money(v.at) + '; producer surplus grows by more, so total surplus rises by the gain from trade.',
      imp ? 'Backwards: at a world price below the domestic price the country imports, so domestic producers sell less at a lower price and lose; consumers gain.' : 'Backwards: at a world price above the domestic price the country exports, so domestic buyers pay more and lose; producers gain.',
      imp ? 'Domestic producers now sell fewer units at a lower price: their surplus falls.' : 'Domestic buyers now pay the higher world price and buy fewer units: their surplus falls.',
      (imp ? 'Consumers gain more than producers lose' : 'Producers gain more than consumers lose') + ': total surplus rises by the gain from trade.'
    ]);
  }

  /* ------------------------------------------------- type: trade */
  var COUNTRIES = ['Kestavia', 'Orlund', 'Pellaro'];
  function genTrade(r, ctx){
    // Review fix (depth): about two problems in five put the world price above the domestic price (exports), as
    // Explore's Trade does past $5.00.
    if(r() < 0.4) return genExport(r, ctx);
    var m, k, gap, sp, at, tries = 0;
    do { m = drawMarket(r); k = market(m); gap = r.pick([1, 1.5, 2, 2.5]); at = k.eqG[1] - gap; sp = spec(m, { type: 'world', at: at * m.kP }); } while((bad(sp) || at - (-m.sS) < 1) && ++tries < 60);
    var v = values(m, { type: 'world', at: at * m.kP }), g = m.good, land = r.pick(COUNTRIES);
    var text = '<p>' + land + ' opens its market for ' + g.many + ' to free trade at a world price of <b>' + money(v.at) + '</b>. With no trade, ' + units(k.qe) + ' sold at ' + money(k.pe) + '.</p>';
    var psC = tradeWho(r, true, v, k);
    var steps = [
      numStep('imports', 'How many ' + g.many + ' does ' + land + ' import?', v.imports, [
        { value: k.qe - v.qs, why: 'Imports are quantity demanded minus quantity supplied at the world price, not the drop from the equilibrium quantity.' },
        { value: v.qd, why: 'That is all the ' + g.many + ' bought. Domestic sellers supply ' + units(v.qs) + ' of them; imports are the rest.' }
      ], '3.A', { unit: 'units' }),
      shadeStep('shade', 'Shade the gain in total surplus from trade.', sp, 'gain', '4.B', 'The gain from trade is the triangle between demand and supply above the world price, from the domestic quantity supplied to the quantity demanded.',
        { 'cs-before': 'That is consumer surplus before trade. The gain is the new triangle between demand and supply above the world price.', ps: 'That is producer surplus after trade. The gain is the triangle between demand and supply above the world price.' }),
      numStep('gain', 'Calculate the gain in total surplus from trade, in dollars.', v.gain, [
        { value: 2 * v.gain, why: 'The gain is a triangle: multiply by one half.' },
        { value: v.imports * (k.pe - v.at), why: 'That is the rectangle around the triangle. Multiply by one half.' }
      ], '3.A', { unit: 'dollars' }),
      choice('who', 'Compared with no trade, what happens to surplus?', psC.options, psC.correct, psC.why, '2.B')
    ];
    return {
      type: 'trade', ctx: ctx.id, topic: ctx.topic, text: text,
      figure: fig(m, sp, baseLegend(m, k).concat([[sub('P', 'W'), money(v.at)], [sub('Q', 'S') + ', ' + sub('Q', 'D'), units(v.qs) + ', ' + units(v.qd)]]), 'A world price of ' + money(v.at) + ' below the domestic equilibrium price.'),
      steps: steps,
      solution: [
        'At ' + money(v.at) + ' buyers want ' + units(v.qd) + ' and domestic sellers offer ' + units(v.qs) + ', so imports are ' + units(v.imports) + '.',
        'Gain from trade = ½ × ' + units(v.imports) + ' × (' + money(k.pe) + ' − ' + money(v.at) + ') = ' + money(v.gain) + '.',
        'Producer surplus falls to ' + money(v.ps) + ' and consumer surplus rises to ' + money(v.cs) + ': total surplus rises from ' + money(v.ts0) + ' to ' + money(v.ts) + '.'
      ],
      answer: { m: m, v: v, land: land }
    };
  }

  function genExport(r, ctx){
    var m, k, gap, sp, at, tries = 0;
    do { m = drawMarket(r); k = market(m); gap = r.pick([1, 1.5, 2, 2.5]); at = k.eqG[1] + gap; sp = spec(m, { type: 'world', at: at * m.kP }); } while((bad(sp) || 10 + m.sD - at < 1) && ++tries < 60);
    var v = values(m, { type: 'world', at: at * m.kP }), g = m.good, land = r.pick(COUNTRIES);
    var text = '<p>' + land + ' opens its market for ' + g.many + ' to free trade at a world price of <b>' + money(v.at) + '</b>. With no trade, ' + units(k.qe) + ' sold at ' + money(k.pe) + '.</p>';
    var psC = tradeWho(r, false, v, k);
    var steps = [
      numStep('exports', 'How many ' + g.many + ' does ' + land + ' export?', v.exports, [
        { value: v.qs - k.qe, why: 'Exports are quantity supplied minus quantity demanded at the world price, not the rise from the equilibrium quantity.' },
        { value: v.qs, why: 'That is all the ' + g.many + ' made at home. Domestic buyers take ' + units(v.qd) + ' of them; exports are the rest.' }
      ], '3.A', { unit: 'units' }),
      shadeStep('shade', 'Shade the gain in total surplus from trade.', sp, 'gain', '4.B', 'The gain from trade is the triangle between supply and demand below the world price, from the domestic quantity demanded to the quantity supplied.',
        { 'cs-before': 'That is consumer surplus before trade. The gain is the new triangle between supply and demand below the world price.', cs: 'That is consumer surplus after trade. The gain is the triangle between supply and demand below the world price.' }),
      numStep('gain', 'Calculate the gain in total surplus from trade, in dollars.', v.gain, [
        { value: 2 * v.gain, why: 'The gain is a triangle: multiply by one half.' }
      ], '3.A', { unit: 'dollars' }),
      choice('who', 'Compared with no trade, what happens to surplus?', psC.options, psC.correct, psC.why, '2.B')
    ];
    return {
      type: 'trade', variant: 'exports', ctx: ctx.id, topic: ctx.topic, text: text,
      figure: fig(m, sp, baseLegend(m, k).concat([[sub('P', 'W'), money(v.at)], [sub('Q', 'D') + ', ' + sub('Q', 'S'), units(v.qd) + ', ' + units(v.qs)]]), 'A world price of ' + money(v.at) + ' above the domestic equilibrium price.'),
      steps: steps,
      solution: [
        'At ' + money(v.at) + ' domestic sellers offer ' + units(v.qs) + ' and domestic buyers want ' + units(v.qd) + ', so exports are ' + units(v.exports) + '.',
        'Gain from trade = ½ × ' + units(v.exports) + ' × (' + money(v.at) + ' − ' + money(k.pe) + ') = ' + money(v.gain) + '.',
        'Consumer surplus falls to ' + money(v.cs) + ' and producer surplus rises to ' + money(v.ps) + ': total surplus rises from ' + money(v.ts0) + ' to ' + money(v.ts) + '.'
      ],
      answer: { m: m, v: v, land: land }
    };
  }

  /* ------------------------------------------------- type: tariff */
  function genTariff(r, ctx){
    // Review fix (depth): about two problems in five are an import quota instead (Explore's Trade has both).
    if(r() < 0.4) return genQuota(r, ctx);
    var m, k, gap, a, sp, at, tries = 0;
    do { m = drawMarket(r); k = market(m); a = r.pick([1, 1.5, 2]); gap = a + r.pick([1, 1.5]); at = k.eqG[1] - gap; sp = spec(m, { type: 'tariff', at: at * m.kP, amount: a * m.kP }); } while((bad(sp) || at - (-m.sS) < 0.75) && ++tries < 80);
    var v = values(m, { type: 'tariff', at: at * m.kP, amount: a * m.kP }), g = m.good, land = r.pick(COUNTRIES);
    var text = '<p>' + land + ' imports ' + g.many + ' at a world price of ' + money(v.at) + '. It now puts a tariff of <b>' + money(v.amount) + ' per unit</b> on imports, so the domestic price rises to ' + money(v.pt) + '.</p>';
    var steps = [
      numStep('imports', 'After the tariff, how many ' + g.many + ' does ' + land + ' import?', v.imports, [
        { value: v.imports1, why: 'That is imports before the tariff. At ' + money(v.pt) + ' buyers want fewer and domestic sellers offer more.' },
        { value: v.qd2, why: 'That is all the ' + g.many + ' bought. Imports are quantity demanded minus domestic quantity supplied.' }
      ], '3.A', { unit: 'units' }),
      shadeStep('shade-rev', 'Shade the tariff revenue.', sp, 'tariff-revenue', '4.B', 'Tariff revenue is the rectangle between the world price and the price with the tariff, over the imports after the tariff.',
        { dwl: 'Those two triangles are the deadweight loss. Tariff revenue is the rectangle between them, over the imports after the tariff.' }),
      numStep('rev', 'Calculate the tariff revenue, in dollars.', v.rev, [
        { value: v.amount * v.imports1, why: 'Use the imports after the tariff (' + units(v.imports) + '), not before it.' },
        { value: v.amount * v.qd2, why: 'The tariff is paid only on imports, not on what domestic sellers supply.' }
      ], '3.A', { unit: 'dollars', hint: 'Tariff revenue = tariff per unit × imports after the tariff.' }),
      shadeStep('shade-dwl', 'Now shade the deadweight loss of the tariff.', sp, 'dwl', '4.B', 'The deadweight loss is two triangles: on the left, units now made at home at a cost above the world price; on the right, purchases buyers give up.',
        { 'tariff-revenue': 'That is the tariff revenue, which goes to the government. The loss is the two triangles beside it.' }),
      numStep('dwl', 'Calculate the deadweight loss, in dollars.', v.dwl, [
        { value: v.dwlS, why: 'That is only the triangle on the supply side. Add the one on the demand side.' },
        { value: v.dwlD, why: 'That is only the triangle on the demand side. Add the one on the supply side.' },
        { value: 2 * v.dwl, why: 'Each triangle is half of its rectangle: multiply by one half.' }
      ].filter(function(x, i, a){ return a.findIndex(function(y){ return Math.abs(y.value - x.value) < 1e-9; }) === i; }), '3.A', { unit: 'dollars' })
    ];
    return {
      type: 'tariff', ctx: ctx.id, topic: ctx.topic, text: text,
      figure: fig(m, sp, baseLegend(m, k).concat([[sub('P', 'W') + ', ' + sub('P', 'W + t'), money(v.at) + ' and ' + money(v.pt)], [sub('Q', 'S1') + ', ' + sub('Q', 'S2'), units(v.qs1) + ', ' + units(v.qs2)], [sub('Q', 'D2') + ', ' + sub('Q', 'D1'), units(v.qd2) + ', ' + units(v.qd1)]]), 'A tariff of ' + money(v.amount) + ' on a world price of ' + money(v.at) + '.'),
      steps: steps,
      solution: [
        'At ' + money(v.pt) + ' buyers want ' + units(v.qd2) + ' and domestic sellers offer ' + units(v.qs2) + ': imports fall from ' + units(v.imports1) + ' to ' + units(v.imports) + '.',
        'Tariff revenue = ' + money(v.amount) + ' × ' + units(v.imports) + ' = ' + money(v.rev) + '.',
        'DWL = ½ × ' + units(v.qs2 - v.qs1) + ' × ' + money(v.amount) + ' + ½ × ' + units(v.qd1 - v.qd2) + ' × ' + money(v.amount) + ' = ' + money(v.dwl) + '.'
      ],
      answer: { m: m, v: v, land: land }
    };
  }

  /* An import quota. The graph engine draws a tariff's line as "P(W + t)", which a quota does not have, so a quota
     problem gives the domestic market as a table of straight-line schedules (as Who pays a tax does) and the student
     finds the price at which imports equal the quota. The numbers are a tariff's of the same size (the same price,
     quantities and triangles); the rectangle goes to the license holders, who get the licenses free. */
  function genQuota(r, ctx){
    var m, k, gap, a, sp, at, tries = 0;
    do { m = drawMarket(r); k = market(m); a = r.pick([1, 1.5, 2]); gap = a + r.pick([1, 1.5]); at = k.eqG[1] - gap; sp = spec(m, { type: 'world', at: at * m.kP }); } while((bad(sp) || at - (-m.sS) < 0.75) && ++tries < 80);
    var v = values(m, { type: 'tariff', at: at * m.kP, amount: a * m.kP }), g = m.good, land = r.pick(COUNTRIES), quota = v.imports, wedge = v.amount;
    var rows = [];
    for(var j = 0; j <= 2 * gap + 1e-9; j++){ var p = R6(v.at + j * 0.5 * m.kP); rows.push({ p: p, qd: qAtD(m, p), qs: qAtS(m, p) }); }
    var table = '<table class="ls-tbl sl-tbl"><caption>' + land + '’s market for ' + g.many + ' (invented data; both schedules are straight lines)</caption><thead><tr><th scope="col">Price</th><th scope="col">Quantity demanded</th><th scope="col">Quantity supplied at home</th></tr></thead><tbody>' +
      rows.map(function(x){ return '<tr><th scope="row">' + money(x.p) + '</th><td>' + units(x.qd) + '</td><td>' + units(x.qs) + '</td></tr>'; }).join('') + '</tbody></table>';
    var text = '<p>' + land + ' imports ' + g.many + ' at a world price of ' + money(v.at) + '. It now sets an import <b>quota of ' + units(quota) + ' units</b>, and gives the import licenses free to a few importers. With no trade, ' + units(k.qe) + ' would sell at ' + money(k.pe) + '.</p>';
    // recheck N1: every option echoes the stem (import, licenses, imported units), not only the key
    var rc = dealW(r, [
      [['The importers who hold the licenses', 'The importers who were handed the licenses', 'The importers who hold the licenses, as a windfall', 'The importers who hold the licenses, keeping the difference on each unit'], 'Right. Each licensed unit is bought at ' + money(v.at) + ' and sold at ' + money(v.pt) + ': the quota rent of ' + money(v.rev) + ' goes to the license holders.'],
      [['The government, which issues the import licenses', 'The government, which hands out the import licenses and collects it like a tariff'], 'A tariff of the same size would give this rectangle to the government. Under a quota with free licenses no tax is collected: the license holders keep it.'],
      [['Domestic producers competing with the licensed imports', 'Domestic producers competing with the licensed imports, as added producer surplus'], 'Domestic producers gain the area above supply below ' + money(v.pt) + '; the rectangle is on the imported units, which they do not sell.'],
      [['Domestic buyers of the licensed imports, through a lower price', 'Domestic buyers of the licensed imports, who now pay less for each unit'], 'Buyers pay more under the quota (' + money(v.pt) + ' instead of ' + money(v.at) + '): they lose surplus, and this rectangle is part of what they lose.']
    ]);
    var steps = [
      numStep('price', 'With the quota, what price do buyers in ' + land + ' pay?', v.pt, [
        { value: v.at, why: 'That is the world price. With imports held to ' + units(quota) + ', the price at home rises until quantity demanded minus quantity supplied at home equals the quota.' },
        { value: k.pe, why: 'That is the price with no trade. The quota still lets ' + units(quota) + ' units in: find the price at which the gap between the two schedules is ' + units(quota) + '.' }
      ].filter(function(x){ return Math.abs(x.value - v.pt) > 1e-9; }), '3.A', { unit: 'dollars', hint: 'Imports = quantity demanded − quantity supplied at home. Find the row where that gap is ' + units(quota) + '.' }),
      numStep('rent', 'How large is the quota rent (the gain to the license holders), in dollars?', v.rev, [
        { value: wedge * v.imports1, why: 'Use the imports the quota allows (' + units(quota) + '), not the imports before it (' + units(v.imports1) + ').' },
        { value: v.pt * quota, why: 'That is what buyers spend on imports. The rent is the price gap (' + money(v.pt) + ' − ' + money(v.at) + ') times the quota.' }
      ], '3.A', { unit: 'dollars', hint: 'Quota rent = (price at home − world price) × the quota.' }),
      numStep('dwl', 'Calculate the deadweight loss of the quota, in dollars.', v.dwl, [
        { value: v.dwlS, why: 'That is only the triangle on the supply side (units now made at home at a cost above the world price). Add the one on the demand side.' },
        { value: v.dwlD, why: 'That is only the triangle on the demand side (purchases buyers give up). Add the one on the supply side.' },
        { value: 2 * v.dwl, why: 'Each triangle is half of its rectangle: multiply by one half.' },
        { value: v.dwl + v.rev, why: 'The quota rent is not lost: it goes to the license holders. The loss is the two triangles.' }
      ].filter(function(x, i, A){ return Math.abs(x.value - v.dwl) > 1e-9 && A.findIndex(function(y){ return Math.abs(y.value - x.value) < 1e-9; }) === i; }), '3.A', { unit: 'dollars', hint: 'DWL = ½ × (rise in home supply) × price gap + ½ × (fall in quantity demanded) × price gap.' }),
      choice('rent-who', 'Who gets the rectangle between the world price and the price at home, over the ' + units(quota) + ' imported units?', rc.options, rc.correct, rc.why, '2.B')
    ];
    return {
      type: 'tariff', variant: 'quota', ctx: ctx.id, topic: ctx.topic, text: text, table: table,
      steps: steps,
      solution: [
        'Imports = quantity demanded − quantity supplied at home. At ' + money(v.pt) + ' buyers want ' + units(v.qd2) + ' and home sellers offer ' + units(v.qs2) + ': a gap of ' + units(quota) + ', the quota. So the price at home is ' + money(v.pt) + ' (imports were ' + units(v.imports1) + ' at ' + money(v.at) + ').',
        'Quota rent = (' + money(v.pt) + ' − ' + money(v.at) + ') × ' + units(quota) + ' = ' + money(v.rev) + ', to the license holders.',
        'DWL = ½ × ' + units(v.qs2 - v.qs1) + ' × ' + money(wedge) + ' + ½ × ' + units(v.qd1 - v.qd2) + ' × ' + money(wedge) + ' = ' + money(v.dwl) + '.'
      ],
      answer: { m: m, v: v, land: land, quota: quota }
    };
  }

  var GEN = { surplus: genSurplus, control: genControl, tax: genTax, incidence: genIncidence, subsidy: genSubsidy, trade: genTrade, tariff: genTariff };
  var TYPES = Object.keys(GEN);
  function generate(r, ctx, type){
    var t = type && GEN[type] ? type : r.pick(ctx.types || TYPES);
    if((ctx.types || TYPES).indexOf(t) < 0) t = r.pick(ctx.types || TYPES);
    return GEN[t](r, ctx);
  }

  M.register('surplusLab', {
    POLICIES: POLICIES, TYPES: TYPES, GOODS: GOODS, SCALES: SCALES, COUNTRIES: COUNTRIES,
    spec: spec, market: market, values: values, partition: partition, incidence: incidence,
    money: money, units: units, qAtD: qAtD, qAtS: qAtS, pD: pD, pS: pS, generate: generate
  });
})(typeof window !== 'undefined' ? window : globalThis);
