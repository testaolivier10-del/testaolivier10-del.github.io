/* Limiting Reactant Lab: the model and the problems (GchMath.limitingReactantLab). Pure functions, no DOM.
   docs/tools-v2-limiting-reactant-lab-brief.md. OWNED BY THIS TOOL ONLY.

   A reaction is { id, r: [[coefficient, formula], ...two], p: [[coefficient, formula], ...] }. With n1 and n2 put in, the whole
   equation runs min(n1 / c1, n2 / c2) times ("runs"). Everything else follows: used = c x runs, left = n - used, made = c x runs.
   Molar masses come from GchCalc.molarMass (the course's own table), rounded to 0.01 g/mol as the notes print them. */
(function(G){
  'use strict';
  var M = G.GchMath, EPS = 1e-9;
  function C(){ return M.Calc(); }

  /* ---- names, and where each atom sits in a drawn molecule (x, y in units of about one atom's radius) */
  var NAMES = { H2: 'hydrogen', O2: 'oxygen', N2: 'nitrogen', Cl2: 'chlorine', Br2: 'bromine', I2: 'iodine', H2O: 'water', NH3: 'ammonia', CH4: 'methane', CO2: 'carbon dioxide', CO: 'carbon monoxide',
    CH3OH: 'methanol', HCl: 'hydrogen chloride', NO: 'nitrogen monoxide', NO2: 'nitrogen dioxide', C2H4: 'ethylene', C2H6: 'ethane', C3H8: 'propane', SO2: 'sulfur dioxide', SO3: 'sulfur trioxide', H2S: 'hydrogen sulfide', CS2: 'carbon disulfide',
    Al: 'aluminum', AlBr3: 'aluminum bromide', AlCl3: 'aluminum chloride', P4: 'phosphorus', PCl3: 'phosphorus trichloride', Na: 'sodium', NaCl: 'sodium chloride', Mg: 'magnesium', MgO: 'magnesium oxide', Fe: 'iron', Fe2O3: 'iron(III) oxide', Al2O3: 'aluminum oxide',
    Zn: 'zinc', S: 'sulfur', ZnS: 'zinc sulfide', Sn: 'tin', SnI4: 'tin(IV) iodide', Mg3N2: 'magnesium nitride', TiCl4: 'titanium(IV) chloride', Ti: 'titanium', MgCl2: 'magnesium chloride', ZnO: 'zinc oxide', Li: 'lithium', Li3N: 'lithium nitride', Ca: 'calcium', CaO: 'calcium oxide', Cr2O3: 'chromium(III) oxide', Cr: 'chromium', K: 'potassium', KBr: 'potassium bromide' };
  var SHAPE = {
    H2: [['H', -0.55, 0], ['H', 0.55, 0]], O2: [['O', -0.72, 0], ['O', 0.72, 0]], N2: [['N', -0.7, 0], ['N', 0.7, 0]], Cl2: [['Cl', -0.95, 0], ['Cl', 0.95, 0]],
    H2O: [['O', 0, -0.2], ['H', -0.95, 0.5], ['H', 0.95, 0.5]], NH3: [['N', 0, -0.15], ['H', -1, 0.4], ['H', 1, 0.4], ['H', 0, 0.95]], CH4: [['C', 0, 0], ['H', -0.85, -0.75], ['H', 0.85, -0.75], ['H', -0.85, 0.75], ['H', 0.85, 0.75]],
    CO2: [['C', 0, 0], ['O', -1.25, 0], ['O', 1.25, 0]], CO: [['C', -0.7, 0], ['O', 0.7, 0]], CH3OH: [['C', -0.75, 0], ['O', 0.75, -0.1], ['H', -1.3, -0.9], ['H', -1.75, 0.35], ['H', -0.8, 1.05], ['H', 1.45, 0.65]],
    HCl: [['Cl', 0.3, 0], ['H', -0.95, 0]], NO: [['N', -0.7, 0], ['O', 0.7, 0]], NO2: [['N', 0, -0.3], ['O', -1.15, 0.35], ['O', 1.15, 0.35]], C2H4: [['C', -0.72, 0], ['C', 0.72, 0], ['H', -1.35, -0.9], ['H', -1.35, 0.9], ['H', 1.35, -0.9], ['H', 1.35, 0.9]],
    C2H6: [['C', -0.75, 0], ['C', 0.75, 0], ['H', -1.2, -0.95], ['H', -1.75, 0.1], ['H', -1.1, 0.98], ['H', 1.2, -0.95], ['H', 1.75, 0.1], ['H', 1.1, 0.98]], SO2: [['S', 0, -0.3], ['O', -1.25, 0.4], ['O', 1.25, 0.4]], SO3: [['S', 0, 0], ['O', 0, -1.25], ['O', -1.1, 0.65], ['O', 1.1, 0.65]],
    H2S: [['S', 0, -0.15], ['H', -0.95, 0.65], ['H', 0.95, 0.65]], CS2: [['C', 0, 0], ['S', -1.4, 0], ['S', 1.4, 0]]
  };
  // drawn: every molecule has a SHAPE. The first four are the ones in Explore.
  var RX = [
    { id: 'water', name: 'Water', r: [[2, 'H2'], [1, 'O2']], p: [[2, 'H2O']] },
    { id: 'hcl', name: 'Hydrogen chloride', r: [[1, 'H2'], [1, 'Cl2']], p: [[2, 'HCl']] },
    { id: 'methane', name: 'Burning methane', r: [[1, 'CH4'], [2, 'O2']], p: [[1, 'CO2'], [2, 'H2O']] },
    { id: 'ammonia', name: 'Ammonia', r: [[1, 'N2'], [3, 'H2']], p: [[2, 'NH3']] },
    { id: 'methanol', r: [[1, 'CO'], [2, 'H2']], p: [[1, 'CH3OH']] }, { id: 'co', r: [[2, 'CO'], [1, 'O2']], p: [[2, 'CO2']] }, { id: 'no', r: [[2, 'NO'], [1, 'O2']], p: [[2, 'NO2']] },
    { id: 'ethylene', r: [[1, 'C2H4'], [3, 'O2']], p: [[2, 'CO2'], [2, 'H2O']] }, { id: 'ethane', r: [[1, 'C2H4'], [1, 'H2']], p: [[1, 'C2H6']] }, { id: 'so3', r: [[2, 'SO2'], [1, 'O2']], p: [[2, 'SO3']] },
    { id: 'h2s', r: [[2, 'H2S'], [3, 'O2']], p: [[2, 'SO2'], [2, 'H2O']] }, { id: 'cs2', r: [[1, 'CS2'], [3, 'O2']], p: [[1, 'CO2'], [2, 'SO2']] }, { id: 'nh3no', r: [[4, 'NH3'], [5, 'O2']], p: [[4, 'NO'], [6, 'H2O']], heavy: true },
    { id: 'propane', r: [[1, 'C3H8'], [5, 'O2']], p: [[3, 'CO2'], [4, 'H2O']], text: true },
    { id: 'albr3', r: [[2, 'Al'], [3, 'Br2']], p: [[2, 'AlBr3']], text: true }, { id: 'alcl3', r: [[2, 'Al'], [3, 'Cl2']], p: [[2, 'AlCl3']], text: true }, { id: 'pcl3', r: [[1, 'P4'], [6, 'Cl2']], p: [[4, 'PCl3']], text: true }, { id: 'nacl', r: [[2, 'Na'], [1, 'Cl2']], p: [[2, 'NaCl']], text: true },
    { id: 'mgo', r: [[2, 'Mg'], [1, 'O2']], p: [[2, 'MgO']], text: true }, { id: 'rust', r: [[4, 'Fe'], [3, 'O2']], p: [[2, 'Fe2O3']], text: true }, { id: 'thermite', r: [[1, 'Fe2O3'], [2, 'Al']], p: [[2, 'Fe'], [1, 'Al2O3']], text: true }, { id: 'furnace', r: [[1, 'Fe2O3'], [3, 'CO']], p: [[2, 'Fe'], [3, 'CO2']], text: true },
    { id: 'zns', r: [[1, 'Zn'], [1, 'S']], p: [[1, 'ZnS']], text: true }, { id: 'sni4', r: [[1, 'Sn'], [2, 'I2']], p: [[1, 'SnI4']], text: true }, { id: 'mg3n2', r: [[3, 'Mg'], [1, 'N2']], p: [[1, 'Mg3N2']], text: true }, { id: 'ti', r: [[1, 'TiCl4'], [2, 'Mg']], p: [[1, 'Ti'], [2, 'MgCl2']], text: true },
    { id: 'roast', r: [[2, 'ZnS'], [3, 'O2']], p: [[2, 'ZnO'], [2, 'SO2']], text: true }, { id: 'li3n', r: [[6, 'Li'], [1, 'N2']], p: [[2, 'Li3N']], text: true }, { id: 'cao', r: [[2, 'Ca'], [1, 'O2']], p: [[2, 'CaO']], text: true }, { id: 'cr', r: [[1, 'Cr2O3'], [2, 'Al']], p: [[2, 'Cr'], [1, 'Al2O3']], text: true }, { id: 'kbr', r: [[2, 'K'], [1, 'Br2']], p: [[2, 'KBr']], text: true }
  ];
  var DRAWN = RX.filter(function(x){ return !x.text && !x.heavy; }), EXPLORE = RX.slice(0, 4);
  function rx(id){ return RX.filter(function(x){ return x.id === id; })[0]; }
  function name(f){ return NAMES[f]; }
  function mm(f){ return M.round(C().molarMass(f), 2); }
  function html(f){ return f.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>'); }
  function side(L){ return L.map(function(q){ return (q[0] > 1 ? q[0] + '\u00a0' : '') + html(q[1]); }).join(' + '); }
  function eq(x){ return side(x.r) + ' → ' + side(x.p); }

  /* n1, n2 in moles or in molecules. lim: 0, 1, or -1 when both run out together. */
  function run(x, n1, n2){
    var c = [x.r[0][0], x.r[1][0]], n = [n1, n2], s = [n1 / c[0], n2 / c[1]], k = Math.min(s[0], s[1]), tie = Math.abs(s[0] - s[1]) <= 1e-9 * Math.max(1, k);
    return { runs: k, sets: s, lim: tie ? -1 : s[0] < s[1] ? 0 : 1, used: [c[0] * k, c[1] * k], left: n.map(function(v, i){ var l = v - c[i] * k; return Math.abs(l) < 1e-9 ? 0 : l; }), made: x.p.map(function(p){ return p[0] * k; }) };
  }
  /* The same for whole molecules: a run needs all its molecules, so runs is a whole number and lim is the reactant that stops it. */
  function box(x, a, b){
    var c = [x.r[0][0], x.r[1][0]], f = [Math.floor(a / c[0]), Math.floor(b / c[1])], k = Math.min(f[0], f[1]), left = [a - k * c[0], b - k * c[1]], out = [left[0] < c[0], left[1] < c[1]];
    return { runs: k, sets: f, left: left, made: x.p.map(function(p){ return p[0] * k; }), lim: !left[0] && !left[1] ? -1 : out[0] && out[1] ? (a / c[0] <= b / c[1] ? 0 : 1) : out[0] ? 0 : 1, both: !left[0] && !left[1] };
  }
  function pl(n, one, many){ return n + ' ' + (n === 1 ? one : many || one + 's'); }
  /* THE CAUSE LINE */
  function chain(x, a, b){
    var q = box(x, a, b), N = [name(x.r[0][1]), name(x.r[1][1])];
    if(!a || !b) return [{ t: !a && !b ? 'Nothing in the box yet' : 'Only ' + N[a ? 0 : 1] + ' in the box', role: a ? 'a' : b ? 'b' : 'off' }, { t: 'no reaction', role: 'off' }];
    var o = [{ t: cap(N[0]) + ' is enough for ' + pl(q.sets[0], 'run'), role: 'a' }, { t: N[1] + ' for ' + q.sets[1], role: 'b', join: '+' }];
    o.push(!q.runs ? { t: 'not enough for one run', role: 'off' } : q.both ? { t: 'both run out together', role: 'lim' } : { t: N[q.lim] + ' stops it after ' + pl(q.runs, 'run'), role: 'lim' });
    return o;
  }
  /* Tab 2: each drawn molecule stands for 1 mol, so the balances read n x M. */
  function chainG(x, a, b){
    var q = box(x, a, b), N = [name(x.r[0][1]), name(x.r[1][1])], w = [a * mm(x.r[0][1]), b * mm(x.r[1][1])]; if(!a || !b || !q.runs) return chain(x, a, b);
    var o = [{ t: cap(N[0]) + ', ' + p3(w[0]) + ' g: ' + pl(q.sets[0], 'run'), role: 'a' }, { t: N[1] + ', ' + p3(w[1]) + ' g: ' + q.sets[1], role: 'b', join: '+' }];
    o.push(q.both ? { t: 'both run out together', role: 'lim' } : { t: (w[q.lim] > w[1 - q.lim] ? 'the heavier ' : '') + N[q.lim] + ' stops it', role: 'lim' });
    return o;
  }
  /* Tab 3: the first reactant stays as it is, the second is added. */
  function chainAdd(x, a, b){
    var c = [x.r[0][0], x.r[1][0]], N = [name(x.r[0][1]), name(x.r[1][1])], P = name(x.p[0][1]), s = [a / c[0], b / c[1]]; if(!a || !b) return chain(x, a, b);
    if(s[1] < s[0]) return [{ t: cap(N[1]) + ' runs out first', role: 'b' }, { t: 'more ' + N[1] + ' makes more ' + P, role: 'p' }];
    if(s[1] === s[0]) return [{ t: 'Both run out together', role: 'lim' }, { t: 'this is the bend', role: 'p' }];
    return [{ t: 'The ' + N[0] + ' is gone', role: 'a' }, { t: 'more ' + N[1] + ' makes no more ' + P, role: 'off' }];
  }
  function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function p3(v){ return M.minus(Math.abs(v) >= 1000 ? String(Math.round(v)) : Number(v).toPrecision(3)); } // three figures, zeros kept: 67.0
  function mol(v){ return p3(v) + ' mol'; }
  function g(v){ return p3(v) + ' g'; }

  /* ================================================================ Test yourself */
  var TYPES = [{ value: 'after', label: 'Predict the box' }, { value: 'first', label: 'Which runs out first?' }, { value: 'make', label: 'How much forms?' }, { value: 'left', label: 'How much is left?' }, { value: 'graph', label: 'Read the graph' }, { value: 'mix', label: 'Set up the box' }];
  function base(type, x, o){ o.type = type; o.rx = x.id; o.topic = 'limiting-reactants'; return o; }
  function list(L){ return L.length < 2 ? L[0] || 'nothing' : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
  function say(x, made, left){ var L = []; x.p.forEach(function(p, i){ if(made[i]) L.push(made[i] + '\u00a0' + html(p[1])); }); x.r.forEach(function(p, i){ if(left[i]) L.push(left[i] + '\u00a0' + html(p[1])); }); return list(L); }
  function code(made, left){ return made.join('.') + '/' + left.join('.'); }
  function counts(r, x, o){ // a box worth asking about
    o = o || {}; for(var i = 0; i < 400; i++){ var c = [x.r[0][0], x.r[1][0]], a = r.int(c[0], Math.min(9, c[0] * 6)), b = r.int(c[1], Math.min(9, c[1] * 6)), q = box(x, a, b); if(q.runs < 1 || q.runs > 4) continue; if(!o.tie && q.both) continue; if(o.clean && !(q.left[0] === 0 || q.left[1] === 0)) continue; return [a, b]; } return [2 * x.r[0][0], x.r[1][0]];
  }
  // moles that make a clear, awkward problem: never within 12% of the exact ratio
  function moles(r, trap){
    for(var i = 0; i < 600; i++){ var x = r.pick(RX), m = [mm(x.r[0][1]), mm(x.r[1][1])], k = r.between(0.03, 0.4, 3), f = r() < 0.5 ? 0 : 1, over = r.between(1.15, 2.6, 2), n = [x.r[0][0] * k, x.r[1][0] * k]; n[1 - f] *= over; var gr = [M.sig(n[0] * m[0], 3), M.sig(n[1] * m[1], 3)]; if(gr[0] > 250 || gr[1] > 250 || gr[0] < 0.2 || gr[1] < 0.2) continue;
      n = [gr[0] / m[0], gr[1] / m[1]]; var q = run(x, n[0], n[1]), hi = Math.max(q.sets[0], q.sets[1]) / q.runs; if(hi < 1.12) continue; var L = q.lim, lessG = gr[L] < gr[1 - L], lessM = n[L] < n[1 - L]; if(trap === 'grams' && lessG) continue; if(trap === 'moles' && lessM) continue; return { x: x, g: gr, n: n, m: m, q: q }; }
    return moles(r);
  }
  function steps(z){
    return z.x.r.map(function(p, i){ return cap(name(p[1])) + ': ' + p3(z.g[i]) + ' g ÷ ' + M.fixed(z.m[i], 2) + ' g/mol = ' + mol(z.n[i]) + '. ' + (p[0] > 1 ? 'Divided by its coefficient, ' + p[0] + ', that is ' : 'Its coefficient is 1, so that is ') + 'enough for ' + p3(z.q.sets[i]) + ' mol of runs.'; });
  }
  var given = function(z){ return p3(z.g[0]) + ' g of ' + html(z.x.r[0][1]) + ' (' + M.fixed(z.m[0], 2) + ' g/mol) and ' + p3(z.g[1]) + ' g of ' + html(z.x.r[1][1]) + ' (' + M.fixed(z.m[1], 2) + ' g/mol)'; };
  var HINT1 = 'Turn each mass into moles. Then divide each one by its own coefficient.';

  var GEN = {
    after: function(r){
      var x = r.pick(DRAWN), n = counts(r, x, { tie: r() < 0.12 }), a = n[0], b = n[1], c = [x.r[0][0], x.r[1][0]], q = box(x, a, b), key = code(q.made, q.left), seen = {}, opts = []; seen[key] = 1; opts.push({ key: key, t: say(x, q.made, q.left), made: q.made, left: q.left });
      var L = Math.max(q.lim, 0), tot = a + b, wrong = [];
      var kx = Math.max(q.sets[0], q.sets[1]); wrong.push({ made: x.p.map(function(p){ return p[0] * kx; }), left: [0, 0], why: 'both' }); // everything turns into product
      wrong.push({ made: q.made, left: [0, 0], why: 'gone' }); // the leftover is forgotten
      var m = Math.min(a, b); wrong.push({ made: x.p.map(function(p){ return p[0] * m; }), left: [a - m, b - m], why: 'one' }); // one of each, the coefficients ignored
      wrong.push({ made: x.p.map(function(){ return q.runs; }), left: q.left, why: 'coef' }); // products not multiplied
      wrong.push({ made: x.p.map(function(p){ return p[0]; }), left: [Math.max(0, a - c[0]), Math.max(0, b - c[1])], why: 'once' }); // the equation run once
      if(q.runs > 1) wrong.push({ made: x.p.map(function(p){ return p[0] * (q.runs - 1); }), left: [q.left[0] + c[0], q.left[1] + c[1]], why: 'more' });
      wrong.push({ made: x.p.map(function(p){ return p[0] * (q.runs + 1); }), left: [Math.max(0, q.left[0] - c[0]), Math.max(0, q.left[1] - c[1])], why: 'over' });
      wrong.push({ made: q.made, left: [q.left[1], q.left[0]], why: 'swap' }, { made: q.made, left: [q.left[0] + 1, q.left[1]], why: 'extra' }, { made: q.made, left: [q.left[0], q.left[1] + 1], why: 'extra' });
      M.shuffle(r, wrong.slice(0, 4)).concat(wrong.slice(4)).forEach(function(w){ var k = code(w.made, w.left), t = say(x, w.made, w.left); if(seen[k] || seen[t] || opts.length > 3) return; seen[k] = seen[t] = 1; opts.push({ key: k, t: t, made: w.made, left: w.left, why: w.why }); });
      return base('after', x, { n: n, options: opts, answer: key, practice: '2', level: 'apply', diff: c[0] + c[1] > 3 ? 3 : 2,
        text: 'The box holds ' + a + ' ' + html(x.r[0][1]) + ' and ' + b + ' ' + html(x.r[1][1]) + '. They react by ' + eq(x) + ' until no more can react. What is in the box then?', todo: 'Take molecules out in the numbers the equation asks for.',
        hints: ['One run uses ' + c[0] + ' ' + html(x.r[0][1]) + ' and ' + c[1] + ' ' + html(x.r[1][1]) + '. How many runs does each reactant allow?', cap(name(x.r[0][1])) + ' allows ' + pl(q.sets[0], 'run') + ' and ' + name(x.r[1][1]) + ' ' + q.sets[1] + '. The smaller number wins.'],
        solution: [cap(name(x.r[0][1])) + ' is enough for ' + pl(q.sets[0], 'run') + ', ' + name(x.r[1][1]) + ' for ' + q.sets[1] + '. So the equation runs ' + (q.runs === 1 ? 'once' : q.runs + ' times') + '.', 'That uses ' + q.runs * c[0] + ' ' + html(x.r[0][1]) + ' and ' + q.runs * c[1] + ' ' + html(x.r[1][1]) + ', and makes ' + say(x, q.made, [0, 0]) + '.', q.both ? 'Nothing is left over.' : 'Left over: ' + say(x, x.p.map(function(){ return 0; }), q.left) + '.'] });
    },
    first: function(r){
      var tr = r.pick(['grams', 'grams', 'moles', '']), z = moles(r, tr), x = z.x, inMol = tr === 'moles', L = z.q.lim, F = [x.r[0][1], x.r[1][1]], less = inMol ? z.n[0] < z.n[1] ? 0 : 1 : z.g[0] < z.g[1] ? 0 : 1; if(inMol) z.n = z.n.map(function(v){ return M.sig(v, 3); });
      var same = Math.abs(z.g[0] - z.g[1]) < 1e-9;
      return base('first', x, { z: z, inMol: inMol, options: [{ key: '0', t: cap(name(F[0])) + ' runs out first' }, { key: '1', t: cap(name(F[1])) + ' runs out first' }, { key: '-1', t: 'Both run out together' }], answer: String(L), less: less, practice: '4', level: 'apply', diff: tr ? 3 : 2,
        text: 'You mix ' + (inMol ? mol(z.n[0]) + ' of ' + html(F[0]) + ' and ' + mol(z.n[1]) + ' of ' + html(F[1]) : given(z)) + '. They react by ' + eq(x) + '. Which runs out first?', todo: 'Work out how many runs each reactant is enough for.',
        hints: [inMol ? 'Fewer moles is not the test yet. Divide each one by its own coefficient.' : HINT1, inMol ? 'Compare ' + p3(z.n[0]) + ' ÷ ' + x.r[0][0] + ' with ' + p3(z.n[1]) + ' ÷ ' + x.r[1][0] + '.' : 'You have ' + mol(z.n[0]) + ' of ' + html(F[0]) + ' and ' + mol(z.n[1]) + ' of ' + html(F[1]) + '.'],
        solution: (inMol ? x.r.map(function(p, i){ return cap(name(p[1])) + ': ' + p3(z.n[i]) + ' ÷ ' + p[0] + ' = ' + p3(z.n[i] / p[0]) + '.'; }) : steps(z)).concat(cap(name(F[L])) + ' gives the smaller number, so it runs out first' + (same || less === L ? '.' : ', although there ' + (inMol ? 'are more moles' : 'is more mass') + ' of it.')) });
    },
    make: function(r){
      var z = moles(r, r.pick(['grams', '', 'moles'])), x = z.x, L = z.q.lim, E = 1 - L, pi = x.p.length > 1 ? r.int(0, x.p.length - 1) : 0, P = x.p[pi], mp = mm(P[1]), ans = z.q.made[pi] * mp, perE = z.n[E] / x.r[E][0] * P[0] * mp;
      var mis = [{ value: perE, why: 'That is how much the ' + name(x.r[E][1]) + ' could make. Is there enough of the ' + name(x.r[L][1]) + ' for that?' }, { value: ans + perE, why: 'You added the two answers. Both reactants go into the same product, so only the smaller answer counts.' }, { value: z.g[0] + z.g[1], why: 'That is the mass of everything you put in. Some of the ' + name(x.r[E][1]) + ' never reacts.' }, { value: z.n[L] * mp, why: 'The mole ratio is missing. ' + x.r[L][0] + ' ' + html(x.r[L][1]) + ' make' + (x.r[L][0] === 1 ? 's' : '') + ' ' + P[0] + ' ' + html(P[1]) + '.' }, { value: z.q.made[pi], why: 'That is in moles. Multiply by the molar mass of ' + html(P[1]) + '.' }];
      return base('make', x, { z: z, unit: 'g', cell: M.cell(ans, 0.015, mis), ask: 'Mass of ' + name(P[1]), answerText: g(ans) + ' of ' + html(P[1]), practice: '4', level: 'apply', diff: 3,
        text: 'You mix ' + given(z) + '. They react by ' + eq(x) + ' until one runs out. What mass of ' + name(P[1]) + ' (' + html(P[1]) + ', ' + M.fixed(mp, 2) + ' g/mol) forms?', todo: 'Find the reactant that runs out first, and use only that one.',
        hints: [HINT1, cap(name(x.r[L][1])) + ' runs out first. Go from its ' + mol(z.n[L]) + ' to moles of ' + html(P[1]) + '.'],
        solution: steps(z).concat([cap(name(x.r[L][1])) + ' runs out first.', mol(z.n[L]) + ' × ' + P[0] + '/' + x.r[L][0] + ' = ' + mol(z.q.made[pi]) + ' of ' + html(P[1]) + ', and × ' + M.fixed(mp, 2) + ' g/mol = ' + g(ans) + '.']) });
    },
    left: function(r){
      var z, i = 0; do { z = moles(r, r.pick(['grams', '', 'moles'])); i++; } while(i < 50 && z.q.left[1 - z.q.lim] * z.m[1 - z.q.lim] < 0.15 * z.g[1 - z.q.lim]);
      var x = z.x, L = z.q.lim, E = 1 - L, used = z.q.used[E] * z.m[E], ans = z.g[E] - used, made = x.p.reduce(function(s, p, j){ return s + z.q.made[j] * mm(p[1]); }, 0);
      var mis = [{ value: used, why: 'That is how much ' + name(x.r[E][1]) + ' reacts. Take it away from what you started with.' }, { value: Math.abs(z.g[E] - z.g[L]), why: 'You took one mass from the other. Grams do not react one to one. Go through moles.' }, { value: z.q.left[E], why: 'That is in moles. Multiply by the molar mass of ' + html(x.r[E][1]) + '.' }, { value: (z.n[E] - z.n[L]) * z.m[E], why: 'You used the same number of moles of both. Look at the coefficients.' }, { value: Math.abs(z.g[E] - made), why: 'You took away the product. Take away the ' + name(x.r[E][1]) + ' that was used.' }].filter(function(m){ return m.value > 0; });
      return base('left', x, { z: z, unit: 'g', cell: M.cell(ans, 0.02, mis, 0.004 * z.g[E]), ask: 'Mass of ' + name(x.r[E][1]) + ' left', answerText: g(ans) + ' of ' + html(x.r[E][1]), practice: '4', level: 'analyze', diff: 3,
        text: 'You mix ' + given(z) + '. They react by ' + eq(x) + ' until one runs out. What mass of the <b>other</b> reactant is left?', todo: 'Find what is used up, then how much of the other one that takes.',
        hints: [HINT1, cap(name(x.r[L][1])) + ' runs out. Its ' + mol(z.n[L]) + ' react' + (z.n[L] === 1 ? 's' : '') + ' with ' + mol(z.q.used[E]) + ' of ' + html(x.r[E][1]) + '.'],
        solution: steps(z).concat([cap(name(x.r[L][1])) + ' runs out first. It uses ' + mol(z.n[L]) + ' × ' + x.r[E][0] + '/' + x.r[L][0] + ' = ' + mol(z.q.used[E]) + ' of ' + html(x.r[E][1]) + ', which is ' + g(used) + '.', 'Left: ' + p3(z.g[E]) + ' g − ' + g(used) + ' = ' + g(ans) + '.']) });
    },
    graph: function(r){ // the product against how much of one reactant is added, the other fixed
      var x, f, fix, k, i = 0; do { x = r.pick(DRAWN); f = r.int(0, 1); k = r.int(2, 5); fix = x.r[f][0] * k; i++; } while(i < 80 && (x.r[1 - f][0] * k > 10 || x.p[0][0] * k > 14));
      var v = 1 - f, cv = x.r[v][0], P = x.p[0], bend = cv * k, max = Math.max(bend + 2, Math.min(16, Math.round(bend * 1.6))), F = html(x.r[f][1]), V = html(x.r[v][1]), ask = r.pick(['fixed', 'where', 'where', 'much']), at = 0, opts, ans, sol, hints, text;
      var g0 = { fixed: f, vary: v, bend: bend, max: max, top: P[0] * k, at: null };
      if(ask === 'fixed'){ var c0 = [fix, bend, P[0] * k, k, fix + 1, fix * 2, fix + 2, fix + 3], u = []; c0.forEach(function(q){ if(u.indexOf(q) < 0 && u.length < 4) u.push(q); }); ans = String(fix); opts = u.map(function(q){ return { key: String(q), t: q + ' mol of ' + F }; });
        text = 'A flask holds some ' + F + '. You add more and more ' + V + ', and they react by ' + eq(x) + '. The graph shows the ' + name(P[1]) + ' made. How much ' + F + ' was in the flask?'; hints = ['The bend is where both run out together.', 'At the bend you have added ' + bend + ' mol of ' + V + '. The ratio is ' + x.r[f][0] + ' ' + F + ' to ' + cv + ' ' + V + '.']; sol = ['The line stops rising at ' + bend + ' mol of ' + V + '. There, all the ' + F + ' is used.', bend + ' × ' + x.r[f][0] + '/' + cv + ' = ' + fix + ' mol of ' + F + '.']; }
      else if(ask === 'where'){ var past = r() < 0.5; at = past ? r.int(bend + 1, max) : r.int(1, bend - 1); g0.at = at; ans = past ? 'v' : 'f'; opts = [{ key: 'v', t: 'Some ' + V }, { key: 'f', t: 'Some ' + F }, { key: 'n', t: 'Neither, both are used up' }, { key: 'b', t: 'Some of both' }];
        text = 'A flask holds a fixed amount of ' + F + '. You add ' + V + ', and they react by ' + eq(x) + '. The dot marks one try. Which reactant is left over there?'; hints = ['On the slope, more ' + V + ' still makes more product. On the flat part it does not.', past ? 'The dot is on the flat part. What is missing there?' : 'The dot is on the slope. What would you need more of?']; sol = past ? ['On the flat part, adding ' + V + ' makes no more product. The ' + F + ' is gone.', 'So the extra ' + V + ' stays in the flask.'] : ['On the slope, more ' + V + ' would make more product. So there is still ' + F + ' waiting.', 'All the ' + V + ' that was added has reacted.']; }
      else { at = r.int(bend + 1, max + 6); var y = P[0] * k, naive = M.round(at * P[0] / cv, 1), u2 = [], c2 = [y, naive, bend, at, y + P[0], y + 2 * P[0], y + 3 * P[0]]; c2.forEach(function(q){ if(u2.indexOf(q) < 0 && u2.length < 4) u2.push(q); }); ans = String(y); opts = u2.map(function(q){ return { key: String(q), t: q + ' mol of ' + html(P[1]) }; });
        text = 'A flask holds ' + fix + ' mol of ' + F + '. You add ' + V + ', and they react by ' + eq(x) + '. How much ' + name(P[1]) + ' would <b>' + at + ' mol</b> of ' + V + ' give?'; hints = ['Find the bend on the graph. Is ' + at + ' before it or after it?', 'After ' + bend + ' mol of ' + V + ', all the ' + F + ' has reacted.']; sol = ['The ' + F + ' is used up at ' + bend + ' mol of ' + V + '.', 'Anything you add after that has nothing to react with. The amount stays at ' + y + ' mol.']; }
      return base('graph', x, { g: g0, ask: ask, k: k, tryAt: at, options: opts, answer: ans, practice: '5', level: 'analyze', diff: ask === 'where' ? 2 : 3, text: text, todo: 'Look for the place where the line stops rising.', hints: hints, solution: sol });
    },
    mix: function(r){ // set both amounts so that the box ends as asked
      var x, k, e, n, l, i = 0; do { x = r.pick(DRAWN); k = r.int(1, 4); e = r.int(0, 1); l = r() < 0.15 ? 0 : r.int(1, 4); n = [x.r[0][0] * k, x.r[1][0] * k]; n[e] += l; i++; } while(i < 400 && (n[0] > 10 || n[1] > 10 || n[0] > 6 * x.r[0][0] || n[1] > 6 * x.r[1][0]));
      var q = box(x, n[0], n[1]), other = x.r[1 - e][1];
      return base('mix', x, { start: [0, 0], want: { runs: k, left: q.left }, way: n, answer: code(q.made, q.left), practice: '2', level: 'analyze', diff: 3,
        text: 'The equation is ' + eq(x) + '. Fill the box so that it ends with <b>' + say(x, q.made, q.left) + '</b>' + (l ? '' : ' and <b>nothing else</b>') + '.', todo: 'Set both amounts on the picture, then press Check.',
        hints: ['Work backward. How many runs make ' + x.p[0][0] * k + ' ' + html(x.p[0][1]) + '?', (k === 1 ? 'One run' : k + ' runs') + ' use' + (k === 1 ? 's ' : ' ') + x.r[0][0] * k + ' ' + html(x.r[0][1]) + ' and ' + x.r[1][0] * k + ' ' + html(x.r[1][1]) + '.' + (l ? ' Then add what is left over.' : '')],
        solution: ['Put in ' + n[0] + ' ' + html(x.r[0][1]) + ' and ' + n[1] + ' ' + html(x.r[1][1]) + '.', 'The equation has to run ' + (k === 1 ? 'once' : k + ' times') + '. That takes ' + x.r[0][0] * k + ' ' + html(x.r[0][1]) + ' and ' + x.r[1][0] * k + ' ' + html(x.r[1][1]) + '.', l ? 'The ' + l + ' extra ' + html(x.r[e][1]) + ' find' + (l === 1 ? 's' : '') + ' no ' + name(other) + ' to react with.' : 'Both run out together.'] });
    }
  };
  function generate(r, type){ var p = GEN[type || r.pick(TYPES).value](r); if(p.options && p.type !== 'first') p.options = M.shuffle(r, p.options); return p; }

  function num(s){ // any fair way of writing a number: "35.6 g", "35,6", "1.2 x 10^2", "1.2e2"
    s = String(s == null ? '' : s).trim().replace(/−/g, '-'); if(!s) return null; s = s.replace(/(\d)\s*[x×*]\s*10\s*\^?\s*([-+]?\d+)/i, '$1e$2'); if(/^\D*\d+,\d{1,2}(\D|$)/.test(s) && s.indexOf('.') < 0) s = s.replace(',', '.'); s = s.replace(/(\d),(?=\d{3})/g, '$1'); var m = /[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s); return m ? { v: parseFloat(m[0]), rest: s.slice(m.index + m[0].length).trim().toLowerCase() } : null;
  }
  var WHY = { both: 'That uses up everything. But the molecules can only react in the numbers of the equation.', gone: 'The product is right. What happened to the molecules that found no partner?', one: 'You let them react one to one. Look at the coefficients.', coef: 'Right number of runs. How much product does each run make?', swap: 'The product is right. Which of the two is left over?', extra: 'Count again what is left of each reactant.', once: 'That is one run. Is there enough for another?', more: 'There is still enough in that box for one more run.', over: 'That takes more molecules than you have.' };
  /* a: an option's key, what was typed, or [n1, n2] */
  function check(p, a){
    var x = rx(p.rx);
    if(p.type === 'mix'){
      if(!a[0] && !a[1]) return { blank: true, why: ['Drag the two amounts first.'] };
      var q = box(x, a[0], a[1]), w = p.want; if(q.runs === w.runs && q.left[0] === w.left[0] && q.left[1] === w.left[1]) return { ok: true, why: [] };
      return { ok: false, why: ['Your box ends with ' + say(x, q.made, q.left) + '. ' + (q.runs < w.runs ? cap(name(x.r[Math.max(q.lim, 0)][1])) + ' ran out too soon.' : q.runs > w.runs ? 'That is too much product.' : 'The product is right. Now fix what is left over.')] };
    }
    if(p.cell){
      var v = num(a); if(!v) return { blank: true, why: ['Type a number.'] }; if(/^kg/.test(v.rest)) v.v *= 1000; else if(/^mg/.test(v.rest)) v.v /= 1000; else if(/^mol/.test(v.rest)) return { ok: false, why: ['The question asks for grams, not moles.'] };
      var d = M.diagnose(p.cell, v.v); return { ok: !!d.ok, why: d.ok ? [] : [d.why || 'Not yet. Check which reactant runs out first, then go from its moles.'] };
    }
    if(a == null) return { blank: true, why: ['Choose an answer.'] };
    if(a === p.answer) return { ok: true, why: [] };
    var o = p.options.filter(function(z){ return z.key === a; })[0];
    if(p.type === 'after') return { ok: false, why: [WHY[o.why]] };
    if(p.type === 'first') return { ok: false, why: [a === '-1' ? 'That needs the exact ratio of the equation. Divide each amount in moles by its coefficient.' : +a === p.less ? 'There is less of it, but ' + (p.inMol ? 'the equation may also need less of it. Divide by the coefficients.' : 'grams are not a count of molecules. Turn both into moles.') : 'Work out how many runs each one is enough for. The smaller number stops the reaction.'] };
    if(p.ask === 'fixed') return { ok: false, why: [+a === p.g.bend ? 'That is the ' + html(x.r[p.g.vary][1]) + ' added at the bend. Use the ratio of the equation.' : +a === p.g.top ? 'That is the product. Look along the bottom for the bend.' : 'Start from the bend, then use the ratio of the equation.'] };
    if(p.ask === 'where') return { ok: false, why: [a === 'n' ? 'That is true only right at the bend.' : a === 'b' ? 'With some of both, the reaction would still be going.' : 'If you added more, would you get more product? That tells you which one is missing.'] };
    return { ok: false, why: ['Can the line keep rising after the bend? Look at what is left to react with.'] };
  }
  M.register('limitingReactantLab', { RX: RX, DRAWN: DRAWN, EXPLORE: EXPLORE, SHAPE: SHAPE, NAMES: NAMES, TYPES: TYPES, rx: rx, name: name, mm: mm, html: html, eq: eq, side: side, run: run, box: box, chain: chain, chainG: chainG, chainAdd: chainAdd, p3: p3, cap: cap, say: say, code: code, pl: pl, num: num, generate: generate, check: check });
})(typeof window !== 'undefined' ? window : globalThis);
