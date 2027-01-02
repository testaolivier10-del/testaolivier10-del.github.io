/* Enzyme Kinetics Lab model: BchMath.enzymeKineticsLab (docs/tools-v2-enzyme-kinetics-lab-brief.md). OWNED BY THIS TOOL ONLY.
   Pure functions, no DOM: the page, the validator (scripts/lib/biochemistry-tool-checks/enzyme-kinetics-lab.mjs) and
   the test run this code. The factors come from BchCalc (mixed); the test
   and the validator hold every rate and apparent constant against it.

   Symbols are those of the Chapter 7 notes: alpha = 1 + [I]/Ki goes with free enzyme (E), alpha' = 1 + [I]/Ki' with ES.
     ENZ, INH, TABS               the enzyme and its inhibitors (measured values: Cyboron and Wuthier 1981, see ENZ)
     at(V, Km, S, I, Ki, Kip)     -> { v, V, Km, a, ap, share: { E, ES, EI, ESI } }   Ki or Kip null = does not bind that form
     form(V, Km, S, a, ap)        -> the same from alpha and alpha' (what the page draws between two settings)
     tab(id, S, I, pref)          -> the same for a tab of the tool
     count(share, n)              -> whole enzymes in each form (largest remainder), always n in all
     data(r), steps(seed), generate(r, type), grade(q, answer)      Test yourself (invented data) */
