/* Reserves lab model: ApMacroMath.reservesLab (docs/apmacro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T2, docs/apmacro-briefs/t2.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmacro-tool-checks/reserves-lab.mjs) and the
   test (scripts/test/apmacro-tool-reserves-lab.test.mjs) run exactly this code.

   The economics (docs/apmacro-authoring-guide.md, "The ample reserves
   framework"; needs-author T2 for the judgment calls):
     Ample reserves (how the Fed sets rates now). Reserve supply sits far to
     the right, where reserve demand is flat at the administered rate (the
     interest rate on reserve balances, IORB, with the ON RRP rate just below
     it as a floor and the discount rate above it as a ceiling; the Fed moves
     them together). Raising the administered rates lifts the flat part, so
     the policy rate rises; an open market operation moves reserve supply
     inside the flat part and leaves the rate alone; the reserve requirement
     (zero in the United States since March 2020) does not bind.
     Limited reserves (taught alongside, always labeled). Reserve supply
     crosses reserve demand on its steep part: open market operations and
     discount lending shift reserve supply, a reserve requirement change
     shifts reserve demand, and each moves the policy rate; on the money
     market the money supply shifts the same way. Administered rates are not
     a limited-reserves tool.
     Either way, a higher policy rate raises other interest rates, investment
     and interest-sensitive consumption fall, AD shifts left, and real
     output and the price level fall (unemployment rises); easing reverses it.

     FRAMEWORKS, TOOLS          ids, names, the two actions of each tool
     effect(fw, tool, stance)   stance +1 tighten, -1 ease -> { works, shifts:
                                { reserves: {RD, RS}, money: {MS}, adas: {AD} },
                                rate, inv, ad, output, price, unemp, why, slip }
     START                      each graph's starting offsets per framework
     specs()                    the graph specs the page draws (ApMacroGraph kinds)
     classes(spec)              the end states a graph step tells apart, with the
                                grader's slip for each (ApMacroGrade.graph)
     classify(spec, shifts)     a student's drawn shifts -> the index of its class
     multiplier(x, rr)          the limited-reserves numbers (ApMacroCalc recipes)
     generate(rng, ctx, type)   the drills:
       tool        the framework and the situation named: the stance, the tool,
                   the graph that shows it, then the chain to AD
       shift       shift the right curve on the right graph (a graph step:
                   ApMacroGraph.mount on the page, graded by ApMacroGrade.graph),
                   then what the rate does and what follows
       multiplier  an open market purchase with limited reserves: the money
                   multiplier, the most the money supply can grow, and why it
                   is a maximum */
