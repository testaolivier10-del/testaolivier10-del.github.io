/* Firm and Market Lab model: ApMicroMath.firmMarket (docs/apmicro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T2, docs/apmicro-briefs/t2.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmicro-tool-checks/firm-market.mjs) and the
   test (scripts/test/apmicro-tool-firm-market.test.mjs) run exactly this code.

   Every picture is an ApMicroGraph kind: `pc` (the market beside the firm,
   the price carried across as d = MR = AR = P), `monopoly` and `monocomp`.
   The explore states read every point off the engine (named points and
   areas), so the words always match the picture:
     pcState(d, s)        { P, Q, q, atc, avc, profit, kind: 'profit'|'loss'|'zero', minAtc, minAvc }
                          for market demand and supply offsets d, s (graph units)
     pcLongRun(d)         the supply offset that brings the price back to the
                          minimum of ATC (entry or exit)
     monoState(spec, off) { Q, P, mc, atc, profit, alloc: [Q, P] } on a monopoly
                          or monocomp graph: Q where MR = MC, P from demand
     longRunD()           the demand offset of a monopolistically competitive
                          firm in the long run (demand tangent to ATC)
     generate(r, ctx, type)  a drill problem for ApMicroTools.drill; types
       quantity   a price taker's table: MR = P, the output where P = MC, TR and profit; the firm's q on the graph
       shutdown   price against AVC and ATC: profit or loss, produce or shut down; shade the profit or loss
       longrun    the long-run chain with every link: price, profit, entry or exit, supply, the new long run
       monopoly   a monopoly table: MR, Q where MR = MC, P from demand, profit; the profit-max point and the profit area
       monocomp   monopolistic competition: short-run profit, entry, demand shifts left, long-run zero profit
   Every number a drill shows comes from ApMicroCalc. */
