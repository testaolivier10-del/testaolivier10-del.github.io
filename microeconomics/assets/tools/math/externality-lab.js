/* Externality Lab model: ApMicroMath.externalityLab (docs/apmicro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T4, docs/apmicro-briefs/t4.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmicro-tool-checks/externality-lab.mjs) and the
   test (scripts/test/apmicro-tool-externality-lab.test.mjs) run exactly this code.

   Graphs are ApMicroGraph `externality` specs (D and S with slope -1 and +1,
   the social curve fixed `gap` steps away); numbers come from ApMicroCalc
   (dwl, triangle). A step on the graph is `qk` units of quantity and `pk`
   dollars, so the market quantity is 5 qk, the efficient one (5 -/+ gap/2) qk,
   the external cost or benefit per unit gap pk and the deadweight loss
   1/2 x (gap/2 qk) x (gap pk).

     KINDS                      the four externalities: which curve the policy
                                moves, which way, and its name (a tax or subsidy,
                                on producers or consumers)
     state(type, gap, t)        { market, efficient, dq, wedge, dwl } in graph units,
                                after a corrective policy of t steps (t = gap fixes it)
     specA(type, gap, t)        the picture: the private curve shifted by the policy
     specB(type, gap, t)        the picture as a shading spec (key: the deadweight loss
                                left after the policy; null when none). The engine shades
                                from the curves as shown, so this is specA with do shade.
     publicTable(people, mc)    a public good: sum of marginal benefits per unit and the
                                efficient number of units (the last whose sum is at least MC)
     generate(rng, ctx, type)   the drills:
       quantity  name the externality, place the efficient point, compare quantities
       dwl       shade the deadweight loss, its size, which way it points
       fix       the corrective tax or subsidy: which, how much per unit, the shift
       public    a public good: summed marginal benefit, the efficient quantity,
                 the free rider */
