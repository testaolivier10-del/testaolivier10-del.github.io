/* Game Theory Lab model: ApMicroMath.gameLab (docs/apmicro-architecture.md, "Tools"; tools v2:
   docs/tools-v2-apmicro-game-lab-brief.md). Pure functions, no DOM, so the validator
   (scripts/lib/apmicro-tool-checks/game-lab.mjs), the tests and the page run exactly this code.

   Every matrix fact (best responses, dominant strategies, Nash equilibria, the joint-payoff cell, a payoff change)
   comes from ApMicroMatrix; this file chooses the games, solves the sequential versions and writes the words.

     GAMES                    the Explore games (fixed payoffs, a story and a shape each)
     CARTEL                   the Explore cartel (a symmetric price-fixing dilemma)
     spec(game, change?)      an ApMicroMatrix spec for a game
     analyze(spec)            { dom, comps, nash, joint, best, sums }
     test(spec, i, j)         would either player switch away from cell (i, j)? { nash, moves: [{ player, to, from, gain, got }] }
     backward(spec, leader)   the sequential game solved backward: { replies: [r0, r1], pick, end: [i, j], ties }
     cartelSpec(base, fine)   the cartel's payoffs after a fine a cheater pays its rival (strategy 0 cheats, 1 keeps)
     cartelGains(base, fine)  { keep: x, cheat: y }: what cheating adds when the rival keeps / cheats (negative: keeping pays)
     SHAPES, shapeOf, make    random 2 x 2 games of a shape (no ties)
     generate(rng, ctx, type) the drills:
       dominant    mark each player's dominant strategy (or none), then pick the argument a reader scores
       nash        tap every Nash equilibrium (one, two or none), tap the joint-payoff cell, then test it: who (if
                   anyone) gains by switching alone from it
       best        one player's best response to a given choice, the gain from it, then each dominant strategy
       change      a per-unit tax or subsidy changes one player's payoffs: the new payoff, every new Nash
                   equilibrium, what moved
       sequential  the same kind of game with one firm moving first, drawn as a tree: the follower's plan, where the
                   game ends by backward induction, and what moving first is worth against the game played at once
       cartel      a price-fixing agreement, with or without a fine a cheater pays its rival: a payoff, every Nash
                   equilibrium, and whether the cartel holds or breaks down, with the numbers */
