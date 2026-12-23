/* Graph studio model: ApMacroMath.graphStudio (docs/apmacro-architecture.md, "Tools").
   OWNED BY THIS TOOL ONLY (builder T1, docs/apmacro-briefs/t1.md): no other
   tool edits this file, and this tool edits no shared file. Pure functions,
   no DOM, so the validator (scripts/lib/apmacro-tool-checks/graph-studio.mjs) and the
   test (scripts/test/apmacro-tool-graph-studio.test.mjs) run exactly this code.

   Every graph is an ApMacroGraph spec (mac-graph.js) and every graph step is
   graded by ApMacroGrade.graph; this file only builds the specs, the steps
   and the words around them. The scenarios (what happens, which curve it
   shifts and why) are content in macroeconomics/data/tools/graph-studio.json.

     GRAPHS                      the eight graph kinds in teaching order
     fill(text, words)           "{good}" -> "coffee"
     namesFor(graph, r, data)    { names (the spec's names), words (for text) }
     specOf(sc, names, does)     the ApMacroGraph spec of a scenario
     keyResponse(spec)           a response that earns every point (Show the answer)
     outcomeText(graph, o, nm)   "The price rises and the quantity rises."
     outcomeChoice(r, graph, o, nm)  { options, keys, correct, why }
     moveChoice(sc)              shift or movement along: { options, keys, correct, why }
     generate(r, ctx, type, data)    a drill problem (types draw, shift, move)
     tasksOf(sc, graph, type)    the graded steps of a problem, in order
     linked(graph, shifts)       the linked view (AD-AS -> Phillips, the
                                 mirror currency market) as { spec, state } */