(function(root){
  'use strict';
  var M = root.ApMicroMath;
  if(!M) return;
  function C(){ return M.Calc(); }
  function E(fn, args){ return C().evaluate({ fn: fn, args: args }); }

  var KINDS = {
    'neg-prod': { name: 'negative production externality', curve: 'S', dir: -1, policy: 'a per-unit tax on producers', short: 'Tax on sellers', social: 'MSC', more: true, cost: true },
    'pos-prod': { name: 'positive production externality', curve: 'S', dir: 1, policy: 'a per-unit subsidy to producers', short: 'Subsidy to sellers', social: 'MSC', more: false, cost: false },
    'pos-cons': { name: 'positive consumption externality', curve: 'D', dir: 1, policy: 'a per-unit subsidy to consumers', short: 'Subsidy to buyers', social: 'MSB', more: false, cost: false },
    'neg-cons': { name: 'negative consumption externality', curve: 'D', dir: -1, policy: 'a per-unit tax on consumers', short: 'Tax on buyers', social: 'MSB', more: true, cost: true }
  };
  var FLIP = { 'neg-prod': 'pos-prod', 'pos-prod': 'neg-prod', 'pos-cons': 'neg-cons', 'neg-cons': 'pos-cons' };
  // In graph units: the market quantity after a policy of t steps, the efficient quantity, what is left.
  function state(type, gap, t){
    var K = KINDS[type], market = 5 + K.dir * (t || 0) / 2, efficient = 5 + (K.more ? -1 : 1) * gap / 2, left = Math.abs(gap - (t || 0));
    return { market: market, efficient: efficient, dq: Math.abs(market - efficient), wedge: left, dwl: E('dwl', [Math.abs(market - efficient), left]) };
  }
  function specA(type, gap, t, does){
    var K = KINDS[type], s = { kind: 'externality', ext: { type: type, gap: gap }, do: does || ['label'] };
    if(t){ s.show = {}; s.show[K.curve] = K.dir * t; }
    return s;
  }
  function specB(type, gap, t){
    // The picture itself, asked to shade: ApMicroGraph.areas follows the shown policy shift (integration 10).
    if(!(gap - (t || 0))) return null;
    var s = specA(type, gap, t, ['shade']); s.key = { shade: 'dwl' };
    return s;
  }

  /* --------------------------------------------- public goods */
  function publicTable(people, mc){
    var n = people[0].mb.length, rows = [];
    for(var u = 0; u < n; u++){ var sum = 0; people.forEach(function(p){ sum += p.mb[u]; }); rows.push({ unit: u + 1, mbs: people.map(function(p){ return p.mb[u]; }), sum: sum }); }
    var eff = E('hireCount', [rows.map(function(r){ return r.sum; }), mc]);
    var alone = people.map(function(p){ return E('hireCount', [p.mb, mc]); });
    return { rows: rows, efficient: eff, alone: alone };
  }
  var PEOPLE = [{ name: 'Ana', mb: [30, 22, 16, 10, 6] }, { name: 'Ben', mb: [24, 18, 12, 8, 4] }, { name: 'Cy', mb: [18, 14, 10, 6, 2] }];

  /* --------------------------------------------- drills */
  /* Depth (tools v2, docs/tools-v2-apmicro-externality-lab-brief.md): each externality context has several stories
     (its own data `variants`, all the same kind of externality), the graph step's dollars (pk) and units (qk) range
     widely, and the gap is 1 to 3 steps, so a kind deals hundreds of different problems and answers. Every choice
     step is shuffled by the drill (none is fixed), its options are a balanced two-by-two (each wrong idea appears in
     two options, so no option is told by the words it shares) and come in wordings of different lengths, re-picked
     when the key alone is the longest or the shortest. */
  var TYPES = ['quantity', 'dwl', 'fix', 'public'];
  function money(v){ return '$' + M.fmt(v, 4); }
  function cell(a, mistakes){ return M.cell(a, 0.001, mistakes, 0.005); }
  var PK = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15], QK = [10, 20, 30, 40, 50, 60, 100, 200];
  function variant(r, ctx){
    var vs = (ctx.variants || []).concat([{ story: ctx.story, one: ctx.one, unit: ctx.unit, who: ctx.who }]);
    var v = r.pick(vs); return { id: ctx.id, topic: ctx.topic, ext: ctx.ext, story: v.story, one: v.one || ctx.one, unit: v.unit || ctx.unit, who: v.who || ctx.who };
  }
  function pickNum(r, ctx){ return { gap: r.int(1, 3), pk: r.pick(ctx.pk && ctx.pk.length > 3 ? ctx.pk : PK), qk: r.pick(ctx.qk && ctx.qk.length > 3 ? ctx.qk : QK) }; }
  function nums(ctx, type, n){
    var s = state(type, n.gap, 0);
    return { Qm: s.market * n.qk, Qe: s.efficient * n.qk, ext: n.gap * n.pk, dwl: E('dwl', [s.dq * n.qk, n.gap * n.pk]), Pm: 5 * n.pk };
  }
  function story(ctx, n, v){
    var K = KINDS[ctx.ext];
    return '<p>' + ctx.story + ' Each ' + ctx.one + ' ' + (K.cost ? 'imposes an external cost' : 'gives an external benefit') + ' of ' + money(v.ext) + (K.cost ? ' on ' : ' to ') + ctx.who + '. Without any policy, the market sells ' + v.Qm + ' ' + ctx.unit + '.</p>';
  }
  /* Options with wordings: each option is [[wording, ...], why]; pick one wording each, and when the key alone is
     the longest or the shortest, pick again (up to six times, each time with a chance of keeping it). */
  function words(r, opts, correct){
    var L = function(t){ return String(t).replace(/<[^>]+>/g, '').length; }, pick;
    for(var t = 0; t < 7; t++){
      pick = opts.map(function(o){ return r.pick(o[0]); });
      var ls = pick.map(L), k = ls[correct], mx = Math.max.apply(null, ls), mn = Math.min.apply(null, ls);
      var alone = (k === mx && ls.filter(function(x){ return x === mx; }).length === 1) || (k === mn && ls.filter(function(x){ return x === mn; }).length === 1);
      if(!alone || r() < 0.25) break;
    }
    return { options: pick, why: opts.map(function(o){ return o[1]; }), correct: correct };
  }
  var TYPE_OPTS = ['neg-prod', 'pos-prod', 'pos-cons', 'neg-cons'];
  function genQuantity(r, ctx0){
    var ctx = variant(r, ctx0), n = pickNum(r, ctx), v = nums(ctx, ctx.ext, n), K = KINDS[ctx.ext], askMarket = r() < 0.4;
    var who = ctx.who, cb = K.cost ? 'cost' : 'benefit';
    // compare: a two-by-two of (more, less) and (the reason buyers and sellers leave it out, or a wrong reason)
    var more = K.more, wantMore = more;
    var cmp = words(r, [
      [['The market makes ' + (wantMore ? 'more' : 'less') + ' than is efficient because buyers and sellers ignore the ' + cb + ' to ' + who, 'The market makes ' + (wantMore ? 'more' : 'less') + ' than is efficient, since the deal leaves out the ' + cb + ' to ' + who],
        'Right: buyers and sellers ignore the ' + cb + ' to ' + who + ', so they trade ' + (more ? 'too much' : 'too little') + ' (' + v.Qm + ' against an efficient ' + v.Qe + ').'],
      [['The market makes ' + (wantMore ? 'less' : 'more') + ' than is efficient because buyers and sellers ignore the ' + cb + ' to ' + who, 'The market makes ' + (wantMore ? 'less' : 'more') + ' than is efficient, since the deal leaves out the ' + cb + ' to ' + who],
        'Backwards: leaving out an external ' + cb + ' makes the market trade ' + (more ? 'too much' : 'too little') + ', not ' + (more ? 'too little' : 'too much') + '.'],
      [['The market makes ' + (wantMore ? 'more' : 'less') + ' than is efficient because the price already includes the ' + cb + ' to ' + who, 'The market makes ' + (wantMore ? 'more' : 'less') + ' than is efficient, since the price already counts the ' + cb + ' to ' + who],
        'The direction is right, but the reason is not: the price does not include the ' + cb + ' to ' + who + '. That is why the market quantity misses the efficient one.'],
      [['The market makes ' + (wantMore ? 'less' : 'more') + ' than is efficient because the price already includes the ' + cb + ' to ' + who, 'The market makes ' + (wantMore ? 'less' : 'more') + ' than is efficient, since the price already counts the ' + cb + ' to ' + who],
        'Two slips: the price leaves the ' + cb + ' to ' + who + ' out, and leaving it out makes the market trade ' + (more ? 'too much' : 'too little') + '.']
    ], 0);
    var steps = [
      { key: 'type', kind: 'choice', practice: '1.B', label: 'What kind of externality is this?', options: TYPE_OPTS.map(function(t){ return cap(KINDS[t].name); }), correct: TYPE_OPTS.indexOf(ctx.ext),
        why: TYPE_OPTS.map(function(t){ var k = KINDS[t]; return (t === ctx.ext ? 'Right: ' : 'Not this one: ') + 'a ' + k.name + ' means ' + (k.curve === 'S' ? 'producing' : 'using') + ' the good ' + (k.cost ? 'harms' : 'helps') + ' others, so ' + k.social + ' lies ' + (k.social === 'MSC' ? (k.cost ? 'above' : 'below') + ' supply (MPC)' : (k.cost ? 'below' : 'above') + ' demand (MPB)') + '.'; }) },
      { key: 'point', kind: 'graph', practice: '4.A', label: askMarket ? 'Place the point that shows the market outcome.' : 'Place the point that shows the socially efficient outcome.', spec: { kind: 'externality', ext: { type: ctx.ext, gap: n.gap }, do: ['point'], key: { point: { at: askMarket ? 'market' : 'efficient' } }, pointLabel: askMarket ? 'M' : 'E*' },
        explain: askMarket ? 'The market ignores the externality: it settles where D (MPB) meets S (MPC).' : 'Efficient: where ' + (K.social === 'MSB' ? 'MSB meets S (MPC = MSC)' : 'D (MPB = MSB) meets MSC') + '.' },
      { key: 'compare', kind: 'choice', practice: '2.B', level: 'analyze', label: 'Compare the market quantity with the efficient quantity. Which statement is right, reason and all?', options: cmp.options, why: cmp.why, correct: cmp.correct }
    ];
    return { type: 'quantity', ctx: ctx.id, topic: ctx.topic, given: n, nums: v, text: story(ctx, n, v), steps: steps,
      solution: ['A ' + K.name + ': ' + K.social + ' lies ' + (K.social === 'MSC' ? (K.cost ? 'above' : 'below') + ' S = MPC' : (K.cost ? 'below' : 'above') + ' D = MPB') + ' by ' + money(v.ext) + ' a unit.', 'Market: MPB = MPC at ' + v.Qm + ' ' + ctx.unit + '. Efficient: MSB = MSC at ' + v.Qe + '.', 'So the market ' + (K.more ? 'overproduces' : 'underproduces') + ' by ' + Math.abs(v.Qm - v.Qe) + '.'] };
  }
  function genDwl(r, ctx0){
    var ctx = variant(r, ctx0), n = pickNum(r, ctx), v = nums(ctx, ctx.ext, n), K = KINDS[ctx.ext], dq = Math.abs(v.Qm - v.Qe), u = ' ' + ctx.unit;
    // which way it points: a two-by-two of (tip at the efficient or the market quantity) and (widens to the other quantity or back to zero)
    var dir = words(r, [
      [['Its tip is at the efficient ' + v.Qe + u + ' and it widens out to the market ' + v.Qm + u, 'It starts at the efficient ' + v.Qe + u + ' and grows wider out to the market ' + v.Qm + u],
        'Right: the social and private curves meet at the efficient quantity, and the gap between them widens out to the market quantity, where it is ' + money(v.ext) + ' a unit.'],
      [['Its tip is at the market ' + v.Qm + u + ' and it widens out to the efficient ' + v.Qe + u, 'It starts at the market ' + v.Qm + u + ' and grows wider out to the efficient ' + v.Qe + u],
        'The curves that bound it cross at the efficient quantity: that is where the tip is, and it is widest at the market quantity.'],
      [['Its tip is at the efficient ' + v.Qe + u + ' and it widens back to zero', 'It starts at the efficient ' + v.Qe + u + ' and grows wider back to zero ' + ctx.unit],
        'The tip is right, but the loss covers only the units between the two quantities, not every unit from zero.'],
      [['Its tip is at the market ' + v.Qm + u + ' and it widens back to zero', 'It starts at the market ' + v.Qm + u + ' and grows wider back to zero ' + ctx.unit],
        'Units below both quantities are traded and worth it to society. The loss lies between the market and efficient quantities, with its tip at the efficient one.']
    ], 0);
    var steps = [
      { key: 'shade', kind: 'graph', practice: '4.A', label: 'Shade the deadweight loss.', spec: { kind: 'externality', ext: { type: ctx.ext, gap: n.gap }, do: ['shade'], key: { shade: 'dwl' }, slips: { 'ext-cost': 'That is the whole external cost at the market quantity. The deadweight loss is only the triangle between the market and efficient quantities.', 'ext-benefit': 'That is the whole external benefit at the market quantity. The deadweight loss is only the triangle between the market and efficient quantities.' } },
        explain: 'The deadweight loss is the triangle between ' + (K.social === 'MSC' ? 'MSC and D' : 'MSB and S') + ', from the market quantity to the efficient one.' },
      { key: 'size', kind: 'num', practice: '3.A', label: 'How large is the deadweight loss?', unit: 'dollars', d: 2, cell: cell(v.dwl, [
        { value: dq * v.ext, why: 'That is the rectangle. A triangle is half of base times height: ½ × ' + dq + ' × ' + money(v.ext) + '.' },
        { value: E('triangle', [v.Qm, v.ext]), why: 'The base is the gap between the market and efficient quantities (' + dq + '), not the whole market quantity.' },
        { value: v.Qm * v.ext, why: 'That is the external ' + (K.cost ? 'cost' : 'benefit') + ' of every unit sold. The deadweight loss covers only the units between the two quantities, and it is a triangle.' }].filter(function(m){ return Math.abs(m.value - v.dwl) > 1e-9; })) },
      { key: 'point', kind: 'choice', practice: '2.B', level: 'analyze', label: 'Which way does the deadweight loss triangle point?', options: dir.options, why: dir.why, correct: dir.correct }
    ];
    // The graph has no tick numbers, so the efficient quantity is stated (the market one is in the story).
    return { type: 'dwl', ctx: ctx.id, topic: ctx.topic, given: n, nums: v, text: story(ctx, n, v).replace(/<\/p>$/, ' The efficient quantity is ' + v.Qe + ' ' + ctx.unit + '.</p>'), steps: steps,
      solution: ['Efficient quantity: ' + v.Qe + '; market quantity: ' + v.Qm + '.', 'DWL = ½ × ' + dq + ' × ' + money(v.ext) + ' = ' + money(v.dwl) + '.', 'The triangle points toward the efficient quantity, where ' + (K.social === 'MSC' ? 'MSC meets D' : 'MSB meets S') + '.'] };
  }
  function genFix(r, ctx0){
    var ctx = variant(r, ctx0), n = pickNum(r, ctx), v = nums(ctx, ctx.ext, n), K = KINDS[ctx.ext], pol = TYPE_OPTS.map(function(t){ return KINDS[t].policy; });
    var opts = ['A per-unit tax on producers', 'A per-unit subsidy to producers', 'A per-unit subsidy to consumers', 'A per-unit tax on consumers'];
    var amountM = [{ value: v.Pm, why: 'That is the market price. The corrective tax or subsidy equals the external ' + (K.cost ? 'cost' : 'benefit') + ' per unit.' }, { value: v.dwl, why: 'That is the deadweight loss. The corrective amount is the external ' + (K.cost ? 'cost' : 'benefit') + ' per unit, the vertical gap between the curves.' }, { value: v.ext / 2, why: 'Use the whole vertical gap between the private and social curves.' }]
      .filter(function(m, i, a){ return Math.abs(m.value - v.ext) > 1e-9 && a.findIndex(function(y){ return Math.abs(y.value - m.value) < 1e-9; }) === i; });
    var steps = [
      { key: 'policy', kind: 'choice', practice: '2.B', label: 'Which policy, aimed at the side of the market that creates the externality, moves the market to the efficient quantity?', options: opts, correct: pol.indexOf(K.policy),
        why: opts.map(function(o, i){ var t = TYPE_OPTS[i]; return t === ctx.ext ? 'Right: it ' + (K.curve === 'S' ? 'shifts supply' : 'shifts demand') + ' ' + (K.dir < 0 ? 'left' : 'right') + ' until the private curve matches the social one.' : 'That ' + (KINDS[t].dir < 0 ? 'cuts' : 'raises') + ' the quantity' + (KINDS[t].dir === K.dir ? ', the right direction (a per-unit ' + (K.cost ? 'tax' : 'subsidy') + ' of the same size on either side would reach the efficient quantity), but the question asks for the side that creates the externality: the ' + (K.curve === 'S' ? 'producers' : 'consumers') + '.' : ', the wrong way: the market already makes ' + (K.more ? 'too much' : 'too little') + '.'); }) },
      { key: 'amount', kind: 'num', practice: '3.A', label: 'How large should it be per unit?', unit: 'dollars', cell: cell(v.ext, amountM) },
      { key: 'shift', kind: 'graph', practice: '4.B', label: 'Show the policy on the graph.', spec: { kind: 'externality', ext: { type: ctx.ext, gap: n.gap }, do: ['shift'], key: { shifts: [{ curve: K.curve, dir: K.dir < 0 ? 'left' : 'right', steps: n.gap }], because: K.policy, outcome: { quantity: K.dir < 0 ? 'down' : 'up' } },
        slips: K.curve === 'S' ? { D: 'The policy is on producers: it moves supply (their marginal private cost), not demand.' } : { S: 'The policy is on consumers: it moves demand (their marginal private benefit), not supply.' } },
        explain: cap(K.policy) + ' of ' + money(v.ext) + ' shifts ' + (K.curve === 'S' ? 'supply' : 'demand') + ' ' + (K.dir < 0 ? 'left' : 'right') + ' onto ' + K.social + ', so the market quantity becomes the efficient ' + v.Qe + '.' }
    ];
    return { type: 'fix', ctx: ctx.id, topic: ctx.topic, given: n, nums: v, text: story(ctx, n, v), steps: steps,
      solution: ['A ' + K.name + ': the market makes ' + (K.more ? 'too much' : 'too little') + '.', 'The fix (a Pigouvian ' + (K.cost ? 'tax' : 'subsidy') + '): ' + K.policy + ' equal to the external ' + (K.cost ? 'cost' : 'benefit') + ', ' + money(v.ext) + ' a unit.', 'It shifts ' + (K.curve === 'S' ? 'supply' : 'demand') + ' ' + (K.dir < 0 ? 'left' : 'right') + ' to ' + K.social + ', moving the quantity from ' + v.Qm + ' to ' + v.Qe + ' and removing the deadweight loss.'] };
  }
  function genPublic(r, ctx){
    var sv = r.pick((ctx.variants || []).concat([{ story: ctx.story, unit: ctx.unit, unitOne: ctx.unitOne }])), unit = sv.unit || ctx.unit, unitOne = sv.unitOne || ctx.unitOne;
    for(var t = 0; t < 300; t++){
      var people = ctx.people.map(function(nm){ var v = 2 * r.int(9, 18), mb = []; for(var u = 0; u < 4; u++){ mb.push(v); v = Math.max(2, v - 2 * r.int(2, 5)); } return { name: nm, mb: mb }; });
      var mc = 2 * r.int(12, 30), tb = publicTable(people, mc);
      if(tb.efficient < 1 || tb.efficient > 3 || tb.alone.some(function(a){ return a > 0; }) && r() < 0.6) continue;
      var k = r.int(1, 4), sumK = tb.rows[k - 1].sum, maxAlone = Math.max.apply(null, tb.alone);
      if(maxAlone >= tb.efficient) continue;
      // why a private seller provides too few: (nonexcludable or rival) by (each waits for others, or a higher cost)
      var NX = ['No one can be kept from using it', 'No one can be stopped from using it for free', 'Nobody can be kept out once it is provided'],
        RV = ['One person’s use leaves less for others', 'Each use leaves less of it for the others', 'Using it uses it up for the others'],
        WAIT = [', which leaves each waiting for others to pay', ' and so each waits for someone else to pay'], COST = [', which makes it cost more for a private seller', ', which raises its cost for a private seller'];
      function cross(A, B){ var o = []; A.forEach(function(x){ B.forEach(function(y){ o.push(x + y); }); }); return o; }
      var fr = words(r, [
        [cross(NX, WAIT), 'Right: since no one can be kept from using it, few pay, so a private market underprovides it (the free-rider problem).'],
        [cross(RV, WAIT), 'A public good is nonrival: one person’s use does not reduce what others get. The trouble is that no one can be kept from using it.'],
        [cross(NX, COST), 'The cost of a unit is the same whoever pays for it. Because no one can be kept out, the trouble is collecting payment.'],
        [cross(RV, COST), 'A public good is nonrival, and its cost does not depend on who pays: the trouble is that people use it without paying.']
      ], 0);
      var steps = [
        { key: 'sum', kind: 'num', practice: '3.A', label: 'What is the marginal social benefit of ' + unitOne.toLowerCase() + ' ' + k + '?', unit: 'dollars', cell: cell(sumK, [{ value: tb.rows[k - 1].mbs[0], why: 'That is one person’s benefit. A public good is shared: everyone enjoys the same unit, so add the benefits of all three (a vertical sum).' }, { value: Math.max.apply(null, tb.rows[k - 1].mbs), why: 'Add every person’s benefit from the unit, not just the largest.' }].filter(function(m, i, a){ return Math.abs(m.value - sumK) > 1e-9 && a.findIndex(function(y){ return Math.abs(y.value - m.value) < 1e-9; }) === i; })) },
        { key: 'eff', kind: 'num', practice: '3.B', level: 'analyze', label: 'How many ' + unit + ' are efficient?', unit: unit, cell: cell(tb.efficient, [{ value: maxAlone, why: 'That is what one person would buy alone, comparing only their own benefit with the cost. Compare the summed benefit with the cost.' }, { value: tb.rows.filter(function(x){ return x.sum > 0; }).length, why: 'Stop where the summed benefit falls below the marginal cost of ' + money(mc) + '.' }].filter(function(m, i, a){ return m.value !== tb.efficient && a.findIndex(function(y){ return y.value === m.value; }) === i; })) },
        { key: 'free', kind: 'choice', practice: '2.B', level: 'analyze', label: 'Why would a private seller provide fewer, if any?', options: fr.options, why: fr.why, correct: fr.correct }
      ];
      var cols = [unitOne].concat(people.map(function(p){ return p.name + '’s MB'; }));
      var html = '<table class="mic-data xl-qt"><caption>Marginal benefit of each ' + unitOne.toLowerCase() + ' to each resident (dollars)</caption><thead><tr>' + cols.map(function(c){ return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
        tb.rows.map(function(x){ return '<tr><th scope="row">' + x.unit + '</th>' + x.mbs.map(function(m){ return '<td>' + money(m) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      return { type: 'public', ctx: ctx.id, topic: ctx.topic, given: { people: people, mc: mc, k: k }, table: html,
        text: '<p>' + sv.story + ' Each ' + unitOne.toLowerCase() + ' costs ' + money(mc) + ' to provide. The three residents are the only ones who benefit.</p>', steps: steps,
        solution: ['A public good is nonrival, so each unit serves everyone: marginal social benefit is the sum of the marginal benefits. ' + unitOne + ' ' + k + ': ' + tb.rows[k - 1].mbs.map(money).join(' + ') + ' = ' + money(sumK) + '.',
          'Summed benefits: ' + tb.rows.map(function(x){ return money(x.sum); }).join(', ') + '. Provide units while the sum is at least ' + money(mc) + ': ' + tb.efficient + '.',
          'Alone, no one buys more than ' + maxAlone + ': each compares only their own benefit with the cost and hopes others pay (free riders).'] };
    }
    throw new Error('externality-lab: no public goods table');
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function generate(r, ctx, type){
    var t = type || r.pick(ctx.types && ctx.types.length ? ctx.types : TYPES);
    if(t === 'quantity') return genQuantity(r, ctx);
    if(t === 'dwl') return genDwl(r, ctx);
    if(t === 'fix') return genFix(r, ctx);
    if(t === 'public') return genPublic(r, ctx);
    throw new Error('externality-lab: unknown type ' + t);
  }

  M.register('externalityLab', { TYPES: TYPES, KINDS: KINDS, FLIP: FLIP, PEOPLE: PEOPLE, state: state, specA: specA, specB: specB, publicTable: publicTable, money: money, generate: generate });
})(typeof window !== 'undefined' ? window : globalThis);