(function(G){
  'use strict';
  var M = G.ApMacroMath;
  if(!M) return;
  function C(){ return M.Calc(); }
  function GR(){ return M.Graph(); }
  function GD(){ return G.ApMacroGrade; }
  function E(fn, args){ return C().evaluate({ fn: fn, args: args }); }

  var FRAMEWORKS = [
    { id: 'ample', name: 'Ample reserves', short: 'Ample', line: 'Reserves are plentiful: the Fed sets the policy rate with administered rates.' },
    { id: 'limited', name: 'Limited reserves', short: 'Limited', line: 'Reserves are scarce: a small change in reserves moves the policy rate.' }
  ];
  // Each tool's two actions: [tighten (stance +1), ease (stance -1)].
  var TOOLS = [
    { id: 'iorb', name: 'Interest on reserve balances', short: 'IORB rate', acts: ['Raise the IORB rate', 'Lower the IORB rate'], fw: 'ample' },
    { id: 'onrrp', name: 'Overnight reverse repurchase rate', short: 'ON RRP rate', acts: ['Raise the ON RRP rate', 'Lower the ON RRP rate'], fw: 'ample' },
    { id: 'omo', name: 'Open market operations', short: 'Bonds', acts: ['Sell bonds', 'Buy bonds'], fw: 'limited' },
    { id: 'discount', name: 'Discount rate', short: 'Discount rate', acts: ['Raise the discount rate', 'Lower the discount rate'], fw: 'limited' },
    { id: 'rr', name: 'Reserve requirement', short: 'Reserve requirement', acts: ['Raise the reserve requirement', 'Lower the reserve requirement'], fw: 'limited' }
  ];
  function toolOf(id){ return TOOLS.filter(function(t){ return t.id === id; })[0]; }
  function fwOf(id){ return FRAMEWORKS.filter(function(f){ return f.id === id; })[0]; }

  /* Where each graph starts. Ample: RS far right (7), crossing the flat
     part of RD (at 3). Limited: RS at 2, on RD's steep part (3 + 2 x 1.5 =
     6). The money market and AD-AS start at their defaults. */
  var START = { ample: { reserves: {}, money: {}, adas: {} }, limited: { reserves: { RS: -5 }, money: {}, adas: {} } };
  function specs(fw){
    var s = START[fw] || START.ample;
    return {
      reserves: { kind: 'reserves', start: s.reserves },
      money: { kind: 'money', start: s.money },
      adas: { kind: 'adas', start: s.adas }
    };
  }
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function up(s){ return s > 0 ? 'up' : s < 0 ? 'down' : 'same'; }
  function dn(s){ return up(-s); }

  /* The effect of one action. The graph shifts are one step each; the
     words follow from the graphs (the validator checks they agree). */
  function effect(fw, toolId, stance){
    var t = toolOf(toolId), s = stance > 0 ? 1 : -1, act = t.acts[s > 0 ? 0 : 1];
    var out = { fw: fw, tool: toolId, stance: s, act: act, works: false, shifts: { reserves: {}, money: {}, adas: {} } };
    var tight = s > 0;
    if(fw === 'ample'){
      if(toolId === 'iorb' || toolId === 'onrrp'){
        out.works = true;
        out.shifts.reserves.RD = s;
        out.why = (toolId === 'iorb' ? 'Banks will not lend reserves overnight for less than the Fed pays them on reserve balances, so the IORB rate holds up the flat part of reserve demand. '
          : 'The ON RRP rate is the floor under the policy rate: lenders that cannot earn IORB will not lend for less than the Fed pays them. The Fed moves it together with the IORB rate. ') +
          (tight ? 'Raising it lifts the flat part, and the policy rate rises with it.' : 'Lowering it drops the flat part, and the policy rate falls with it.');
      } else if(toolId === 'omo'){
        out.shifts.reserves.RS = -s;
        out.why = (tight ? 'Selling bonds takes reserves out of banks' : 'Buying bonds adds reserves to banks') + ', so reserve supply shifts ' + (tight ? 'left' : 'right') +
          '. With ample reserves it stays in the flat part of reserve demand, so the policy rate does not move. That is why, in this framework, the Fed changes the administered rates instead.';
        out.slip = 'Buying or selling bonds is the limited-reserves tool. With ample reserves it changes the quantity of reserves but not the policy rate.';
      } else if(toolId === 'discount'){
        out.why = 'The discount rate is the ceiling of the range, above the IORB rate; with ample reserves banks seldom need to borrow from the Fed. The Fed moves it along with the IORB rate, but changing it alone does not move the policy rate.';
        out.slip = 'With ample reserves the discount rate is a backstop, not the tool that sets the policy rate.';
      } else {
        out.why = 'With ample reserves banks hold far more reserves than any requirement (in the United States the requirement has been zero since March 2020), so changing it leaves the policy rate where the administered rates hold it.';
        out.slip = 'The reserve requirement does not bind when reserves are ample.';
      }
    } else {
      if(toolId === 'iorb' || toolId === 'onrrp'){
        out.why = 'Administered rates are the ample-reserves tools. With limited reserves the Fed moves the policy rate by changing the quantity of reserves: open market operations, the discount rate or the reserve requirement.';
        out.slip = 'In a limited-reserves question, use open market operations, the discount rate or the reserve requirement.';
      } else {
        out.works = true;
        out.shifts.money.MS = -s;
        if(toolId === 'omo'){
          out.shifts.reserves.RS = -s;
          out.why = (tight ? 'Selling bonds drains reserves from banks' : 'Buying bonds adds reserves to banks') + ': reserve supply shifts ' + (tight ? 'left' : 'right') + ' on the steep part of reserve demand, so the policy rate ' + (tight ? 'rises' : 'falls') +
            '. Banks have ' + (tight ? 'less' : 'more') + ' to lend, so the money supply shifts ' + (tight ? 'left' : 'right') + ' and the nominal interest rate ' + (tight ? 'rises' : 'falls') + '.';
        } else if(toolId === 'discount'){
          out.shifts.reserves.RS = -s;
          out.why = (tight ? 'A higher discount rate makes borrowing reserves from the Fed costlier, so banks borrow fewer' : 'A lower discount rate makes borrowing reserves from the Fed cheaper, so banks borrow more') +
            ': reserve supply shifts ' + (tight ? 'left' : 'right') + ' and the policy rate ' + (tight ? 'rises' : 'falls') + '. The money supply shifts ' + (tight ? 'left' : 'right') + '.';
        } else {
          out.shifts.reserves.RD = s;
          out.why = (tight ? 'A higher reserve requirement makes banks hold more reserves for each dollar of deposits' : 'A lower reserve requirement frees reserves for lending') +
            ': reserve demand shifts ' + (tight ? 'up' : 'down') + ' and the policy rate ' + (tight ? 'rises' : 'falls') + '. The money multiplier (1 / required reserve ratio) ' + (tight ? 'falls' : 'rises') + ', so the money supply shifts ' + (tight ? 'left' : 'right') + '.';
        }
      }
    }
    var sp = specs(fw);
    var e0 = GR().eq(sp.reserves, {}), e1 = GR().eq(sp.reserves, out.shifts.reserves);
    out.rate = e0 && e1 ? (Math.abs(e1[1] - e0[1]) < 1e-6 ? 'same' : e1[1] > e0[1] ? 'up' : 'down') : 'same';
    if(fw === 'ample' && out.works) out.shifts.money.MS = -s;   // the nominal interest rate follows the policy rate
    if(out.rate !== 'same'){
      out.shifts.adas.AD = out.rate === 'up' ? -1 : 1;
      var o = GR().outcome(sp.adas, out.shifts.adas);
      out.inv = dn(out.rate === 'up' ? 1 : -1); out.ad = out.rate === 'up' ? 'left' : 'right';
      out.output = o.output; out.price = o['price level']; out.unemp = o.output === 'down' ? 'up' : 'down';
      var mo = GR().outcome(sp.money, out.shifts.money);
      out.i = mo['nominal interest rate'];
    } else { out.inv = out.output = out.price = out.unemp = out.i = 'same'; out.ad = 'none'; }
    return out;
  }

  /* --------------------------------------------- graph steps */
  /* The end states a shift step tells apart: one movable curve one way,
     or several curves moved. Each gets the grader's own line, so a slip is
     named exactly as ApMacroGrade.graph names it. */
  function classes(spec){
    var g = GR(), cs = g.curves(spec, {}), mov = spec.movable || cs.map(function(c){ return c.id; }), out = [];
    mov.forEach(function(id){
      var c = g.find(cs, id);
      [1, -1].forEach(function(d){
        var sh = {}; sh[id] = d;
        out.push({ id: id + (d > 0 ? '+' : '-'), shifts: sh, text: cap(g.curveName(id).replace(/^the /, '')) + ' shifted ' + g.dirWord(c.shape, d) });
      });
    });
    if(mov.length > 1){ var both = {}; mov.forEach(function(id){ both[id] = 1; }); out.push({ id: 'several', shifts: both, text: 'More than one curve shifted' }); }
    // "Several" is named without the authored slip lines (they speak of one wrong curve).
    var plain = {}; for(var key in spec) if(key !== 'slips') plain[key] = spec[key];
    out.forEach(function(k){ var r = GD().graph(k.id === 'several' ? plain : spec, { shifts: k.shifts }); k.ok = r.correct; k.note = r.correct ? '' : r.slip; });
    return out;
  }
  function classify(spec, shifts){
    var ks = classes(spec), moved = Object.keys(shifts || {}).filter(function(c){ return shifts[c]; });
    if(!moved.length) return -1;
    if(moved.length > 1){ for(var j = 0; j < ks.length; j++) if(ks[j].id === 'several') return j; return -1; }
    var want = moved[0] + (shifts[moved[0]] > 0 ? '+' : '-');
    for(var i = 0; i < ks.length; i++) if(ks[i].id === want) return i;
    return -1;
  }

  /* ---------------------------------------------- numbers */
  function multiplier(x, rr){
    return { mm: E('moneyMultiplier', [rr]), max: E('maxMoneyChange', [x, rr]), recipes: { mm: { fn: 'moneyMultiplier', args: [rr] }, max: { fn: 'maxMoneyChange', args: [x, rr] } } };
  }

  /* ---------------------------------------------- the drills */
  /* Tools v2 depth pass (docs/tools-v2-apmacro-reserves-lab-brief.md): every kind draws its situation from numbers
     (inflation, unemployment against the natural rate, the IORB rate, bond amounts, reserve ratios), so a student who
     keeps going gets a new problem each time, and each kind has a step whose answer is a number. Options are dealt by
     deal(): each option may have several wordings, and the wordings and distractors are picked so the key is seldom the
     only longest or shortest option. Written chains are dealt by chainOpts(): the wrong chains share their faults
     (review M1 of macro1), so no option agrees with the others at every link. The drill shuffles every choice. */
  function plainLen(t){ return String(t).replace(/<[^>]+>/g, '').length; }
  function extreme(L, k){ var mx = Math.max.apply(null, L), mn = Math.min.apply(null, L); return (L[k] === mx && L.filter(function(x){ return x === mx; }).length === 1) || (L[k] === mn && L.filter(function(x){ return x === mn; }).length === 1); }
  /* key: { t: text or [wordings], why }, wrongs: the same, n: how many wrongs to show. Option 0 is the key. */
  function deal(r, key, wrongs, n){
    var kw = [].concat(key.t), best = null;
    for(var tries = 0; tries < 40; tries++){
      var ws = M.shuffle(r, wrongs).slice(0, n == null ? wrongs.length : n), opts = [r.pick(kw)].concat(ws.map(function(w){ return r.pick([].concat(w.t)); }));
      var cand = { opts: opts, why: [key.why].concat(ws.map(function(w){ return w.why; })) };
      if(new Set(opts).size !== opts.length) continue;
      best = cand;
      if(!extreme(opts.map(plainLen), 0)) break;
    }
    return best;
  }
  function choice(key, label, dealt, practice, extra){
    var s = { key: key, kind: 'choice', label: label, options: dealt.opts, why: dealt.why, correct: 0, practice: practice || '2.A' };
    for(var k in (extra || {})) s[k] = extra[k];
    return s;
  }
  function pct(v){ return M.fixed(v, 2).replace(/0$/, '').replace(/\.0$/, '') + '%'; }
  function bil(v){ return '$' + String(Math.round(v * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' billion'; }
  /* The situation: a gap told by numbers (the validator reads the stance back from unemployment against the natural
     rate). tight: an inflationary gap; otherwise a recessionary one. */
  var SIT = {
    tight: [
      function(p, u, un){ return 'Inflation is ' + p + '%, above the 2% target, and unemployment is ' + u + '%, below its natural rate of ' + un + '%.'; },
      function(p, u, un){ return 'Real GDP is above full employment: unemployment has fallen to ' + u + '% (the natural rate is ' + un + '%) and prices are rising ' + p + '% a year.'; },
      function(p, u, un){ return 'Spending has surged. The price level is up ' + p + '% over the year, and unemployment, at ' + u + '%, is below the natural rate of ' + un + '%.'; },
      function(p, u, un){ return 'An inflationary gap has opened: inflation is ' + p + '% and unemployment ' + u + '%, against a natural rate of ' + un + '%.'; }
    ],
    ease: [
      function(p, u, un){ return 'A recession has begun: unemployment has risen to ' + u + '%, above its natural rate of ' + un + '%, and inflation is ' + p + '%.'; },
      function(p, u, un){ return 'Spending has fallen and firms are laying workers off. Unemployment is ' + u + '% (the natural rate is ' + un + '%), and prices are rising only ' + p + '% a year.'; },
      function(p, u, un){ return 'Real GDP has fallen for two quarters. Unemployment is ' + u + '%, above the natural rate of ' + un + '%, and inflation is ' + p + '%.'; },
      function(p, u, un){ return 'A recessionary gap has opened: unemployment is ' + u + '% against a natural rate of ' + un + '%, and inflation has slowed to ' + p + '%.'; }
    ]
  };
  function situation(r, tight){
    var un = r.pick([4, 4.5, 5, 5.5, 6]), u = tight ? un - r.pick([0.5, 1, 1.5]) : un + r.pick([1, 1.5, 2, 2.5, 3]), p = tight ? r.pick([3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7]) : r.pick([0.5, 1, 1.5]);
    return { text: r.pick(SIT[tight ? 'tight' : 'ease'])(p, u, un), u: u, un: un, p: p };
  }
  var SITUATION = SIT;
  var FW_LINE = {
    ample: 'The central bank operates with <b>ample reserves</b>.',
    limited: 'The central bank operates with <b>limited reserves</b>: reserves are scarce, so a small change in them moves the policy rate.'
  };
  function stanceStep(r, s){
    var tight = s > 0;
    return choice('stance', 'Which policy fits this situation?', deal(r,
      { t: tight ? 'Contractionary: raise the policy rate.' : 'Expansionary: lower the policy rate.', why: tight ? 'To pull inflation down the central bank wants less spending, so it raises the policy rate.' : 'To close a recessionary gap the central bank wants more spending, so it lowers the policy rate.' },
      [{ t: tight ? 'Expansionary: lower the policy rate.' : 'Contractionary: raise the policy rate.', why: tight ? 'Lower rates would add spending and push inflation higher. An inflationary gap calls for contractionary policy.' : 'Higher rates would cut spending and deepen the recession. A recessionary gap calls for expansionary policy.' },
       { t: ['No change: hold the policy rate.', 'No change: money cannot move real output in the short run.', 'No change: let the gap close by itself.'], why: 'In the short run monetary policy shifts AD, so it changes real output and the price level; a central bank facing a gap acts. Only in the long run is money neutral.' }]), '2.A');
  }
  function toolStep(r, fw, s, toolId){
    var tight = s > 0, k = tight ? 0 : 1, kk = tight ? 1 : 0, t = toolOf(toolId);
    var key = { t: t.acts[k] + '.', why: fw === 'ample' ? 'With ample reserves the administered rates set the policy rate: ' + (tight ? 'raising' : 'lowering') + ' the IORB rate moves the flat part of reserve demand ' + (tight ? 'up' : 'down') + '.'
      : toolId === 'omo' ? (tight ? 'Selling bonds drains reserves' : 'Buying bonds adds reserves') + '; with limited reserves that moves the policy rate ' + (tight ? 'up' : 'down') + '.'
      : toolId === 'discount' ? 'A ' + (tight ? 'higher' : 'lower') + ' discount rate changes how much banks borrow from the central bank, and so the reserves they have; with limited reserves the policy rate ' + (tight ? 'rises' : 'falls') + '.'
      : 'A ' + (tight ? 'higher' : 'lower') + ' reserve requirement changes how much banks can lend (the money multiplier ' + (tight ? 'falls' : 'rises') + '); with limited reserves the policy rate ' + (tight ? 'rises' : 'falls') + '.' };
    var pool = [{ t: t.acts[kk] + '.', why: 'That is the right tool used the wrong way: it would ' + (tight ? 'lower' : 'raise') + ' the policy rate.' }];
    if(fw === 'ample'){
      pool.push({ t: toolOf('omo').acts[k] + '.', why: 'Buying or selling bonds is the limited-reserves tool. With ample reserves it moves reserve supply inside the flat part of reserve demand, and the policy rate does not change.' });
      pool.push({ t: toolOf('rr').acts[k] + '.', why: 'With ample reserves the reserve requirement does not bind (in the United States it has been zero since March 2020), so changing it does not move the policy rate.' });
      pool.push({ t: toolOf('omo').acts[kk] + '.', why: 'Bond trades are the limited-reserves tool, and this one points the wrong way too. With ample reserves the administered rates set the policy rate.' });
    } else {
      pool.push({ t: toolOf('iorb').acts[k] + '.', why: 'The IORB rate is the ample-reserves tool. With limited reserves the policy rate moves with the quantity of reserves: open market operations, the discount rate or the reserve requirement.' });
      TOOLS.filter(function(x){ return x.fw === 'limited' && x.id !== toolId; }).forEach(function(o){ pool.push({ t: o.acts[kk] + '.', why: 'A limited-reserves tool, but used the wrong way: it would ' + (tight ? 'lower' : 'raise') + ' the policy rate.' }); });
    }
    pool.push({ t: tight ? 'Raise income taxes.' : 'Cut income taxes.', why: 'Taxes are fiscal policy, set by the government. The question asks for a central bank tool.' });
    return choice('tool', 'Which action should the central bank take?', deal(r, key, pool, 3), '2.A');
  }
  function graphChoiceStep(r, fw, s){
    var tight = s > 0;
    if(fw === 'ample') return choice('graph', 'Which graph shows the policy, and how?', deal(r,
      { t: 'The reserve market: the flat part of reserve demand shifts ' + (tight ? 'up' : 'down') + '.', why: 'With ample reserves the policy is drawn on the reserve market: the administered rate sets the flat part of reserve demand, and the policy rate moves with it.' },
      [{ t: 'The money market: the money supply shifts ' + (tight ? 'left' : 'right') + '.', why: 'In an ample-reserves question, show the policy on the reserve market graph, where the administered rates set the policy rate. The money market graph is the limited-reserves picture.' },
       { t: 'The reserve market: reserve supply shifts ' + (tight ? 'left' : 'right') + '.', why: 'With ample reserves, reserve supply sits in the flat part of reserve demand, where shifting it leaves the policy rate alone. A change in the administered rates moves the flat part.' },
       { t: 'The loanable funds market: the supply of loanable funds shifts ' + (tight ? 'left' : 'right') + '.', why: 'The loanable funds market shows the real interest rate set by saving and borrowing; central bank tools are drawn on the reserve market or the money market.' }]), '4.C');
    return choice('graph', 'Which graph shows the policy, and how?', deal(r,
      { t: 'The money market: the money supply shifts ' + (tight ? 'left' : 'right') + '.', why: 'With limited reserves the tool changes the quantity of money: the money supply shifts ' + (tight ? 'left' : 'right') + ' and the nominal interest rate ' + (tight ? 'rises' : 'falls') + '.' },
      [{ t: 'The money market: money demand shifts ' + (tight ? 'left' : 'right') + '.', why: 'Central bank tools change the money supply. Money demand shifts with the price level and real output (a change in the interest rate moves along it), not with the central bank’s tools.' },
       { t: 'The reserve market: the flat part of reserve demand shifts ' + (tight ? 'up' : 'down') + '.', why: 'That is how the ample-reserves graph shows a change in administered rates. This question sets limited reserves, so draw the money market.' },
       { t: 'The money market: the money supply shifts ' + (tight ? 'right' : 'left') + '.', why: 'Right graph, wrong way: that would ' + (tight ? 'lower' : 'raise') + ' the nominal interest rate.' }]), '4.C');
  }
  /* A written chain as four options: links [right, wrong]; the wrong chains share their faults (pattern B: one wrong at
     link k, one at link j, one at both), so the option agreeing with the others most often is not the key. */
  function chainOpts(r, links, whyOf){
    var n = links.length, k = r.int(0, n - 1), j = k; while(j === k) j = r.int(0, n - 1);
    var pick = links.map(function(l){ return { ok: l[0], bad: r.pick([].concat(l[1])) }; });
    function build(bad){ return pick.map(function(p, i){ return bad.indexOf(i) > -1 ? p.bad : p.ok; }).join(' → ').replace(/^./, function(c){ return c.toUpperCase(); }) + '.'; }
    var sets = [[], [k], [j], [k, j]];
    return { opts: sets.map(build), why: sets.map(function(b){ return whyOf(b.map(function(i){ return i; }), pick); }) };
  }
  function chainStep(r, s, key, practice){
    var tight = s > 0, R = tight ? 'rise' : 'fall';
    var links = [
      ['interest rates ' + R, 'interest rates ' + (tight ? 'fall' : 'rise')],
      ['investment ' + (tight ? 'falls' : 'rises'), 'investment ' + (tight ? 'rises' : 'falls')],
      ['AD shifts ' + (tight ? 'left' : 'right'), ['AD shifts ' + (tight ? 'right' : 'left'), 'SRAS shifts ' + (tight ? 'left' : 'right')]],
      ['real output and the price level ' + (tight ? 'fall' : 'rise'), ['real output and the price level ' + (tight ? 'rise' : 'fall'), 'real output stays the same, prices ' + (tight ? 'fall' : 'rise')]]
    ];
    var LINKWHY = [
      'the ' + (tight ? 'higher' : 'lower') + ' policy rate carries to other interest rates, so they ' + R,
      (tight ? 'higher' : 'lower') + ' interest rates make borrowing ' + (tight ? 'costlier, so investment falls' : 'cheaper, so investment rises'),
      // links 2 and 3 have two wrong forms; each gets its own why (review S1)
      function(b){ return /^SRAS/.test(b) ? 'monetary policy works through spending: it shifts AD ' + (tight ? 'left' : 'right') + ', not SRAS' : (tight ? 'less' : 'more') + ' investment is ' + (tight ? 'less' : 'more') + ' spending, so AD shifts ' + (tight ? 'left, not right' : 'right, not left'); },
      function(b){ return /stays the same/.test(b) ? 'in the short run a shift in AD changes real output as well as the price level: both ' + (tight ? 'fall' : 'rise') : 'AD shifted ' + (tight ? 'left' : 'right') + ', so real output and the price level ' + (tight ? 'fall, not rise' : 'rise, not fall'); }
    ];
    var d = chainOpts(r, links, function(bad, pick){
      if(!bad.length) return 'Each link in order: the policy rate and other interest rates ' + R + ', interest-sensitive spending ' + (tight ? 'falls' : 'rises') + ', AD shifts ' + (tight ? 'left' : 'right') + ', and real output and the price level ' + (tight ? 'fall; unemployment rises' : 'rise; unemployment falls') + '.';
      return 'Not quite: ' + bad.map(function(i){ var w = LINKWHY[i]; return typeof w === 'function' ? w(pick[i].bad) : w; }).join('; and ') + '.';
    });
    return choice(key || 'chain', 'What follows in the economy?', d, practice || '3.B');
  }
  function numStep(key, label, answer, mistakes, o){
    o = o || {};
    var s = { key: key, kind: 'num', label: label, cell: M.cell(answer, 1e-3, mistakes || [], 1e-9), d: o.d == null ? 2 : o.d, practice: o.practice || '3.C', level: 'apply' };
    if(o.unit) s.unit = o.unit;
    if(o.hint) s.hint = o.hint;
    return s;
  }
  var RATES = [1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5, 4.75, 5, 5.25, 5.5];
  var MOVES = [0.25, 0.5, 0.75];
  var RRS = [0.05, 0.1, 0.2, 0.25];
  var BONDS = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 200];
  function rrPct(rr){ return M.round(rr * 100, 1) + '%'; }
  /* The number a limited-reserves action can change the money supply by at most (or the new multiplier). */
  function limitedNumber(r, toolId, tight){
    var rr = r.pick(RRS), X = r.pick(BONDS);
    if(toolId === 'rr'){
      var i = RRS.indexOf(rr), j = tight ? Math.min(RRS.length - 1, i + 1) : Math.max(0, i - 1);
      if(j === i){ j = tight ? i : i; i = tight ? i - 1 : i + 1; }
      var a = RRS[i], b = RRS[j];
      return { line: 'The required reserve ratio ' + (tight ? 'rises' : 'falls') + ' from ' + rrPct(a) + ' to ' + rrPct(b) + '.', act: (tight ? 'raises' : 'lowers') + ' the required reserve ratio from ' + rrPct(a) + ' to ' + rrPct(b), a: a, b: b,
        step: numStep('amount', 'What is the money multiplier now?', 1 / b, [{ value: 1 / a, why: 'That is the multiplier before the change. Use the new ratio: 1 ÷ ' + b + '.' }, { value: b, why: 'That is the ratio itself. The money multiplier is 1 divided by the required reserve ratio.' }, { value: 1 / (1 - b), why: '1 ÷ (1 − ratio) is the form of the spending multiplier. The money multiplier is 1 ÷ ' + b + '.' }], { hint: 'Money multiplier = 1 ÷ required reserve ratio (as a decimal).', d: 2 }),
        sol: 'Money multiplier = 1 ÷ ' + b + ' = ' + M.fmt(1 / b, 3) + ' (it was ' + M.fmt(1 / a, 3) + '): each dollar of reserves supports ' + (tight ? 'less' : 'more') + ' money.' };
    }
    var verb = toolId === 'omo' ? (tight ? 'sells $' + X + ' billion of bonds to banks, which pay with their reserves' : 'buys $' + X + ' billion of bonds from banks, paying with new reserves')
      : (tight ? 'raises the discount rate, and banks repay $' + X + ' billion of reserves they had borrowed' : 'lowers the discount rate, and banks borrow $' + X + ' billion more reserves');
    var most = X / rr;
    return { line: 'The required reserve ratio is ' + rrPct(rr) + '. The central bank ' + verb + '.', act: verb, rr: rr, X: X,
      // a sale or a repayment leaves banks short of required reserves; it gives them no excess (review M4)
      step: numStep('amount', 'By how much can the money supply ' + (tight ? 'fall' : 'rise') + ', at most (in billions of dollars)?', most, tight ? [
        { value: X, why: 'That is the reserves banks lose. With deposits unchanged they are now $' + X + ' billion short of required reserves, and the banking system closes the gap by cutting deposits: ' + X + ' × (1 ÷ ' + rr + ').' },
        { value: X * rr, why: 'You multiplied by the reserve ratio. Multiply the lost reserves by the money multiplier, 1 ÷ ' + rr + '.' },
        { value: X * (1 / rr - 1), why: 'Deposits did not change here (banks paid in reserves), so the whole $' + X + ' billion is a shortfall of reserves: ' + X + ' × ' + M.fmt(1 / rr, 3) + '.' }] : [
        { value: X, why: 'That is the change in reserves, all of it excess reserves. The banking system multiplies it: ' + X + ' × (1 ÷ ' + rr + ').' },
        { value: X * rr, why: 'You multiplied by the reserve ratio. Multiply the excess reserves by the money multiplier, 1 ÷ ' + rr + '.' },
        { value: X * (1 / rr - 1), why: 'Deposits did not change here (banks were paid in reserves), so all $' + X + ' billion is excess reserves: ' + X + ' × ' + M.fmt(1 / rr, 3) + '.' }], { hint: tight ? 'Lost reserves × money multiplier (1 ÷ ratio).' : 'Excess reserves × money multiplier (1 ÷ ratio).', d: 2, unit: 'billion dollars' }),
      sol: tight ? 'Banks lose $' + X + ' billion of reserves with deposits unchanged, a shortfall the banking system closes by cutting deposits by up to ' + X + ' × ' + M.fmt(1 / rr, 3) + ' = ' + bil(most) + '.'
        : 'All $' + X + ' billion is excess reserves, so the money supply can rise by up to ' + X + ' × ' + M.fmt(1 / rr, 3) + ' = ' + bil(most) + '.' };
  }

  function genTool(r, c){
    var fw = c.framework || r.pick(['ample', 'limited']), s = r.pick([1, -1]), tight = s > 0;
    var toolId = fw === 'ample' ? 'iorb' : r.pick(c.tools || ['omo', 'discount', 'rr']);
    var t = toolOf(toolId), act = t.acts[tight ? 0 : 1], sit = situation(r, tight), extra, sol3;
    if(fw === 'ample'){
      var r0 = r.pick(RATES), dv = r.pick(MOVES), r1 = tight ? r0 + dv : r0 - dv;
      extra = numStep('size', 'The IORB rate is ' + pct(r0) + '. To move the policy rate ' + (tight ? 'up' : 'down') + ' by ' + M.fixed(dv, 2) + ' point, what should the new IORB rate be (in percent)?', r1, [
        { value: tight ? r0 - dv : r0 + dv, why: 'That moves the IORB rate the wrong way: to ' + (tight ? 'raise' : 'lower') + ' the policy rate, ' + (tight ? 'raise' : 'lower') + ' the IORB rate.' },
        { value: r0, why: 'That leaves the IORB rate where it is, and with it the flat part of reserve demand and the policy rate.' }], { hint: 'With ample reserves the policy rate moves with the IORB rate, point for point.', unit: 'percent' });
      sol3 = 'The IORB rate goes from ' + pct(r0) + ' to ' + pct(r1) + ': the flat part of reserve demand, and the policy rate with it, moves ' + M.fixed(dv, 2) + ' point ' + (tight ? 'up' : 'down') + '.';
      var given = { fw: fw, stance: s, tool: toolId, u: sit.u, un: sit.un, r0: r0, r1: r1 };
    } else {
      var L = limitedNumber(r, toolId, tight);
      extra = L.step; sol3 = L.sol;
      given = { fw: fw, stance: s, tool: toolId, u: sit.u, un: sit.un, rr: L.rr, X: L.X, a: L.a, b: L.b };
    }
    var text = '<p>' + sit.text + ' ' + FW_LINE[fw] + (fw === 'limited' ? ' The required reserve ratio is ' + rrPct(toolId === 'rr' ? given.a : given.rr) + '.' : '') + '</p>';
    var steps = [stanceStep(r, s), toolStep(r, fw, s, toolId), extra, graphChoiceStep(r, fw, s), chainStep(r, s)];
    if(fw === 'limited'){
      // the number step states its own action, so it reads after the tool is chosen
      var L2 = extra;
      L2.label = (toolId === 'rr' ? 'Suppose the central bank ' + (tight ? 'raises' : 'lowers') + ' the ratio from ' + rrPct(given.a) + ' to ' + rrPct(given.b) + '. ' : toolId === 'omo' ? 'Suppose it ' + (tight ? 'sells $' + given.X + ' billion of bonds to banks. ' : 'buys $' + given.X + ' billion of bonds from banks. ') : 'Suppose banks ' + (tight ? 'repay $' + given.X + ' billion of discount loans. ' : 'borrow $' + given.X + ' billion more at the discount window. ')) + L2.label;
    }
    var ef = effect(fw, toolId, s);
    var sol = [
      (tight ? 'Unemployment is below its natural rate and prices are rising fast: an inflationary gap calls for contractionary policy, a higher policy rate.' : 'Unemployment is above its natural rate: a recessionary gap calls for expansionary policy, a lower policy rate.'),
      (fw === 'ample' ? 'With ample reserves the tool is the administered rate: ' : 'With limited reserves use a tool that changes the quantity of reserves: ') + act.charAt(0).toLowerCase() + act.slice(1) + '.',
      sol3,
      fw === 'ample' ? 'On the reserve market the flat part of reserve demand shifts ' + (tight ? 'up' : 'down') + ', and the policy rate ' + (tight ? 'rises' : 'falls') + ' with it.' : 'On the money market the money supply shifts ' + (tight ? 'left' : 'right') + ', and the nominal interest rate ' + (tight ? 'rises' : 'falls') + '.',
      'Interest rates ' + (tight ? 'rise' : 'fall') + ' → investment ' + (tight ? 'falls' : 'rises') + ' → AD shifts ' + ef.ad + ' → real output ' + (tight ? 'falls' : 'rises') + ', the price level ' + (tight ? 'falls' : 'rises') + ', unemployment ' + (tight ? 'rises' : 'falls') + '.'
    ];
    return { ctx: c.id, topic: c.topic, type: 'tool', text: text, steps: steps, solution: sol, given: given, figure: { kind: 'show', fw: fw, tool: toolId, stance: s } };
  }

  var BECAUSE = {
    iorb: function(t){ return 'a ' + (t ? 'higher' : 'lower') + ' interest rate on reserve balances'; },
    onrrp: function(t){ return 'a ' + (t ? 'higher' : 'lower') + ' ON RRP rate'; },
    omo: function(t){ return t ? 'an open market sale of bonds' : 'an open market purchase of bonds'; },
    discount: function(t){ return 'a ' + (t ? 'higher' : 'lower') + ' discount rate'; },
    rr: function(t){ return 'a ' + (t ? 'higher' : 'lower') + ' reserve requirement'; }
  };
  /* The shift step: ApMacroTools.drill's "graph" kind (drawn with
     ApMacroGraph, graded by ApMacroGrade.graph, the slip named by the grader
     or the spec's slips). The key stays "shift", as recorded before. */
  function graphStep(spec, label){
    var good = 'Right curve, right way: ' + GR().curveName(spec.key.shifts[0].curve) + ' shifts ' + spec.key.shifts[0].dir + ' with ' + spec.key.because + '.';
    return { key: 'shift', kind: 'graph', spec: spec, label: label, explain: good, practice: '4.C', level: 'apply' };
  }
  function genShift(r, c){
    var fw = c.framework || 'ample', s = r.pick([1, -1]), tight = s > 0, steps, text, spec, sol, toolId, given;
    if(fw === 'ample'){
      toolId = r.pick(c.tools || ['iorb', 'iorb', 'omo']);
      var t = toolOf(toolId), r0 = r.pick(RATES), dv = r.pick(MOVES), r1 = toolId === 'iorb' ? (tight ? r0 + dv : r0 - dv) : r0, X = r.pick(BONDS) * 10;
      var ef = effect('ample', toolId, s);
      var actTxt = toolId === 'iorb' ? (tight ? 'raises' : 'lowers') + ' the IORB rate to ' + pct(r1) : (tight ? 'sells $' + X + ' billion of bonds' : 'buys $' + X + ' billion of bonds');
      text = '<p>The central bank operates with <b>ample reserves</b>, and its IORB rate is ' + pct(r0) + '. It ' + actTxt + '.</p>';
      var key = toolId === 'omo' ? { curve: 'RS', dir: tight ? 'left' : 'right' } : { curve: 'RD', dir: tight ? 'up' : 'down' };
      spec = { kind: 'reserves', do: ['shift'], movable: ['RD', 'RS'], key: { shifts: [key], because: BECAUSE[toolId](tight) },
        slips: toolId === 'omo' ? { RD: 'Buying or selling bonds changes the quantity of reserves, so it shifts reserve supply; the administered rates, and with them the flat part of reserve demand, stay put.' }
          : { RS: 'A change in an administered rate moves the flat part of reserve demand. Reserve supply stays where it is: the central bank has not bought or sold anything.' } };
      var rate = ef.rate;
      steps = [graphStep(spec, 'On the reserve market, shift the curve this action moves, then Check.'),
        choice('rate', 'What happens to the policy rate?', deal(r,
          { t: rate === 'up' ? 'It rises.' : rate === 'down' ? 'It falls.' : 'It stays the same.', why: rate === 'same' ? 'Reserve supply moves inside the flat part of reserve demand, where the administered rates hold the policy rate. This is why a central bank with ample reserves does not use bond trades to set rates.' : 'The policy rate sits on the flat part of reserve demand, so it moves with the administered rate.' },
          [{ t: rate === 'up' ? 'It falls.' : rate === 'down' ? 'It rises.' : 'It ' + (tight ? 'rises' : 'falls') + '.', why: rate === 'same' ? 'That is the limited-reserves result. With ample reserves the crossing stays on the flat part, so the rate does not move.' : 'Backwards: the flat part moved ' + (rate === 'up' ? 'up' : 'down') + ', and the policy rate moves with it.' },
           { t: rate === 'same' ? 'It ' + (tight ? 'falls' : 'rises') + '.' : 'It stays the same.', why: rate === 'same' ? 'Reserve supply moving does not lower or raise the rate in the flat part, and certainly not the opposite way.' : 'The crossing is on the flat part, and the flat part moved, so the policy rate changes.' }]), '3.A'),
        numStep('policy', 'What is the policy rate now, in percent?', r1, toolId === 'iorb' ? [{ value: r0, why: 'That is the rate before. The flat part of reserve demand moved with the IORB rate, so the policy rate is now ' + pct(r1) + '.' }, { value: 2 * r0 - r1, why: 'That moves the rate the wrong way. The policy rate follows the IORB rate: ' + pct(r1) + '.' }] : [{ value: tight ? r0 + 0.25 : r0 - 0.25, why: 'With ample reserves a bond trade leaves the crossing on the flat part, so the policy rate stays at the IORB rate, ' + pct(r0) + '.' }], { hint: 'Find the crossing: on the flat part of reserve demand the policy rate equals the IORB rate.', unit: 'percent', practice: '3.A' })];
      if(rate !== 'same') steps.push(chainStep(r, s, 'chain', '3.B'));
      else steps.push(choice('next', 'To ' + (tight ? 'raise' : 'lower') + ' the policy rate with ample reserves, what should the central bank do instead?', deal(r,
        { t: toolOf('iorb').acts[tight ? 0 : 1] + '.', why: 'The administered rates (the IORB rate, with the ON RRP rate) set the flat part of reserve demand, so moving them moves the policy rate.' },
        [{ t: [(tight ? 'Sell' : 'Buy') + ' far more bonds.', (tight ? 'Sell' : 'Buy') + ' bonds every week.'], why: 'In the ample range even large operations leave the crossing on the flat part; the rate stays put until reserves are no longer ample.' },
         { t: toolOf('rr').acts[tight ? 0 : 1] + '.', why: 'The reserve requirement does not bind when reserves are ample.' },
         { t: toolOf('iorb').acts[tight ? 1 : 0] + '.', why: 'Right tool, wrong way: that moves the flat part, and the policy rate, the other way.' }]), '2.A'));
      sol = [toolId === 'omo' ? (tight ? 'Selling bonds removes reserves, so reserve supply shifts left.' : 'Buying bonds adds reserves, so reserve supply shifts right.') : t.acts[tight ? 0 : 1] + ': the flat part of reserve demand shifts ' + (tight ? 'up' : 'down') + '.',
        rate === 'same' ? 'Reserve supply stays in the flat part of reserve demand, so the policy rate stays at ' + pct(r0) + '.' : 'The policy rate ' + (tight ? 'rises' : 'falls') + ' with the flat part, from ' + pct(r0) + ' to ' + pct(r1) + '.',
        rate === 'same' ? 'To change the rate with ample reserves the central bank changes the administered rates (IORB and ON RRP).' : 'Interest rates ' + (tight ? 'rise' : 'fall') + ' → investment ' + (tight ? 'falls' : 'rises') + ' → AD shifts ' + (tight ? 'left' : 'right') + ' → real output and the price level ' + (tight ? 'fall' : 'rise') + '.'];
      given = { fw: fw, stance: s, tool: toolId, r0: r0, r1: r1, X: toolId === 'omo' ? X : null };
    } else {
      toolId = r.pick(c.tools || ['omo', 'discount', 'rr']);
      var L = limitedNumber(r, toolId, tight);
      text = '<p>The central bank operates with <b>limited reserves</b>. ' + (toolId === 'rr' ? 'It ' + L.act + '.' : L.line) + '</p>';
      spec = { kind: 'money', do: ['shift'], movable: ['MD', 'MS'], key: { shifts: [{ curve: 'MS', dir: tight ? 'left' : 'right' }], because: BECAUSE[toolId](tight) },
        slips: { MD: 'Central bank tools change the money supply. Money demand shifts with the price level and real output, not with the central bank’s tools.' } };
      steps = [graphStep(spec, 'On the money market, shift the curve this action moves, then Check.'),
        choice('rate', 'What happens to the nominal interest rate?', deal(r,
          { t: tight ? 'It rises.' : 'It falls.', why: 'A ' + (tight ? 'smaller' : 'larger') + ' money supply meets the same money demand at a ' + (tight ? 'higher' : 'lower') + ' nominal interest rate.' },
          [{ t: tight ? 'It falls.' : 'It rises.', why: 'Backwards: with the money supply shifted ' + (tight ? 'left' : 'right') + ', the crossing with money demand is ' + (tight ? 'higher' : 'lower') + '.' },
           { t: 'It stays the same.', why: 'That is the ample-reserves result for bond trades. With limited reserves the money supply shift moves the rate.' }]), '3.A'),
        L.step,
        chainStep(r, s, 'chain', '3.B')];
      sol = [cap(L.act) + ': the money supply shifts ' + (tight ? 'left' : 'right') + '.', 'The nominal interest rate ' + (tight ? 'rises' : 'falls') + ' where money demand meets the new money supply.', L.sol,
        'Investment ' + (tight ? 'falls' : 'rises') + ' → AD shifts ' + (tight ? 'left' : 'right') + ' → real output and the price level ' + (tight ? 'fall' : 'rise') + '.'];
      given = { fw: fw, stance: s, tool: toolId, rr: L.rr, X: L.X, a: L.a, b: L.b };
    }
    return { ctx: c.id, topic: c.topic, type: 'shift', text: text, steps: steps, solution: sol, given: given, figure: { kind: 'graph', spec: spec, fw: fw, tool: toolId, stance: s } };
  }

  function money(v){ return String(Math.round(v * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var XS = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150, 200];
  function genMultiplier(r, c){
    var rr = r.pick(c.ratios || RRS), x = r.pick(XS), sell = r() < 0.4, n = multiplier(x, rr), pc = M.round(rr * 100, 1);
    var text = '<p>The central bank operates with <b>limited reserves</b>, and the required reserve ratio is ' + pc + ' percent. It ' + (sell ? 'sells $' + x + ' million of government bonds to a commercial bank, which pays with its reserves.' : 'buys $' + x + ' million of government bonds from a commercial bank, paying with new reserves.') + ' The bank’s deposits do not change.</p>';
    var mm = M.cell(n.mm, 1e-3, [
      { value: rr, why: 'That is the reserve ratio itself. The money multiplier is 1 divided by the required reserve ratio.' },
      { value: E('div', [1, E('sub', [1, rr])]), why: '1 / (1 − ratio) is the form of the spending multiplier. The money multiplier is 1 / required reserve ratio.' },
      { value: pc, why: 'That is the ratio as a percent. The money multiplier is 1 divided by the ratio as a decimal: 1 / ' + rr + '.' }
    ], 1e-9);
    var mx = M.cell(n.max, 1e-3, [
      { value: x, why: sell ? 'That is the reserves this bank lost, the shortfall it must make up by cutting loans. The banking system multiplies it: lost reserves times the money multiplier.' : 'That is the change in excess reserves, what this one bank can lend. The banking system multiplies it: excess reserves times the money multiplier.' },
      { value: E('mul', [x, rr]), why: 'You multiplied by the reserve ratio. Multiply the ' + (sell ? 'lost' : 'excess') + ' reserves by the money multiplier (1 / ratio).' },
      { value: E('mul', [E('sub', [1, rr]), n.max]), why: sell ? 'The whole $' + x + ' million is a shortfall here: the bank paid in reserves, so its deposits, and its required reserves, did not change.' : 'All $' + x + ' million is excess reserves here: the bank was paid in reserves, so its deposits, and its required reserves, did not change.' }
    ], 1e-9);
    var steps = [
      { key: 'mm', kind: 'num', label: 'What is the money multiplier?', cell: mm, d: 0, practice: '3.C', hint: 'Money multiplier = 1 / required reserve ratio (as a decimal).' },
      { key: 'max', kind: 'num', label: 'By how much can the money supply ' + (sell ? 'fall' : 'grow') + ', at most?', cell: mx, unit: 'million dollars', d: 0, practice: '3.C', hint: sell ? 'Lost reserves times the money multiplier.' : 'Excess reserves times the money multiplier.' },
      // a sale has its own wording (review S2): excess reserves banks already hold can absorb the loss
      choice('most', 'Why is that a maximum, not an exact amount?', sell ? deal(r,
        { t: ['Banks holding excess reserves can cover the loss from them instead of cutting loans, so deposits fall by less.', 'Banks with spare excess reserves need not call in loans: they can use those reserves to cover the loss.', 'Some banks hold excess reserves that absorb the loss, so they cut lending by less.'], why: 'The most assumes banks hold no excess reserves, so every lost dollar must be made up by cutting loans and deposits. Banks that already hold excess reserves can absorb the loss, so the money supply falls by less.' },
        [{ t: ['The required reserve ratio falls on its own as the money supply shrinks, so later banks keep less.', 'The required reserve ratio drops with every round of lost deposits, so later banks may keep a smaller share.', 'The required reserve ratio falls each round, so later banks keep less.'], why: 'The central bank sets the ratio; it does not change because deposits fall.' },
         { t: ['The central bank hands back part of the reserves after each round, so the fall stops early.', 'Each round, the central bank returns a share of the reserves it took, so the chain of cuts stops early.', 'The central bank gives back some of the reserves after each round.'], why: 'Nothing is given back: what softens the fall is excess reserves banks already hold.' },
         { t: ['Interest rates fall as lending shrinks, and lower rates make the money multiplier itself smaller each round.', 'The money multiplier shrinks round by round, because each lost loan pushes the reserve ratio a little lower.'], why: 'The multiplier is 1 ÷ the required ratio, set by the central bank. What softens the fall is excess reserves banks already hold.' }], 3) : deal(r,
        { t: ['Banks may keep excess reserves and people may hold cash, so less is lent and deposited again.', 'Leaks: banks can keep excess reserves and borrowers can hold cash instead of depositing it.', 'Some banks keep excess reserves and some borrowers hold the money as cash, so less comes back to be lent again.'], why: 'The multiplier assumes every bank lends every excess dollar and every dollar comes back as a deposit. Leaks (excess reserves kept, cash held) make the real change smaller.' },
        [{ t: ['The required reserve ratio rises on its own as the money supply grows, so each later bank lends less.', 'The required reserve ratio climbs with every round of deposits, so later banks must keep a larger share.', 'The required reserve ratio rises each round, so later banks must keep more.'], why: 'The central bank sets the ratio; it does not change because deposits grow.' },
         { t: ['The central bank takes back part of the new reserves after each round of lending, so fewer are left.', 'Each round, the central bank claws back a share of the reserves it supplied, so the chain of loans stops early.', 'The central bank takes back some of the new reserves after each round.'], why: 'Nothing is taken back: the leaks are reserves banks choose to keep and cash people choose to hold.' },
         { t: ['Interest rates rise as lending grows, and higher rates make the money multiplier itself smaller each round.', 'The money multiplier shrinks round by round, because each new loan pushes the reserve ratio a little higher.'], why: 'The multiplier is 1 ÷ the required ratio, set by the central bank. What makes the actual change smaller is reserves kept and cash held.' }], 3), '1.D')
    ];
    var sol = ['Money multiplier = 1 / ' + rr + ' = ' + M.fmt(n.mm, 3) + '.', sell ? 'The bank loses $' + x + ' million of reserves with deposits unchanged, a shortfall the banking system closes by cutting deposits by up to ' + x + ' × ' + M.fmt(n.mm, 3) + ' = $' + money(n.max) + ' million.' : 'All $' + x + ' million is new excess reserves, so the money supply can grow by up to ' + x + ' × ' + M.fmt(n.mm, 3) + ' = $' + money(n.max) + ' million.',
      sell ? 'It is a maximum: excess reserves banks already hold can absorb the loss, so the real fall is smaller. (This reasoning is the limited-reserves framework.)' : 'It is a maximum: excess reserves banks keep and cash people hold make the real change smaller. (This reasoning is the limited-reserves framework.)'];
    return { ctx: c.id, topic: c.topic, type: 'multiplier', text: text, steps: steps, solution: sol, given: { x: x, rr: rr, sell: sell }, recipes: n.recipes, figure: { kind: 'bank', x: x, rr: rr, sell: sell } };
  }

  var GEN = { tool: genTool, shift: genShift, multiplier: genMultiplier };
  M.register('reservesLab', {
    FRAMEWORKS: FRAMEWORKS, TOOLS: TOOLS, START: START, toolOf: toolOf, fwOf: fwOf, specs: specs, effect: effect,
    classes: classes, classify: classify, multiplier: multiplier, SITUATION: SITUATION, situation: situation, RATES: RATES, RRS: RRS, BONDS: BONDS, deal: deal,
    TYPES: Object.keys(GEN),
    generate: function(r, ctx, type){
      var types = ctx.types || Object.keys(GEN);
      var ty = type && types.indexOf(type) > -1 ? type : r.pick(types);
      return GEN[ty](r, ctx);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
