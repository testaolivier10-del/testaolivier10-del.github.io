/* Foreign exchange lab model: ApMacroMath.forexLab (docs/apmacro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T4, docs/apmacro-briefs/t4.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmacro-tool-checks/forex-lab.mjs) and the
   test (scripts/test/apmacro-tool-forex-lab.test.mjs) run exactly this code.

   The market for currency X (ApMacroGraph kind "forex", names { currency: X,
   other: Y}): the vertical axis is the price of X in Ys per X (authoring guide,
   "the foreign exchange axis ratio"). H is X's home economy, F is Y's.
     demand for Xs  = F's residents buying H's goods, services and assets
     supply of Xs   = H's residents buying F's goods, services and assets
   The mirror market for Y moves the other curve the same way (more demand for
   Xs is more supply of Ys), so X appreciates exactly when Y depreciates.

     CUR, PAIRS                the currencies and the pairs drills use
     SHOCKS                    { id, set, curve, dir, group, label, text(H,F,X,Y), because, link,
                               also (the price-level changes: the other curve's push the same way) }
     capital(id)               policy changes: 'in' (more capital into H), 'less' (less into H),
                               'out' (out of H into F); goods changes: null
     mirror(curve)             D <-> S
     value(curve, dir)         +1 X appreciates, -1 depreciates
     rate(base, y)             the price of X shown at height y (display only)
     generate(r, ctx, type)    a drill problem; types axis, shift, nx, flows
   A graph step is ApMacroTools.drill's "graph" kind ({ kind: 'graph', spec, explain }). */
