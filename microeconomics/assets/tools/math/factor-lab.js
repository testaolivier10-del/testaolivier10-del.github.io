/* Factor Market Lab model: ApMicroMath.factorLab (docs/apmicro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T4, docs/apmicro-briefs/t4.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmicro-tool-checks/factor-lab.mjs) and the
   test (scripts/test/apmicro-tool-factor-lab.test.mjs) run exactly this code.

   Every number comes from ApMicroCalc (marginalProduct, mrp, mrc, hireCount,
   wageBill, perDollar, leastCost); every graph is an ApMicroGraph spec.

     TP, P0, W0                 the Explore firm: total product by worker, the
                                starting product price and wage
     competitive(P, W)          { rows: [{ L, tp, mp, mrp }], hire, bill, shifts }
     MONO                       the Explore monopsonist: wage = a + b L, MRP = c - d L
     monopsony(mw)              { rows: [{ L, w, tlc, mfc, mrp }], hire, wage, bill, comp }
                                with a minimum wage mw (0: none)
     laborSpec(P, W), monoSpec(mw)   the ApMicroGraph specs Explore draws
     generate(rng, ctx, type)   the drills:
       hire       a product table: MP, MRP = MP x P, how many to hire (MRP = MRC)
       derived    the product price changes (MRP and the firm's labor demand
                  shift; a graph step) or labor supply changes (the market
                  wage moves); the new MRP; the chain with every link
       monopsony  a wage table: MFC, workers hired (MRP = MFC), the wage read
                  from supply, then the graph (the hiring point or the wage bill);
                  about 1 in 5 adds a minimum wage instead (p.variant 'minwage'):
                  hiring with it, the wage bill, and why employment rises
       leastcost  MPL / w against MPK / r: which input gets the next dollar (five
                  options: each input with the rule or another reason, and neither) */