(function(root){
  'use strict';
  if(!root.ApMacroMath) return;
  var M = root.ApMacroMath;
  function GR(){ return root.ApMacroGraph; }

  var GRAPHS = ['ppc', 'sd', 'adas', 'money', 'reserves', 'lf', 'phillips', 'forex'];
  var SHORT = { ppc: 'PPC', sd: 'Supply and demand', adas: 'AD-AS', money: 'Money market', reserves: 'Reserves', lf: 'Loanable funds', phillips: 'Phillips curves', forex: 'Foreign exchange' };
  // Graphs whose drills are free (spec section 6: Explore plus the PPC and
  // supply-and-demand drills); the page also asks ApMacroCore.locked.
  var FREE = { ppc: 1, sd: 1 };
  var TYPES = ['draw', 'shift', 'move'];
  var PRACTICE = { labels: '4.A', shift: '4.C', equilibrium: '4.C', outcome: '3.A', point: '4.B', move: '1.B' };

  function fill(t, w){ return String(t == null ? '' : t).replace(/\{(\w+)\}/g, function(m, k){ return w && w[k] != null ? w[k] : m; }); }
  function cap(s){ s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* The words a scenario's text uses and the names its graph shows. The
     explore view passes the data file's `explore` set; a drill picks one. */
  function namesFor(graph, r, data){
    var sets = (data && data.names && data.names[graph]) || [], w = sets.length ? (r ? r.pick(sets) : sets[0]) : {};
    var names = null;
    if(graph === 'ppc') names = { x: cap(w.x || 'Consumer goods'), y: cap(w.y || 'Capital goods') };
    if(graph === 'forex') names = { currency: w.cur || 'euro', other: w.other || 'dollar' };
    return { names: names, words: w };
  }

  /* A scenario -> ApMacroGraph spec. does: the graph tasks ('label',
     'shift', 'equilibrium', 'point'). The outcome is the graph's own
     (ApMacroGraph.outcome of the key), never typed, and only where an
     equilibrium is marked. alt: an accepted second key (the page grades the
     shift against each and keeps the better). */
  function specOf(sc, names, does, alt){
    var G = GR(), w = names || {};
    var spec = { kind: sc.graph, do: does.slice() };
    if(w.names) spec.names = w.names;
    if(does.indexOf('shift') > -1 && (alt || sc.shifts)){
      spec.key = { shifts: (alt || sc.shifts).map(function(s){ return { curve: s.curve, dir: s.dir }; }), because: fill(sc.because, w.words) };
      if(does.indexOf('equilibrium') > -1){
        // An axis two shifts leave to their sizes is never keyed (mac-graph.js indeterminate).
        var o = G.outcome(spec, G.keyOffsets(spec)), ind = G.indeterminate ? G.indeterminate(spec, spec.key.shifts) : [];
        if(o){ ind.forEach(function(w){ delete o[w]; }); spec.key.outcome = o; }
      }
    }
    if(does.indexOf('point') > -1){ spec.key = { point: JSON.parse(JSON.stringify(sc.point)) }; spec.pointLabel = sc.pointLabel || 'X'; }
    if(sc.slips){ spec.slips = {}; Object.keys(sc.slips).forEach(function(c){ spec.slips[c] = fill(sc.slips[c], w.words); }); }
    return spec;
  }

  /* A response that earns every point of a spec: the key's shifts, E2 at
     the key's crossing, every label right, and a point inside the key's
     region / on the key's curve on the key's side of the equilibrium. */
  function keyPoint(spec){
    var G = GR(), P = (spec.key || {}).point || {}, cs = G.curves(spec, {});
    if(P.region){
      var at = G.find(cs, 'PPC').at, d = P.region === 'inside' ? at * 0.55 : P.region === 'on' ? at : Math.min(9.5 * Math.SQRT2, at + 2.2), t = d / Math.SQRT2;
      return [M.round(t, 2), M.round(t, 2)];
    }
    var e0 = G.eq(spec, {}) || [5, 5], x = e0[0] + (P.x === 'up' ? 1 : P.x === 'down' ? -1 : 0), c = P.on && G.find(cs, P.on);
    if(c && c.shape !== 'vertical'){
      // walk along the curve the way the key says until the y direction holds too
      if(!P.x && P.y){ var probe = G.y(c, e0[0] + 1); x = e0[0] + ((probe > e0[1]) === (P.y === 'up') ? 1 : -1); }
      return [M.round(x, 2), M.round(G.y(c, x), 2)];
    }
    if(c) return [c.at, e0[1] + (P.y === 'up' ? 1 : P.y === 'down' ? -1 : 0)];
    return [x, e0[1] + (P.y === 'up' ? 1 : P.y === 'down' ? -1 : 0)];
  }
  function keyResponse(spec){
    var G = GR(), does = spec.do || [], r = { shifts: {}, eq: null, point: null, labels: {} };
    if(does.indexOf('shift') > -1) r.shifts = G.keyOffsets(spec);
    if(does.indexOf('equilibrium') > -1) r.eq = G.eq(spec, r.shifts);
    if(does.indexOf('point') > -1) r.point = keyPoint(spec);
    G.labelSlots(spec).forEach(function(s){ r.labels[s] = s === 'x' || s === 'y' ? G.KINDS[spec.kind][s] : s; });
    return r;
  }

  /* ----------------------------------------------------- outcome words */
  // How each outcome word reads in a sentence ("the price rises").
  var NOUN = { quantity: 'the quantity', price: 'the price', output: 'real output', 'price level': 'the price level',
    'quantity of money': 'the quantity of money', 'nominal interest rate': 'the nominal interest rate',
    'quantity of reserves': 'the quantity of reserves', 'policy rate': 'the policy rate',
    'quantity of loanable funds': 'the quantity of loanable funds', 'real interest rate': 'the real interest rate',
    'unemployment rate': 'the unemployment rate', 'inflation rate': 'the inflation rate', 'quantity of the currency': 'the quantity of {cur}s traded' };
  /* The verbs of a result statement. One set is drawn per problem (vocab, an index), so the four options of a result
     step never differ only by how long "stays the same" is against "rises" (tools v2 depth pass: the length guessers
     found the key 50% of the time on the reserve and Phillips graphs, where one axis keeps its value). */
  var VOCAB = [
    { up: 'rises', down: 'falls', same: 'stays the same' },
    { up: 'increases', down: 'decreases', same: 'stays put' },
    { up: 'moves up', down: 'moves down', same: 'stays put' },
    { up: 'goes up', down: 'goes down', same: 'is unchanged' },
    { up: 'is higher', down: 'is lower', same: 'is the same' }
  ];
  // the drawn set: the second (all three verbs nine letters) twice as often, so no length rank finds the key
  var VOCAB_DRAW = [0, 1, 1, 2, 3, 4];
  var VERB = VOCAB[0];
  function phrase(word, d, names, vocab){
    var cur = names && names.currency || 'currency', V = VOCAB[vocab || 0] || VERB;
    if(word === 'value of the currency') return d === 'up' ? 'the ' + cur + ' appreciates' : d === 'down' ? 'the ' + cur + ' depreciates' : 'the value of the ' + cur + ' ' + V.same;
    return fill(NOUN[word] || ('the ' + word), { cur: cur }) + ' ' + V[d];
  }
  // The y word first (price, then quantity), as readers expect it said.
  function order(graph){ var o = GR().KINDS[graph].out; return o ? [o.y, o.x] : []; }
  function outcomeText(graph, o, names, vocab){
    var ws = order(graph).filter(function(w){ return o && o[w]; });
    return cap(ws.map(function(w){ return phrase(w, o[w], names, vocab); }).join(' and ')) + '.';
  }
  function same(a, b){ return Object.keys(a).every(function(k){ return a[k] === b[k]; }) && Object.keys(b).every(function(k){ return a[k] === b[k]; }); }
  /* The options of a result step: the key and three slips. With two axes, each axis's key value is in exactly two
     of the four options (one slip reads that axis wrong, one the other, one both with the same wrong values, each drawn at random),
     so no axis or vote finds the key (the slips are the graph's own possible outcomes first); with one axis graded (two curves moved, the other axis left to their sizes)
     the three directions. vocab: the verb set (VOCAB). */
  var DIRS3 = ['up', 'down', 'same'];
  /* The outcomes a single shift of a curve can give on this graph (each curve that sets the equilibrium, either way):
     the slips are drawn from these first, so no option can be ruled out because that graph could never give it
     (review: on the money market MS is vertical, so the rate and quantity never move the same way). */
  function possible(graph){
    var G = GR(), k = G.KINDS[graph], sp = { kind: graph, do: [] }, out = [];
    if(graph === 'ppc') sp.names = { x: 'a', y: 'b' };
    if(graph === 'forex') sp.names = { currency: 'a', other: 'b' };
    if(!k.eq) return out;
    k.eq.forEach(function(c){ [1, -1].forEach(function(d){ var off = {}; off[c] = d; var o = G.outcome(sp, off); if(o && !out.some(function(x){ return same(x, o); })) out.push(o); }); });
    return out;
  }
  function outcomeChoice(r, graph, o, names, vocab){
    var ws = order(graph).filter(function(w){ return o && o[w]; }), keys;
    // a moving axis is read backwards; an axis that keeps its value is read as moving, either way at random
    var other = function(d){ return d === 'up' ? 'down' : d === 'down' ? 'up' : (r() < 0.5 ? 'up' : 'down'); };
    if(ws.length === 1){ keys = DIRS3.map(function(d){ var x = {}; x[ws[0]] = d; return x; }); }
    else {
      var a = {}, b = {}, c = {};
      a[ws[0]] = other(o[ws[0]]); a[ws[1]] = o[ws[1]];
      b[ws[0]] = o[ws[0]]; b[ws[1]] = other(o[ws[1]]);
      // the slip that reads both axes wrong shares each wrong value with one of the others
      c[ws[0]] = a[ws[0]]; c[ws[1]] = b[ws[1]];
      var pool = M.shuffle(r, possible(graph).filter(function(x){ return !same(x, o); })).concat([a, b, c]);
      keys = [o];
      pool.forEach(function(x){ if(keys.length < 4 && !keys.some(function(y){ return same(x, y); })) keys.push(x); });
    }
    var order2 = M.shuffle(r, keys.map(function(k, i){ return i; }));
    keys = order2.map(function(i){ return keys[i]; });
    var correct = -1; keys.forEach(function(k, i){ if(same(k, o)) correct = i; });
    var dir = function(d){ return d === 'up' ? 'higher' : d === 'down' ? 'lower' : 'the same'; };
    var axisOf = function(w){ return w === order(graph)[0] ? 'vertical' : 'horizontal'; };
    var nameOf = function(w){ var cur = (names && names.currency) || 'currency'; return w === 'value of the currency' ? 'the value of the ' + cur : fill(NOUN[w] || ('the ' + w), { cur: cur }); };
    return {
      options: keys.map(function(k){ return outcomeText(graph, k, names, vocab); }), keys: keys, correct: correct, vocab: vocab || 0,
      why: keys.map(function(k){
        if(same(k, o)) return 'Yes. Follow the dashed lines from E2 to each axis: ' + outcomeText(graph, o, names, vocab).replace(/\.$/, '').toLowerCase() + '.';
        var w = ws.filter(function(x){ return k[x] !== o[x]; })[0];
        return 'Read the ' + axisOf(w) + ' axis again: at E2 ' + nameOf(w) + ' is ' + dir(o[w]) + ' than at E1.';
      })
    };
  }

  /* --------------------------------------- shift or movement along */
  var ALONG = { sd: ['D', 'S'], adas: ['AD', 'SRAS'] };
  function moveChoice(sc, words){
    var G = GR(), cs = ALONG[sc.graph] || [], keys = [];
    cs.forEach(function(c){ keys.push({ shift: c }); });
    cs.forEach(function(c){ keys.push({ along: c }); });
    var want = sc.along ? { along: sc.along } : { shift: sc.shifts[0].curve };
    var name = function(c){ return G.curveName(c); };
    var vAxis = sc.graph === 'sd' ? 'the price' : 'the price level';
    return {
      options: keys.map(function(k){ return k.shift ? 'A shift of ' + name(k.shift) : 'A movement along ' + name(k.along); }), keys: keys, fixed: true,
      correct: keys.map(function(k){ return JSON.stringify(k); }).indexOf(JSON.stringify(want)),
      why: keys.map(function(k){
        var right = JSON.stringify(k) === JSON.stringify(want);
        if(right) return sc.along ? 'Yes. Only ' + vAxis + ' changed, and it is on an axis, so the economy slides along ' + name(sc.along) + '.' : 'Yes. That change, ' + fill(sc.because, words) + ', is not on either axis, so it shifts the whole ' + name(want.shift) + ' curve.';
        if(k.along && !sc.along) return 'A movement along a curve comes only from a change in the variable on its axis (' + vAxis + '). This change is not on an axis, so it shifts a curve.';
        if(k.shift && sc.along) return 'Only ' + vAxis + ' changed, and it is on the vertical axis: that is a movement along a curve, not a shift.';
        if(k.shift) return 'Ask who the change affects: here it is ' + (want.shift === 'D' || want.shift === 'AD' ? 'buyers' : 'sellers') + ', so it shifts ' + name(want.shift) + ', not ' + name(k.shift) + '.';
        return 'The quantity that changes belongs to ' + (sc.along === 'D' || sc.along === 'AD' ? 'buyers' : 'sellers') + ', so the slide is along ' + name(sc.along) + ', not ' + name(k.along) + '.';
      })
    };
  }

  /* ------------------------------------------------------------ drills */
  function hasEq(graph){ return !!GR().KINDS[graph].eq; }
  /* The graded steps of a problem, in order. */
  function tasksOf(sc, type){
    if(type === 'move') return sc.along ? ['move'] : ['move', 'shift'];
    var t = [];
    if(type === 'draw') t.push('labels');
    if(sc.point) t.push('point');
    else { t.push('shift'); if(hasEq(sc.graph) && !sc.noEq){ t.push('equilibrium'); if(resultAsked(sc)) t.push('outcome'); } }
    return t;
  }
  /* The result step is asked only where it has more than two possible keys (review 2026-12-23): on the Phillips curves
     an expectations shift always ends at the natural rate (inflation up or down, two answers), and where two curves move
     only one axis is graded (the currency's value, two answers). E2 is still marked and graded there. */
  function resultAsked(sc){
    if(sc.graph === 'phillips') return false;
    if(sc.shifts && sc.shifts.length > 1 && GR().indeterminate({ kind: sc.graph, do: [] }, sc.shifts).length) return false;
    return true;
  }
  function doOf(tasks){
    var d = [];
    if(tasks.indexOf('labels') > -1) d.push('label');
    if(tasks.indexOf('shift') > -1) d.push('shift');
    if(tasks.indexOf('equilibrium') > -1) d.push('equilibrium');
    if(tasks.indexOf('point') > -1) d.push('point');
    return d;
  }
  // Which scenarios a context and type can draw on.
  function poolOf(ctx, type, data){
    return ((data && data.scenarios) || []).filter(function(sc){
      if(sc.graph !== ctx.graph || sc.drill === false) return false;
      if(ctx.only && ctx.only.indexOf(sc.id) < 0) return false;
      if(type === 'move') return !!ALONG[sc.graph] && !sc.point && (sc.along || (sc.shifts && sc.shifts.length === 1 && ALONG[sc.graph].indexOf(sc.shifts[0].curve) > -1));
      return !sc.along;
    });
  }
  function typesOf(ctx, data){ return (ctx.types || TYPES).filter(function(t){ return poolOf(ctx, t, data).length > 0; }); }

  var LABELS = {
    labels: 'Label both axes and every curve.',
    shift: 'Shift the curve this change moves, the way it moves it.',
    equilibrium: 'Move E2 to the new equilibrium.',
    outcome: 'Compared with E1, what is true at E2?',
    move: 'Is this a shift of a curve or a movement along one?'
  };
  var HINTS = {
    labels: 'One right name for each axis and curve.',
    shift: 'Drag it, or use its button and the arrow keys.',
    equilibrium: 'Where the curves cross now. Drag E2 or use its button.',
    point: 'Tap the graph, then drag or use the arrow keys.'
  };

  /* A start offset for each curve (whole steps, spec.start): supply and demand pairs move apart or together, AD-AS
     and the Phillips curves move as one (the economy still starts at its long-run equilibrium), the PPC sits a step
     in or at its usual place. Null for the reserve market. */
  function startOf(r, graph){
    var o = {}, k = function(){ return Math.floor(r() * 3) - 1; };
    if(graph === 'reserves') return null;
    if(graph === 'ppc'){ var p = r() < 0.5 ? -1 : 0; if(p) o.PPC = p; return p ? o : null; }
    if(graph === 'adas'){ var a = k(); if(!a) return null; o.AD = a; o.SRAS = a; o.LRAS = a; return o; }
    if(graph === 'phillips'){ var b = k(); if(!b) return null; o.SRPC = b; o.LRPC = b; return o; }
    var ids = GR().KINDS[graph].curves.map(function(c){ return c.id; });
    ids.forEach(function(c){ var v = k(); if(v) o[c] = v; });
    return Object.keys(o).length ? o : null;
  }
  function generate(r, ctx, type, data){
    var types = typesOf(ctx, data);
    if(!types.length) throw new Error('graph-studio: context ' + ctx.id + ' has no scenarios');
    if(!type || types.indexOf(type) < 0) type = r.pick(types);
    var pool = poolOf(ctx, type, data), G = GR();
    // Shift or movement: the four answers (a shift of either curve, a movement along either) come up equally often,
    // whatever the pool's mix, so no answer is a safe guess (tools v2 depth pass).
    if(type === 'move'){
      var cls = function(x){ return x.along ? 'along:' + x.along : 'shift:' + x.shifts[0].curve; }, cs = [];
      pool.forEach(function(x){ if(cs.indexOf(cls(x)) < 0) cs.push(cls(x)); });
      var want = r.pick(cs.sort()); pool = pool.filter(function(x){ return cls(x) === want; });
    }
    // Draw and shift: each answer (the keyed shift, or where the point goes) comes up equally often, so no result is
    // a safe guess (review must fix 4: the Phillips result was one answer 65% of the time).
    if(type !== 'move'){
      var kc = function(x){ return x.point ? 'pt:' + JSON.stringify(x.point) : JSON.stringify(x.shifts) + (x.noEq ? ':n' : ''); }, ks = [];
      pool.forEach(function(x){ if(ks.indexOf(kc(x)) < 0) ks.push(kc(x)); });
      var wantK = r.pick(ks.sort()); pool = pool.filter(function(x){ return kc(x) === wantK; });
    }
    var sc = r.pick(pool);
    var w = namesFor(sc.graph, r, data), words = w.words;
    var tasks = tasksOf(sc, type), does = doOf(tasks);
    // A movement-along problem has no graph task: its graph is only shown.
    var spec = specOf(sc, w, does);
    var alts = (sc.alt || []).map(function(a){ return specOf(sc, w, spec.do, a); });
    // Where the curves start (tools v2 depth pass): a drawn problem starts its curves a step off the middle, so E1,
    // and the E2 to mark, sit in a new place (never on the reserve market, whose supply must cross on the flat part,
    // nor for a point to place).
    var st = type !== 'move' && !sc.point ? startOf(r, sc.graph) : null;
    if(st){ spec.start = st; alts.forEach(function(a){ a.start = st; }); }
    var k = G.KINDS[sc.graph], setting = fill(sc.setting || (data.settings && data.settings[sc.graph]) || '', words);
    var cause = fill(sc.cause, words);
    var text = '<p>' + (setting ? '<b>' + esc(setting) + '</b> ' : '') + esc(cause) + '</p>';
    var steps = [];
    tasks.forEach(function(t){
      var s = { key: t, practice: PRACTICE[t], level: t === 'labels' ? 'recall' : 'apply' };
      if(t === 'outcome'){
        var oc = outcomeChoice(r, sc.graph, spec.key.outcome, spec.names, r.pick(VOCAB_DRAW));
        s.kind = 'choice'; s.label = LABELS.outcome; s.options = oc.options; s.keys = oc.keys; s.correct = oc.correct; s.why = oc.why; s.vocab = oc.vocab;
      } else if(t === 'move'){
        var mc = moveChoice(sc, words);
        s.kind = 'choice'; s.label = LABELS.move; s.options = mc.options; s.keys = mc.keys; s.correct = mc.correct; s.why = mc.why; s.fixed = true;
      } else {
        s.kind = 'graph'; s.task = t === 'labels' ? 'labels' : t;
        s.label = t === 'point' ? 'Place point ' + (spec.pointLabel || 'X') + ': ' + fill(sc.ask || 'where the economy is now.', words) : LABELS[t];
        s.hint = HINTS[t];
      }
      steps.push(s);
    });
    var key = keyResponse(spec), sol = [];
    if(tasks.indexOf('labels') > -1) sol.push('Labels: the vertical axis is ' + G.labelText(k.y, spec.names) + ', the horizontal axis ' + G.labelText(k.x, spec.names) + '; the curves are ' + k.curves.map(function(c){ return G.curveName(c.id) + ' (' + G.CURVE[c.id][0] + G.CURVE[c.id][1] + ')'; }).join(', ') + '.');
    if(type === 'move') sol.push(sc.along ? 'Only a variable on an axis changed, so this is a movement along ' + G.curveName(sc.along) + ', not a shift.' : 'The change is not on an axis, so it shifts a whole curve: ' + G.curveName(sc.shifts[0].curve) + '.');
    if(spec.key && spec.key.shifts) sol.push('With ' + fill(sc.because, words) + ', ' + spec.key.shifts.map(function(s){ return G.curveName(s.curve) + ' shifts ' + s.dir; }).join(' and ') + '.' + (alts.length ? ' (Also accepted: ' + alts.map(function(a){ return a.key.shifts.map(function(s){ return G.curveName(s.curve) + ' ' + s.dir; }).join(' and '); }).join('; ') + '.)' : ''));
    if(tasks.indexOf('equilibrium') > -1) sol.push('E2 is where ' + k.eq.map(function(c){ return G.CURVE[c][0] + G.CURVE[c][1]; }).join(' and ') + ' cross after the shift. ' + outcomeText(sc.graph, spec.key.outcome, spec.names));
    if(sc.point) sol.push('Point ' + (spec.pointLabel || 'X') + ': ' + fill(sc.pointWhy || '', words));
    (sc.why || []).forEach(function(x){ sol.push(fill(x, words)); });
    return { type: type, ctx: ctx.id, topic: sc.topic || ctx.topic, graph: sc.graph, scenario: sc.id, lrasAlone: /^capacity-/.test(sc.shifter || ''), setting: setting, cause: cause,
      text: text, spec: spec, alts: alts, key: key, steps: steps, solution: sol, words: words, pointWhy: sc.point ? fill(sc.pointWhy, words) : '' };
  }

  /* --------------------------------------------- linked second views */
  /* AD-AS -> the Phillips curves: an AD shift is a movement along SRPC, an
     SRAS shift moves SRPC the other way, an LRAS shift moves LRPC the other
     way. Forex -> the mirror market: demand for one currency is supply of
     the other. Returns { spec, state, line } or null. */
  function linked(graph, shifts, names){
    var G = GR(), sh = shifts || {};
    if(graph === 'adas'){
      var a = { kind: 'adas', do: [] }, e0 = G.eq(a, {}), e1 = G.eq(a, sh) || e0;
      var spec = { kind: 'phillips', do: [], pointLabel: 'B' };
      var st = { shifts: {} };
      if(sh.SRAS) st.shifts.SRPC = -sh.SRAS;
      if(sh.LRAS) st.shifts.LRPC = -sh.LRAS;
      var dY = e1[0] - e0[0], moved = Math.abs(dY) > 1e-9 || Math.abs(e1[1] - e0[1]) > 1e-9;
      if(moved){
        var srpc = G.find(G.curves(spec, st.shifts), 'SRPC'), u = 5 - dY;
        st.point = [M.round(u, 3), M.round(G.y(srpc, u), 3)];
      }
      return { spec: spec, state: st };
    }
    if(graph === 'forex'){
      var n = names || { currency: 'euro', other: 'dollar' };
      var sp = { kind: 'forex', do: [], names: { currency: n.other, other: n.currency } }, s2 = { shifts: {} };
      if(sh.D) s2.shifts.S = sh.D;
      if(sh.S) s2.shifts.D = sh.S;
      // The mirror market gets its own new equilibrium (XR2 and E2), so a
      // shift there reads like the first market's shift.
      if(Object.keys(s2.shifts).some(function(c){ return Math.abs(s2.shifts[c]) > 1e-9; })) s2.eq = G.eq(sp, s2.shifts);
      return { spec: sp, state: s2 };
    }
    return null;
  }

  M.register('graphStudio', {
    GRAPHS: GRAPHS, SHORT: SHORT, VOCAB: VOCAB, startOf: startOf, FREE: FREE, TYPES: TYPES, PRACTICE: PRACTICE, ALONG: ALONG,
    fill: fill, namesFor: namesFor, specOf: specOf, keyResponse: keyResponse, keyPoint: keyPoint,
    outcomeText: outcomeText, outcomeChoice: outcomeChoice, moveChoice: moveChoice, phrase: phrase,
    tasksOf: tasksOf, doOf: doOf, poolOf: poolOf, typesOf: typesOf, generate: generate, linked: linked
  });
})(typeof window !== 'undefined' ? window : globalThis);