(function(root){
  'use strict';
  var M = root.ApMacroMath;
  if(!M) return;
  function C(){ return root.ApMacroCalc; }

  var CUR = {
    dollar: { place: 'the United States', people: 'Americans', adj: 'American', bank: 'the Federal Reserve' },
    euro: { place: 'the euro area', people: 'Europeans', adj: 'European', bank: 'the European Central Bank' },
    peso: { place: 'Mexico', people: 'Mexicans', adj: 'Mexican', bank: 'the Bank of Mexico' },
    pound: { place: 'the United Kingdom', people: 'British households', adj: 'British', bank: 'the Bank of England' },
    rupee: { place: 'India', people: 'Indians', adj: 'Indian', bank: 'the Reserve Bank of India' }
  };
  // [currency X, other Y, prices of X in Ys per X near today's (illustrative), item prices in Xs]
  var PAIRS = [
    ['euro', 'dollar', [1, 1.1, 1.2, 1.25], [20, 40, 50, 100]],
    ['dollar', 'euro', [0.8, 0.9, 0.95, 1], [20, 50, 100, 200]],
    ['peso', 'dollar', [0.04, 0.05, 0.0625], [200, 400, 1000]],
    ['dollar', 'peso', [16, 18, 20, 25], [10, 20, 50]],
    ['pound', 'euro', [1.1, 1.15, 1.2, 1.25], [20, 40, 100]],
    ['euro', 'pound', [0.8, 0.85, 0.9], [20, 40, 100]],
    ['rupee', 'dollar', [0.0115, 0.012, 0.0125], [800, 2000, 4000]],
    ['dollar', 'pound', [0.75, 0.8, 0.85], [20, 50, 100]]
  ];
  /* The drills' currencies (graded content uses invented countries and
     currencies, docs/apmacro-authoring-guide.md "Invented countries"): the
     same pairs and price ranges as the real ones above, which only the
     Explore view uses, labeled illustrative. */
  var DRILL_CUR = {
    kor: { place: 'Korvania', people: 'Korvanians', adj: 'Korvanian', bank: 'the Bank of Korvania' },
    sel: { place: 'Seluna', people: 'Selunans', adj: 'Selunan', bank: 'the Bank of Seluna' },
    varo: { place: 'Vashtia', people: 'Vashtians', adj: 'Vashtian', bank: 'the Bank of Vashtia' },
    ruv: { place: 'Ruvelle', people: 'Ruvellans', adj: 'Ruvellan', bank: 'the Bank of Ruvelle' },
    nim: { place: 'Nimbria', people: 'Nimbrians', adj: 'Nimbrian', bank: 'the Bank of Nimbria' }
  };
  var DRILL_PAIRS = [
    ['sel', 'kor', [1, 1.1, 1.2, 1.25], [20, 40, 50, 100]],
    ['kor', 'sel', [0.8, 0.9, 0.95, 1], [20, 50, 100, 200]],
    ['varo', 'kor', [0.04, 0.05, 0.0625], [200, 400, 1000]],
    ['kor', 'varo', [16, 18, 20, 25], [10, 20, 50]],
    ['ruv', 'sel', [1.1, 1.15, 1.2, 1.25], [20, 40, 100]],
    ['sel', 'ruv', [0.8, 0.85, 0.9], [20, 40, 100]],
    ['nim', 'kor', [0.0115, 0.012, 0.0125], [800, 2000, 4000]],
    ['kor', 'ruv', [0.75, 0.8, 0.85], [20, 50, 100]]
  ];
  function pairOf(X, Y){ for(var i = 0; i < PAIRS.length; i++) if(PAIRS[i][0] === X && PAIRS[i][1] === Y) return PAIRS[i]; return null; }
  function poss(place){ return place + (/s$/.test(place) ? '\u2019' : '\u2019s'); }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function pl(w){ return /s$/.test(w) ? w : w + 's'; }
  function plv(v, w){ return +v === 1 ? w : pl(w); }   // "1 kor", "1.20 kors"

  /* ------------------------------------------------------------ shocks */
  // In the market for X. set: 'goods' (tastes, incomes, price levels) or
  // 'policy' (interest rates and policy). `t(H, F, X, Y)` writes the scenario;
  // `l` the link in the chain.
  var SHOCKS = [
    { id: 'tastes-f', set: 'goods', curve: 'D', dir: 1, group: 'Tastes', label: 'Foreign tastes shift toward its goods',
      t: function(H, F){ return F.people + ' develop a taste for ' + H.adj + ' goods and buy more of them.'; }, because: 'more foreign buying of its goods',
      l: function(H, F, X){ return F.people + ' need more ' + pl(X) + ' to pay for ' + H.adj + ' goods, so the demand for ' + pl(X) + ' shifts right.'; } },
    { id: 'tastes-f-down', set: 'goods', curve: 'D', dir: -1, group: 'Tastes', label: 'Its goods go out of fashion abroad',
      t: function(H, F){ return H.adj + ' goods go out of fashion with ' + F.people + ', who buy fewer of them.'; }, because: 'less foreign buying of its goods',
      l: function(H, F, X){ return F.people + ' need fewer ' + pl(X) + ', so the demand for ' + pl(X) + ' shifts left.'; } },
    { id: 'tastes-h', set: 'goods', curve: 'S', dir: 1, group: 'Tastes', label: 'Its residents want more foreign goods',
      t: function(H, F){ return H.people + ' want more ' + F.adj + ' goods and buy more of them.'; }, because: 'more buying of foreign goods by its residents',
      l: function(H, F, X, Y){ return 'To pay, ' + H.people + ' sell ' + pl(X) + ' for ' + pl(Y) + ', so the supply of ' + pl(X) + ' shifts right.'; } },
    { id: 'income-f', set: 'goods', curve: 'D', dir: 1, group: 'Incomes', label: 'Incomes rise abroad',
      t: function(H, F){ return 'Real incomes rise in ' + F.place + ', so ' + F.people + ' buy more imports, ' + H.adj + ' goods among them.'; }, because: 'rising incomes abroad',
      l: function(H, F, X){ return 'More ' + H.adj + ' exports means more demand for ' + pl(X) + ': the demand curve shifts right.'; } },
    { id: 'income-f-down', set: 'goods', curve: 'D', dir: -1, group: 'Incomes', label: 'A recession abroad',
      t: function(H, F){ return 'A recession cuts real incomes in ' + F.place + ', so ' + F.people + ' buy fewer imports, ' + H.adj + ' goods among them.'; }, because: 'falling incomes abroad',
      l: function(H, F, X){ return 'Fewer ' + H.adj + ' exports means less demand for ' + pl(X) + ': the demand curve shifts left.'; } },
    { id: 'income-h', set: 'goods', curve: 'S', dir: 1, group: 'Incomes', label: 'Incomes rise at home',
      t: function(H, F){ return 'Real incomes rise in ' + H.place + ', so ' + H.people + ' buy more imports from ' + F.place + '.'; }, because: 'rising incomes at home',
      l: function(H, F, X, Y){ return H.people + ' sell ' + pl(X) + ' to buy the ' + pl(Y) + ' they pay with, so the supply of ' + pl(X) + ' shifts right.'; } },
    { id: 'prices-h', set: 'goods', curve: 'D', dir: -1, group: 'Price levels', label: 'Its price level rises faster',
      t: function(H, F){ return 'The price level in ' + H.place + ' rises faster than in ' + F.place + ', so ' + F.people + ' buy fewer of the now pricier ' + H.adj + ' goods.'; }, because: 'relatively higher prices at home',
      l: function(H, F, X){ return F.people + ' need fewer ' + pl(X) + ', so the demand for ' + pl(X) + ' shifts left.'; },
      also: function(H, F, X){ return 'At the same time ' + H.people + ' buy more of the now relatively cheaper ' + F.adj + ' goods, which shifts the supply of ' + pl(X) + ' right. Either way the ' + X + ' depreciates.'; } },
    { id: 'prices-f', set: 'goods', curve: 'S', dir: -1, group: 'Price levels', label: 'Prices rise faster abroad',
      t: function(H, F){ return 'The price level in ' + F.place + ' rises faster than in ' + H.place + ', so ' + H.people + ' buy fewer of the now pricier ' + F.adj + ' goods.'; }, because: 'relatively higher prices abroad',
      l: function(H, F, X){ return H.people + ' sell fewer ' + pl(X) + ', so the supply of ' + pl(X) + ' shifts left.'; },
      also: function(H, F, X){ return 'At the same time ' + F.people + ' buy more of the now relatively cheaper ' + H.adj + ' goods, which shifts the demand for ' + pl(X) + ' right. Either way the ' + X + ' appreciates.'; } },
    { id: 'tourism', set: 'goods', curve: 'D', dir: 1, group: 'Tastes', label: 'More foreign tourists visit',
      t: function(H, F){ return 'More tourists from ' + F.place + ' spend their holidays in ' + H.place + '.'; }, because: 'more foreign tourists',
      l: function(H, F, X){ return 'Tourists pay in ' + pl(X) + ', so the demand for ' + pl(X) + ' shifts right.'; } },
    { id: 'rate-h', set: 'policy', curve: 'D', dir: 1, group: 'Real interest rates', label: 'Its real interest rate rises',
      t: function(H, F){ return 'The real interest rate in ' + H.place + ' rises relative to ' + F.place + ', so ' + F.adj + ' investors buy more ' + H.adj + ' bonds.'; }, because: 'a higher real interest rate at home',
      l: function(H, F, X){ return 'Financial capital flows into ' + H.place + ': investors need ' + pl(X) + ' to buy its bonds, so the demand for ' + pl(X) + ' shifts right.'; } },
    { id: 'rate-h-down', set: 'policy', curve: 'D', dir: -1, group: 'Real interest rates', label: 'Its real interest rate falls',
      t: function(H, F){ return 'The real interest rate in ' + H.place + ' falls relative to ' + F.place + ', so ' + F.adj + ' investors buy fewer ' + H.adj + ' bonds.'; }, because: 'a lower real interest rate at home',
      l: function(H, F, X){ return 'Less financial capital flows into ' + H.place + ', so the demand for ' + pl(X) + ' shifts left.'; } },
    { id: 'rate-f', set: 'policy', curve: 'S', dir: 1, group: 'Real interest rates', label: 'Real interest rates rise abroad',
      t: function(H, F){ return 'The real interest rate in ' + F.place + ' rises relative to ' + H.place + ', so ' + H.adj + ' investors buy more ' + F.adj + ' bonds.'; }, because: 'a higher real interest rate abroad',
      l: function(H, F, X, Y){ return 'Financial capital flows out of ' + H.place + ': investors sell ' + pl(X) + ' for ' + pl(Y) + ', so the supply of ' + pl(X) + ' shifts right.'; } },
    { id: 'mp-h-tight', set: 'policy', curve: 'D', dir: 1, group: 'Policy', label: 'Its central bank raises rates',
      t: function(H, F){ return cap(H.bank) + ' raises its policy rate (contractionary monetary policy), so real interest rates in ' + H.place + ' rise and ' + F.adj + ' investors buy more ' + H.adj + ' bonds.'; }, because: 'contractionary monetary policy at home',
      l: function(H, F, X){ return 'Higher real interest rates draw financial capital into ' + H.place + ', so the demand for ' + pl(X) + ' shifts right.'; } },
    { id: 'mp-h-easy', set: 'policy', curve: 'D', dir: -1, group: 'Policy', label: 'Its central bank cuts rates',
      t: function(H, F){ return cap(H.bank) + ' cuts its policy rate (expansionary monetary policy), so real interest rates in ' + H.place + ' fall and ' + F.adj + ' investors buy fewer ' + H.adj + ' bonds.'; }, because: 'expansionary monetary policy at home',
      l: function(H, F, X){ return 'Lower real interest rates draw less financial capital into ' + H.place + ', so the demand for ' + pl(X) + ' shifts left.'; } },
    { id: 'deficit-h', set: 'policy', curve: 'D', dir: 1, group: 'Policy', label: 'Its government borrows more',
      t: function(H, F){ return 'The government of ' + H.place + ' runs a larger budget deficit; its borrowing raises the real interest rate there, so ' + F.adj + ' investors buy more ' + H.adj + ' bonds.'; }, because: 'a higher real interest rate from government borrowing',
      l: function(H, F, X){ return 'Higher real interest rates draw financial capital into ' + H.place + ', so the demand for ' + pl(X) + ' shifts right.'; } },
    { id: 'tastes-h-down', set: 'goods', curve: 'S', dir: -1, group: 'Tastes', label: 'Its residents tire of foreign goods',
      t: function(H, F){ return H.people + ' lose interest in ' + F.adj + ' goods and buy fewer of them.'; }, because: 'less buying of foreign goods by its residents',
      l: function(H, F, X, Y){ return H.people + ' need fewer ' + pl(Y) + ', so they sell fewer ' + pl(X) + ': the supply of ' + pl(X) + ' shifts left.'; } },
    { id: 'income-h-down', set: 'goods', curve: 'S', dir: -1, group: 'Incomes', label: 'A recession at home',
      t: function(H, F){ return 'A recession cuts real incomes in ' + H.place + ', so ' + H.people + ' buy fewer imports from ' + F.place + '.'; }, because: 'falling incomes at home',
      l: function(H, F, X){ return 'Fewer imports means ' + H.people + ' sell fewer ' + pl(X) + ': the supply of ' + pl(X) + ' shifts left.'; } },
    { id: 'tourism-down', set: 'goods', curve: 'D', dir: -1, group: 'Tastes', label: 'Fewer foreign tourists visit',
      t: function(H, F){ return 'Fewer tourists from ' + F.place + ' spend their holidays in ' + H.place + '.'; }, because: 'fewer foreign tourists',
      l: function(H, F, X){ return 'Tourists pay in ' + pl(X) + ', so with fewer of them the demand for ' + pl(X) + ' shifts left.'; } },
    { id: 'tourism-h', set: 'goods', curve: 'S', dir: 1, group: 'Tastes', label: 'Its residents travel abroad more',
      t: function(H, F){ return 'More ' + H.people + ' take their holidays in ' + F.place + '.'; }, because: 'more travel abroad by its residents',
      l: function(H, F, X, Y){ return 'Travelers sell ' + pl(X) + ' for the ' + pl(Y) + ' they spend abroad, so the supply of ' + pl(X) + ' shifts right.'; } },
    { id: 'rate-f-down', set: 'policy', curve: 'S', dir: -1, group: 'Real interest rates', label: 'Real interest rates fall abroad',
      t: function(H, F){ return 'The real interest rate in ' + F.place + ' falls relative to ' + H.place + ', so ' + H.adj + ' investors buy fewer ' + F.adj + ' bonds.'; }, because: 'a lower real interest rate abroad',
      l: function(H, F, X, Y){ return H.adj + ' investors sell fewer ' + pl(X) + ' for ' + pl(Y) + ', so the supply of ' + pl(X) + ' shifts left.'; } },
    { id: 'deficit-h-down', set: 'policy', curve: 'D', dir: -1, group: 'Policy', label: 'Its government borrows less',
      t: function(H, F){ return 'The government of ' + H.place + ' cuts its budget deficit; with less borrowing the real interest rate there falls, so ' + F.adj + ' investors buy fewer ' + H.adj + ' bonds.'; }, because: 'a lower real interest rate from less government borrowing',
      l: function(H, F, X){ return 'Lower real interest rates draw less financial capital into ' + H.place + ', so the demand for ' + pl(X) + ' shifts left.'; } },
    { id: 'mp-f-easy', set: 'policy', curve: 'S', dir: -1, group: 'Policy', label: 'The other central bank cuts rates',
      t: function(H, F){ return cap(F.bank) + ' cuts its policy rate, so real interest rates in ' + F.place + ' fall and ' + H.adj + ' investors buy fewer ' + F.adj + ' bonds.'; }, because: 'lower real interest rates abroad',
      l: function(H, F, X, Y){ return H.adj + ' investors sell fewer ' + pl(X) + ' for ' + pl(Y) + ', so the supply of ' + pl(X) + ' shifts left.'; } },
    { id: 'mp-f-tight', set: 'policy', curve: 'S', dir: 1, group: 'Policy', label: 'The other central bank raises rates',
      t: function(H, F){ return cap(F.bank) + ' raises its policy rate, so real interest rates in ' + F.place + ' rise and ' + H.adj + ' investors buy more ' + F.adj + ' bonds.'; }, because: 'higher real interest rates abroad',
      l: function(H, F, X, Y){ return H.adj + ' investors sell ' + pl(X) + ' for ' + pl(Y) + ', so the supply of ' + pl(X) + ' shifts right.'; } }
  ];
  function shock(id){ for(var i = 0; i < SHOCKS.length; i++) if(SHOCKS[i].id === id) return SHOCKS[i]; return null; }
  function capital(id){
    var s = shock(id);
    if(!s || s.set !== 'policy') return null;
    return s.curve === 'D' ? (s.dir > 0 ? 'in' : 'less') : 'out';
  }
  function mirror(curve){ return curve === 'D' ? 'S' : 'D'; }
  function value(curve, dir){ return curve === 'D' ? dir : -dir; }
  /* The price of X drawn at height y (5 is the starting rate). The mirror market
     sits at 10 - y, so its price is exactly 1 / this one. Display only. */
  var K = 0.1;
  function rate(base, y){ return base * Math.exp(K * (y - 5)); }

  /* ------------------------------------------------------------ steps */
  function choice(key, label, options, correct, why, practice, extra){
    var s = { key: key, kind: 'choice', label: label, options: options, correct: correct, why: why, practice: practice, level: 'apply' };
    for(var k in (extra || {})) s[k] = extra[k];
    return s;
  }
  /* A graph step: ApMacroTools.drill's "graph" kind (drawn with
     ApMacroGraph, graded by ApMacroGrade.graph); explain is shown when right. */
  function graphStep(key, label, spec, practice, okWhy){
    return { key: key, kind: 'graph', spec: spec, label: label, explain: okWhy, practice: practice, level: 'apply' };
  }
  function setup(r){
    var p = r.pick(DRILL_PAIRS);
    return { X: p[0], Y: p[1], H: DRILL_CUR[p[0]], F: DRILL_CUR[p[1]], rates: p[2], amounts: p[3] };
  }
  function curveText(c, d, X){ return (c === 'D' ? 'Demand for ' : 'Supply of ') + pl(X) + ' shifts ' + (d > 0 ? 'right' : 'left'); }
  function valueChoice(z, v){
    var X = z.X, Y = z.Y;
    var opts = ['The ' + X + ' appreciates against the ' + Y, 'The ' + X + ' depreciates against the ' + Y, 'The value of the ' + X + ' does not change'];
    var why = [
      v > 0 ? 'Right: the price of the ' + X + ' (' + pl(Y) + ' per ' + X + ') rises, so one ' + X + ' buys more ' + pl(Y) + '.' : 'The price of the ' + X + ' falls here: one ' + X + ' buys fewer ' + pl(Y) + '. That is a depreciation.',
      v < 0 ? 'Right: the price of the ' + X + ' (' + pl(Y) + ' per ' + X + ') falls, so one ' + X + ' buys fewer ' + pl(Y) + '.' : 'The price of the ' + X + ' rises here: one ' + X + ' buys more ' + pl(Y) + '. That is an appreciation.',
      'The shift moves the equilibrium price of the ' + X + ', and a currency’s price is its value.'
    ];
    return { opts: opts, why: why, correct: v > 0 ? 0 : 1 };
  }
  function shiftSpec(z, sh){
    var spec = { kind: 'forex', names: { currency: z.X, other: z.Y }, do: ['shift', 'equilibrium'], movable: ['D', 'S'],
      key: { shifts: [{ curve: sh.curve, dir: sh.dir > 0 ? 'right' : 'left' }], because: sh.because }, slips: {} };
    spec.slips[mirror(sh.curve)] = sh.curve === 'D'
      ? 'Here the change is in what ' + z.F.people + ' buy from ' + z.H.place + ': they pay with ' + pl(z.X) + ', so it is the demand for ' + pl(z.X) + '.'
      : 'Here the change is in what ' + z.H.people + ' buy from ' + z.F.place + ': they sell ' + pl(z.X) + ' to pay, so it is the supply of ' + pl(z.X) + '.';
    // Relative price levels move both sides of the market (Explore's "Prices rise faster" moves both curves): the named
    // buyers' curve alone is the key, and that curve with the other side's push the same way is accepted too (review M2).
    if(sh.also) spec.key.alt = [[{ curve: sh.curve, dir: sh.dir > 0 ? 'right' : 'left' }, { curve: mirror(sh.curve), dir: sh.dir > 0 ? 'left' : 'right' }]];
    return spec;
  }

  /* --------------------------------------------------- dealing options */
  /* Tools v2 depth pass (docs/tools-v2-apmacro-forex-lab-brief.md): options may come in several wordings; deal() picks
     the wordings and distractors so the key is seldom the only longest or shortest option (the drill shuffles them). */
  function plainLen(t){ return String(t).replace(/<[^>]+>/g, '').length; }
  function extreme(L, k){ var mx = Math.max.apply(null, L), mn = Math.min.apply(null, L); return (L[k] === mx && L.filter(function(x){ return x === mx; }).length === 1) || (L[k] === mn && L.filter(function(x){ return x === mn; }).length === 1); }
  function deal(r, key, wrongs, n){
    var best = null;
    for(var tries = 0; tries < 40; tries++){
      var ws = M.shuffle(r, wrongs).slice(0, n == null ? wrongs.length : n), opts = [r.pick([].concat(key.t))].concat(ws.map(function(w){ return r.pick([].concat(w.t)); }));
      if(new Set(opts).size !== opts.length) continue;
      best = { opts: opts, why: [key.why].concat(ws.map(function(w){ return w.why; })) };
      if(!extreme(opts.map(plainLen), 0)) break;
    }
    return best;
  }
  function dchoice(key, label, d, practice, extra){ return choice(key, label, d.opts, 0, d.why, practice, extra); }
  function fx4(x){ return M.fmt(x, 4); }
  /* a new rate on the same list, the way the shift moved it (v > 0: the price of X rises) */
  function rateMove(r, z, v){
    var R = z.rates.slice().sort(function(a, b){ return a - b; }), i = r.int(0, R.length - 2);
    return v > 0 ? [R[i], R[i + 1 + r.int(0, R.length - 2 - i)]] : [R[i + 1 + r.int(0, R.length - 2 - i)], R[i]];
  }

  /* --------------------------------------------------- type: shift */
  function genShift(r, ctx){
    var z = setup(r), set = ctx.set || 'goods';
    var list = SHOCKS.filter(function(s){ return s.set === set; }), sh = r.pick(list);
    var X = z.X, Y = z.Y, v = value(sh.curve, sh.dir), spec = shiftSpec(z, sh), vc = valueChoice(z, v);
    var mc = mirror(sh.curve), mo = [['D', 1], ['D', -1], ['S', 1], ['S', -1]], mC = -1;
    mo.forEach(function(o, i){ if(o[0] === mc && o[1] === sh.dir) mC = i; });
    var mWhy = mo.map(function(o, i){
      if(i === mC) return sh.curve === 'D'
        ? 'Right: to get ' + pl(X) + ', ' + z.F.people + ' pay with ' + pl(Y) + ', so ' + (sh.dir > 0 ? 'more' : 'less') + ' demand for ' + pl(X) + ' is ' + (sh.dir > 0 ? 'more' : 'less') + ' supply of ' + pl(Y) + '. The ' + Y + ' ' + (v > 0 ? 'depreciates' : 'appreciates') + '.'
        : 'Right: ' + z.H.people + ' sell ' + pl(X) + ' to buy ' + pl(Y) + ', so ' + (sh.dir > 0 ? 'more' : 'less') + ' supply of ' + pl(X) + ' is ' + (sh.dir > 0 ? 'more' : 'less') + ' demand for ' + pl(Y) + '. The ' + Y + ' ' + (v > 0 ? 'depreciates' : 'appreciates') + '.';
      if(o[0] === sh.curve) return 'The mirror market shows the other curve: ' + (sh.curve === 'D' ? 'demand for ' + pl(X) + ' is supply of ' + pl(Y) : 'supply of ' + pl(X) + ' is demand for ' + pl(Y)) + '.';
      return 'Right curve, wrong direction: the ' + Y + ' must move opposite to the ' + X + '; if one appreciates, the other depreciates.';
    });
    // the mirror rate: the price of the Y is 1 ÷ the price of the X, at every moment
    var pp = rateMove(r, z, v), inv = C().evaluate({ fn: 'inverseRate', args: [pp[1]] });
    var invStep = { key: 'inverse', kind: 'num', label: 'Suppose the price of the ' + X + ' settles at ' + pp[1] + ' ' + plv(pp[1], Y) + ' per ' + X + ' (it was ' + pp[0] + '). What is the price of the ' + Y + ' now, in ' + pl(X) + ' per ' + Y + '?',
      cell: M.cell(inv, 0.005, [{ value: pp[1], why: 'That is the price of the ' + X + '. The price of the ' + Y + ' is its inverse: 1 ÷ ' + pp[1] + '.' }, { value: 1 / pp[0], why: 'That is the price of the ' + Y + ' before the change. Use the new rate: 1 ÷ ' + pp[1] + '.' }]), unit: pl(X) + ' per ' + Y, practice: '2.B', level: 'apply', d: 4 };
    return {
      type: 'shift', ctx: ctx.id, topic: ctx.topic,
      text: '<p>The graph is the market for ' + pl(X) + ' (priced in ' + pl(Y) + ' per ' + X + '). <b>' + sh.t(z.H, z.F, X, Y) + '</b></p>',
      figure: { spec: spec },
      steps: [
        graphStep('graph', 'Shift the curve this change moves in the market for ' + pl(X) + ', then put E2 where the curves cross now.', spec, '4.C', sh.l(z.H, z.F, X, Y)),
        choice('value', 'What happens to the value of the ' + X + '?', vc.opts, vc.correct, vc.why, '3.A'),
        choice('mirror', sh.also ? 'Take ' + (sh.curve === 'D' ? z.F.people + ' buying fewer ' + z.H.adj : z.H.people + ' buying fewer ' + z.F.adj) + ' goods. In the market for ' + pl(Y) + ', which curve does that shift?' : 'In the market for ' + pl(Y) + ', which curve shifts?', mo.map(function(o){ return curveText(o[0], o[1], Y); }), mC, mWhy, '3.B'),
        invStep
      ],
      solution: [
        sh.l(z.H, z.F, X, Y),
        'The price of the ' + X + ' ' + (v > 0 ? 'rises: the ' + X + ' appreciates.' : 'falls: the ' + X + ' depreciates.'),
        'In the mirror market ' + curveText(mc, sh.dir, Y).toLowerCase() + ', so the ' + Y + ' ' + (v > 0 ? 'depreciates' : 'appreciates') + '.',
        'At ' + pp[1] + ' ' + plv(pp[1], Y) + ' per ' + X + ', one ' + Y + ' costs 1 ÷ ' + pp[1] + ' = ' + fx4(inv) + ' ' + plv(fx4(inv), X) + ' (it was ' + fx4(1 / pp[0]) + '): the ' + Y + ' ' + (v > 0 ? 'depreciated' : 'appreciated') + '.'
      ],
      answer: { curve: sh.curve, dir: sh.dir, value: v, mirror: mc, X: X, Y: Y, p1: pp[0], p2: pp[1], inverse: inv }, shock: sh.id
    };
  }

  /* ---------------------------------------------------- type: axis */
  function genAxis(r, ctx){
    var z = setup(r), X = z.X, Y = z.Y, RATES = z.rates;
    var i1 = r.int(0, RATES.length - 1), i2 = i1; while(i2 === i1) i2 = r.int(0, RATES.length - 1);
    var p1 = RATES[i1], p2 = RATES[i2], up = p2 > p1, A = r.pick(z.amounts);
    var inv = C().evaluate({ fn: 'inverseRate', args: [p2] }), inv1 = C().evaluate({ fn: 'inverseRate', args: [p1] });
    var cost = C().evaluate({ fn: 'convert', args: [A, p2] });
    var spec = { kind: 'forex', names: { currency: X, other: Y }, do: ['label'] };
    var dirs = ['The ' + X + ' appreciated and the ' + Y + ' depreciated', 'The ' + X + ' depreciated and the ' + Y + ' appreciated', 'Both currencies appreciated', 'Neither changed in value: only the quantity changed'];
    var dWhy = [
      up ? 'Right: one ' + X + ' now buys more ' + pl(Y) + ' (' + p2 + ' instead of ' + p1 + '), and so one ' + Y + ' buys fewer ' + pl(X) + '.' : 'The price of the ' + X + ' fell from ' + p1 + ' to ' + p2 + ' ' + plv(p2, Y) + ': one ' + X + ' buys fewer ' + pl(Y) + ', a depreciation.',
      !up ? 'Right: one ' + X + ' now buys fewer ' + pl(Y) + ' (' + p2 + ' instead of ' + p1 + '), and so one ' + Y + ' buys more ' + pl(X) + '.' : 'The price of the ' + X + ' rose from ' + p1 + ' to ' + p2 + ' ' + plv(p2, Y) + ': one ' + X + ' buys more ' + pl(Y) + ', an appreciation.',
      'Two currencies cannot both gain against each other: the price of one is the inverse of the price of the other.',
      'The price on the axis changed, and a currency’s price is its value.'
    ];
    var fx = function(x){ return M.fmt(x, 4); };
    return {
      type: 'axis', ctx: ctx.id, topic: ctx.topic,
      text: '<p>In the market for ' + pl(X) + ', the price of the ' + X + ' moves from <b>' + p1 + '</b> to <b>' + p2 + ' ' + plv(p2, Y) + ' per ' + X + '</b>.</p>',
      figure: { spec: spec },
      steps: [
        graphStep('graph', 'Label the market for ' + pl(X) + ': both axes and both curves (the menus under the graph).', spec, '4.A', 'The price of the ' + X + ' is in ' + pl(Y) + ' per ' + X + ', and the quantity is ' + pl(X) + ': this is the market for ' + pl(X) + '.'),
        choice('dir', 'What happened to the two currencies?', dirs, up ? 0 : 1, dWhy, '1.A'),
        { key: 'inverse', kind: 'num', label: 'What is the new price of the ' + Y + ', in ' + pl(X) + ' per ' + Y + '?', cell: M.cell(inv, 0.005, [{ value: p2, why: 'That is the price of the ' + X + '. The price of the ' + Y + ' is its inverse: 1 ÷ ' + p2 + '.' }, { value: inv1, why: 'That is the inverse of the old rate. Use the new price, ' + p2 + '.' }]), unit: pl(X) + ' per ' + Y, practice: '2.B', level: 'apply' },
        { key: 'convert', kind: 'num', label: 'At the new rate, how many ' + pl(Y) + ' does a buyer in ' + z.F.place + ' pay for a ' + A + '-' + X + ' ' + z.H.adj + ' good?', cell: M.cell(cost, 0.005, [{ value: A / p2, why: 'Dividing flips the ratio. The rate is ' + pl(Y) + ' per ' + X + ', so multiply ' + pl(X) + ' by it: ' + A + ' × ' + p2 + '.' }, { value: A * p1, why: 'That uses the old rate. Use the new price of the ' + X + ', ' + p2 + '.' }]), unit: pl(Y), practice: '2.B', level: 'apply' }
      ],
      solution: [
        'Vertical axis: price of the ' + X + ' (' + pl(Y) + ' per ' + X + '); horizontal axis: quantity of ' + pl(X) + '; demand slopes down, supply up.',
        'The price of the ' + X + ' ' + (up ? 'rose' : 'fell') + ', so the ' + X + (up ? ' appreciated' : ' depreciated') + ' and the ' + Y + (up ? ' depreciated' : ' appreciated') + '.',
        'Price of the ' + Y + ' = 1 ÷ ' + p2 + ' = ' + fx(inv) + ' ' + pl(X) + ' per ' + Y + '.',
        'Cost = ' + A + ' ' + pl(X) + ' × ' + p2 + ' ' + plv(p2, Y) + ' per ' + X + ' = ' + fx(cost) + ' ' + pl(Y) + '.'
      ],
      answer: { p1: p1, p2: p2, inverse: inv, cost: cost, A: A, X: X, Y: Y }
    };
  }

  /* ------------------------------------------------------ type: nx */
  function genNx(r, ctx){
    // The change has a cause (review S6): a capital-flow change (real rates, monetary policy, government borrowing), so the
    // student works out the direction first and trade moves only through the exchange rate.
    var z = setup(r), X = z.X, Y = z.Y, H = z.H, F = z.F, sh = r.pick(SHOCKS.filter(function(s){ return s.set === 'policy'; })), v = value(sh.curve, sh.dir), vc = valueChoice(z, v);
    var pp = rateMove(r, z, v), A = r.pick(z.amounts), before = A * pp[0], after = A * pp[1];
    var ex = deal(r,
      { t: v > 0 ? 'They cost more, so its exports fall' : 'They cost less, so its exports rise', why: v > 0 ? 'Right: each ' + X + ' now costs buyers more ' + pl(Y) + ', so ' + H.adj + ' goods are pricier abroad and exports fall.' : 'Right: each ' + X + ' now costs buyers fewer ' + pl(Y) + ', so ' + H.adj + ' goods are cheaper abroad and exports rise.' },
      [{ t: v > 0 ? 'They cost less, so its exports rise' : 'They cost more, so its exports fall', why: v > 0 ? 'With a stronger ' + X + ', buyers abroad need more ' + pl(Y) + ' per ' + X + ': ' + H.adj + ' goods get pricier for them.' : 'With a weaker ' + X + ', buyers abroad need fewer ' + pl(Y) + ' per ' + X + ': ' + H.adj + ' goods get cheaper for them.' },
       { t: ['Nothing changes: their prices in ' + pl(X) + ' did not move', 'Nothing changes for buyers abroad'], why: 'Buyers abroad pay in their own currency: the price in ' + pl(Y) + ' changes with the exchange rate even when the price in ' + pl(X) + ' does not.' }]);
    var im = deal(r, { t: v > 0 ? 'Imports rise' : 'Imports fall', why: v > 0 ? 'Right: a stronger ' + X + ' buys more ' + pl(Y) + ', so ' + F.adj + ' goods are cheaper for ' + H.people + '.' : 'Right: a weaker ' + X + ' buys fewer ' + pl(Y) + ', so ' + F.adj + ' goods are pricier for ' + H.people + '.' },
      [{ t: v > 0 ? 'Imports fall' : 'Imports rise', why: v > 0 ? 'A stronger ' + X + ' buys more ' + pl(Y) + ': imports from ' + F.place + ' get cheaper, so they rise.' : 'A weaker ' + X + ' buys fewer ' + pl(Y) + ': imports from ' + F.place + ' get pricier, so they fall.' },
       { t: ['Imports do not change', 'No change'], why: 'The exchange rate changes what imports cost in ' + pl(X) + ', so the amount bought changes.' }]);
    var nx = deal(r, { t: v > 0 ? ['Net exports fall, so AD shifts left', 'Net exports fall and AD shifts left'] : ['Net exports rise, so AD shifts right', 'Net exports rise and AD shifts right'], why: v > 0 ? 'Right: fewer exports and more imports cut net exports (X − M), a part of AD, so AD shifts left.' : 'Right: more exports and fewer imports raise net exports (X − M), a part of AD, so AD shifts right.' },
      [{ t: v > 0 ? ['Net exports rise, so AD shifts right', 'Net exports rise and AD shifts right'] : ['Net exports fall, so AD shifts left', 'Net exports fall and AD shifts left'], why: v > 0 ? 'A stronger currency makes exports pricier and imports cheaper: net exports fall.' : 'A weaker currency makes exports cheaper and imports pricier: net exports rise.' },
       { t: v > 0 ? ['Net exports fall, but AD does not change', 'Net exports fall; AD stays put'] : ['Net exports rise, but AD does not change', 'Net exports rise; AD stays put'], why: 'Net exports are a part of AD (C + I + G + X − M), so a change in them shifts AD.' },
       { t: v > 0 ? ['Net exports fall, so SRAS shifts left', 'Net exports fall and SRAS shifts left'] : ['Net exports rise, so SRAS shifts right', 'Net exports rise and SRAS shifts right'], why: 'Net exports are spending, so they move AD, not SRAS.' }]);
    var price = { key: 'abroad', kind: 'num', label: 'A ' + H.adj + ' good sells for ' + A + ' ' + pl(X) + ' at home. The price of the ' + X + ' goes from ' + pp[0] + ' to ' + pp[1] + ' ' + plv(pp[1], Y) + ' per ' + X + '. What does the good cost a buyer in ' + F.place + ' now, in ' + pl(Y) + '?',
      cell: M.cell(after, 0.005, [{ value: before, why: 'That is the price at the old rate. Use the new one: ' + A + ' × ' + pp[1] + '.' }, { value: A / pp[1], why: 'Dividing flips the ratio. The rate is ' + pl(Y) + ' per ' + X + ', so multiply: ' + A + ' × ' + pp[1] + '.' }]), unit: pl(Y), practice: '2.B', level: 'apply', d: 2 };
    return {
      type: 'nx', ctx: ctx.id, topic: ctx.topic,
      text: '<p><b>' + sh.t(H, F, X, Y) + '</b> Think about trade between ' + H.place + ' and ' + F.place + ', other things equal.</p>',
      figure: null,
      steps: [
        choice('value', 'What happens to the value of the ' + X + '?', vc.opts, vc.correct, vc.why, '3.A'),
        price,
        dchoice('exports', 'So what happens to the price of ' + H.adj + ' goods for buyers in ' + F.place + ', and to exports?', ex, '3.A'),
        dchoice('imports', 'What happens to imports into ' + H.place + ' from ' + F.place + '?', im, '3.A'),
        dchoice('nxad', 'So what happens to ' + poss(H.place) + ' net exports and aggregate demand?', nx, '3.B')
      ],
      solution: [
        sh.l(H, F, X, Y) + ' The ' + X + (v > 0 ? ' appreciates.' : ' depreciates.'),
        A + ' ' + pl(X) + ' × ' + pp[1] + ' = ' + M.fmt(after, 4) + ' ' + pl(Y) + ' (it was ' + M.fmt(before, 4) + ').',
        'A ' + (v > 0 ? 'stronger' : 'weaker') + ' ' + X + ' makes ' + H.adj + ' goods ' + (v > 0 ? 'pricier' : 'cheaper') + ' abroad: exports ' + (v > 0 ? 'fall' : 'rise') + '.',
        'It makes ' + F.adj + ' goods ' + (v > 0 ? 'cheaper' : 'pricier') + ' for ' + H.people + ': imports ' + (v > 0 ? 'rise' : 'fall') + '.',
        'Net exports ' + (v > 0 ? 'fall, so AD shifts left' : 'rise, so AD shifts right') + '.'
      ],
      answer: { value: v, X: X, Y: Y, A: A, p1: pp[0], p2: pp[1], abroad: after }, shock: sh.id
    };
  }

  /* --------------------------------------------------- type: flows */
  /* A real interest rate change moves both sides of the market: foreign
     investors buy more (or fewer) of its bonds, which is demand for X, and
     its own investors buy fewer (or more) foreign bonds, which is supply of
     X. The exam accepts either, so this kind says only that the rate
     changed and keys both (key.alt): the value, flow and net export steps
     are the same either way. The depth pass adds the numbers (both real rates)
     and the balance of payments: the financial account and the current account. */
  function genFlows(r, ctx){
    var z = setup(r), X = z.X, Y = z.Y, H = z.H, F = z.F, d = r() < 0.5 ? 1 : -1;
    var rf = r.pick([1, 1.5, 2, 2.5, 3, 3.5]), r0 = rf + r.pick([-0.5, 0, 0.5]), r1 = r0 + d * r.pick([0.5, 1, 1.5, 2]);
    var sh = shock(d > 0 ? 'rate-h' : 'rate-h-down'), spec = shiftSpec(z, sh), v = value('D', d), vc = valueChoice(z, v);
    spec.key.alt = [[{ curve: 'S', dir: d > 0 ? 'left' : 'right' }]];
    spec.slips = { S: 'Both curves can show it: ' + F.adj + ' investors buying ' + (d > 0 ? 'more' : 'fewer') + ' ' + H.adj + ' bonds shift the demand for ' + pl(X) + ' ' + (d > 0 ? 'right' : 'left') + ', and ' + H.adj + ' investors buying ' + (d > 0 ? 'fewer' : 'more') + ' foreign bonds shift the supply of ' + pl(X) + ' ' + (d > 0 ? 'left' : 'right') + '. Shifting supply ' + (d > 0 ? 'right' : 'left') + ' would move the price the wrong way.' };
    var either = sh.l(H, F, X, Y) + ' (Or: ' + H.adj + ' investors buy ' + (d > 0 ? 'fewer' : 'more') + ' foreign bonds, so the supply of ' + pl(X) + ' shifts ' + (d > 0 ? 'left' : 'right') + '; either way the ' + X + ' ' + (v > 0 ? 'appreciates' : 'depreciates') + '.)';
    var fl = deal(r, { t: d > 0 ? ['More flows into ' + H.place + ': ' + F.adj + ' investors buy more ' + H.adj + ' assets', 'Into ' + H.place + ': its assets now pay more'] : ['Less flows into ' + H.place + ' (a net outflow): ' + F.adj + ' investors buy fewer ' + H.adj + ' assets', 'Out of ' + H.place + ': its assets now pay less'], why: d > 0 ? 'Right: a higher real return draws foreign saving, so financial capital flows into ' + H.place + ' (a financial account inflow).' : 'Right: a lower real return makes ' + H.adj + ' assets less attractive, so less financial capital flows into ' + H.place + '.' },
      [{ t: d > 0 ? ['Less flows into ' + H.place + ' (a net outflow): ' + F.adj + ' investors buy fewer ' + H.adj + ' assets', 'Out of ' + H.place + ': its assets now pay less'] : ['More flows into ' + H.place + ': ' + F.adj + ' investors buy more ' + H.adj + ' assets', 'Into ' + H.place + ': its assets now pay more'], why: d > 0 ? 'A higher real return makes ' + H.adj + ' assets more attractive: capital flows in, not out.' : 'A lower real return makes ' + H.adj + ' assets less attractive: less capital flows in, not more.' },
       { t: ['No change: interest rates affect only trade in goods', 'Neither way: rates do not move capital'], why: 'Investors move financial capital toward higher real interest rates; buying foreign assets needs foreign currency.' }]);
    var nx = deal(r, { t: v > 0 ? 'Net exports fall' : 'Net exports rise', why: v > 0 ? 'Right: the ' + X + ' appreciated, so ' + H.adj + ' exports cost more abroad and imports cost less: net exports fall.' : 'Right: the ' + X + ' depreciated, so ' + H.adj + ' exports cost less abroad and imports cost more: net exports rise.' },
      [{ t: v > 0 ? 'Net exports rise' : 'Net exports fall', why: v > 0 ? 'A stronger ' + X + ' makes exports pricier abroad: net exports fall.' : 'A weaker ' + X + ' makes exports cheaper abroad: net exports rise.' },
       { t: ['Net exports do not change', 'No change'], why: 'The exchange rate changed, and with it the prices of exports and imports.' }]);
    var ca = deal(r, { t: d > 0 ? ['Its financial account balance rises, and its current account balance falls', 'Financial account up, current account down'] : ['Its financial account balance falls, and its current account balance rises', 'Financial account down, current account up'], why: 'The two accounts mirror each other (with a small capital account): ' + (d > 0 ? 'more capital flowing in raises the financial account balance, and the stronger ' + X + ' lowers net exports, the current account.' : 'less capital flowing in lowers the financial account balance, and the weaker ' + X + ' raises net exports, the current account.') },
      [{ t: d > 0 ? ['Its financial account balance rises, and its current account balance rises', 'Financial account up, current account up'] : ['Its financial account balance falls, and its current account balance falls', 'Financial account down, current account down'], why: 'They cannot move the same way: the balance of payments sums to zero, so a ' + (d > 0 ? 'rise' : 'fall') + ' in the financial account balance comes with a ' + (d > 0 ? 'fall' : 'rise') + ' in the current account balance.' },
       { t: d > 0 ? ['Its financial account balance falls, and its current account balance rises', 'Financial account down, current account up'] : ['Its financial account balance rises, and its current account balance falls', 'Financial account up, current account down'], why: 'Backwards: ' + (d > 0 ? 'capital flowing in is a financial account inflow, so that balance rises; the appreciation cuts net exports.' : 'less capital flowing in lowers the financial account balance; the depreciation raises net exports.') }]);
    return {
      type: 'flows', ctx: ctx.id, topic: ctx.topic,
      text: '<p><b>The real interest rate in ' + H.place + ' ' + (d > 0 ? 'rises' : 'falls') + ' relative to ' + F.place + ': from ' + r0 + '% to ' + r1 + '%, while it stays at ' + rf + '% in ' + F.place + '.</b> The graph is the market for ' + pl(X) + '.</p>',
      figure: { spec: spec },
      steps: [
        dchoice('flow', 'Which way does financial capital flow?', fl, '2.A'),
        graphStep('graph', 'Show the change in the market for ' + pl(X) + ': shift a curve, then put E2 where the curves cross now.', spec, '4.C', either),
        choice('value', 'What happens to the value of the ' + X + '?', vc.opts, vc.correct, vc.why, '3.A'),
        dchoice('nx', 'Through the exchange rate, what happens to ' + poss(H.place) + ' net exports?', nx, '3.B'),
        dchoice('bop', 'In ' + poss(H.place) + ' balance of payments, which pair of changes follows?', ca, '3.B')
      ],
      solution: [
        'Real interest rate in ' + H.place + ' ' + (d > 0 ? 'up' : 'down') + ' (' + r0 + '% to ' + r1 + '% against ' + rf + '%) → financial capital ' + (d > 0 ? 'flows in' : 'inflow falls') + '.',
        either,
        'The ' + X + ' ' + (v > 0 ? 'appreciates' : 'depreciates') + ' → ' + H.adj + ' net exports ' + (v > 0 ? 'fall' : 'rise') + '.',
        'Financial account balance ' + (d > 0 ? 'up' : 'down') + ', current account balance ' + (d > 0 ? 'down' : 'up') + ': the two mirror each other.'
      ],
      answer: { dir: d, value: v, X: X, Y: Y, r0: r0, r1: r1, rf: rf }, shock: sh.id
    };
  }

  /* ----------------------------------------------------- type: bop */
  /* Balance of payments (CED 6.1): where a transaction goes (current account: goods, services, income, transfers;
     financial account: assets), whether money comes in or goes out, the current account balance from its parts, and the
     financial account that mirrors it (capital account zero: current + financial = 0, inflows counted positive). */
  var TRADES = [
    { acc: 'ca', dir: 1, t: function(H, F, a){ return F.adj + ' shops buy ' + a + ' of ' + H.adj + ' bicycles'; }, what: 'an export of goods' },
    { acc: 'ca', dir: -1, t: function(H, F, a){ return H.adj + ' farms buy ' + a + ' of ' + F.adj + ' tractors'; }, what: 'an import of goods' },
    { acc: 'ca', dir: 1, t: function(H, F, a){ return F.adj + ' tourists spend ' + a + ' on hotels in ' + H.place; }, what: 'an export of services (tourism)' },
    { acc: 'ca', dir: -1, t: function(H, F, a){ return H.adj + ' families spend ' + a + ' on holidays in ' + F.place; }, what: 'an import of services (tourism)' },
    { acc: 'ca', dir: -1, t: function(H, F, a){ return 'a ' + H.adj + ' exporter pays a ' + F.adj + ' shipping line ' + a + ' to carry its goods'; }, what: 'an import of a service (shipping)' },
    { acc: 'ca', dir: 1, t: function(H, F, a){ return H.adj + ' banks earn ' + a + ' of interest on loans to ' + F.adj + ' firms'; }, what: 'income received from abroad' },
    { acc: 'ca', dir: -1, t: function(H, F, a){ return H.adj + ' firms pay ' + a + ' of dividends to ' + F.adj + ' shareholders'; }, what: 'income paid abroad' },
    { acc: 'ca', dir: -1, t: function(H, F, a){ return 'workers in ' + H.place + ' send ' + a + ' home to their families in ' + F.place; }, what: 'a transfer sent abroad' },
    { acc: 'ca', dir: 1, t: function(H, F, a){ return 'the government of ' + F.place + ' gives ' + a + ' of aid to ' + H.place + ' after a flood'; }, what: 'a transfer received' },
    { acc: 'ca', dir: 1, t: function(H, F, a){ return 'a ' + F.adj + ' film studio pays ' + a + ' to show a ' + H.adj + ' film'; }, what: 'an export of a service (royalties)' },
    { acc: 'fa', dir: 1, t: function(H, F, a){ return F.adj + ' investors buy ' + a + ' of ' + H.adj + ' government bonds'; }, what: 'foreigners buying its assets' },
    { acc: 'fa', dir: -1, t: function(H, F, a){ return H.adj + ' savers buy ' + a + ' of shares in ' + F.adj + ' firms'; }, what: 'its residents buying foreign assets' },
    { acc: 'fa', dir: 1, t: function(H, F, a){ return 'a ' + F.adj + ' car maker spends ' + a + ' building a factory in ' + H.place; }, what: 'foreign direct investment in it' },
    { acc: 'fa', dir: -1, t: function(H, F, a){ return 'a ' + H.adj + ' bank lends ' + a + ' to a firm in ' + F.place; }, what: 'its residents lending abroad (buying a foreign asset)' },
    { acc: 'fa', dir: 1, t: function(H, F, a){ return 'a ' + F.adj + ' pension fund buys an office tower in ' + H.place + ' for ' + a; }, what: 'foreigners buying its real estate' },
    { acc: 'fa', dir: -1, t: function(H, F, a){ return H.adj + ' investors buy ' + a + ' of ' + F.adj + ' bonds'; }, what: 'its residents buying foreign assets' }
  ];
  var ACC = {
    'ca1': 'Current account, money coming in', 'ca-1': 'Current account, money going out',
    'fa1': 'Financial account, money coming in', 'fa-1': 'Financial account, money going out'
  };
  function genBop(r, ctx){
    var z = setup(r), H = z.H, F = z.F, X = z.X, tr = r.pick(TRADES), amt = r.pick([2, 5, 8, 12, 20, 35, 50]) + ' million ' + pl(X);
    var keyId = tr.acc + tr.dir, others = Object.keys(ACC).filter(function(k){ return k !== keyId; });
    var why = function(k){
      if(k === keyId) return 'Right: this is ' + tr.what + ', so it goes in the ' + (tr.acc === 'ca' ? 'current account (goods, services, income and transfers)' : 'financial account (buying and selling assets)') + ', with money ' + (tr.dir > 0 ? 'coming into' : 'going out of') + ' ' + H.place + '.';
      var acc = k.slice(0, 2), dir = +k.slice(2);
      if(acc !== tr.acc) return tr.acc === 'ca' ? 'This is ' + tr.what + ': a payment for goods, services, income or a gift, which is the current account. The financial account records buying and selling assets.' : 'This is ' + tr.what + ': an asset changes hands, so it is the financial account. The current account records goods, services, income and transfers.';
      return 'Right account, wrong direction: ' + (tr.dir > 0 ? 'the money comes into ' + H.place : 'the money goes out of ' + H.place) + '.';
    };
    var opts = [keyId].concat(others);
    // the current account from its parts, and the financial account that mirrors it
    var ex = r.pick([120, 150, 180, 200, 240, 260, 300]), im = ex + r.pick([-60, -40, -20, 20, 40, 60, 80]), serv = r.pick([-15, -10, -5, 5, 10, 15]), inc = r.pick([-12, -8, -4, 4, 8, 12]), trf = r.pick([-6, -3, 3, 6]);
    var cab = ex - im + serv + inc + trf; if(cab === 0){ trf = trf > 0 ? trf + 3 : trf - 3; cab = ex - im + serv + inc + trf; }
    var fab = -cab;
    var sg = function(v){ return (v < 0 ? '−' : '+') + Math.abs(v); };
    var tbl = '<table class="ls-tbl fxl-bop"><caption>' + poss(H.place) + ' payments with the rest of the world this year (billions of ' + pl(X) + ')</caption><tbody>' +
      '<tr><th scope="row">Exports of goods</th><td class="r">' + ex + '</td></tr><tr><th scope="row">Imports of goods</th><td class="r">' + im + '</td></tr>' +
      '<tr><th scope="row">Services, net (exports minus imports)</th><td class="r">' + sg(serv) + '</td></tr><tr><th scope="row">Income from abroad, net</th><td class="r">' + sg(inc) + '</td></tr>' +
      '<tr><th scope="row">Transfers, net</th><td class="r">' + sg(trf) + '</td></tr><tr><th scope="row">Capital account</th><td class="r">0</td></tr></tbody></table>';
    var caStep = { key: 'ca', kind: 'num', label: 'What is ' + poss(H.place) + ' current account balance, in billions of ' + pl(X) + '? (A deficit is negative.)', cell: M.cell(cab, 1e-6, [
      { value: ex - im, why: 'That is the balance of trade in goods only. The current account adds net services, net income and net transfers.' },
      { value: ex - im + serv, why: 'Goods and services only: add net income from abroad and net transfers too.' },
      { value: -cab, why: 'The sign is flipped: exports and money coming in count plus, imports and money going out count minus.' }], 0.001), unit: 'billion ' + pl(X), practice: '2.B', level: 'apply', d: 0, hint: 'Current account = exports − imports + net services + net income + net transfers.' };
    var faStep = { key: 'fa', kind: 'num', label: 'With the capital account at zero, what is the financial account balance (net inflow counted positive), in billions?', cell: M.cell(fab, 1e-6, [
      { value: cab, why: 'That is the current account balance itself. The balance of payments sums to zero, so the financial account is its mirror: ' + sg(fab) + '.' },
      { value: 0, why: 'The financial account is not zero here: it must offset the current account, ' + sg(cab) + '.' }], 0.001), unit: 'billion ' + pl(X), practice: '2.B', level: 'apply', d: 0, hint: 'Current account + capital account + financial account = 0.' };
    var meanD = deal(r, { t: cab < 0 ? ['A net inflow: foreigners buy more of its assets than it buys of theirs', 'Net inflow: it sells more assets abroad than it buys'] : ['A net outflow: it buys more foreign assets than foreigners buy of its', 'Net outflow: it buys more assets abroad than it sells'], why: cab < 0 ? 'Right: a current account deficit is paid for by selling assets abroad (or borrowing), a financial account inflow.' : 'Right: a current account surplus lends to the rest of the world: it buys foreign assets, a financial account outflow.' },
      [{ t: cab < 0 ? ['A net outflow: it buys more foreign assets than foreigners buy of its', 'Net outflow: it buys more assets abroad than it sells'] : ['A net inflow: foreigners buy more of its assets than it buys of theirs', 'Net inflow: it sells more assets abroad than it buys'], why: 'Backwards: a current account ' + (cab < 0 ? 'deficit is matched by a financial account inflow' : 'surplus is matched by a financial account outflow') + '.' },
       { t: ['Nothing: the financial account only records trade in goods', 'Neither: assets are not in the balance of payments'], why: 'The financial account records buying and selling assets across borders; trade in goods is in the current account.' }]);
    return {
      type: 'bop', ctx: ctx.id, topic: ctx.topic,
      text: '<p>Think about ' + poss(H.place) + ' balance of payments. <b>' + cap(tr.t(H, F, amt)) + '.</b></p>',
      figure: { html: tbl },
      steps: [
        choice('account', 'Where does this go in ' + poss(H.place) + ' balance of payments?', opts.map(function(k){ return ACC[k]; }), 0, opts.map(why), '1.A'),
        caStep, faStep,
        dchoice('mean', 'What does that financial account balance mean?', meanD, '3.B')
      ],
      solution: [
        cap(tr.what) + ': ' + ACC[keyId].toLowerCase() + '.',
        'Current account = ' + ex + ' − ' + im + ' ' + sg(serv) + ' ' + sg(inc) + ' ' + sg(trf) + ' = ' + sg(cab).replace('+', '') + ' billion ' + pl(X) + (cab < 0 ? ' (a deficit).' : ' (a surplus).'),
        'Current + capital + financial = 0, so the financial account is ' + sg(fab).replace(/^\+/, '+') + ' billion: ' + (fab > 0 ? 'a net inflow.' : 'a net outflow.')
      ],
      answer: { X: X, Y: z.Y, acc: tr.acc, dir: tr.dir, ex: ex, im: im, serv: serv, inc: inc, trf: trf, ca: cab, fa: fab }
    };
  }

  var GEN = { axis: genAxis, shift: genShift, nx: genNx, flows: genFlows, bop: genBop };
  var TYPES = ['axis', 'shift', 'nx', 'flows', 'bop'];
  function generate(r, ctx, type){
    var ok = ctx && ctx.types && ctx.types.length ? ctx.types : TYPES;
    var t = type && ok.indexOf(type) > -1 ? type : r.pick(ok);
    return GEN[t](r, ctx || {});
  }

  M.register('forexLab', { CUR: CUR, PAIRS: PAIRS, DRILL_CUR: DRILL_CUR, DRILL_PAIRS: DRILL_PAIRS, SHOCKS: SHOCKS, shock: shock, capital: capital, mirror: mirror, value: value, rate: rate, K: K, plural: pl, cap: cap, pairOf: pairOf, TYPES: TYPES, TRADES: TRADES, ACC: ACC, deal: deal, generate: generate });
})(typeof window !== 'undefined' ? window : globalThis);