(function(root){
  'use strict';
  var M = root.ApMicroMath;
  if(!M) return;
  function C(){ return root.ApMicroCalc; }
  function G(){ return root.ApMicroGraph; }
  function ev(fn){ var a = Array.prototype.slice.call(arguments, 1); return fn === 'costTable' ? C()[fn].apply(null, a) : C().evaluate({ fn: fn, args: a }); }
  function r6(v){ return Math.round(v * 1e6) / 1e6; }

  /* ------------------------------------------------------------ explore states */
  function pcState(d, s){
    var spec = { kind: 'pc' }, off = {};
    if(d) off.D = d; if(s) off.S = s;
    var cs = G().curves(spec, off), e = G().eq(spec, off), f = G().named(spec, off, 'firm');
    var ATC = G().find(cs, 'ATC'), AVC = G().find(cs, 'AVC');
    var atc = f ? G().y(ATC, f[0]) : null, avc = f ? G().y(AVC, f[0]) : null;
    var minAtc = G().named(spec, off, 'min-atc'), minAvc = G().named(spec, off, 'min-avc');
    var P = e ? e[1] : null, q = f ? f[0] : null;
    var gap = P - atc;
    return { P: P, Q: e ? e[0] : null, q: q, atc: atc, avc: avc, profit: q != null ? r6(gap * q) : null,
      kind: Math.abs(gap) < 0.05 ? 'zero' : gap > 0 ? 'profit' : 'loss', minAtc: minAtc, minAvc: minAvc, shut: P < minAvc[1] - 1e-9 };
  }
  // S = 5 + (x - 5 - s), D = 5 - (x - 5 - d): the crossing price is 5 + (d - s) / 2,
  // so the price is back at min ATC when s = d - 2 (minATC - 5).
  function pcLongRun(d){ var m = G().named({ kind: 'pc' }, {}, 'min-atc'); return r6(d - 2 * (m[1] - 5)); }
  function monoState(spec, off){
    off = off || {};
    var pm = G().named(spec, off, 'profit-max'), mm = G().named(spec, off, 'mr=mc'), al = G().named(spec, off, 'allocative');
    if(!pm) return null;
    var atc = G().y(G().find(G().curves(spec, off), 'ATC'), pm[0]), gap = pm[1] - atc;
    return { Q: pm[0], P: pm[1], mc: mm[1], atc: atc, profit: r6(gap * pm[0]), kind: Math.abs(gap) < 0.05 ? 'zero' : gap > 0 ? 'profit' : 'loss', alloc: al };
  }
  function longRunD(){ return G().curves({ kind: 'monocomp', run: 'long' }, {}).filter(function(c){ return c.id === 'D'; })[0].at - 5; }

  /* ------------------------------------------------------------ helpers */
  var GOODS = [
    { what: 'tomatoes', one: 'crate of tomatoes', unit: 'crates' }, { what: 'wheat', one: 'bushel of wheat', unit: 'bushels', mass: true },
    { what: 'plain T-shirts', one: 'T-shirt', unit: 'T-shirts' }, { what: 'paper clips', one: 'box of paper clips', unit: 'boxes' },
    { what: 'eggs', one: 'dozen eggs', unit: 'dozens' }, { what: 'copper wire', one: 'spool of wire', unit: 'spools', mass: true }
  ];
  var MONO = [
    { who: 'the only water utility in a valley town', unit: 'thousand gallons', one: 'thousand gallons' },
    { who: 'a firm holding the patent on a new allergy drug', unit: 'cases', one: 'case' },
    { who: 'the only ferry line to an island', unit: 'tickets', one: 'ticket' },
    { who: 'the sole maker of a patented bike lock', unit: 'locks', one: 'lock' }
  ];
  var MCOMP = ['a coffee shop on a busy street', 'a hair salon', 'a pizza place with its own recipes', 'a yoga studio', 'a bakery known for its bagels'];
  function money(x, d){ var s = M.fixed(Math.abs(x), d == null ? 2 : d); return (x < 0 ? '−$' : '$') + s; }
  function m0(x){ return Math.abs(x - Math.round(x)) < 1e-9 ? (x < 0 ? '−$' : '$') + Math.abs(Math.round(x)) : money(x); }
  function num(key, label, answer, mistakes, d, practice, extra){
    var s = { key: key, kind: 'num', label: label, cell: M.cell(answer, 0.004, mistakes, 0.006), d: d == null ? 2 : d, unit: (extra && extra.unit) || '', practice: practice || '2.B', level: 'apply' };
    if(extra && extra.hint) s.hint = extra.hint;
    return s;
  }
  function choice(key, label, options, correct, why, practice, extra){
    var s = { key: key, kind: 'choice', label: label, options: options, correct: correct, why: why, practice: practice || '2.A', level: 'apply' };
    for(var k in (extra || {})) s[k] = extra[k];
    return s;
  }
  function graphStep(key, label, spec, practice, okWhy){ return { key: key, kind: 'graph', spec: spec, label: label, explain: okWhy, practice: practice || '4.A', level: 'apply' }; }
  function tableHtml(cols, rows, caption, mark){
    return '<table class="fm-qtable"><caption>' + caption + '</caption><thead><tr>' + cols.map(function(c){ return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function(rw, i){ return '<tr' + (mark === i ? ' class="is-ask"' : '') + '>' + rw.map(function(v, k){ return k ? '<td>' + v + '</td>' : '<th scope="row">' + v + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }

  /* --------------------------------------------------- type: quantity */
  function pcTable(r){
    for(var guard = 0; guard < 400; guard++){
      var mmin = r.int(3, 8), k = r.int(1, 2), mc = [], i;
      mc[k] = mmin;
      for(i = k - 1; i >= 0; i--) mc[i] = mc[i + 1] + r.int(1, 3);
      for(i = k + 1; i < 7; i++) mc[i] = mc[i - 1] + r.int(2, 4);
      var tfc = r.pick([10, 15, 20, 25, 30, 40]), q = [0], tc = [tfc];
      for(i = 0; i < 7; i++){ q.push(i + 1); tc.push(ev('add', tc[i], mc[i])); }
      var P = r.int(mc[k + 1] + 1, mc[6] - 1);
      // no row with MC equal to the price, so the rule picks one output
      if(mc.indexOf(P) > -1) continue;
      var t = ev('costTable', q, tc, tfc), qs = ev('profitMaxQ', q, P, t.mc);
      if(qs < k + 2 || qs > 6) continue;
      return { q: q, tc: tc, tfc: tfc, P: P, t: t, qs: qs };
    }
    throw new Error('firm-market: no price-taker table');
  }
  function genQuantity(r, ctx){
    var g = r.pick(GOODS), T = pcTable(r), t = T.t, qs = T.qs, P = T.P;
    var tr = ev('totalRevenue', P, qs), prof = ev('profit', tr, T.tc[qs]);
    var rows = T.q.map(function(x, i){ return [String(x), m0(T.tc[i])]; });
    var spec = { kind: 'pc', show: { D: 1 }, do: ['point'], key: { point: { at: 'firm' } }, pointLabel: 'q*' };
    return {
      type: 'quantity', ctx: ctx.id, topic: ctx.topic,
      text: '<p>A firm in a perfectly competitive market for ' + g.what + ' can sell as many as it likes at the market price of <b>' + m0(P) + '</b> a ' + g.one + '. Its total cost each day is in the table.</p>',
      figure: { table: tableHtml(['Output (' + g.unit + ')', 'Total cost'], rows, 'Daily output and total cost') },
      steps: [
        choice('mr', 'What is the firm’s marginal revenue from one more ' + g.one + '?', ['The market price, ' + m0(P) + ', for every unit', 'Less than the price, and falling as it sells more', 'The price times its output', 'Zero: it cannot change the price'], 0,
          ['Right: a price taker sells every extra unit at the market price, so MR = P = AR. Its demand curve is horizontal: d = MR = AR = P.',
           'That is true for a monopoly, which must lower its price to sell more. A price taker sells every unit at the market price.',
           'That is total revenue. Marginal revenue is the extra revenue from one more unit.',
           'The firm cannot change the price, but each extra unit still brings in the price.'], '1.B'),
        num('q', 'How many ' + g.unit + ' maximize the firm’s profit?', qs, [
          { value: qs - 1, why: 'Unit ' + qs + ' still has MC (' + m0(t.mc[qs]) + ') at or below the price, so it adds to profit. Produce every unit whose MC is at most P = MR.' },
          { value: qs + 1, why: 'Unit ' + (qs + 1) + ' costs ' + m0(t.mc[qs + 1]) + ', more than the price it sells for, so it lowers profit.' },
          { value: T.q[t.atc.indexOf(Math.min.apply(null, t.atc.slice(1)))], why: 'That is where ATC is lowest. A price taker produces where P = MR = MC, not at the bottom of ATC.' }
        ], 0, '2.B', { unit: g.unit, hint: 'MC of each unit is the change in total cost. Produce each unit whose MC is at most the price.' }),
        num('tr', 'What is the firm’s total revenue at that output?', tr, [{ value: ev('totalRevenue', P, qs + 1), why: 'Use the profit-maximizing output, ' + qs + '.' }], 0, '2.B', { unit: 'dollars' }),
        num('profit', 'What is the firm’s profit at that output?', prof, [
          { value: tr, why: 'That is total revenue. Profit = TR − TC.' },
          { value: ev('sub', tr, ev('variableCost', T.tc[qs], T.tfc)), why: 'Subtract total cost, fixed cost included, not only variable cost.' }
        ], 0, '2.B', { unit: 'dollars' }),
        graphStep('graph', 'The market price has risen. On the firm’s graph, tap the firm’s profit-maximizing quantity at the new price (q*).', spec, '4.A',
          'The firm takes the market price as its d = MR = AR = P line and produces where that line crosses MC.')
      ],
      solution: [
        'A price taker sells each unit at the market price, so MR = P = ' + m0(P) + '.',
        'MC of each unit is the change in TC: ' + t.mc.slice(1).map(function(v, i){ return 'unit ' + (i + 1) + ': ' + m0(v); }).join(', ') + '.',
        'Produce every unit with MC at most ' + m0(P) + ': output ' + qs + ' (unit ' + (qs + 1) + ' would cost ' + m0(t.mc[qs + 1]) + ').',
        'TR = ' + m0(P) + ' × ' + qs + ' = ' + m0(tr) + '; profit = TR − TC = ' + m0(tr) + ' − ' + m0(T.tc[qs]) + ' = ' + m0(prof) + '.'
      ],
      answer: { q: T.q, tc: T.tc, P: P, qs: qs, tr: tr, profit: prof }
    };
  }

  /* --------------------------------------------------- type: shutdown */
  function genShutdown(r, ctx){
    var g = r.pick(GOODS), cse = r.pick(['profit', 'loss', 'shut']);
    var q = r.pick([20, 40, 50, 80, 100]), atc = r.int(10, 30), P, avc;
    if(cse === 'profit'){ P = atc + r.int(2, 6); avc = atc - r.int(3, 6); }
    else if(cse === 'loss'){ avc = atc - r.int(4, 8); P = avc + r.int(1, atc - avc - 1); }
    else { avc = atc - r.int(3, 6); P = avc - r.int(1, 3); if(avc - P === atc - avc) P = avc - 2; } // (P − AVC) × q never equals −TFC, so both keep their mistake lines
    var tfc = ev('mul', ev('sub', atc, avc), q), prof = ev('unitProfit', P, atc, q);
    var lossShut = ev('neg', tfc);
    // The pc graph's price stays above min AVC within its steps, so a shut-down case is
    // asked on the cost curves: the shutdown point.
    var spec = cse === 'shut' ? { kind: 'costs', do: ['point'], key: { point: { at: 'min-avc' } } }
      : { kind: 'pc', start: { D: cse === 'profit' ? 1 : -1 }, do: ['shade'], key: { shade: cse === 'profit' ? 'profit' : 'loss' } };
    var opts = ['Keep producing: it earns an economic profit', 'Keep producing in the short run: P covers AVC, so it loses less than its fixed cost', 'Shut down: P is below AVC, so producing loses more than the fixed cost'];
    var ci = cse === 'profit' ? 0 : cse === 'loss' ? 1 : 2;
    var why = [
      ci === 0 ? 'Right: P is above ATC, so each unit earns more than its average cost.' : 'P is below ATC here, so there is no economic profit.',
      ci === 1 ? 'Right: P is below ATC (a loss) but above AVC, so each unit pays its variable cost and part of the fixed cost. Shutting down would lose all of the fixed cost, ' + m0(tfc) + '.' : ci === 0 ? 'P is above ATC: the firm earns a profit, not a loss.' : 'P is below AVC: the firm does not even cover its variable cost, so producing loses more than shutting down.',
      ci === 2 ? 'Right: P is below AVC, so every unit loses more than its variable cost. Shutting down limits the loss to the fixed cost, ' + m0(tfc) + '.' : 'Shut down only when P is below AVC (the minimum of AVC). Here P covers AVC.'
    ];
    return {
      type: 'shutdown', ctx: ctx.id, topic: ctx.topic,
      text: '<p>A perfectly competitive firm sells ' + g.what + ' at the market price of <b>' + m0(P) + '</b>. At the output where P = MC, <b>' + q + ' ' + g.unit + '</b>, its average total cost is <b>' + m0(atc) + '</b> and its average variable cost is <b>' + m0(avc) + '</b>.</p>',
      figure: { table: tableHtml(['Measure', 'Value'], [['Price (P = MR)', m0(P)], ['Output (q)', String(q)], ['ATC at q', m0(atc)], ['AVC at q', m0(avc)]], 'The firm at its output where P = MC') },
      steps: [
        num('profit', cse === 'shut' ? 'If it produces those ' + q + ' ' + g.unit + ', what is its economic profit (a loss is negative)?' : 'What is the firm’s economic profit (a loss is negative)?', prof, [
          { value: ev('neg', prof), why: 'Check the sign: profit = (P − ATC) × q, negative when P is below ATC.' },
          { value: ev('unitProfit', P, avc, q), why: 'That uses AVC. Economic profit compares P with ATC, which includes the fixed cost: (P − ATC) × q.' },
          { value: ev('sub', P, atc), why: 'That is the profit per unit. Multiply by the output, ' + q + '.' }
        ].concat(cse === 'shut' ? [{ value: lossShut, why: 'That is what it earns if it shuts down (−TFC), and that is what it should do. This step asks what it earns if it produces ' + q + ': (P − ATC) × q.' }] : []), 0, '2.B', { unit: 'dollars', hint: 'Profit = (P − ATC) × q.' }),
        num('tfc', 'What is the firm’s total fixed cost? (ATC − AVC is the average fixed cost.)', tfc, [{ value: ev('sub', atc, avc), why: 'That is AFC, the fixed cost per unit. Multiply by the output for the total fixed cost.' }], 0, '2.B', { unit: 'dollars' }),
        choice('decide', 'What should the firm do in the short run?', opts, ci, why, '2.A', { fixed: true }),
        cse === 'shut' ? graphStep('graph', 'On a firm’s cost curves, tap the point below which the firm shuts down.', spec, '4.A', 'The shutdown point is the minimum of AVC, where MC crosses AVC: below that price the firm makes nothing.')
          : graphStep('graph', cse === 'profit' ? 'A firm like this one earns a profit at the market price. Shade the firm’s economic profit.' : 'A firm like this one takes a loss at the market price. Shade the firm’s economic loss.', spec, '4.B',
          cse === 'profit' ? 'Profit is the rectangle between the price line and ATC at q, from zero to q.' : 'The loss is the rectangle between ATC and the price line at q, from zero to q.')
      ],
      solution: [
        'Profit = (P − ATC) × q = (' + m0(P) + ' − ' + m0(atc) + ') × ' + q + ' = ' + m0(prof) + '.',
        'TFC = (ATC − AVC) × q = (' + m0(atc) + ' − ' + m0(avc) + ') × ' + q + ' = ' + m0(tfc) + '.',
        ci === 0 ? 'P is above ATC: keep producing and earn the profit.' : ci === 1 ? 'P is between AVC and ATC: producing loses ' + m0(-prof) + ', less than the ' + m0(tfc) + ' lost by shutting down. Keep producing in the short run.' : 'P is below AVC: producing ' + q + ' would lose ' + m0(-prof) + ', more than the fixed cost of ' + m0(tfc) + '. Shut down: output 0, loss ' + m0(lossShut) + ' (−TFC).'
      ],
      answer: { P: P, q: q, atc: atc, avc: avc, profit: prof, tfc: tfc, decide: cse }
    };
  }

  /* --------------------------------------------------- type: longrun */
  /* Tools v2 depth pass (docs/tools-v2-apmicro-firm-market-brief.md): sixteen causes (eight each way) over twelve
     goods, and every option has two or three wordings of different lengths, picked per problem, so the key is not
     told by its length (the depth test caps the only longest and only shortest key at 40%). */
  var LR_GOODS = GOODS.concat([{ what: 'blueberries' }, { what: 'cotton socks' }, { what: 'clay bricks' }, { what: 'cut flowers' }, { what: 'honey', mass: true }, { what: 'potatoes' }]);
  var LR_UP = ['A popular health report says %g% %are% good for you, and buyers want more at every price.', 'Incomes rise and %g% %are% a normal good, so buyers want more at every price.',
    'The price of a close substitute for %g% doubles, so buyers want more %g% at every price.', 'The town’s population grows quickly, and buyers want more %g% at every price.',
    'A new use for %g% catches on, and buyers want more at every price.', 'The price of a good bought together with %g% falls sharply, so buyers want more %g% at every price.',
    'Buyers expect %g% to cost more next year, so they want more now at every price.', 'A celebrity chef praises %g%, and buyers want more at every price.'];
  var LR_DOWN = ['A cheaper substitute for %g% comes on the market, and buyers want %fewer% at every price.', 'Tastes shift away from %g%, and buyers want %fewer% at every price.',
    'Incomes fall and %g% %are% a normal good, so buyers want %fewer% at every price.', 'The price of a good bought together with %g% doubles, so buyers want %fewer% %g% at every price.',
    'Many buyers move away from the town, and buyers want %fewer% %g% at every price.', 'A study raises doubts about %g%, and buyers want %fewer% at every price.',
    'Buyers expect %g% to cost less next year, so they want %fewer% now at every price.', 'The price of a close substitute for %g% falls by half, so buyers want %fewer% %g% at every price.'];
  /* one wording per option, picked per problem; when the key comes out as the only longest or only shortest
     option, half the time its other wordings are tried for one that is not (so a length never tells the key) */
  function vary(r, list, key){
    var out = list.map(function(o){ return Array.isArray(o) ? r.pick(o) : o; });
    if(key == null || !Array.isArray(list[key])) return out;
    function extreme(){ var L = out.map(function(o){ return o.length; }), k = L[key], mx = Math.max.apply(null, L), mn = Math.min.apply(null, L);
      return (k === mx && L.filter(function(x){ return x === mx; }).length === 1) || (k === mn && L.filter(function(x){ return x === mn; }).length === 1); }
    if(extreme() && r() < 0.5){ var opts = list[key].slice(); for(var i = 0; i < opts.length; i++){ out[key] = opts[i]; if(!extreme()) return out; } out[key] = r.pick(list[key]); }
    return out;
  }
  function genLongRun(r, ctx){
    var g = r.pick(LR_GOODS), up = r() < 0.5, text = r.pick(up ? LR_UP : LR_DOWN).replace(/%g%/g, g.what).replace(/%are%/g, g.mass ? 'is' : 'are').replace(/%fewer%/g, g.mass ? 'less' : 'fewer');
    var dir = up ? 1 : -1;
    var spec = { kind: 'pc', show: { D: dir }, do: ['shift'], movable: ['D', 'S'],
      key: { shifts: [{ curve: 'S', dir: up ? 'right' : 'left' }], because: up ? 'firms entering the market' : 'firms leaving the market', outcome: { price: up ? 'down' : 'up' } },
      slips: { D: 'Entry and exit change the number of sellers, so market supply shifts. Demand already changed; it does not shift again.' } };
    var c1 = ['Rises', 'Falls', 'Stays the same'], i1 = up ? 0 : 1;
    var w1 = [up ? 'Right: higher demand raises the market price, and each firm takes the new price.' : 'Lower demand lowers the market price, not raises it.', !up ? 'Right: lower demand lowers the market price, and each firm takes the new price.' : 'Higher demand raises the market price, not lowers it.', 'Demand shifted, so the equilibrium price changes in the short run.'];
    var c2 = vary(r, [['An economic profit: P is above ATC', 'A profit: P is above ATC', 'An economic profit, since the price is now above ATC'], ['An economic loss: P is below ATC', 'A loss: P is below ATC', 'An economic loss, since the price is now below ATC'], ['Zero economic profit: P equals the lowest ATC', 'Zero profit: P = min ATC', 'Zero economic profit, since P is still at min ATC']], up ? 0 : 1), i2 = up ? 0 : 1;
    var w2 = [up ? 'Right: the firm started at zero profit (P = min ATC); a higher price is now above ATC.' : 'The price fell below the lowest ATC, so the firm takes a loss.', !up ? 'Right: the firm started at zero profit (P = min ATC); a lower price is now below ATC.' : 'The price rose above the lowest ATC, so the firm earns a profit.', 'That is where the firm started and where it ends in the long run; right after the change the price is ' + (up ? 'above' : 'below') + ' ATC.'];
    var c3 = vary(r, [['New firms enter, because existing firms earn an economic profit', 'Firms enter, drawn by the economic profit', 'New firms enter: the profit draws them in'], ['Firms exit, because they take economic losses', 'Firms exit, pushed out by the losses', 'Some firms leave the market: they take economic losses'], up ? ['Firms enter only because demand rose', 'New firms enter because demand itself rose', 'Firms enter only because the demand curve moved'] : ['Firms exit only because demand fell', 'Firms leave because demand itself fell', 'Firms exit only because the demand curve moved'], ['No firm enters or exits: the price adjusts by itself', 'No entry or exit: the price fixes itself', 'Nothing: the price returns on its own']], up ? 0 : 1), i3 = up ? 0 : 1;
    var w3 = [up ? 'Right: economic profit, not demand itself, is the signal that draws new firms in (no barriers to entry).' : 'There are losses here, so firms leave; they do not enter.', !up ? 'Right: losses push firms out of the market in the long run.' : 'There are profits here, so firms enter; they do not leave.', up ? 'Firms enter because of economic profit, not because demand rose. Demand matters only through the price and profit it brings.' : 'Firms exit because of economic losses, not because demand fell. Demand matters only through the price and loss it brings.', 'The market price only returns to the lowest ATC because entry or exit shifts market supply.'];
    var c4 = vary(r, [['At the minimum of ATC, the same price as before the change', 'At minimum ATC, as before', 'Back at the minimum of ATC'], ['Above the minimum of ATC', 'Above minimum ATC, with a profit that stays', 'Above the minimum of ATC, so firms keep a profit'], ['Below the minimum of ATC', 'Below minimum ATC, with a loss that stays', 'Below the minimum of ATC, so firms keep a loss'], ['At the minimum of AVC', 'At minimum AVC, the shutdown price', 'At the minimum of AVC, the lowest it can go']], 0), i4 = 0;
    var w4 = ['Right: ' + (up ? 'entry' : 'exit') + ' continues until profit is zero again, at P = min ATC (constant-cost industry).', 'A price above min ATC still gives profits, so more firms would enter.', 'A price below min ATC gives losses, so more firms would leave.', 'Min AVC is the shutdown price, a short-run idea. In the long run every cost is variable: firms need P = min ATC.'];
    var c5 = vary(r, [['Larger than at the start, with more firms', 'Larger: more firms', 'Larger than at the start, since there are more firms'], ['Smaller than at the start, with fewer firms', 'Smaller: fewer firms', 'Smaller than at the start, since there are fewer firms'], ['The same as at the start', 'The same: each firm makes the same', 'Exactly the same as at the start, firm for firm']], up ? 0 : 1), i5 = up ? 0 : 1;
    var w5 = [up ? 'Right: the price is back where it started but there are more firms, each making the same output, so the market quantity is larger.' : 'With fewer firms each making the same output, the market quantity is smaller.', !up ? 'Right: the price is back where it started but there are fewer firms, so the market quantity is smaller.' : 'With more firms each making the same output, the market quantity is larger.', 'Each firm makes the same output as before, but the number of firms changed.'];
    return {
      type: 'longrun', ctx: ctx.id, topic: ctx.topic,
      text: '<p>The perfectly competitive market for ' + g.what + ' starts in long-run equilibrium: each firm earns zero economic profit. Then: <b>' + text + '</b></p>',
      figure: {},
      steps: [
        choice('price', 'In the short run, what happens to the market price?', c1, i1, w1, '3.A'),
        choice('profit', 'In the short run, what does a typical firm earn?', c2, i2, w2, '2.A'),
        choice('entry', 'What happens next, in the long run?', c3, i3, w3, '1.B'),
        graphStep('graph', 'The graph shows the market after the change in demand. Show the long-run adjustment: shift the curve that ' + (up ? 'entry' : 'exit') + ' moves.', spec, '4.C',
          (up ? 'Entry adds sellers: market supply shifts right' : 'Exit removes sellers: market supply shifts left') + ' until the price is back at the minimum of ATC and the firm earns zero profit.'),
        choice('lrprice', 'Where does the market price end up in the long run?', c4, i4, w4, '3.A'),
        choice('lrq', 'Compared with the start, the market quantity in the long run is:', c5, i5, w5, '3.A')
      ],
      solution: [
        'Demand ' + (up ? 'rises' : 'falls') + ', so the market price ' + (up ? 'rises' : 'falls') + ' and each firm takes the new price.',
        'P is now ' + (up ? 'above' : 'below') + ' ATC: an economic ' + (up ? 'profit' : 'loss') + '.',
        (up ? 'Profit draws new firms in' : 'Losses push firms out') + ': market supply shifts ' + (up ? 'right' : 'left') + '.',
        'The price ' + (up ? 'falls' : 'rises') + ' back to the minimum of ATC: zero economic profit again, each firm at the same output.',
        'The market quantity is ' + (up ? 'larger' : 'smaller') + ', with ' + (up ? 'more' : 'fewer') + ' firms.'
      ],
      answer: { up: up }
    };
  }

  /* --------------------------------------------------- type: monopoly */
  function monoTable(r){
    for(var guard = 0; guard < 400; guard++){
      var b = r.pick([2, 3, 4]), a = r.int(8, 14) * b, mc0 = r.int(2, 6), q = [], p = [], tc = [], i;
      var tfc = r.pick([10, 20, 30, 40]);
      for(i = 0; i <= 7; i++){ q.push(i); p.push(ev('sub', a, ev('mul', b, i))); }
      var mc = [null];
      for(i = 1; i <= 7; i++) mc.push(mc0 + r.int(0, 2) * (i > 2 ? 1 : 0) + (i - 1) * r.pick([1, 2]));
      // MC rises with every unit in this table
      for(i = 2; i <= 7; i++) if(mc[i] <= mc[i - 1]) mc[i] = mc[i - 1] + 1;
      tc.push(tfc); for(i = 1; i <= 7; i++) tc.push(ev('add', tc[i - 1], mc[i]));
      var trc = p.map(function(pp, i){ return ev('totalRevenue', pp, q[i]); });
      var mr = trc.map(function(v, i){ return i ? ev('marginalRevenue', trc[i - 1], v, q[i - 1], q[i]) : null; });
      if(mr.some(function(v, i){ return i && v === mc[i]; })) continue;
      var qs = ev('profitMaxQ', q, mr, mc);
      if(qs < 2 || qs > 5) continue;
      var prof = ev('profit', trc[qs], tc[qs]);
      if(prof <= 0) continue;
      return { q: q, p: p, tc: tc, tfc: tfc, mc: mc, mr: mr, tr: trc, qs: qs, profit: prof };
    }
    throw new Error('firm-market: no monopoly table');
  }
  function genMonopoly(r, ctx){
    var f = r.pick(MONO), T = monoTable(r), qs = T.qs, P = T.p[qs];
    var rows = T.q.map(function(x, i){ return [String(x), m0(T.p[i]), m0(T.tc[i])]; });
    var spec1 = { kind: 'monopoly', do: ['point'], key: { point: { at: 'profit-max' } }, pointLabel: 'M' };
    var spec2 = { kind: 'monopoly', do: ['shade'], key: { shade: 'profit' }, slips: { cs: 'That is consumer surplus, under demand and above the price. Profit is between the price and ATC, out to the quantity the monopolist makes.', dwl: 'That is the deadweight loss, between demand and MC beyond the monopoly quantity. Profit is the rectangle between P and ATC.' } };
    var k = qs;
    return {
      type: 'monopoly', ctx: ctx.id, topic: ctx.topic,
      text: '<p>' + f.who.charAt(0).toUpperCase() + f.who.slice(1) + ' is a monopoly. The table shows the price it can charge for each quantity (its demand) and its total cost.</p>',
      figure: { table: tableHtml(['Quantity', 'Price', 'Total cost'], rows, 'Demand and total cost', k) },
      steps: [
        num('mr', 'What is the marginal revenue of unit ' + k + '?', T.mr[k], [
          { value: T.p[k], why: 'That is the price. A monopolist must lower the price on every unit to sell one more, so MR is below the price: MR = ΔTR ÷ ΔQ.' },
          { value: T.tr[k], why: 'That is total revenue. MR is the change in total revenue from one more unit.' }
        ], 0, '2.B', { unit: 'dollars', hint: 'TR = P × Q. MR = ΔTR ÷ ΔQ.' }),
        num('q', 'What quantity maximizes the monopolist’s profit?', qs, [
          { value: (function(){ var x = 0; for(var i = 1; i <= 7; i++) if(T.p[i] >= T.mc[i]) x = i; return x; })(), why: 'That is where price is at least MC: the allocatively efficient quantity. A monopolist stops where MR = MC, a smaller quantity.' }
        ], 0, '2.B', { unit: f.unit, hint: 'Produce each unit whose MR is at least its MC (MC = the change in total cost).' }),
        num('p', 'What price does it charge?', P, [
          { value: T.mr[qs], why: 'That is MR at the profit-maximizing quantity. The price comes from the demand curve: go up from Q to demand.' },
          { value: T.mc[qs], why: 'That is MC at that quantity. Price comes from demand, above MR and MC.' }
        ], 0, '2.B', { unit: 'dollars' }),
        num('profit', 'What is its profit?', T.profit, [
          { value: T.tr[qs], why: 'That is total revenue. Profit = TR − TC.' },
          { value: ev('profit', ev('totalRevenue', T.mr[qs], qs), T.tc[qs]), why: 'Total revenue uses the price from demand, not MR.' }
        ], 0, '2.B', { unit: 'dollars' }),
        graphStep('graph', 'On a monopoly graph, tap the monopolist’s profit-maximizing price and quantity (point M).', spec1, '4.A',
          'Find Q where MR crosses MC, then go straight up to the demand curve for the price.'),
        graphStep('graph2', 'Shade the monopolist’s economic profit.', spec2, '4.B', 'Profit is the rectangle between the price and ATC at the monopoly quantity, from zero to that quantity.')
      ],
      solution: [
        'TR = P × Q; MR = ΔTR ÷ ΔQ: ' + T.mr.slice(1).map(function(v, i){ return 'unit ' + (i + 1) + ': ' + m0(v); }).join(', ') + '.',
        'MC = ΔTC: ' + T.mc.slice(1).map(function(v, i){ return 'unit ' + (i + 1) + ': ' + m0(v); }).join(', ') + '.',
        'Produce each unit with MR at least MC: Q = ' + qs + ' (unit ' + (qs + 1) + ' has MR ' + m0(T.mr[qs + 1]) + ' below MC ' + m0(T.mc[qs + 1]) + ').',
        'Price from demand at Q = ' + qs + ': ' + m0(P) + '. Profit = TR − TC = ' + m0(T.tr[qs]) + ' − ' + m0(T.tc[qs]) + ' = ' + m0(T.profit) + '.'
      ],
      answer: { q: T.q, p: T.p, tc: T.tc, k: k, qs: qs, P: P, profit: T.profit }
    };
  }

  /* --------------------------------------------------- type: monocomp */
  /* Tools v2 depth pass: twelve firms, and the firm starts with a profit (entry) or a loss (exit); the short-run
     profit is shaded on the engine's graph, a loss is asked as a choice (the engine's short-run graph shows a profit);
     each option has wordings of different lengths, picked per problem. */
  var MCOMP2 = MCOMP.concat(['a nail salon', 'a taco truck with its own sauces', 'a dog groomer', 'a bike repair shop', 'a ramen bar', 'a tutoring center', 'a florist']);
  function genMonocomp(r, ctx){
    var who = r.pick(MCOMP2), prof = r() < 0.5;
    var spec1 = { kind: 'monocomp', run: 'short', do: ['shade'], key: { shade: 'profit' } };
    var spec2 = { kind: 'monocomp', run: 'short', do: ['shift'], movable: ['D', 'MC', 'ATC'], key: { shifts: [{ curve: 'D', dir: prof ? 'left' : 'right' }], because: prof ? 'new firms entering and taking some of its customers' : 'firms leaving and their customers coming to the firms that stay' },
      slips: { MC: 'Entry and exit move customers; they do not change this firm’s costs. Its demand (and MR with it) shifts.', ATC: 'Entry and exit move customers; they do not change this firm’s costs. Its demand (and MR with it) shifts.' } };
    var c1 = vary(r, [['New firms enter, attracted by the profit', 'Firms enter, drawn by the profit', 'New sellers of similar products enter, drawn by the profit'], ['Some firms exit, pushed out by the losses', 'Firms exit: they take losses', 'Some sellers leave the market because they take losses'],
      ['Nothing changes: the firm has a unique product', 'Nothing: its product is unique', 'Nothing changes, because no one else sells exactly this'], ['The government sets the price at ATC', 'A regulator sets P = ATC', 'The government steps in and sets the price at ATC']], prof ? 0 : 1), i1 = prof ? 0 : 1;
    var w1 = [prof ? 'Right: entry is easy in monopolistic competition, so economic profit draws in new firms with similar products.' : 'Firms enter when there is a profit; here the firm takes a loss.',
      !prof ? 'Right: with losses, some firms leave; their customers spread over the firms that stay.' : 'Firms exit when there are losses; here the firm earns a profit.',
      'Product differentiation gives some market power, but no barrier stops similar firms from entering or leaving.', 'No regulation is involved; entry and exit do the work.'];
    var c2 = vary(r, [['P = ATC (zero profit) and P > MC', 'P = ATC and P > MC', 'Zero profit, with P still above MC'], ['P = MC = minimum ATC', 'P = MC = minimum ATC, as in perfect competition', 'P equals MC and the minimum of ATC'], ['P > ATC (a profit that lasts)', 'P above ATC, for good', 'P stays above ATC: the profit lasts for years'], ['P = MR', 'P = MR, the price taker’s rule', 'P equals MR at that output']], 0);
    var w2 = ['Right: demand ends tangent to ATC, so P = ATC and profit is zero, but P is still above MC: not allocatively efficient.', 'That is perfect competition. A monopolistically competitive firm still faces a downward-sloping demand, so P > MC and it is not at minimum ATC.', 'Entry and exit continue until profit is zero.', 'Price comes from demand; MR is below the price.'];
    var c3 = vary(r, [['To the left of the minimum of ATC: excess capacity', 'Left of minimum ATC: excess capacity', 'Less than the output at minimum ATC, so it has excess capacity'], ['At the minimum of ATC: productively efficient', 'At minimum ATC: efficient', 'Right at the minimum of ATC, so it is productively efficient'], ['To the right of the minimum of ATC', 'Right of minimum ATC', 'More than the output at minimum ATC, past its lowest point']], 0);
    var w3 = ['Right: tangent on the falling part of ATC, the firm makes less than the output with the lowest ATC: excess capacity.', 'That is perfect competition in the long run. A downward-sloping demand touches ATC on its falling part, left of the minimum.', 'Demand slopes down, so it touches ATC where ATC is still falling, left of the minimum.'];
    /* Review fix M1 (2026-12-23): the short-run case is asked as a choice for every loss and for half the profits, with
       P and ATC given as numbers and no conclusion in the stem, and the options are shuffled. */
    var asNum = !prof || r() < 0.5, nP = r.int(9, 24), nA = prof ? nP - r.int(1, 4) : nP + r.int(1, 4);
    var c0 = vary(r, [['A loss: P is below ATC at the output where MR = MC', 'A loss: P is below ATC', 'An economic loss, since P is under ATC at its best output'], ['A profit: P is above ATC', 'A profit: P is above ATC at the output where MR = MC', 'An economic profit, since P is over ATC at its best output'], ['Zero profit: P equals ATC', 'Zero profit: P = ATC at its best output', 'Zero economic profit, since P just equals ATC']], prof ? 1 : 0);
    var w0 = [!prof ? 'Right: at the output where MR = MC the price (' + m0(nP) + ', on demand) is below ATC (' + m0(nA) + '), so the firm takes a loss.' : 'The price, ' + m0(nP) + ', is above ATC, ' + m0(nA) + ', so there is no loss.',
      prof ? 'Right: at the output where MR = MC the price (' + m0(nP) + ', on demand) is above ATC (' + m0(nA) + '), so the firm earns a profit.' : 'The price, ' + m0(nP) + ', is below ATC, ' + m0(nA) + ', so there is no profit.',
      'Zero profit is where it ends in the long run; right now the price is ' + (prof ? 'above' : 'below') + ' ATC.'];
    var first = !asNum ? graphStep('graph', 'Shade the firm’s economic profit.', spec1, '4.B', 'Profit is the rectangle between the price (on demand, above Q where MR = MC) and ATC at that Q.')
      : choice('now', 'What does the firm earn right now?', c0, prof ? 1 : 0, w0, '2.A');
    return {
      type: 'monocomp', ctx: ctx.id, topic: ctx.topic,
      text: '<p>' + who.charAt(0).toUpperCase() + who.slice(1) + ' is one of many sellers of similar but not identical products. ' + (!asNum ? 'Right now it earns an economic profit, as the graph shows.' : 'At the output where its MR = MC, it charges <b>' + m0(nP) + '</b> (read from its demand), and its average total cost there is <b>' + m0(nA) + '</b>.') + '</p>',
      figure: {},
      steps: [
        first,
        choice('entry', 'What happens in the long run?', c1, i1, w1, '1.B'),
        graphStep('graph2', 'Show the long-run change on the firm’s graph: shift the curve that moves.', spec2, '4.C', prof ? 'Entry takes away customers, so the firm’s demand (and its MR) shifts left until demand just touches ATC.' : 'Exit sends customers to the firms that stay, so the firm’s demand (and its MR) shifts right until demand just touches ATC.'),
        choice('lr', 'In the long run, at the firm’s profit-maximizing output:', c2, 0, w2, '2.A'),
        choice('cap', 'Where is the firm’s long-run output compared with the minimum of ATC?', c3, 0, w3, '2.A')
      ],
      solution: [
        (asNum ? 'Short run: P = ' + m0(nP) + ' against ATC = ' + m0(nA) + ': ' : 'Short run: Q where MR = MC, P up on demand, ') + (prof ? 'P above ATC: a profit, the rectangle (P − ATC) × Q.' : 'P below ATC: a loss.'),
        prof ? 'Profit draws new firms with similar products into the market (no barriers to entry).' : 'Losses push some firms out (no barriers to exit).',
        prof ? 'Each firm’s demand (and MR) shifts left as customers spread over more sellers.' : 'Each remaining firm’s demand (and MR) shifts right as the leavers’ customers come to it.',
        'Long run: demand is tangent to ATC, so P = ATC and profit is zero; P > MC and output is left of minimum ATC (excess capacity).'
      ],
      answer: { profit: prof, P: asNum ? nP : null, atc: asNum ? nA : null }
    };
  }

  var GEN = { quantity: genQuantity, shutdown: genShutdown, longrun: genLongRun, monopoly: genMonopoly, monocomp: genMonocomp };
  var TYPES = ['quantity', 'shutdown', 'longrun', 'monopoly', 'monocomp'];
  function generate(r, ctx, type){
    ctx = ctx || {};
    var ok = ctx.types && ctx.types.length ? ctx.types : TYPES;
    var t = type && ok.indexOf(type) > -1 ? type : r.pick(ok);
    return GEN[t](r, ctx);
  }

  M.register('firmMarket', { pcState: pcState, pcLongRun: pcLongRun, monoState: monoState, longRunD: longRunD, TYPES: TYPES, generate: generate, money: money, m0: m0,
    pcTable: pcTable, monoTable: monoTable });
})(typeof window !== 'undefined' ? window : globalThis);