(function(root){
  'use strict';
  var M = root.ApMicroMath;
  if(!M) return;
  function MX(){ return M.Matrix(); }

  var GAMES = [
    { id: 'price-war', name: 'Price war', short: 'Price war', shape: 'dilemma',
      story: 'Two airlines on one route each choose a low or a high fare. Payoffs are weekly profits in thousands of dollars.', unitLabel: 'thousands of dollars',
      players: [{ name: 'Alpha Air', strategies: ['Low fare', 'High fare'] }, { name: 'Beta Jet', strategies: ['Low fare', 'High fare'] }],
      payoffs: [[[30, 30], [70, 10]], [[10, 70], [50, 50]]], policy: { player: 0, strategy: 0 }, scene: 'air' },
    { id: 'ads', name: 'Advertising', short: 'Advertising', shape: 'one',
      story: 'Two soda makers decide whether to run a TV campaign. Payoffs are monthly profits in thousands of dollars.', unitLabel: 'thousands of dollars',
      players: [{ name: 'Fizzco', strategies: ['Advertise', 'Don\'t advertise'] }, { name: 'Popwell', strategies: ['Advertise', 'Don\'t advertise'] }],
      payoffs: [[[40, 25], [60, 20]], [[30, 35], [45, 40]]], policy: { player: 1, strategy: 0 }, scene: 'soda' },
    { id: 'standard', name: 'Pick a standard', short: 'Standard', shape: 'coord',
      story: 'Two phone makers each pick a charging plug. Sales are best when both pick the same one. Payoffs are profits in millions of dollars.', unitLabel: 'millions of dollars',
      players: [{ name: 'Northcell', strategies: ['Plug A', 'Plug B'] }, { name: 'Southtel', strategies: ['Plug A', 'Plug B'] }],
      payoffs: [[[50, 40], [10, 15]], [[20, 5], [40, 50]]], policy: { player: 0, strategy: 1 }, scene: 'phone' },
    { id: 'chase', name: 'Sale week', short: 'Sale week', shape: 'none',
      story: 'A large store wants its sale in a different week from a rival; the rival wants the same week, to steal shoppers. Payoffs are profits in thousands of dollars.', unitLabel: 'thousands of dollars',
      players: [{ name: 'Mega Mart', strategies: ['Week 1', 'Week 2'] }, { name: 'Shop Hub', strategies: ['Week 1', 'Week 2'] }],
      payoffs: [[[20, 45], [50, 15]], [[55, 10], [25, 40]]], policy: { player: 0, strategy: 0 }, scene: 'store' }
  ];
  // The cartel: strategy 0 cheats (sells more at a lower price), 1 keeps the agreed price. Symmetric.
  var CARTEL = { id: 'cartel', name: 'Cement cartel', short: 'Cartel', shape: 'dilemma',
    story: 'Two cement makers agree to keep their price high. Each can keep the deal or cheat with a secret discount. Payoffs are monthly profits in thousands of dollars.', unitLabel: 'thousands of dollars',
    players: [{ name: 'Rockford', strategies: ['Cheat', 'Keep the deal'] }, { name: 'Stonebay', strategies: ['Cheat', 'Keep the deal'] }],
    payoffs: [[[30, 30], [80, 10]], [[10, 80], [60, 60]]], scene: 'cement' };
  function gameOf(id){ return GAMES.concat([CARTEL]).filter(function(g){ return g.id === id; })[0] || GAMES[0]; }
  function copyP(P){ return P.map(function(r){ return r.map(function(c){ return [c[0], c[1]]; }); }); }
  function spec(g, change, does){
    var s = { players: [{ name: g.players[0].name, strategies: g.players[0].strategies.slice() }, { name: g.players[1].name, strategies: g.players[1].strategies.slice() }],
      payoffs: copyP(g.payoffs), do: does || ['nash'] };
    if(g.unit) s.unit = g.unit;
    if(g.unitLabel) s.unitLabel = g.unitLabel;
    if(change && change.amount) s.change = { player: change.player, strategy: change.strategy == null ? null : change.strategy, amount: change.amount };
    return s;
  }
  function analyze(s){
    var X = MX(), P = X.payoffs(s);
    return { P: P, dom: [X.dominant(s, 0), X.dominant(s, 1)], comps: [X.comparisons(s, 0), X.comparisons(s, 1)], nash: X.nash(s), joint: X.joint(s),
      best: [[0, 1].map(function(o){ return X.best(s, 0, o); }), [0, 1].map(function(o){ return X.best(s, 1, o); })],
      sums: P.map(function(r){ return r.map(function(c){ return c[0] + c[1]; }); }) };
  }
  // Would a player switch away from (i, j)? A move is one player alone switching to a better strategy.
  function test(s, i, j){
    var X = MX(), P = X.payoffs(s), moves = [];
    var b0 = X.best(s, 0, j)[0], b1 = X.best(s, 1, i)[0];
    if(b0 !== i) moves.push({ player: 0, from: i, to: b0, got: P[i][j][0], gain: P[b0][j][0] });
    if(b1 !== j) moves.push({ player: 1, from: j, to: b1, got: P[i][j][1], gain: P[i][b1][1] });
    return { nash: !moves.length, moves: moves };
  }
  function cellName(s, c){ return '(' + s.players[0].strategies[c[0]] + ', ' + s.players[1].strategies[c[1]] + ')'; }
  function same(a, b){ return a[0] === b[0] && a[1] === b[1]; }
  function own(P, p, st, o){ return p === 0 ? P[st][o][0] : P[o][st][1]; }
  function cellOf(p, st, o){ return p === 0 ? [st, o] : [o, st]; }

  /* ------------------------------------------------------------ sequential */
  // The leader moves first; the follower sees it and picks its best reply; the leader, foreseeing that, picks the
  // branch that pays it more. ties: a comparison either firm makes is a tie (such games are not drilled).
  function backward(s, leader){
    var P = MX().payoffs(s), f = 1 - leader, replies = [], ties = false;
    [0, 1].forEach(function(a){ var u0 = own(P, f, 0, a), u1 = own(P, f, 1, a); if(u0 === u1) ties = true; replies.push(u0 > u1 ? 0 : 1); });
    var v = [0, 1].map(function(a){ return own(P, leader, a, replies[a]); });
    if(v[0] === v[1]) ties = true;
    var pick = v[0] > v[1] ? 0 : 1;
    return { replies: replies, pick: pick, end: cellOf(leader, pick, replies[pick]), ties: ties, leader: leader, values: v };
  }

  /* ------------------------------------------------------------ the cartel */
  function cartelPays(P0, fine){
    var P = copyP(P0); fine = fine || 0;
    P[0][1][0] -= fine; P[0][1][1] += fine; P[1][0][0] += fine; P[1][0][1] -= fine;
    return P;
  }
  function cartelSpec(g, fine, does){ var s = spec(g, null, does); s.payoffs = cartelPays(g.payoffs, fine); return s; }
  // for the row firm (the game is symmetric): what cheating adds when the rival keeps, and when it cheats
  function cartelGains(g, fine){ var P = cartelPays(g.payoffs, fine); return { keep: P[0][1][0] - P[1][1][0], cheat: P[0][0][0] - P[1][0][0] }; }

  /* ------------------------------------------------------------ shapes */
  var SHAPES = ['dilemma', 'aligned', 'one', 'coord', 'none'];
  function shapeOf(s){
    var X = MX();
    if(X.check(Object.assign({}, s, { do: ['nash'] })).length) return null;
    var d0 = X.dominant(s, 0), d1 = X.dominant(s, 1), n = X.nash(s), j = X.joint(s);
    if(j.length !== 1) return null;
    if(d0 != null && d1 != null) return same(n[0], j[0]) ? 'aligned' : 'dilemma';
    if(d0 != null || d1 != null) return n.length === 1 ? 'one' : null;
    if(n.length === 2) return 'coord';
    if(!n.length) return 'none';
    return null;
  }
  var VALUES = []; for(var v = 5; v <= 90; v += 5) VALUES.push(v);
  function rand(r, ctx){
    var P = [[[r.pick(VALUES), r.pick(VALUES)], [r.pick(VALUES), r.pick(VALUES)]], [[r.pick(VALUES), r.pick(VALUES)], [r.pick(VALUES), r.pick(VALUES)]]];
    return { players: ctx.players.map(function(p){ return { name: p.name, strategies: p.strategies.slice() }; }), payoffs: P, do: ['nash'], unitLabel: 'thousands of dollars' };
  }
  function make(r, shape, ctx, ok){
    for(var t = 0; t < 6000; t++){ var s = rand(r, ctx); if(shapeOf(s) === shape && (!ok || ok(s))) return s; }
    return null;
  }
  function makeAny(r, shapes, ctx, ok){
    for(var t = 0; t < 40; t++){ var s = make(r, r.pick(shapes), ctx, ok); if(s) return s; }
    throw new Error('game-lab: no game found');
  }
  function with_(s, does, extra){ var o = { players: s.players, payoffs: copyP(s.payoffs), do: does }; if(s.unitLabel) o.unitLabel = s.unitLabel; for(var k in extra || {}) o[k] = extra[k]; if(s.change && !(extra && 'change' in extra)) o.change = s.change; return o; }

  /* ------------------------------------------------------------ words */
  function cap(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function cmpLine(s, p, o){
    var P = MX().payoffs(s), me = s.players[p], other = s.players[1 - p], pay = function(st){ return own(P, p, st, o); };
    var b = pay(0) > pay(1) ? 0 : 1;
    return 'if ' + other.name + ' chooses ' + other.strategies[o] + ', ' + me.name + ' earns ' + pay(b) + ' from ' + me.strategies[b] + ' and ' + pay(1 - b) + ' from ' + me.strategies[1 - b];
  }
  function bestOf(s, p, o){ return MX().best(s, p, o)[0]; }
  function verdict(s, p){
    var d = MX().dominant(s, p), me = s.players[p];
    return d == null ? me.name + ' has no dominant strategy: its better choice depends on what the other firm does' : me.name + "'s dominant strategy is " + me.strategies[d];
  }
  function proof(s, p){ return cap(cmpLine(s, p, 0)) + '; ' + cmpLine(s, p, 1) + '. So ' + verdict(s, p) + '.'; }

  /* Choose among wordings so the key's place by length is spread evenly (no length guesser finds it): make(r) builds
     the options with fresh wordings; a few tries aim at a rank drawn at random. */
  function rankOf(opts, k){ var L = opts.map(function(o){ return o.length; }); return L.filter(function(x){ return x > L[k]; }).length; }
  function balanced(r, make, k, n){
    var want = r.int(0, n - 1), best = null;
    for(var t = 0; t < 40; t++){ var o = make(r); if(new Set(o.opts).size !== o.opts.length) continue; if(!best) best = o; if(rankOf(o.opts, k) === want){ best = o; break; } }
    return best;
  }
  var EARN = ['earns', 'gets', 'makes'], FROM = ['from', 'by choosing', 'with'];
  /* The proof step: four arguments of one build (two comparisons with numbers, then the conclusion those numbers give).
     The key reads this firm's own payoffs, the other firm's choice held fixed; each slip reads other numbers: the
     other firm's payoffs, the payoffs along the wrong line of the matrix (this firm's own choice held fixed), the
     combined payoffs, or one comparison with its two numbers swapped. So only reading the matrix finds the key. */
  function argument(rr, s, p, nums, wordsOf){
    var me = s.players[p], other = s.players[1 - p];
    var E = rr.pick(EARN), F = rr.pick(FROM);
    var cmp = function(o, i){ var n = nums[o], a = n[0] > n[1] ? 0 : 1; return (i ? 'if ' : 'If ') + other.name + ' chooses ' + other.strategies[o] + ', ' + (i ? 'it' : me.name) + ' ' + E + ' ' + n[a] + ' ' + F + ' ' + me.strategies[a] + ' and ' + n[1 - a] + ' ' + F + ' ' + me.strategies[1 - a]; };
    var b0 = nums[0][0] > nums[0][1] ? 0 : 1, b1 = nums[1][0] > nums[1][1] ? 0 : 1, st = b0 === b1 ? b0 : null;
    return cmp(0, 0) + '; ' + cmp(1, 1) + ', so ' + wordsOf(st) + '.';
  }
  function proofStep(r, s, p){
    var P = MX().payoffs(s), me = s.players[p], d = MX().dominant(s, p);
    var pay = function(st, o){ return own(P, p, st, o); }, opay = function(st, o){ return own(P, 1 - p, o, st); };
    var tbl = function(f){ return [0, 1].map(function(o){ return [f(0, o), f(1, o)]; }); };
    var key = tbl(pay);
    var slips = [
      { id: 'other', n: tbl(opay), why: 'Those are ' + s.players[1 - p].name + '’s payoffs. Each firm compares only its own payoffs.' },
      { id: 'axis', n: tbl(function(st, o){ return pay(o, st); }), why: 'Those numbers come from the wrong line of the matrix: hold the OTHER firm’s choice fixed and compare ' + me.name + '’s two payoffs.' },
      { id: 'sum', n: tbl(function(st, o){ return pay(st, o) + opay(st, o); }), why: 'Those are combined payoffs. A dominant strategy uses only the firm’s own payoff.' },
      { id: 'swap0', n: [[key[0][1], key[0][0]], key[1].slice()], why: 'Read the first comparison again: the two payoffs are the other way round.' },
      { id: 'swap1', n: [key[0].slice(), [key[1][1], key[1][0]]], why: 'Read the second comparison again: the two payoffs are the other way round.' }
    ];
    var sig = function(n){ return JSON.stringify(n); }, used = [sig(key)], pick = [];
    M.shuffle(r, slips.slice(0, 3)).concat(M.shuffle(r, slips.slice(3))).forEach(function(x){
      if(pick.length < 3 && used.indexOf(sig(x.n)) < 0 && x.n.every(function(c){ return c[0] !== c[1]; })){ used.push(sig(x.n)); pick.push(x); } });
    var right = proof(s, p);
    function make(rr){
      var wordsOf = function(w){ return function(st){ return st == null ? [me.name + ' has no dominant strategy', 'no strategy is dominant for ' + me.name][w] : [me.name + "'s dominant strategy is " + me.strategies[st], me.strategies[st] + ' is dominant for ' + me.name][w]; }; };
      return { opts: [argument(rr, s, p, key, wordsOf(rr.int(0, 1)))].concat(pick.map(function(x){ return argument(rr, s, p, x.n, wordsOf(rr.int(0, 1))); })) };
    }
    var o = balanced(r, make, 0, pick.length + 1);
    var why = ['Right: one comparison for each choice the other firm can make, each with ' + me.name + '’s own two payoffs, then the conclusion. ' + (d == null ? 'The two comparisons point to different strategies, so there is no dominant strategy.' : 'Both point to ' + me.strategies[d] + '.')]
      .concat(pick.map(function(x){ return x.why + ' ' + right; }));
    return { options: o.opts, why: why, correct: 0 };
  }

  /* ------------------------------------------------------------ drills */
  var TYPES = ['dominant', 'nash', 'best', 'change', 'sequential', 'cartel'];
  var SHAPES_FOR = { dominant: ['dilemma', 'one', 'coord', 'aligned', 'dilemma', 'one'], nash: ['dilemma', 'coord', 'none', 'one', 'coord', 'dilemma', 'aligned'], best: ['dilemma', 'one', 'coord', 'aligned'], change: ['dilemma', 'one', 'aligned'] };
  function intro(ctx, s){ return '<p>' + ctx.story + ' ' + s.players[0].name + ' chooses the row; in each cell its payoff is listed first.</p>'; }
  function genDominant(r, ctx){
    var s = makeAny(r, SHAPES_FOR.dominant, ctx), p = r.int(0, 1), pf = proofStep(r, s, p);
    var steps = [
      { key: 'dominant', kind: 'matrix', practice: '4.A', label: 'Mark each firm’s dominant strategy, or No dominant strategy.', spec: with_(s, ['dominant']),
        explain: proof(s, 0) + ' ' + proof(s, 1) },
      { key: 'proof', kind: 'choice', practice: '2.B', level: 'analyze', label: 'Which argument proves your answer for ' + s.players[p].name + ' the way a reader scores it?', options: pf.options, why: pf.why, correct: pf.correct }
    ];
    return { type: 'dominant', ctx: ctx.id, topic: ctx.topic, text: intro(ctx, s) + '<p>Does either firm have a dominant strategy?</p>', matrix: s, steps: steps,
      solution: [proof(s, 0), proof(s, 1), 'A dominant strategy is proved with both comparisons, one for each choice of the other firm, and the numbers.'] };
  }
  function nashWords(s, list){ return !list.length ? 'no cell is a Nash equilibrium in pure strategies' : list.length === 1 ? 'the Nash equilibrium is ' + cellName(s, list[0]) : 'there are two Nash equilibria, ' + cellName(s, list[0]) + ' and ' + cellName(s, list[1]); }
  /* Who gains by switching alone from the joint-payoff cell: neither (it is a Nash equilibrium), one firm, the other,
     or both. The four answers come up equally often. */
  function jointClass(s){ var j = MX().joint(s)[0], t = test(s, j[0], j[1]); return t.nash ? 'neither' : t.moves.length === 2 ? 'both' : 'p' + t.moves[0].player; }
  function genNash(r, ctx){
    var want = r.pick(['neither', 'p0', 'p1', 'both']);
    var s = makeAny(r, SHAPES_FOR.nash, ctx, function(x){ return jointClass(x) === want; }), A = analyze(s), j = A.joint[0];
    var t = test(s, j[0], j[1]), n0 = s.players[0].name, n1 = s.players[1].name;
    var KEYS = ['neither', 'p0', 'p1', 'both'];
    var opts = ['Neither firm gains by switching alone, so the firms stay at ' + cellName(s, j) + '.',
      'Only ' + n0 + ' gains by switching alone, so the firms leave ' + cellName(s, j) + '.',
      'Only ' + n1 + ' gains by switching alone, so the firms leave ' + cellName(s, j) + '.',
      'Both firms gain by switching alone, so the firms leave ' + cellName(s, j) + '.'];
    var moveWords = t.moves.map(function(m){ return s.players[m.player].name + ' would switch to ' + s.players[m.player].strategies[m.to] + ' (' + m.gain + ' instead of ' + m.got + ')'; }).join(', and ');
    var truth = t.nash ? 'At ' + cellName(s, j) + ' neither firm earns more by switching alone, so the best joint outcome is also a Nash equilibrium.' : 'At ' + cellName(s, j) + ', ' + moveWords + ': each firm looks only at its own payoff, so the best joint outcome is not stable.';
    var why = KEYS.map(function(k){ return k === want ? 'Right. ' + truth : 'Test the cell one firm at a time, holding the other’s choice fixed. ' + truth; });
    var steps = [
      { key: 'nash', kind: 'matrix', practice: '4.A', label: 'Tap every Nash equilibrium (or tick No cell is a Nash equilibrium).', spec: with_(s, ['nash']), explain: cap(nashWords(s, A.nash)) + '.' },
      { key: 'joint', kind: 'matrix', practice: '4.A', label: 'Now tap the cell with the largest combined payoff.', spec: with_(s, ['joint']), explain: cellName(s, j) + ' adds to ' + A.sums[j[0]][j[1]] + ', the most.' },
      { key: 'stable', kind: 'choice', practice: '2.B', level: 'analyze', label: 'Do the firms end up in the cell with the largest combined payoff? Test it.', options: opts, why: why, correct: KEYS.indexOf(want), fixed: true }
    ];
    var sol = [];
    for(var i = 0; i < 2; i++) for(var k = 0; k < 2; k++){ var tt = test(s, i, k); sol.push(cellName(s, [i, k]) + ': ' + (tt.nash ? 'neither firm gains by switching alone, so it is a Nash equilibrium.' : tt.moves.map(function(m){ return s.players[m.player].name + ' would switch to ' + s.players[m.player].strategies[m.to] + ' (' + m.gain + ' instead of ' + m.got + ')'; }).join('; ') + '.')); }
    sol.push('So ' + nashWords(s, A.nash) + '. The largest combined payoff is ' + cellName(s, j) + ', ' + A.sums[j[0]][j[1]] + '. ' + truth);
    return { type: 'nash', ctx: ctx.id, topic: ctx.topic, text: intro(ctx, s) + '<p>Test every cell: would either firm switch alone? Underline each firm’s best reply to each choice of the other; a cell with both payoffs underlined is a Nash equilibrium.</p>', matrix: s, steps: steps, solution: sol };
  }
  function genBest(r, ctx){
    var s = makeAny(r, SHAPES_FOR.best, ctx), p = r.int(0, 1), o = r.int(0, 1), P = MX().payoffs(s), b = bestOf(s, p, o);
    var pay = function(st){ return own(P, p, st, o); }, oth = function(st){ return p === 0 ? P[st][o][1] : P[o][st][0]; };
    var gain = pay(b) - pay(1 - b), me = s.players[p], other = s.players[1 - p];
    var mistakes = [
      { value: oth(b) - oth(1 - b), why: 'That compares ' + other.name + '’s payoffs. Hold ' + other.name + '’s choice fixed and compare ' + me.name + '’s own two payoffs.' },
      { value: pay(b) + oth(b) - pay(1 - b) - oth(1 - b), why: 'That compares the combined payoffs. A best response uses only the player’s own payoff.' },
      { value: pay(b), why: 'That is the payoff itself. The gain is the difference between the two payoffs.' }
    ].filter(function(m, i, a){ return m.value !== gain && a.findIndex(function(x){ return x.value === m.value; }) === i; });
    var steps = [
      { key: 'best', kind: 'matrix', practice: '4.A', label: 'Choose ' + me.name + '’s best response if ' + other.name + ' chooses ' + other.strategies[o] + '.', spec: with_(s, ['best'], { ask: { best: { player: p, given: o } } }), explain: cap(cmpLine(s, p, o)) + '.' },
      { key: 'gain', kind: 'num', practice: '3.A', label: 'How much more does ' + me.name + ' earn from that best response than from its other choice (thousands of dollars)?', cell: M.cell(gain, 0.001, mistakes, 0.01), unit: 'thousand dollars' },
      { key: 'dominant', kind: 'matrix', practice: '4.A', label: 'Now mark each firm’s dominant strategy, or No dominant strategy.', spec: with_(s, ['dominant']), explain: proof(s, 0) + ' ' + proof(s, 1) }
    ];
    return { type: 'best', ctx: ctx.id, topic: ctx.topic, text: intro(ctx, s) + '<p>Hold ' + other.name + '’s choice fixed at ' + other.strategies[o] + ' and compare.</p>', matrix: s, steps: steps,
      solution: [cap(cmpLine(s, p, o)) + ', so its best response is ' + me.strategies[b] + ', a gain of ' + pay(b) + ' − ' + pay(1 - b) + ' = ' + gain + '.', proof(s, 0), proof(s, 1)] };
  }
  function changeWords(s0, s1){
    var a = MX().nash(s0), b = MX().nash(s1), sameSet = a.length === b.length && a.every(function(c){ return b.some(function(d){ return same(c, d); }); });
    var was = 'The Nash equilibrium was ' + cellName(s0, a[0]) + ', and after the policy ';
    if(sameSet) return was + 'it is still ' + cellName(s0, a[0]) + '.';
    if(!b.length) return was + 'no cell is one.';
    if(b.length === 1) return was + 'it moves to ' + cellName(s0, b[0]) + '.';
    return was + 'there are two, ' + cellName(s0, b[0]) + ' and ' + cellName(s0, b[1]) + '.';
  }
  function changeClass(s0, s1){ var w = changeWords(s0, s1); return /still/.test(w) ? 'stays' : /no cell/.test(w) ? 'none' : /two,/.test(w) ? 'two' : 'moves'; }
  function genChange(r, ctx){
    // what the policy does comes up evenly: the equilibrium stays, or moves to each of the other three cells
    var want = r.int(0, 3);
    for(var t = 0; t < 20000; t++){
      var s = makeAny(r, SHAPES_FOR.change, ctx), p = r.int(0, 1), d = MX().dominant(s, p);
      var k = d != null && r() < 0.8 ? d : r.int(0, 1), tax = r() < 0.6, amt = 5 * r.int(2, 8) * (tax ? -1 : 1);
      var s1 = with_(s, ['nash'], { change: { player: p, strategy: k, amount: amt } });
      if(MX().check(s1).length) continue;
      var n0 = MX().nash(s)[0], n1 = MX().nash(s1);
      if(n1.length !== 1) continue;
      var others = [[0, 0], [0, 1], [1, 0], [1, 1]].filter(function(c){ return !same(c, n0); });
      if(want === 0 ? !same(n1[0], n0) : !same(n1[0], others[want - 1])) continue;
      var o = r.int(0, 1), P0 = MX().payoffs(s), cell = p === 0 ? [k, o] : [o, k], old = P0[cell[0]][cell[1]][p], nw = old + amt, otherOld = P0[cell[0]][cell[1]][1 - p];
      var me = s.players[p];
      var mistakes = [
        { value: old, why: 'That is the payoff before the ' + (tax ? 'tax' : 'subsidy') + '. ' + (tax ? 'Subtract' : 'Add') + ' ' + Math.abs(amt) + ' from ' + me.name + '’s payoff.' },
        { value: old - amt, why: 'The ' + (tax ? 'tax lowers' : 'subsidy raises') + ' the payoff: ' + old + (tax ? ' − ' : ' + ') + Math.abs(amt) + '.' },
        { value: otherOld + amt, why: 'That changes the other firm’s payoff. Only ' + me.name + '’s payoff changes.' }
      ].filter(function(m, i, a){ return m.value !== nw && a.findIndex(function(x){ return x.value === m.value; }) === i; });
      var right = changeWords(s, s1), cands = [];
      var a0 = MX().nash(s)[0], WAS = function(){ return r() < 0.5 ? 'The Nash equilibrium was ' + cellName(s, a0) + ', and after the policy ' : 'Before the policy the Nash equilibrium was ' + cellName(s, a0) + '; after the policy '; };
      right = WAS() + right.split('after the policy ')[1];
      cands.push(WAS() + 'it is still ' + cellName(s, a0) + '.');
      for(var i = 0; i < 2; i++) for(var j = 0; j < 2; j++) if(!same([i, j], a0)) cands.push(WAS() + 'it moves to ' + cellName(s, [i, j]) + '.');
      cands.push(WAS() + 'no cell is one.');
      var tailOf = function(c){ return c.split('after the policy ')[1]; };
      // the four options are always the same four: it stays, or it moves to one of the three other cells
      var wrong = cands.slice(0, 4).filter(function(c){ return tailOf(c) !== tailOf(right); });
      var A1 = analyze(s1);
      var steps = [
        { key: 'payoff', kind: 'num', practice: '3.A', label: 'What is ' + me.name + '’s payoff in ' + cellName(s, cell) + ' after the ' + (tax ? 'tax' : 'subsidy') + ' (thousands of dollars)?', cell: M.cell(nw, 0.001, mistakes, 0.01), unit: 'thousand dollars' },
        { key: 'nash', kind: 'matrix', practice: '4.A', label: 'The matrix now shows the payoffs after the ' + (tax ? 'tax' : 'subsidy') + '. Tap every Nash equilibrium.', spec: s1, explain: cap(nashWords(s1, A1.nash)) + '.' },
        { key: 'moved', kind: 'choice', practice: '2.B', level: 'analyze', label: 'What did the ' + (tax ? 'tax' : 'subsidy') + ' do?', options: [right].concat(wrong),
          why: [right + ' ' + proof(s1, p)].concat(wrong.map(function(){ return 'Test each cell of the new matrix: ' + cap(nashWords(s1, A1.nash)) + '.'; })), correct: 0 }
      ];
      return { type: 'change', ctx: ctx.id, topic: ctx.topic,
        text: intro(ctx, s) + '<p>The government ' + (tax ? 'taxes' : 'subsidizes') + ' ' + me.name + ' ' + Math.abs(amt) + ' thousand dollars whenever it chooses ' + me.strategies[k] + '.</p>',
        matrix: s, after: s1, change: { player: p, strategy: k, amount: amt }, steps: steps,
        solution: ['Only ' + me.name + '’s payoffs change, and only when it chooses ' + me.strategies[k] + ': ' + old + (tax ? ' − ' : ' + ') + Math.abs(amt) + ' = ' + nw + ' in ' + cellName(s, cell) + '.', 'Before: ' + nashWords(s, MX().nash(s)) + '. After: ' + nashWords(s1, A1.nash) + '.', proof(s1, p)] };
    }
    throw new Error('game-lab: no change problem found');
  }

  /* Sequential: the leader's plan and the follower's replies come up evenly (each of the follower's four plans and
     each end cell), and in about half the games moving first changes the outcome. */
  function planText(s, leader, rep){
    var L = s.players[leader], F = s.players[1 - leader];
    return F.name + ' answers ' + L.strategies[0] + ' with ' + F.strategies[rep[0]] + ' and ' + L.strategies[1] + ' with ' + F.strategies[rep[1]] + '.';
  }
  function genSequential(r, ctx){
    // moving first changes the outcome only where the follower's reply depends on the leader's choice
    var leader = r.int(0, 1), wantDiff = r() < 0.4, wantRep = wantDiff ? (r() < 0.5 ? [0, 1] : [1, 0]) : [r.int(0, 1), r.int(0, 1)], wantPick = r.int(0, 1);
    var s = null, b = null;
    for(var t = 0; t < 30000 && !s; t++){
      var x = rand(r, ctx); if(MX().check(x).length) continue;
      var bb = backward(x, leader); if(bb.ties) continue;
      if(bb.replies[0] !== wantRep[0] || bb.replies[1] !== wantRep[1] || bb.pick !== wantPick) continue;
      var n = MX().nash(x); if(n.length !== 1) continue;
      if(same(n[0], bb.end) === wantDiff) continue;
      s = x; b = bb;
    }
    if(!s) throw new Error('game-lab: no sequential game found');
    var P = MX().payoffs(s), L = s.players[leader], F = s.players[1 - leader], n0 = MX().nash(s)[0];
    var vEnd = own(P, leader, b.end[leader === 0 ? 0 : 1], b.end[leader === 0 ? 1 : 0]), vNash = own(P, leader, n0[leader === 0 ? 0 : 1], n0[leader === 0 ? 1 : 0]);
    var edge = vEnd - vNash;
    var plans = [[0, 0], [0, 1], [1, 0], [1, 1]];
    var planOpts = plans.map(function(rep){ return planText(s, leader, rep); });
    var keyPlan = plans.findIndex(function(rep){ return rep[0] === b.replies[0] && rep[1] === b.replies[1]; });
    var fWhy = [0, 1].map(function(a){ var c0 = cellOf(leader, a, 0), c1 = cellOf(leader, a, 1); return 'after ' + L.strategies[a] + ', ' + F.name + ' earns ' + own(P, 1 - leader, 0, a) + ' from ' + F.strategies[0] + ' and ' + own(P, 1 - leader, 1, a) + ' from ' + F.strategies[1]; void c0; void c1; }).join('; ');
    var cells = [[0, 0], [0, 1], [1, 0], [1, 1]], keyEnd = cells.findIndex(function(c){ return same(c, b.end); });
    var lWhy = L.name + ' looks ahead: ' + L.strategies[0] + ' leads to ' + b.values[0] + ' for it and ' + L.strategies[1] + ' to ' + b.values[1] + ', so it picks ' + L.strategies[b.pick] + ' and the game ends at ' + cellName(s, b.end) + '.';
    var mistakes = [
      { value: vEnd, why: 'That is ' + L.name + '’s payoff where the game ends. Subtract its payoff at the Nash equilibrium of the game played at once, ' + cellName(s, n0) + '.' },
      { value: own(P, 1 - leader, b.end[leader === 0 ? 1 : 0], b.end[leader === 0 ? 0 : 1]) - own(P, 1 - leader, n0[leader === 0 ? 1 : 0], n0[leader === 0 ? 0 : 1]), why: 'That is ' + F.name + '’s change. The question asks about ' + L.name + ', the firm that moves first.' },
      { value: -edge, why: 'Take the payoff where the game ends minus the payoff at the Nash equilibrium of the game played at once.' }
    ].filter(function(m, i, a){ return m.value !== edge && a.findIndex(function(y){ return y.value === m.value; }) === i; });
    var steps = [
      { key: 'plan', kind: 'choice', practice: '4.A', level: 'apply', label: 'Start at the end of the tree. What does ' + F.name + ' do after each of ' + L.name + '’s choices?', options: planOpts,
        why: plans.map(function(rep, i){ return (i === keyPlan ? 'Right: ' : 'Compare ' + F.name + '’s own payoffs at each of its decision points: ') + fWhy + '.'; }), correct: keyPlan, fixed: true },
      { key: 'end', kind: 'choice', practice: '4.A', level: 'apply', label: 'Now ' + L.name + ' chooses, knowing those replies. Where does the game end?', options: cells.map(function(c){ return cellName(s, c); }),
        why: cells.map(function(c, i){ return (i === keyEnd ? 'Right: ' : 'Backward induction: ') + lWhy; }), correct: keyEnd, fixed: true },
      { key: 'edge', kind: 'num', practice: '3.A', label: 'If the firms chose at the same time, the Nash equilibrium would be ' + cellName(s, n0) + '. How much more does ' + L.name + ' earn by moving first (thousands of dollars; 0 if nothing changes)?', cell: M.cell(edge, 0.001, mistakes, 0.01), unit: 'thousand dollars' }
    ];
    return { type: 'sequential', ctx: ctx.id, topic: ctx.topic, leader: leader,
      text: '<p>' + ctx.story + ' The tree and the matrix show the same payoffs, ' + s.players[0].name + '’s first. This time ' + L.name + ' moves first, and ' + F.name + ' sees its choice before choosing.</p>',
      matrix: s, tree: { leader: leader }, steps: steps,
      solution: ['At the end of the tree: ' + fWhy + '. ' + planText(s, leader, b.replies), lWhy, 'Played at the same time, ' + nashWords(s, [n0]) + '. Moving first ' + (edge ? 'earns ' + L.name + ' ' + edge + ' more: it commits first, and ' + F.name + ' answers.' : 'changes nothing here.')] };
  }

  /* The cartel: a symmetric dilemma (strategy 0 cheats, 1 keeps the deal), with no fine or a fine a cheater pays its
     rival. Half the problems hold (the fine is above what cheating adds either way), half break down. */
  function makeCartel(r){
    for(var t = 0; t < 4000; t++){
      var p = r.pick(VALUES), a = r.pick(VALUES), tt = r.pick(VALUES), su = r.pick(VALUES);
      if(!(tt > a && a > p && p > su && 2 * a > tt + su)) continue;
      return [[[p, p], [tt, su]], [[su, tt], [a, a]]];
    }
    throw new Error('game-lab: no cartel found');
  }
  function genCartel(r, ctx){
    var holds = r() < 0.5, base = null, fine = 0;
    for(var t = 0; t < 4000 && !base; t++){
      var P = makeCartel(r), g1 = P[0][1][0] - P[1][1][0], g2 = P[0][0][0] - P[1][0][0], lo = Math.min(g1, g2), hi = Math.max(g1, g2);
      if(holds){ var f = 5 * r.int(Math.floor(hi / 5) + 1, Math.floor(hi / 5) + 4); fine = f; base = P; }
      // a fine below both gains (never none: with no fine every slip of the verdict step would reorder the key's own
      // numbers, recheck item 2; Explore's Cartel starts at no fine)
      else { var fs = []; for(var q = 5; q < lo; q += 5) fs.push(q); if(!fs.length) continue; fine = r.pick(fs); base = P; }
    }
    var g = { players: ctx.players, payoffs: base, unitLabel: 'thousands of dollars' };
    var s0 = spec(g, null, ['nash']), s1 = cartelSpec(g, fine, ['nash']), G = cartelGains(g, fine), G0 = cartelGains(g, 0);
    var me = ctx.players[0], ch = me.strategies[0], kp = me.strategies[1];
    var fineText = 'The firms agree to both play ' + kp + ' (cheating is ' + ch + ')' + (fine ? ', and a firm that cheats pays the other ' + fine + ' thousand dollars.' : '; nothing stops either firm from cheating.');
    var P1 = s1.payoffs;
    // step 1: a payoff after the fine, or (no fine) what cheating adds when the rival keeps the deal
    var s1step;
    if(fine){
      var cell = r() < 0.5 ? [0, 1] : [1, 0], who = r.int(0, 1), oldv = base[cell[0]][cell[1]][who], nwv = P1[cell[0]][cell[1]][who], cheats = (who === 0 ? cell[0] : cell[1]) === 0;
      var mist = [{ value: oldv, why: 'That is the payoff before the fine. ' + (cheats ? 'The cheater pays ' + fine + '.' : 'The firm that keeps the deal receives ' + fine + '.') },
        { value: cheats ? oldv + fine : oldv - fine, why: (cheats ? 'The cheater pays the fine, so its payoff falls by ' : 'The firm that keeps the deal is paid the fine, so its payoff rises by ') + fine + '.' }].filter(function(m){ return m.value !== nwv; });
      s1step = { key: 'payoff', kind: 'num', practice: '3.A', label: 'What is ' + ctx.players[who].name + '’s payoff in ' + cellName(s0, cell) + ' after the fine (thousands of dollars)?', cell: M.cell(nwv, 0.001, mist, 0.01), unit: 'thousand dollars' };
    } else {
      var gk = G0.keep, m2 = [{ value: base[0][1][0], why: 'That is the payoff from cheating. The gain is what cheating adds: subtract the payoff from keeping the deal.' }, { value: base[1][1][0] - base[0][1][1], why: 'Compare one firm’s own two payoffs, holding the rival at ' + kp + '.' }].filter(function(m){ return m.value !== gk; });
      s1step = { key: 'payoff', kind: 'num', practice: '3.A', label: 'If ' + ctx.players[1].name + ' keeps the deal, how much more does ' + me.name + ' earn by cheating (thousands of dollars)?', cell: M.cell(gk, 0.001, m2, 0.01), unit: 'thousand dollars' };
    }
    // step 3: holds or breaks down, with the numbers. Every option compares keeping and cheating for one firm in both
    // cases and draws the conclusion its numbers give; the slips read the payoffs before the fine, the rival's payoffs,
    // the fine the wrong way round, or one comparison swapped.
    var tb = function(Q){ return [[Q[1][1][0], Q[0][1][0]], [Q[1][0][0], Q[0][0][0]]]; }; // [rival keeps: [keep, cheat]], [rival cheats: [keep, cheat]]
    var K0 = tb(P1), rivalQ = [[P1[1][1][1], P1[1][0][1]], [P1[0][1][1], P1[0][0][1]]];
    var gov = copyP(base); gov[0][1][0] -= fine; gov[1][0][1] -= fine;
    var cands = [
      { n: tb(base), why: 'Those are the payoffs before the fine.' },
      { n: rivalQ, why: 'Those numbers mix up the two firms’ payoffs: read one firm’s own payoffs in each case.' },
      { n: tb(cartelPays(base, -fine)), why: 'The fine goes from the cheater to the rival, not the other way.' },
      { n: tb(cartelPays(base, 2 * fine)), why: 'The fine is counted twice there: move it once, from the cheater to the rival.' },
      { n: tb(cartelPays(base, Math.round(fine / 10) * 5)), why: 'Only part of the fine is moved there: the whole fine goes from the cheater to the rival.' },
      { n: [K0[0].slice(), [K0[1][1], K0[1][0]]], why: 'Read the second case again: the two payoffs are the other way round.' },
      { n: [[K0[0][1], K0[0][0]], K0[1].slice()], why: 'Read the first case again: the two payoffs are the other way round.' },
      { n: [[K0[0][1], K0[0][0]], [K0[1][1], K0[1][0]]], why: 'Keeping and cheating are the other way round in both cases.' },
      { n: [K0[1].slice(), K0[0].slice()], why: 'The two cases are the other way round: the first is when the rival keeps the deal.' }
    ];
    /* As the proof step: four number sets (the key and three slips), each option drawing the conclusion its own numbers
       give, so no option can be dropped for disagreeing with itself; slips with a clear verdict first. */
    var verdictOf = function(n){ var k1 = n[0][0] > n[0][1], k2 = n[1][0] > n[1][1]; return k1 && k2 ? 'h' : !k1 && !k2 ? 'b' : 'm'; };
    var ok = M.shuffle(r, cands).filter(function(x){ return x.n.every(function(c){ return c[0] !== c[1]; }); });
    // aim at two options per verdict (the key's and the other), so no verdict word marks the key; a slip with no clear
    // verdict only when nothing else is left
    var kv = verdictOf(K0), ov = kv === 'h' ? 'b' : 'h', used = [JSON.stringify(K0)], picked0 = [];
    // at most one slip made by reordering the key's own numbers (a swapped pair, both swapped, the cases swapped), so no
    // option shares the most case pairs with the others (recheck item 2)
    var reorder = function(x){ return x.n.every(function(c){ return K0.some(function(k){ return (k[0] === c[0] && k[1] === c[1]) || (k[0] === c[1] && k[1] === c[0]); }); }); }, hadRe = false;
    function take(f, n){ ok.forEach(function(x){ if(n > 0 && picked0.length < 3 && f(verdictOf(x.n)) && used.indexOf(JSON.stringify(x.n)) < 0 && !(hadRe && reorder(x))){ used.push(JSON.stringify(x.n)); picked0.push(x); if(reorder(x)) hadRe = true; n--; } }); }
    // the key's own numbers reordered share both case pairs with it, so they come only when nothing else is left
    hadRe = true;
    take(function(v){ return v === ov; }, 2); take(function(v){ return v === kv; }, 1); take(function(v){ return v === 'm'; }, 1); take(function(){ return true; }, 3);
    hadRe = false; take(function(){ return true; }, 3);
    var CON = { h: 'keeping pays more both times, so each firm keeps the deal and the cartel holds', b: 'cheating pays more both times, so each firm cheats and the cartel breaks down', m: 'neither choice pays more both times, so the cartel holds or breaks down by the rival' };
    var holdsText = function(n, v, rr){ var E = ['earns', 'makes', 'gets', 'takes in', 'ends up with'][rr.int(0, 4)], W = rr() < 0.5 ? 'When' : 'If'; return W + ' its rival keeps the deal, a firm ' + E + ' ' + n[0][0] + ' by keeping it and ' + n[0][1] + ' by cheating; ' + (W === 'When' ? 'when' : 'if') + ' its rival cheats, it ' + E + ' ' + n[1][0] + ' by keeping and ' + n[1][1] + ' by cheating, so ' + CON[verdictOf(n)] + '.'; };
    var sets = [K0].concat(picked0.map(function(x){ return x.n; }));
    var bw = balanced(r, function(rr){ return { opts: sets.map(function(n){ return holdsText(n, 0, rr); }) }; }, 0, sets.length);
    var texts = bw.opts;
    var idx = M.shuffle(r, sets.map(function(x, i){ return i; })), picked = [null].concat(picked0);
    var gx = Math.abs(G.keep), gy = Math.abs(G.cheat);
    var reason = holds ? 'With the fine, keeping the deal pays more whatever the rival does (' + gx + ' and ' + gy + ' more), so keeping is dominant for both and (' + kp + ', ' + kp + ') is the Nash equilibrium.' : (fine ? 'Even after the fine, ' : '') + 'cheating pays more whatever the rival does (' + gx + ' and ' + gy + ' more), so cheating is dominant for both: each firm cheats and the cartel breaks down at (' + ch + ', ' + ch + '), though both would earn more keeping the deal.';
    var why = idx.map(function(i){ return i === 0 ? 'Right. ' + cap(reason) : picked[i].why + ' ' + cap(reason); });
    var steps = [
      s1step,
      { key: 'nash', kind: 'matrix', practice: '4.A', label: (fine ? 'The matrix now shows the payoffs after the fine. ' : '') + 'Tap every Nash equilibrium.', spec: s1, explain: cap(nashWords(s1, MX().nash(s1))) + '.' },
      { key: 'holds', kind: 'choice', practice: '2.B', level: 'analyze', label: 'Does the cartel hold? Pick the argument that is right, numbers and all.', options: idx.map(function(i){ return texts[i]; }), why: why, correct: idx.indexOf(0) }
    ];
    return { type: 'cartel', ctx: ctx.id, topic: ctx.topic, fine: fine, holds: holds,
      text: intro(ctx, s0) + '<p>Both playing ' + kp + ' is the cell with the largest combined payoff. ' + fineText + '</p>',
      matrix: s0, after: fine ? s1 : null, change: fine ? { fine: fine } : null, steps: steps,
      solution: [fine ? 'The fine moves ' + fine + ' from the cheater to the rival in the two cells where one firm cheats; the other two cells do not change.' : 'Without a fine the payoffs stay as they are.', cap(reason), 'Each firm compares only its own payoffs, so a deal that is best for both together breaks down unless cheating stops paying.'] };
  }
  function generate(r, ctx, type){
    var t = type || r.pick((ctx.types && ctx.types.length ? ctx.types : TYPES));
    if(t === 'dominant') return genDominant(r, ctx);
    if(t === 'nash') return genNash(r, ctx);
    if(t === 'best') return genBest(r, ctx);
    if(t === 'change') return genChange(r, ctx);
    if(t === 'sequential') return genSequential(r, ctx);
    if(t === 'cartel') return genCartel(r, ctx);
    throw new Error('game-lab: unknown type ' + t);
  }

  M.register('gameLab', { TYPES: TYPES, GAMES: GAMES, CARTEL: CARTEL, SHAPES: SHAPES, gameOf: gameOf, spec: spec, analyze: analyze, test: test, cellName: cellName,
    backward: backward, cartelPays: cartelPays, cartelSpec: cartelSpec, cartelGains: cartelGains, own: own,
    shapeOf: shapeOf, make: make, proof: proof, verdict: verdict, cmpLine: cmpLine, changeWords: changeWords, nashWords: nashWords, generate: generate });
})(typeof window !== 'undefined' ? window : globalThis);