(function(G){
  'use strict';
  var M = G.BchMath, C = G.BchCalc;
  if(!M || !C) return;
  function ev(fn, args, pick){ return C.evaluate(pick ? { fn: fn, args: args, pick: pick } : { fn: fn, args: args }); }

  /* Alkaline phosphatase of chicken growth cartilage with p-nitrophenyl phosphate, pH 10.3, 37 degrees C.
     Cyboron GW, Wuthier RE. J Biol Chem 1981;256:7262-7268: Vmax 220 umol/min/mg, Km 0.7 mM; phosphate competitive,
     Ki 1.88 mM; levamisole uncompetitive, Ki' 0.32 mM. L-phenylalanine is mixed, but only one of its two constants is
     given (Ki' 15.8 mM), so the mixed tab uses an invented inhibitor whose preference the student picks. */
  var ENZ = { V: 220, Km: 0.7, Smax: 6, S0: 1.5 };
  var PREF = { e: { Ki: 1, Kip: 4 }, both: { Ki: 2, Kip: 2 }, es: { Ki: 4, Kip: 1 } };
  var TABS = {
    none: { id: 'none', name: 'No inhibitor', kind: null, Ki: null, Kip: null, Imax: 0, step: 1, I0: 0 },
    comp: { id: 'comp', name: 'Competitive', kind: 'competitive', inh: 'phosphate', Ki: 1.88, Kip: null, Imax: 6, step: 0.1, I0: 3 },
    unc: { id: 'unc', name: 'Uncompetitive', kind: 'uncompetitive', inh: 'levamisole', Ki: null, Kip: 0.32, Imax: 0.8, step: 0.02, I0: 0.32 },
    mix: { id: 'mix', name: 'Mixed', kind: 'mixed', inh: 'inhibitor', Ki: 1, Kip: 4, Imax: 4, step: 0.1, I0: 2 }
  };
  function at(V, Km, S, I, Ki, Kip){
    var on = I > 0 && (Ki != null || Kip != null), g = function(k){ return ev('mixed', [V, Km, S, I, Ki, Kip], k); };
    return on ? form(V, Km, S, g('alpha'), g('alphaPrime')) : form(V, Km, S, 1, 1);
  }
  // the same from alpha and alpha': the apparent constants, the rate and the share of enzyme in each form
  function form(V, Km, S, a, ap){
    var D = a * Km + ap * S;
    return { v: V * S / D, V: V / ap, Km: Km * a / ap, a: a, ap: ap, share: { E: Km / D, ES: S / D, EI: (a - 1) * Km / D, ESI: (ap - 1) * S / D } };
  }
  function tab(id, S, I, pref){ var t = TABS[id], k = id === 'mix' ? PREF[pref || 'e'] : t; return at(ENZ.V, ENZ.Km, S, I, k.Ki, k.Kip); }
  var FORMS = ['E', 'ES', 'EI', 'ESI'];
  function count(share, n){
    var o = {}, left = n, r = FORMS.map(function(f){ var x = share[f] * n, w = Math.floor(x + 1e-9); o[f] = w; left -= w; return { f: f, d: x - w }; });
    r.sort(function(a, b){ return b.d - a.d; });
    for(var i = 0; i < left; i++) o[r[i].f]++;
    return o;
  }

  /* ---- words */
  // three significant figures, no exponent: 220, 73.3, 0.35
  function n3(x){ return x === 0 ? '0' : String(+(+x).toPrecision(3)); }
  function n2(x){ return x === 0 ? '0' : String(+(+x).toPrecision(2)); }
  function V_(a){ return '<i>V</i><sub>max</sub>' + (a || ''); }
  function K_(a){ return '<i>K</i><sub>m</sub>' + (a || ''); }
  var KI = '<i>K</i><sub>i</sub>', KIP = '<i>K</i><sub>i</sub>′', V0 = '<i>v</i><sub>0</sub>';

  /* ---- problems: invented data, chosen so that every constant can be read or worked out cleanly */
  var KINDS = {
    competitive: 'Competitive', uncompetitive: 'Uncompetitive', noncompetitive: 'Noncompetitive', mixed: 'Mixed, not noncompetitive'
  };
  var TYPES = [
    { value: 'read', label: 'Read Vmax and Km' },
    { value: 'app', label: 'Read the apparent constants' },
    { value: 'kind', label: 'Name the inhibitor' },
    { value: 'factor', label: 'Work out α and α′' },
    { value: 'ki', label: 'Find Ki or Ki′' },
    { value: 'rate', label: 'Predict a rate' },
    { value: 'more', label: 'Add more substrate' }
  ];
  var STEP = ['read', 'app', 'kind', 'factor', 'ki'];
  var FACT = {
    competitive: [[1.5, 1], [2, 1], [2.5, 1], [3, 1], [4, 1]],
    uncompetitive: [[1, 1.5], [1, 2], [1, 2.5], [1, 3]],
    noncompetitive: [[1.5, 1.5], [2, 2], [2.5, 2.5], [3, 3], [4, 4]],
    mixed: [[3, 1.5], [3, 2], [4, 2], [5, 2], [4, 1.5], [5, 2.5], [1.5, 3], [2, 4], [2, 3]]
  };
  function neat(x, s){ return Math.abs(x / s - Math.round(x / s)) < 1e-9; }
  function data(r, kind){
    kind = kind || r.pick(['competitive', 'uncompetitive', 'mixed', 'noncompetitive', 'competitive', 'uncompetitive', 'mixed']);
    var d, guard = 0;
    do {
      var f = r.pick(FACT[kind]), V = r.pick([60, 80, 90, 100, 120, 150, 160, 180, 200, 240]), Km = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]), I = r.pick([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30]);
      d = { kind: kind, V: V, Km: Km, a: f[0], ap: f[1], I: I, Va: V / f[1], Ka: Km * f[0] / f[1], Ki: f[0] > 1 ? I / (f[0] - 1) : null, Kip: f[1] > 1 ? I / (f[1] - 1) : null };
      var hi = Math.max(Km, d.Ka), lo = Math.min(Km, d.Ka);
      d.X = [20, 30, 40, 50, 60, 80, 100].filter(function(x){ return x >= 6 * hi; })[0];
      d.Y = [75, 100, 125, 150, 200, 250, 300].filter(function(y){ return y >= 1.15 * V; })[0];
      d.ok = d.X && lo >= d.X * 0.05 && neat(d.Va, 5) && neat(d.Ka, 0.5) && (d.Ki == null || neat(d.Ki, 0.5)) && (d.Kip == null || neat(d.Kip, 0.5)) && Math.max(d.Ki || 0, d.Kip || 0) <= 40;
    } while(!d.ok && guard++ < 6000);
    if(!d.ok) throw new Error('enzymeKineticsLab: no data for ' + kind);
    d.S = r.pick([0.5, 1, 1.5, 2, 3, 4]) * Km;
    return d;
  }
  var U = ' μM/min', C_ = ' μM';
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function binds(k){ return k === 'competitive' ? 'free enzyme only' : k === 'uncompetitive' ? 'ES only' : k === 'noncompetitive' ? 'free enzyme and ES equally well' : 'free enzyme and ES, one better than the other'; }
  function told(d){ return 'Without inhibitor: ' + V_() + ' ' + n3(d.V) + U + ', ' + K_() + ' ' + n3(d.Km) + C_ + '. With it: ' + n3(d.Va) + U + ' and ' + n3(d.Ka) + C_ + '.'; }
  function dirs(d){ return [d.Va < d.V ? 'down' : 'the same', d.Ka > d.Km ? 'up' : d.Ka < d.Km ? 'down' : 'the same']; }
  function ask(type, d, r){
    var q = { type: type, d: d, topic: type === 'read' ? 'michaelis-menten' : 'reversible-inhibition', practice: { read: '5', app: '5', kind: '5', factor: '4', ki: '4', rate: '4', more: '6' }[type] }, w = dirs(d), a = d.a, ap = d.ap;
    if(type === 'read' || type === 'app'){
      var V = type === 'read' ? d.V : d.Va, Km = type === 'read' ? d.Km : d.Ka, ax = type === 'read' ? '' : 'apparent ';
      q.key = [V, Km]; q.tol = [0.04 * V, 0.1 * Km]; q.cells = [cap(ax + V_()), cap(ax + K_())]; q.say = [cap(ax + 'V max'), cap(ax + 'K m')]; q.units = ['μM/min', 'μM'];
      q.text = type === 'read' ? 'An enzyme, no inhibitor. Read ' + V_() + ' and ' + K_() + ' from the curve.' : 'Now with ' + n3(d.I) + C_ + ' inhibitor (red). Read the apparent ' + V_() + ' and ' + K_() + '.';
      q.todo = 'Drag the point to read any spot on the curve. The dashed line is where the rate levels off.';
      q.hints = ['The dashed line is ' + V_() + '. The curve only gets close to it.', 'Halve that rate. Drag the point to ' + n3(V / 2) + U + ' and read its substrate concentration.'];
      q.solution = ['<b>' + cap(ax) + V_() + ':</b> the curve levels off at ' + n3(V) + U + '.', '<b>Half of it:</b> ' + n3(V / 2) + U + '.', '<b>' + cap(ax) + K_() + ':</b> the curve reaches that rate at ' + n3(Km) + C_ + '.'];
    } else if(type === 'kind'){
      q.text = 'What kind of inhibitor is this?'; q.todo = told(d);
      var W = {
        competitive: 'A competitive inhibitor leaves ' + V_() + ' the same and raises ' + K_() + '. Here ' + V_() + ' is ' + w[0] + ' and ' + K_() + ' is ' + w[1] + '.',
        uncompetitive: 'An uncompetitive inhibitor lowers both by the same factor. Here ' + V_() + ' is ' + (d.Va < d.V ? 'divided by ' + n3(ap) : 'the same') + ' and ' + K_() + ' is ' + (d.Ka === d.Km ? 'the same' : d.Ka < d.Km ? 'divided by ' + n3(d.Km / d.Ka) : 'up') + '.',
        noncompetitive: 'A noncompetitive inhibitor leaves ' + K_() + ' the same. Here ' + K_() + ' is ' + w[1] + '.',
        mixed: d.kind === 'noncompetitive' ? K_() + ' has not moved, so it binds E and ES equally well. That special case has its own name.' : 'Such an inhibitor lowers ' + V_() + ' and moves ' + K_() + ' by another factor. Here ' + (d.kind === 'competitive' ? V_() + ' is the same, so nothing binds ES.' : 'both fall by the same factor, so nothing binds free enzyme.')
      };
      q.options = M.shuffle(r, Object.keys(KINDS).map(function(k){ return { id: k, t: KINDS[k], ok: k === d.kind, why: k === d.kind ? '' : W[k] }; }));
      q.hints = ['Compare ' + V_() + ' first. Only an inhibitor that binds ES can change it.', 'Then compare ' + K_() + '. Did it stay, rise, or fall by the same factor as ' + V_() + '?'];
      q.solution = ['<b>' + V_() + ' is ' + w[0] + '</b>, so the inhibitor ' + (ap > 1 ? 'binds ES.' : 'does not bind ES.'), '<b>' + K_() + ' is ' + w[1] + '</b>' + (d.kind === 'uncompetitive' ? ', by the same factor as ' + V_() + ', so it does not bind free enzyme.' : d.kind === 'competitive' ? ', so it binds free enzyme.' : d.kind === 'noncompetitive' ? ', so it binds free enzyme just as well.' : ', and not by the same factor as ' + V_() + ', so it also binds free enzyme, ' + (a > ap ? 'and better than ES.' : 'but less well than ES.')), '<b>So it is ' + d.kind + '.</b> It binds ' + binds(d.kind) + '.'];
    } else if(type === 'factor'){
      q.key = [a, ap]; q.tol = [0.04 * a, 0.04 * ap]; q.cells = ['α (free enzyme)', 'α′ (ES)']; q.say = ['alpha, for free enzyme', 'alpha prime, for E S']; q.units = ['', ''];
      q.text = 'Work out α and α′.'; q.todo = told(d) + ' A factor of 1 means that the inhibitor does not bind that form.';
      q.hints = ['Start with α′. The apparent ' + V_() + ' is ' + V_() + '/α′.', 'The apparent ' + K_() + ' is α' + K_() + '/α′, so α = α′ × ' + n3(d.Ka) + ' / ' + n3(d.Km) + '.'];
      q.solution = ['<b>α′</b> = ' + n3(d.V) + ' / ' + n3(d.Va) + ' = ' + n3(ap) + '.', '<b>α</b> = α′ × (apparent ' + K_() + ')/' + K_() + ' = ' + n3(ap) + ' × ' + n3(d.Ka) + ' / ' + n3(d.Km) + ' = ' + n3(a) + '.', '<b>Read them:</b> ' + (a > 1 && ap > 1 ? 'both are above 1, so it binds E and ES.' : a > 1 ? 'only α is above 1, so it binds free enzyme only.' : 'only α′ is above 1, so it binds ES only.')];
    } else if(type === 'ki'){
      var L = [];
      if(a > 1) L.push([KI, 'K i', 'α', a, d.Ki]);
      if(ap > 1) L.push([KIP, 'K i prime', 'α′', ap, d.Kip]);
      q.key = L.map(function(x){ return x[4]; }); q.tol = q.key.map(function(x){ return 0.03 * x; }); q.cells = L.map(function(x){ return x[0]; }); q.say = L.map(function(x){ return x[1]; }); q.units = L.map(function(){ return 'μM'; }); q.fac = L.map(function(x){ return x[3]; });
      q.text = 'With ' + n3(d.I) + C_ + ' inhibitor, ' + L.map(function(x){ return x[2] + ' = ' + n3(x[3]); }).join(' and ') + '. Find ' + L.map(function(x){ return x[0]; }).join(' and ') + '.'; q.todo = '';
      q.hints = [L[0][2] + ' = 1 + [I]/' + L[0][0] + '.', 'Take the 1 away first: [I]/' + L[0][0] + ' = ' + n3(L[0][3] - 1) + '.'];
      q.solution = L.map(function(x){ return '<b>' + x[0] + ':</b> ' + n3(x[3]) + ' = 1 + ' + n3(d.I) + '/' + x[0] + ', so ' + x[0] + ' = ' + n3(d.I) + ' / ' + n3(x[3] - 1) + ' = ' + n3(x[4]) + C_ + '.'; }).concat('<b>Read it:</b> at [I] = ' + L[0][0] + ' the factor is 2. A small constant means a tight grip.');
    } else if(type === 'rate'){
      var m = at(d.V, d.Km, d.S, d.I, d.Ki, d.Kip), den = a * d.Km + ap * d.S;
      q.key = [m.v]; q.tol = [0.015 * m.v]; q.cells = [V0]; q.say = ['v zero']; q.units = ['μM/min'];
      q.text = 'What is the rate at ' + n3(d.S) + C_ + ' substrate with this inhibitor?';
      q.todo = V_() + ' ' + n3(d.V) + U + ', ' + K_() + ' ' + n3(d.Km) + C_ + ', α = ' + n3(a) + ', α′ = ' + n3(ap) + '. Give three digits.';
      q.hints = [V0 + ' = ' + V_() + '[S] / (α' + K_() + ' + α′[S]).', 'The bottom is ' + n3(a) + ' × ' + n3(d.Km) + ' + ' + n3(ap) + ' × ' + n3(d.S) + ' = ' + n3(den) + '.'];
      q.solution = ['<b>Top:</b> ' + n3(d.V) + ' × ' + n3(d.S) + ' = ' + String(+(d.V * d.S).toFixed(3)) + '.', '<b>Bottom:</b> ' + n3(a) + ' × ' + n3(d.Km) + ' + ' + n3(ap) + ' × ' + n3(d.S) + ' = ' + String(+den.toFixed(3)) + '.', '<b>' + V0 + '</b> = ' + n3(m.v) + U + '. Without inhibitor it would be ' + n3(ev('mm', [d.V, d.Km, d.S])) + U + '.'];
    } else {
      var right = ap === 1 ? 'full' : a === ap ? 'same' : a > ap ? 'part' : 'worse', lo = n2(100 / a), hi = n2(100 / ap);
      q.right = right;
      q.text = 'You keep the inhibitor and add far more substrate. How does the rate compare with the rate without inhibitor?';
      q.todo = 'α = ' + n3(a) + ' and α′ = ' + n3(ap) + '.';
      var Y = {
        full: 'For that, nothing may bind ES. Here α′ is ' + n3(ap) + ', so ' + V_() + ' is lower.',
        part: a > ap ? '' : 'It could catch up only if the inhibitor preferred free enzyme. Here α is ' + (a === ap ? 'equal to α′.' : 'smaller than α′.'),
        same: 'The share stays the same only when α and α′ are equal.',
        worse: 'That needs an inhibitor that prefers ES, with α′ larger than α.'
      };
      if(right === 'full') Y.part = 'α′ is 1, so nothing holds ES. Enough substrate wins every site back.';
      q.options = M.shuffle(r, [['full', 'It catches up completely'], ['part', 'It catches up, but only partly'], ['same', 'It stays at the same percentage'], ['worse', 'It falls further behind']].map(function(o){ return { id: o[0], t: o[1], ok: o[0] === right, why: o[0] === right ? '' : Y[o[0]] }; }));
      q.hints = ['With very little substrate, α' + K_() + ' rules the bottom of the equation. The rate is divided by α.', 'With very much substrate, α′[S] rules it. The rate is divided by α′.'];
      q.solution = ['<b>Little substrate:</b> nearly all enzyme is free. The rate is divided by α, so ' + lo + '% is left.', '<b>Very much substrate:</b> nearly all enzyme is ES. The rate is divided by α′, so ' + hi + '% is left.', '<b>So</b> ' + { full: 'it catches up completely. ' + V_() + ' has not changed.', part: 'it catches up from ' + lo + '% to ' + hi + '%, never to 100%.', same: 'more substrate changes nothing: ' + hi + '% is left at any [S].', worse: 'it falls from ' + lo + '% to ' + hi + '%. More substrate makes more ES for the inhibitor to hold.' }[right]];
    }
    return q;
  }
  function generate(r, type){ return ask(type, data(r), r); }
  // one inhibitor from curve to constant: five questions on the same data
  function steps(seed){ var r = M.rng(seed), d = data(r); return STEP.map(function(t){ return ask(t, d, r); }); }

  /* ---- grading */
  function near(x, a, t){ return Math.abs(x - a) <= t + 1e-9; }
  function is(x, a){ return near(x, a, 0.02 * Math.abs(a)); }
  function slip(q, i, x){
    var d = q.d, a = d.a, ap = d.ap, V = q.key[0], K = q.key[1];
    if(q.type === 'read' || q.type === 'app'){
      if(i === 0){
        if(is(x, V / 2)) return 'That is half of it. The curve levels off at the dashed line.';
        if(q.type === 'app' && is(x, d.V)) return 'That is the blue curve. Read the red one.';
        if(is(x, d.Y)) return 'That is the top of the axis. Look where the curve levels off.';
        return 'Read the height of the dashed line.';
      }
      if(q.type === 'app' && is(x, d.Km)) return 'That is ' + K_() + ' of the blue curve. Read the red one.';
      if(is(x, V / 2)) return 'That is a rate, half of ' + V_() + '. Go across to the curve and read down.';
      if(is(x, d.X / 2)) return 'Halve the rate, not the concentration.';
      if(is(x, d.X) || is(x, V)) return K_() + ' is a substrate concentration, at half of ' + V_() + '.';
      return 'Find half of ' + V_() + ' on the curve, then read the substrate concentration below it.';
    }
    if(q.type === 'factor'){
      if(i === 1){
        if(ap > 1 && is(x, 1 / ap)) return 'Upside down. Divide the ' + V_() + ' without inhibitor by the one with it.';
        if(a !== ap && is(x, a)) return 'That is α. α′ goes with ES and is the only one that changes ' + V_() + '.';
        if(near(x, 0, 1e-9) && ap === 1) return V_() + ' has not changed, so α′ is 1, not 0.';
        return 'α′ = ' + V_() + ' divided by the apparent ' + V_() + '.';
      }
      if(a !== d.Ka / d.Km && is(x, d.Ka / d.Km)) return 'That is α/α′. The apparent ' + K_() + ' is α' + K_() + '/α′, so multiply by α′.';
      if(a !== ap && is(x, ap)) return 'That is α′. α goes with free enzyme.';
      if(a > 1 && is(x, 1 / a)) return 'Upside down. Put the apparent ' + K_() + ' on top.';
      if(near(x, 0, 1e-9) && a === 1) return 'Without binding the factor is 1, not 0.';
      return 'α = α′ × apparent ' + K_() + ' / ' + K_() + '.';
    }
    if(q.type === 'ki'){
      var f = q.fac[i];
      if(is(x, d.I / f)) return 'Do not forget the 1. Take it away before you divide.';
      if(is(x, d.I * (f - 1)) || is(x, (f - 1) / d.I)) return 'Turn it around: the constant is [I] divided by (the factor − 1).';
      if(q.key.length > 1 && is(x, q.key[1 - i])) return 'That is the other constant. ' + KI + ' goes with α, ' + KIP + ' with α′.';
      return 'The constant is [I] divided by (' + n3(f) + ' − 1).';
    }
    var top = d.V * d.S;
    if(is(x, top / (d.Km + d.S))) return 'That is the rate without inhibitor. Put α and α′ in.';
    if(is(x, top / (ap * d.Km + a * d.S))) return 'You swapped them. α goes with ' + K_() + ', α′ with [S].';
    if(is(x, top / (a * d.Km + d.S))) return 'α′ is missing. It multiplies [S].';
    if(is(x, top / (d.Km + ap * d.S))) return 'α is missing. It multiplies ' + K_() + '.';
    return V0 + ' = ' + n3(d.V) + ' × ' + n3(d.S) + ' / (' + n3(a) + ' × ' + n3(d.Km) + ' + ' + n3(ap) + ' × ' + n3(d.S) + ').';
  }
  /* answer: a list of numbers (null = empty), or the id of an option */
  function grade(q, x){
    if(q.options){
      var o = q.options.filter(function(y){ return y.id === x; })[0];
      return !o ? { ok: false, blank: true, why: ['Pick one.'] } : { ok: o.ok, why: o.ok ? [] : [o.why] };
    }
    if(x.some(function(y){ return y == null; })) return { ok: false, blank: true, why: [q.key.length > 1 ? 'Fill in both boxes with a number.' : 'Type a number.'] };
    var cells = x.map(function(y, i){ return near(y, q.key[i], q.tol[i]); }), why = [];
    cells.forEach(function(c, i){ if(!c) why.push((q.key.length > 1 ? '<b>' + q.cells[i] + ':</b> ' : '') + slip(q, i, x[i])); });
    return { ok: !why.length, cells: cells, why: why };
  }
  M.register('enzymeKineticsLab', { ENZ: ENZ, PREF: PREF, TABS: TABS, FORMS: FORMS, form: form, TYPES: TYPES, STEP: STEP, KINDS: KINDS, at: at, tab: tab, count: count, n3: n3, n2: n2, data: data, generate: generate, steps: steps, grade: grade });
})(typeof window !== 'undefined' ? window : globalThis);