(function(root){
  'use strict';
  var M = root.ApMicroMath;
  if(!M) return;
  function C(){ return M.Calc(); }
  function E(fn, args){ return C().evaluate({ fn: fn, args: args }); }

  /* ------------------------------------------------- Explore models */
  var TP = [0, 10, 19, 27, 34, 40, 45, 49, 52], P0 = 4, W0 = 20;
  function rowsOf(tp, P){
    var out = [];
    for(var L = 1; L < tp.length; L++){ var mp = E('marginalProduct', [tp[L - 1], tp[L], L - 1, L]); out.push({ L: L, tp: tp[L], mp: mp, mrp: E('mrp', [mp, P]) }); }
    return out;
  }
  function competitive(P, W){
    var rows = rowsOf(TP, P), hire = E('hireCount', [rows.map(function(r){ return r.mrp; }), W]);
    return { rows: rows, hire: hire, bill: E('wageBill', [W, hire]), shifts: { MRP: Math.max(-3, Math.min(3, P - P0)), SL: Math.max(-3, Math.min(3, Math.round((W0 - W) / 4))) } };
  }
  // The Explore monopsonist: supply wage 2L + 4, MRP 40 - 2L (dollars), so the
  // table matches ApMicroGraph's monopsony graph at L = 2x and dollars = 4y.
  var MONO = { a: 4, b: 2, c: 40, d: 2, n: 10 };
  function monoRows(m, mw){
    var rows = [], prev = 0;
    for(var L = 1; L <= m.n; L++){
      var w = m.a + m.b * L, paid = Math.max(mw || 0, w), tlc = E('wageBill', [paid, L]);
      rows.push({ L: L, w: w, paid: paid, tlc: tlc, mfc: E('mrc', [prev, tlc, L - 1, L]), mrp: m.c - m.d * L });
      prev = tlc;
    }
    return rows;
  }
  function monopsony(mw, m){
    m = m || MONO;
    var rows = monoRows(m, mw), hire = E('hireCount', [rows.map(function(r){ return r.mrp; }), rows.map(function(r){ return r.mfc; })]);
    // A worker is hired only if someone will work at that wage: with a minimum wage, no more than supply offers at it.
    var comp = E('hireCount', [monoRows(m, 0).map(function(r){ return r.mrp; }), monoRows(m, 0).map(function(r){ return r.w; })]);
    var r0 = rows[hire - 1];
    return { rows: rows, hire: hire, wage: r0.paid, bill: E('wageBill', [r0.paid, hire]), comp: comp, compWage: m.a + m.b * comp };
  }
  function laborSpec(c){ return { kind: 'labor', do: ['label'], show: {} , _shifts: c.shifts }; }
  function monoSpec(mw){ var s = { kind: 'monopsony', do: ['shade'], key: { shade: 'wage-bill' } }; if(mw) s.line = { id: 'MW', at: mw / 4 }; return s; }

  /* ------------------------------------------------- drills */
  var TYPES = ['hire', 'derived', 'monopsony', 'leastcost'];
  function money(v){ return '$' + M.fmt(v, 4); }
  function cell(a, mistakes){ return M.cell(a, 0.001, mistakes, 0.005); }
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

  // options built from shared slots: recipe i lists the slot of each part of option i (a string part is kept as is)
  function slotted(r, S, recipes, why, correct){
    var o = balanceSlots(r, S, function(c){ return recipes.map(function(rc){ return rc.map(function(x){ return typeof x === 'string' ? x : S[x][c[x]]; }).join(''); }); }, correct);
    return { options: o, why: why, correct: correct };
  }
  function words(r, opts, correct){
    return { options: balanceWords(r, opts, correct), why: opts.map(function(o){ return o[1]; }), correct: correct };
  }

  function cross(A, B){ var o = []; A.forEach(function(x){ B.forEach(function(y){ o.push(x + y); }); }); return o; }
  function concave(r, n){
    for(var t = 0; t < 200; t++){
      var mp = [], v = r.int(12, 20);
      for(var i = 0; i < n; i++){ mp.push(v); v -= r.int(1, 3); if(v < 1) break; }
      if(mp.length === n){ var tp = [0]; mp.forEach(function(x){ tp.push(tp[tp.length - 1] + x); }); return tp; }
    }
    return [0, 15, 28, 39, 48, 55, 60, 63];
  }
  function tableHtml(cols, rows, cap){
    return '<table class="mic-data fl-qt"><caption>' + cap + '</caption><thead><tr>' + cols.map(function(c){ return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function(r){ return '<tr>' + r.map(function(v, i){ return i ? '<td>' + v + '</td>' : '<th scope="row">' + v + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  function genHire(r, ctx){
    var tp = concave(r, 7), P = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), rows = rowsOf(tp, P), mrps = rows.map(function(x){ return x.mrp; });
    var at = r.int(2, 5), W = mrps[at] - r.pick([0, P, 0]);
    if(E('hireCount', [mrps, W]) >= mrps.length) W = mrps[at];
    var hire = E('hireCount', [mrps, W]), k = r.int(2, 6), mp = rows[k - 1].mp, mrpK = rows[k - 1].mrp;
    var strict = mrps.filter(function(v){ return v > W; }).length, noP = E('hireCount', [rows.map(function(x){ return x.mp; }), W]);
    var steps = [
      { key: 'mp', kind: 'num', practice: '3.A', label: 'What is the marginal product of worker ' + k + '?', cell: cell(mp, [{ value: tp[k], why: 'That is total product with ' + k + ' workers. Marginal product is the change: ' + tp[k] + ' − ' + tp[k - 1] + '.' }, { value: tp[k] / k, why: 'That is average product (TP ÷ L). Marginal product is the change in total product from one more worker.' }]), unit: ctx.unit },
      { key: 'mrp', kind: 'num', practice: '3.A', label: 'What is the marginal revenue product of worker ' + k + '?', cell: cell(mrpK, [{ value: tp[k] * P, why: 'That is total revenue (TP × P). MRP is the marginal product times the price: ' + mp + ' × ' + money(P) + '.' }, { value: mp, why: 'That is the marginal product in ' + ctx.unit + '. Multiply by the price to get dollars.' }, { value: mp * W, why: 'MRP uses the product price, not the wage: MP × P.' }]), unit: 'dollars' },
      { key: 'hire', kind: 'num', practice: '3.B', level: 'analyze', label: 'At a wage of ' + money(W) + ', how many workers does the firm hire?', cell: cell(hire, [
        { value: strict, why: 'Hire a worker whose MRP equals the wage too: the rule is MRP = MRC, so the last worker hired has MRP at least the wage.' },
        { value: noP, why: 'Compare the wage with MRP (MP × P), not with marginal product.' },
        { value: tp.length - 1, why: 'Hiring every worker ignores cost: stop where the next worker’s MRP falls below the wage.' }]), unit: 'workers' }
    ];
    var cols = ['Workers', 'Total product (' + ctx.unit + ')'], trs = tp.slice(1).map(function(v, i){ return [i + 1, v]; });
    return { type: 'hire', ctx: ctx.id, topic: ctx.topic, given: { tp: tp, P: P, W: W, k: k },
      table: tableHtml(cols, trs, ctx.firm + ': output by number of workers'),
      text: '<p>' + ctx.firm + ' sells ' + ctx.good + ' in a perfectly competitive market at ' + money(P) + ' each and hires workers in a perfectly competitive labor market at ' + money(W) + ' a day.</p>',
      steps: steps, solution: [
        'MP of worker ' + k + ' = ' + tp[k] + ' − ' + tp[k - 1] + ' = ' + mp + ' ' + ctx.unit + '.',
        'MRP = MP × P = ' + mp + ' × ' + money(P) + ' = ' + money(mrpK) + ' (a competitive seller’s MR is the price).',
        'MRP by worker: ' + mrps.map(money).join(', ') + '. Hire while MRP is at least the wage ' + money(W) + ' (MRP = MRC): ' + hire + ' workers.'] };
  }
  var CHAIN = { up: ['rises', 'raises', 'right', 'more'], down: ['falls', 'lowers', 'left', 'fewer'] };
  function genDerived(r, ctx){
    var price = r() < 0.6, up = r() < 0.5, d = up ? 'up' : 'down', w = CHAIN[d];
    var tp = concave(r, 6), P = r.pick([3, 4, 5]), P1 = up ? P + r.pick([1, 2]) : P - r.pick([1, 2]), k = r.int(2, 5), mp = tp[k] - tp[k - 1], mrp1 = E('mrp', [mp, P1]);
    var steps = [], text, sol;
    if(price){
      var cause = up ? 'demand for ' + ctx.good + ' rises' : 'demand for ' + ctx.good + ' falls';
      text = '<p>' + ctx.firm + ' sells ' + ctx.good + ' in a perfectly competitive market and hires in a large, perfectly competitive labor market. The ' + cause + ', and the market price moves from ' + money(P) + ' to ' + money(P1) + '.</p>';
      steps.push({ key: 'shift', kind: 'graph', practice: '4.B', label: 'Show the change on the firm’s graph.', spec: { kind: 'labor', do: ['shift'], movable: ['DL', 'SL', 'MRP'],
        key: { shifts: [{ curve: 'MRP', dir: up ? 'right' : 'left' }], because: 'a change in the product price' },
        slips: { SL: 'Labor supply has not changed: the product price moves the firm’s MRP, its demand for labor.', DL: 'Only this firm’s view matters here: its MRP (its labor demand) shifts; the large labor market and its wage do not move.' } },
        explain: 'MRP = MP × P, so a ' + (up ? 'higher' : 'lower') + ' price shifts MRP ' + w[2] + '.' });
      steps.push({ key: 'newmrp', kind: 'num', practice: '3.A', label: 'Worker ' + k + ' has a marginal product of ' + mp + ' ' + ctx.unit + '. What is that worker’s MRP at the new price?', cell: cell(mrp1, [{ value: E('mrp', [mp, P]), why: 'That is MRP at the old price. Use the new price: ' + mp + ' × ' + money(P1) + '.' }, { value: tp[k] * P1, why: 'That uses total product. MRP is the marginal product times the price.' }]), unit: 'dollars' });
      var good = 'Product demand ' + w[0] + ' → product price ' + w[0] + ' → MRP (MP × P) ' + w[0] + ' → the firm’s labor demand shifts ' + w[2] + ' → it hires ' + w[3] + ' workers at the same wage.';
      // a two-by-two: the middle link (MRP, the right one, or marginal product) by the curve it moves (labor demand,
      // the right one, or labor supply); the start and the end are the same in all four, so only the links decide
      var head = 'Product demand ' + w[0] + ' → product price ' + w[0] + ' → ', tail = ' → it hires ' + w[3] + ' workers at the same wage';
      var MRPW = ['the marginal revenue product (MRP) ' + w[0], 'each worker’s MRP ' + w[0]], MPW = ['each worker’s MP ' + w[0], 'marginal product (MP) ' + w[0]];
      var LDW = [' → the firm’s labor demand shifts ' + w[2], ' → its demand for labor shifts ' + w[2]], LSW = [' → the labor supply it faces shifts ' + w[2], ' → the supply of labor shifts ' + w[2]];
      function chain(A, B){ return cross(A, B).map(function(x){ return head + x + tail; }); }
      var ch = slotted(r, [MRPW, MPW, LDW, LSW], [[head, 0, 2, tail], [head, 1, 2, tail], [head, 0, 3, tail], [head, 1, 3, tail]], [
        'Right: every link, with MRP between the product price and labor demand.',
        'The price does not change how much a worker produces: MP stays the same; MRP = MP × P is what rises or falls.',
        'MRP is the firm’s demand for labor: a change in it moves labor demand, not the supply of workers.',
        'Two slips: marginal product does not change with the price (MRP does), and MRP is labor demand, not labor supply.'], 0);
      steps.push({ key: 'chain', kind: 'choice', practice: '2.C', level: 'analyze', label: 'Which explanation earns the derived-demand point?', options: ch.options, why: ch.why, correct: ch.correct });
      sol = ['Labor demand is derived from product demand: MRP = MP × P.', 'Worker ' + k + ': ' + mp + ' × ' + money(P1) + ' = ' + money(mrp1) + '.', good];
    } else {
      var sup = up ? 'Many workers move away from the area, so the supply of workers falls' : 'Many new workers move into the area, so the supply of workers rises';
      text = '<p>' + ctx.firm + ' is one of many employers in a perfectly competitive labor market. ' + sup + '.</p>';
      steps.push({ key: 'shift', kind: 'graph', practice: '4.B', label: 'Show the change in the labor market.', spec: { kind: 'labor', do: ['shift', 'equilibrium'], movable: ['DL', 'SL', 'MRP'],
        key: { shifts: [{ curve: 'SL', dir: up ? 'left' : 'right' }], because: 'a change in the number of workers', outcome: { wage: up ? 'up' : 'down', 'quantity of labor': up ? 'down' : 'up' } },
        slips: { DL: 'The number of workers changed, not the demand for them: shift labor supply.', MRP: 'The firm’s MRP has not changed; the wage it takes from the market has.' } },
        explain: 'Labor supply shifts ' + (up ? 'left' : 'right') + ', so the market wage ' + (up ? 'rises' : 'falls') + '.' });
      var WD = up ? ['The wage rises', 'The market wage goes up'] : ['The wage falls', 'The market wage goes down'], WB = up ? ['The wage falls', 'The market wage goes down'] : ['The wage rises', 'The market wage goes up'];
      // the hiring part names no direction (review fix: "hires more" beside "the wage falls" told the key apart from
      // the options whose two directions matched); the two-by-two is the wage's way by along or shift
      var ALONG = [', and it moves along its MRP curve to the new wage', ', and it slides along the same MRP curve'], SHIFT = [', and its MRP curve shifts ' + (up ? 'left' : 'right'), ', and its demand for labor (MRP) shifts ' + (up ? 'left' : 'right')];
      var fm = slotted(r, [WD, WB, ALONG, SHIFT], [[0, 2], [0, 3], [1, 2], [1, 3]], [
        'Right: the firm takes the new wage and hires where MRP equals it, a move along MRP.',
        'MRP depends on MP and the product price, neither of which changed: the firm moves along its MRP curve.',
        'Fewer workers to hire push the wage up, and more push it down: the wage moves the other way.',
        'Two slips: the wage moves the other way, and MRP (MP × P) has not changed, so it does not shift.'], 0);
      steps.push({ key: 'firm', kind: 'choice', practice: '2.B', level: 'analyze', label: 'What happens at ' + ctx.firm + '? Pick the statement that is right in every part.', options: fm.options, why: fm.why, correct: fm.correct });
      sol = ['Labor supply shifts ' + (up ? 'left' : 'right') + ': the market wage ' + (up ? 'rises' : 'falls') + ' and market employment ' + (up ? 'falls' : 'rises') + '.', 'The firm takes the new wage and hires where MRP equals it: ' + (up ? 'fewer' : 'more') + ' workers, a move along its MRP curve.'];
    }
    return { type: 'derived', ctx: ctx.id, topic: ctx.topic, given: { price: price, up: up, P: P, P1: P1, k: k, mp: mp }, text: text, steps: steps, solution: sol };
  }
  function genMono(r, ctx){
    for(var t = 0; t < 400; t++){
      var m = { a: r.pick([2, 4, 5, 6, 8, 10, 12, 14]), b: r.pick([1, 2, 3, 4]), c: 5 * r.int(6, 20), d: r.pick([1, 2, 3, 4, 5, 6]), n: 8 };
      var res = monopsony(0, m);
      if(res.hire < 2 || res.hire > 6 || res.comp <= res.hire || res.comp >= m.n || m.c - m.d * 8 <= 0) continue;
      var rows = res.rows, k = r.int(2, 6), mf = rows[k - 1].mfc, form = r() < 0.5 ? 'point' : 'shade';
      var steps = [
        { key: 'mfc', kind: 'num', practice: '3.A', label: 'What is the marginal factor cost (MFC) of worker ' + k + '?', cell: cell(mf, [{ value: rows[k - 1].w, why: 'That is the wage. A monopsonist must raise the wage for every worker to hire one more, so MFC = change in total labor cost: ' + money(rows[k - 1].tlc) + ' − ' + money(rows[k - 2].tlc) + '.' }, { value: rows[k - 1].tlc, why: 'That is the total labor cost. MFC is the change in it from one more worker.' }]), unit: 'dollars' },
        { key: 'hire', kind: 'num', practice: '3.B', level: 'analyze', label: 'How many workers does the monopsonist hire?', cell: cell(res.hire, [{ value: res.comp, why: 'That compares MRP with the wage, as a competitive firm would. A monopsonist hires where MRP = MFC.' }]), unit: 'workers' },
        { key: 'wage', kind: 'num', practice: '3.B', level: 'analyze', label: 'What wage does it pay?', cell: cell(rows[res.hire - 1].w, [{ value: rows[res.hire - 1].mfc, why: 'That is MFC. The wage is read from the labor supply schedule at the number hired.' }, { value: rows[res.hire - 1].mrp, why: 'That is MRP. The monopsonist pays only what workers need to supply that many hours: read the wage from labor supply.' }]), unit: 'dollars' }
      ];
      /* Review fix (depth): about two problems in five add a minimum wage, as Explore's main control does. In about
         3 of 5 of them (the draw is 27% high, as fewer low draws have room) it lies between the monopsony wage and the competitive wage: MFC becomes the flat minimum wage
         for every worker willing to work at it, so the firm hires more. In the rest (recheck 2026-12-23) it lies above
         the MRP of the monopsony's last worker: the firm hires only the workers whose MRP is at least the minimum, so
         it hires fewer. Those problems ask for the new hiring, the wage bill and why, instead of the wage and graph. */
      if(r() < 0.4){
        var high = r() < 0.27, mws = [], lastMrp = rows[res.hire - 1].mrp;
        if(!high) for(var x = rows[res.hire - 1].w + 1; x <= res.compWage; x++) mws.push(x);
        else for(var x2 = Math.floor(lastMrp) + 1; x2 <= rows[0].mrp; x2++){ var h2 = monopsony(x2, m).hire; if(h2 >= 1 && h2 < res.hire) mws.push(x2); }
        // in the higher range, prefer minimums that keep at least two workers (a teaching table, not a shutdown)
        if(high && res.hire >= 3){ var keep2 = mws.filter(function(x){ return monopsony(x, m).hire >= 2; }); if(keep2.length) mws = keep2; }
        var mw = mws.length ? r.pick(mws) : 0, r1 = mw ? monopsony(mw, m) : null;
        if(r1 && r1.wage === mw && (high ? r1.hire < res.hire : r1.hire > res.hire)){
          var supAt = rows.filter(function(x){ return x.w <= mw; }).length, atMw = rows.filter(function(x){ return x.mrp >= mw; }).length;
          steps.length = 2;
          steps.push({ key: 'hiremw', kind: 'num', practice: '3.B', level: 'analyze', label: 'The government sets a minimum wage of ' + money(mw) + '. How many workers does the monopsonist hire now?', cell: cell(r1.hire,
            [{ value: res.hire, why: 'That is the hiring with no minimum wage. With it, each added worker up to ' + supAt + ' costs just ' + money(mw) + ' (MFC = the minimum wage), so the firm hires while MRP is at least ' + money(mw) + '.' },
             { value: supAt, why: 'That many would work at ' + money(mw) + ', but the firm hires only while MRP is at least the minimum wage.' },
             { value: atMw, why: 'MRP is at least ' + money(mw) + ' for that many, but only ' + supAt + ' will work at that wage: beyond them the firm must pay more.' }].filter(function(q, i, A){ return q.value !== r1.hire && A.findIndex(function(y){ return y.value === q.value; }) === i; })), unit: 'workers' });
          steps.push({ key: 'billmw', kind: 'num', practice: '3.A', label: 'What is its total wage bill with the minimum wage?', cell: cell(r1.bill,
            [{ value: rows[r1.hire - 1].w * r1.hire, why: 'Every worker is paid the minimum wage, ' + money(mw) + ', not the wage on the supply schedule.' },
             { value: res.bill, why: 'That is the wage bill with no minimum wage.' }].filter(function(q, i, A){ return Math.abs(q.value - r1.bill) > 1e-9 && A.findIndex(function(y){ return Math.abs(y.value - q.value) < 1e-9; }) === i; })), unit: 'dollars' });
          // the same two-by-two in every minimum wage problem: rises or falls, by "MFC drops to the minimum wage" or
          // "the minimum wage is above the MRP of some workers it hired before"; each is true in one range only
          var HU = ['Employment rises', 'More workers are hired', 'It hires more workers'], HD = ['Employment falls', 'Fewer workers are hired', 'It hires fewer workers'],
            YM = [', because MFC drops to the minimum wage', ', since each added worker now costs just the minimum wage (MFC)'],
            YA = [', because the minimum wage is above the MRP of some workers it hired before', ', since some workers it hired before have an MRP below the minimum wage'];
          var was = ' (' + r1.hire + ' instead of ' + res.hire + ')';
          var ef = slotted(r, [HU, HD, YM, YA], [[0, 2], [0, 3], [1, 2], [1, 3]], high ? [
            'The firm hires fewer' + was + '. MFC does not drop here: the minimum is above the MFC of its last worker before.',
            'The firm hires fewer' + was + ', not more: it keeps only the workers whose MRP is at least ' + money(mw) + '.',
            'The direction is right, but MFC does not drop here: ' + money(mw) + ' is above the MFC the firm paid for its last worker.',
            'Right: ' + money(mw) + ' is above the MRP of some workers it hired before, so it hires only the ' + r1.hire + ' whose MRP is at least the minimum.'
          ] : [
            'Right: the firm no longer raises the wage for everyone to hire one more, so MFC drops to ' + money(mw) + ' and it hires ' + r1.hire + ' instead of ' + res.hire + '.',
            'It does hire more' + was + ', but ' + money(mw) + ' is not above the MRP of any worker it hired before: MFC drops to the minimum wage.',
            'The firm hires more' + was + ', not fewer: MFC drops to the flat minimum wage.',
            'Two slips: it hires more' + was + ', and ' + money(mw) + ' is below the MRP of every worker it hired before.'
          ], high ? 3 : 0);
          steps.push({ key: 'effect', kind: 'choice', practice: '2.B', level: 'analyze', label: 'What does this minimum wage do at ' + ctx.firm + '? Pick the statement that is right, reason and all.', options: ef.options, why: ef.why, correct: ef.correct });
          var trs1 = rows.map(function(x){ return [x.L, money(x.w), money(x.mrp)]; });
          return { type: 'monopsony', variant: 'minwage', ctx: ctx.id, topic: ctx.topic, given: { m: m, k: k, mw: mw, high: high },
            table: tableHtml(['Workers', 'Wage needed to attract them', 'MRP'], trs1, ctx.firm + ': the labor supply it faces and its MRP'),
            text: '<p>' + ctx.firm + ' is the only employer in ' + ctx.town + ' (a monopsony). To hire one more worker it must raise the wage for all of its workers.</p>', steps: steps,
            solution: ['Without a minimum wage: MFC by worker ' + rows.map(function(x){ return money(x.mfc); }).join(', ') + '; hire while MRP ≥ MFC: ' + res.hire + ' workers at ' + money(rows[res.hire - 1].w) + '.',
              'With a minimum wage of ' + money(mw) + ', ' + supAt + ' workers will work for it, and each of them adds just ' + money(mw) + ' to the bill: MFC = ' + money(mw) + '. ' +
                (atMw > supAt ? 'MRP is at least ' + money(mw) + ' for ' + atMw + ' workers, but only ' + supAt + ' will work at that wage, so it hires ' + r1.hire + '.' : 'MRP is at least ' + money(mw) + ' for ' + atMw + (atMw === 1 ? ' worker' : ' workers') + ', so it hires ' + r1.hire + '.'),
              'Wage bill = ' + money(mw) + ' × ' + r1.hire + ' = ' + money(r1.bill) + '. ' + (high ? 'Employment falls from ' + res.hire + ': the minimum is above the MRP of some workers hired before (and above the competitive wage, so ' + Math.max(0, supAt - r1.hire) + ' who would work at it find no job).'
                : 'Employment rises from ' + res.hire + (r1.hire >= res.comp ? ' to the competitive ' + res.comp + '.' : ' toward the competitive ' + res.comp + '.'))] };
        }
      }
      steps.push(form === 'point' ? { key: 'graph', kind: 'graph', practice: '4.A', label: 'On the graph, place the point that shows the monopsonist’s wage and number of workers.', spec: { kind: 'monopsony', do: ['point'], key: { point: { at: 'hire' } }, pointLabel: 'X' }, explain: 'Go to where MRP = MFC for the number hired, then down to labor supply for the wage.' }
        : { key: 'graph', kind: 'graph', practice: '4.A', label: 'Shade the monopsonist’s total wage bill.', spec: { kind: 'monopsony', do: ['shade'], key: { shade: 'wage-bill' } }, explain: 'The wage bill is the wage (from labor supply) times the number hired: the rectangle under the wage.' });
      var trs = rows.map(function(x){ return [x.L, money(x.w), money(x.mrp)]; });
      return { type: 'monopsony', ctx: ctx.id, topic: ctx.topic, given: { m: m, k: k },
        table: tableHtml(['Workers', 'Wage needed to attract them', 'MRP'], trs, ctx.firm + ': the labor supply it faces and its MRP'),
        text: '<p>' + ctx.firm + ' is the only employer in ' + ctx.town + ' (a monopsony). To hire one more worker it must raise the wage for all of its workers.</p>', steps: steps,
        solution: ['Total labor cost = wage × workers; MFC is its change: worker ' + k + ' costs ' + money(rows[k - 1].tlc) + ' − ' + money(rows[k - 2].tlc) + ' = ' + money(mf) + '.',
          'MFC by worker: ' + rows.map(function(x){ return money(x.mfc); }).join(', ') + '. Hire while MRP ≥ MFC: ' + res.hire + ' workers.',
          'The wage is read from labor supply at ' + res.hire + ' workers: ' + money(rows[res.hire - 1].w) + ', below MRP and below the competitive wage. A competitive market would hire ' + res.comp + '.'] };
    }
    throw new Error('factor-lab: no monopsony table');
  }
  function genLeast(r, ctx){
    // Whole-unit marginal products only (a worker adds 30 loaves, not 62.5): a x w is a whole number. About one
    // problem in six has the two per-dollar figures equal (the key is then "neither"), so that option is live.
    var w = r.pick([10, 12, 15, 20, 25]), rr = r.pick([20, 30, 40, 50]), a, b, eq = r() < 0.17;
    do { a = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]); } while((a * w) % 1 !== 0);
    do { b = eq ? a : r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]); } while(!eq && b === a);
    var mpl = a * w, mpk = b * rr, lp = function(k){ return C().evaluate({ fn: 'leastCost', args: [mpl, w, mpk, rr], pick: k }); }, lc = { labor: lp('labor'), capital: lp('capital'), gap: lp('gap') }, gap = lc.gap;
    var pick = Math.abs(gap) < 1e-9 ? 2 : gap > 0 ? 0 : 1;
    if(pick === 2 && mpl === mpk) return genLeast(r, ctx);
    /* Review fix M1 (docs/tools-v2-reviews/micro2-review-2026-12-23.md): a balanced two-by-two plus "neither".
       Each input is named in exactly two options, once with the rule (more output per dollar) and once with a reason
       that is not the rule (the larger marginal product, or the lower price when the marginal products are equal);
       "neither" is always the fifth. So no count of inputs or reasons points at the key: the stem asks for the
       statement that is right, reason and all, and only the per-dollar comparison decides it. */
    var mpR = mpl !== mpk, IN = ['labor', 'capital'];
    function rule(n){ return ['Put the next dollar into ' + n + ' because it adds more output per dollar', 'Spend more on ' + n + ' because it adds more output for each dollar', 'Shift spending to ' + n + ', as it adds more output per dollar', 'Use more ' + n + ' because each dollar spent on it adds more output']; }
    function other(n){ return mpR ? ['Put the next dollar into ' + n + ' because its marginal product is larger', 'Spend more on ' + n + ' because its marginal product is the larger one', 'Shift spending to ' + n + ', as its marginal product is larger', 'Use more ' + n + ' because each unit of it adds more output']
      : ['Put the next dollar into ' + n + ' because its price per unit is lower', 'Spend more on ' + n + ' because it is the cheaper input per unit', 'Shift spending to ' + n + ', as it costs less per unit', 'Use more ' + n + ' because each unit of it costs less than the other']; }
    var EQ = ['Neither, because output per dollar is already the same for both', 'Keep this mix because the two add the same output per dollar', 'Neither: each input adds the same output per dollar', 'Keep this mix, as a dollar adds the same output in either input'];
    var line = 'MP per dollar: labor ' + M.fmt(lc.labor, 3) + ' (' + mpl + ' \u00f7 ' + w + '), capital ' + M.fmt(lc.capital, 3) + ' (' + mpk + ' \u00f7 ' + rr + ').';
    var keyName = pick === 2 ? null : IN[pick];
    var opts = [
      [rule('labor'), (pick === 0 ? 'Right: ' : '') + line + (pick === 0 ? '' : pick === 1 ? ' Capital adds more per dollar, not labor.' : ' The two are equal, so moving a dollar gains nothing.')],
      [rule('capital'), (pick === 1 ? 'Right: ' : '') + line + (pick === 1 ? '' : pick === 0 ? ' Labor adds more per dollar, not capital.' : ' The two are equal, so moving a dollar gains nothing.')],
      [EQ, (pick === 2 ? 'Right: ' : '') + line + (pick === 2 ? '' : ' They are not equal: the next dollar should go to ' + keyName + '.')],
      [other('labor'), line + ' Compare output per dollar, not ' + (mpR ? 'marginal product' : 'price') + ' alone' + (pick === 0 ? ': labor is the right input, but not for this reason.' : '.')],
      [other('capital'), line + ' Compare output per dollar, not ' + (mpR ? 'marginal product' : 'price') + ' alone' + (pick === 1 ? ': capital is the right input, but not for this reason.' : '.')]
    ];
    // the two rule options share one wording, the two other-reason options another (recheck: no wording word of one option alone)
    var RL = rule('labor'), RK = rule('capital'), OL = other('labor'), OK = other('capital');
    var lw = { options: balanceSlots(r, [RL, EQ, OL], function(c){ return [RL[c[0]], RK[c[0]], EQ[c[1]], OL[c[2]], OK[c[2]]]; }, pick), why: opts.map(function(o){ return o[1]; }), correct: pick };
    return { type: 'leastcost', ctx: ctx.id, topic: ctx.topic, given: { mpl: mpl, w: w, mpk: mpk, r: rr },
      text: '<p>' + ctx.firm + ' uses workers and machines. The last worker hired adds ' + mpl + ' ' + ctx.unit + ' and costs ' + money(w) + ' an hour; the last machine adds ' + mpk + ' ' + ctx.unit + ' and rents for ' + money(rr) + ' an hour.</p>',
      steps: [
        { key: 'labor', kind: 'num', practice: '3.A', label: 'Marginal product of labor per dollar (MPL ÷ wage)?', cell: cell(lc.labor, [{ value: w / mpl, why: 'Upside down: divide the marginal product by the wage.' }]), unit: ctx.unit + ' per dollar' },
        { key: 'capital', kind: 'num', practice: '3.A', label: 'Marginal product of capital per dollar (MPK ÷ rental rate)?', cell: cell(lc.capital, [{ value: rr / mpk, why: 'Upside down: divide the marginal product by the rental rate.' }]), unit: ctx.unit + ' per dollar' },
        { key: 'next', kind: 'choice', practice: '2.B', level: 'analyze', label: 'Where should the next dollar go? Pick the statement that is right, reason and all.', options: lw.options, why: lw.why, correct: pick }
      ],
      solution: ['MPL ÷ w = ' + mpl + ' ÷ ' + w + ' = ' + M.fmt(lc.labor, 3) + '; MPK ÷ r = ' + mpk + ' ÷ ' + rr + ' = ' + M.fmt(lc.capital, 3) + '.',
        'The least-cost rule: MPL / w = MPK / r. ' + (pick === 2 ? 'They are equal, so this mix already makes the output at the least cost.' : 'Shift spending toward ' + (pick === 0 ? 'labor' : 'capital') + ' until the two are equal (its marginal product falls as it is used more).')] };
  }
  function generate(r, ctx, type){
    var t = type || r.pick(ctx.types && ctx.types.length ? ctx.types : TYPES);
    if(t === 'hire') return genHire(r, ctx);
    if(t === 'derived') return genDerived(r, ctx);
    if(t === 'monopsony') return genMono(r, ctx);
    if(t === 'leastcost') return genLeast(r, ctx);
    throw new Error('factor-lab: unknown type ' + t);
  }

  M.register('factorLab', { TYPES: TYPES, TP: TP, P0: P0, W0: W0, MONO: MONO, rowsOf: rowsOf, competitive: competitive, monoRows: monoRows, monopsony: monopsony,
    laborSpec: laborSpec, monoSpec: monoSpec, money: money, generate: generate });
})(typeof window !== 'undefined' ? window : globalThis);
