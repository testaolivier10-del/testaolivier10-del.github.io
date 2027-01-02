/* General Chemistry calculations: GchCalc (docs/generalchemistry-spec.md). Pure, no DOM: it runs in the browser
   (questions, tools) and in node (the generator, the content check and the tests load this very file), so every
   numeric key and every written problem's "check my number" is recomputed by the same code from a recipe.

   A recipe is { fn, args, pick? }: fn names one of the functions below, args its arguments (an argument may itself
   be a recipe, and a fraction may be typed "3/4"), pick a path into an object result.

   Units: grams, moles, liters, atm, kelvin, M, nm, kJ/mol unless a line says otherwise. R = 0.082057 L atm/(mol K) or
   8.314463 J/(mol K); N_A = 6.02214076e23; h = 6.62607015e-34; c = 2.99792458e8; F = 96485.33 C/mol.

     Amounts     molarMass("Ca(OH)2") moles(grams, formula) grams(moles, formula) massPct(element, formula)
                 (hydrates: "CuSO4.5H2O"; atomic masses are the four or more figure values in MASS below)
     Gases       gasP(n, T, V) gasV(n, T, P) gasN(P, V, T) gasM(density, T, P) rms(T, M) m/s effusion(M1, M2) = rate1/rate2
                 vdwP(n, T, V, a, b)
     Heat        heat(mass, c, dT) J   clausius(P1, T1, T2, dHvap) = P2   clausiusH(P1, T1, P2, T2) = dHvap
     Light       photonJ(nm) photonKJ(nm) per mole   freq(nm)   level(n, Z) J   line(nHigh, nLow, Z) nm   deBroglie(kg, m/s) m
     Solutions   raoult(x, P0) elev(K, m, i) = K m i   osmotic(M, T, i) atm
     Kinetics    zero(A0, k, t) first(A0, k, t) second(A0, k, t) halfLife(k) kFromHalf(t) arrheniusK(k1, Ea, T1, T2) = k2
                 arrheniusEa(k1, T1, k2, T2) kJ/mol   order(rateRatio, concRatio)
     Acids       ph(h) hFromPh(pH) acidH(C, Ka) exact [H+]   acidPh(C, Ka) basePh(C, Kb) kConj(K) = 1e-14/K   hh(pKa, base, acid)
                 strongTitration(Ma, Va, Mb, Vb) pH, acid in the flask, any volumes in one unit
                 weakTitration(Ma, Va, Mb, Vb, Ka) pH, weak acid in the flask, strong base added
     Solubility  ksp(s, cations, anions) solubility(Ksp, cations, anions)
     Energy      gibbs(dH, dS, T) kJ, kJ/K   dG0(K, T) kJ/mol   kFromG(dG, T) dGq(dG0, Q, T)
                 cellG(n, E) kJ/mol   cellK(n, E, T) nernst(E0, n, Q, T) V   plated(amps, seconds, n, M) g
     Nuclei      decay(N0, half, t) age(N0, N, half) defect(Z, A, atomicMass) u   binding(Z, A, atomicMass) MeV
     Arithmetic  add sub mul div pow sqrt abs exp ln log10 quad(a, b, c) = larger root   round min max mean pct(part, whole) */
(function(root){
  'use strict';

  function fail(m){ throw new Error('GchCalc: ' + m); }
  function num(x, name){ if(typeof x !== 'number' || !isFinite(x)) fail((name || 'argument') + ' must be a finite number, got ' + JSON.stringify(x)); return x; }
  function pos(x, name){ if(!(num(x, name) > 0)) fail((name || 'argument') + ' must be above 0, got ' + x); return x; }
  function nonneg(x, name){ if(num(x, name) < 0) fail((name || 'argument') + ' cannot be negative, got ' + x); return x; }
  function total(a){ return a.reduce(function(s, v){ return s + v; }, 0); }
  function flat(args){ return args.length === 1 && Array.isArray(args[0]) ? args[0] : [].slice.call(args); }
  function nums(args){ var a = flat(args); if(!a.length) fail('no numbers given'); return a.map(function(x){ return num(x); }); }
  function log10(x){ return Math.log(pos(x, 'the number in the log')) / Math.LN10; }

  var R = 8.314462618, RL = 0.082057366, NA = 6.02214076e23, H = 6.62607015e-34, C = 2.99792458e8, FAR = 96485.33212, KW = 1e-14;
  var MASS = { H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.180, Na: 22.990, Mg: 24.305,
    Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.95, K: 39.098, Ca: 40.078, Sc: 44.956, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938,
    Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Ga: 69.723, Ge: 72.630, As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798, Rb: 85.468,
    Sr: 87.62, Y: 88.906, Zr: 91.224, Mo: 95.95, Ru: 101.07, Rh: 102.91, Pd: 106.42, Ag: 107.87, Cd: 112.41, In: 114.82, Sn: 118.71, Sb: 121.76,
    Te: 127.60, I: 126.90, Xe: 131.29, Cs: 132.91, Ba: 137.33, W: 183.84, Pt: 195.08, Au: 196.97, Hg: 200.59, Pb: 207.2, Bi: 208.98, U: 238.03 };
  function counts(f){
    var out = {};
    function put(o, k, n){ o[k] = (o[k] || 0) + n; }
    function read(s, start){
      var o = {}, i = start, m;
      while(i < s.length){
        if(s[i] === '('){ var r = read(s, i + 1); i = r.at; m = /^\d+/.exec(s.slice(i)); var k = m ? +m[0] : 1; if(m) i += m[0].length; Object.keys(r.o).forEach(function(e){ put(o, e, r.o[e] * k); }); }
        else if(s[i] === ')') { if(!start) fail('formula "' + f + '": a bracket is not opened'); return { o: o, at: i + 1 }; }
        else { m = /^([A-Z][a-z]?)(\d*)/.exec(s.slice(i)); if(!m || !MASS[m[1]]) fail('formula "' + f + '" cannot be read at "' + s.slice(i) + '"'); put(o, m[1], m[2] ? +m[2] : 1); i += m[0].length; }
      }
      if(start) fail('formula "' + f + '": a bracket is not closed');
      return { o: o, at: i };
    }
    String(f).split(/[.·]/).forEach(function(part){ var m = /^(\d+)(.*)$/.exec(part), k = m ? +m[1] : 1, r = read(m ? m[2] : part, 0).o; Object.keys(r).forEach(function(e){ put(out, e, r[e] * k); }); });
    return out;
  }
  function molarMass(f){ var c = counts(f); return total(Object.keys(c).map(function(e){ return MASS[e] * c[e]; })); }
  function kelvin(T){ if(T == null) return 298.15; return pos(T, 'temperature in kelvin'); }
  function acidH(c, K){ pos(c, 'concentration'); pos(K, 'Ka'); return (-K + Math.sqrt(K * K + 4 * K * c)) / 2; }
  function level(n, Z){ var z = Z == null ? 1 : Z; return -2.1786896e-18 * z * z / (pos(n) * n); }
  function defect(Z, A, m){ return num(Z) * 1.00782503 + (num(A) - Z) * 1.00866492 - pos(m, 'atomic mass'); }

  var F = {
    molarMass: molarMass,
    moles: function(g, f){ return nonneg(g, 'mass') / molarMass(f); },
    grams: function(n, f){ return nonneg(n, 'moles') * molarMass(f); },
    massPct: function(e, f){ var c = counts(f); if(!c[e]) fail(e + ' is not in ' + f); return 100 * MASS[e] * c[e] / molarMass(f); },
    /* gases */
    gasP: function(n, T, V){ return nonneg(n) * RL * pos(T) / pos(V); },
    gasV: function(n, T, P){ return nonneg(n) * RL * pos(T) / pos(P); },
    gasN: function(P, V, T){ return nonneg(P) * pos(V) / (RL * pos(T)); },
    gasM: function(d, T, P){ return pos(d) * RL * pos(T) / pos(P); },
    rms: function(T, M){ return Math.sqrt(3 * R * pos(T) / (pos(M) / 1000)); },
    effusion: function(a, b){ return Math.sqrt(pos(b) / pos(a)); },
    vdwP: function(n, T, V, a, b){ return nonneg(n) * RL * pos(T) / pos(V - n * nonneg(b), 'the free volume') - nonneg(a) * n * n / (V * V); },
    /* heat and vapor */
    heat: function(m, c, dT){ return pos(m) * pos(c) * num(dT); },
    clausius: function(P1, T1, T2, h){ return pos(P1) * Math.exp(-num(h) * 1000 / R * (1 / pos(T2) - 1 / pos(T1))); },
    clausiusH: function(P1, T1, P2, T2){ return -R / 1000 * Math.log(pos(P2) / pos(P1)) / (1 / pos(T2) - 1 / pos(T1)); },
    /* light and electrons */
    photonJ: function(nm){ return H * C / (pos(nm) * 1e-9); },
    photonKJ: function(nm){ return H * C / (pos(nm) * 1e-9) * NA / 1000; },
    freq: function(nm){ return C / (pos(nm) * 1e-9); },
    level: level,
    line: function(hi, lo, Z){ if(!(pos(hi) > pos(lo))) fail('line: the upper level comes first'); return H * C / (level(hi, Z) - level(lo, Z)) * 1e9; },
    deBroglie: function(m, v){ return H / (pos(m) * pos(v)); },
    /* solutions */
    raoult: function(x, P0){ if(num(x) < 0 || x > 1) fail('raoult: a mole fraction is between 0 and 1'); return x * pos(P0); },
    elev: function(K, m, i){ return pos(K) * nonneg(m) * (i == null ? 1 : pos(i)); },
    osmotic: function(M, T, i){ return (i == null ? 1 : pos(i)) * nonneg(M) * RL * pos(T); },
    /* kinetics */
    zero: function(a, k, t){ return Math.max(0, pos(a) - pos(k) * nonneg(t)); },
    first: function(a, k, t){ return pos(a) * Math.exp(-pos(k) * nonneg(t)); },
    second: function(a, k, t){ return 1 / (1 / pos(a) + pos(k) * nonneg(t)); },
    halfLife: function(k){ return Math.LN2 / pos(k); },
    kFromHalf: function(t){ return Math.LN2 / pos(t); },
    arrheniusK: function(k, Ea, T1, T2){ return pos(k) * Math.exp(-num(Ea) * 1000 / R * (1 / pos(T2) - 1 / pos(T1))); },
    arrheniusEa: function(k1, T1, k2, T2){ return -R / 1000 * Math.log(pos(k2) / pos(k1)) / (1 / pos(T2) - 1 / pos(T1)); },
    order: function(r, c){ return Math.log(pos(r)) / Math.log(pos(c)); },
    /* acids, bases, solubility */
    ph: function(h){ return -log10(h); },
    hFromPh: function(p){ return Math.pow(10, -num(p)); },
    acidH: acidH,
    acidPh: function(c, K){ return -log10(acidH(c, K)); },
    basePh: function(c, K){ return 14 + log10(acidH(c, K)); },
    kConj: function(K){ return KW / pos(K); },
    hh: function(pKa, b, a){ return num(pKa) + log10(pos(b) / pos(a)); },
    strongTitration: function(Ma, Va, Mb, Vb){ var x = (pos(Ma) * pos(Va) - pos(Mb) * nonneg(Vb)) / (Va + Vb); return -log10((x + Math.sqrt(x * x + 4 * KW)) / 2); },
    weakTitration: function(Ma, Va, Mb, Vb, Ka){
      var a = pos(Ma) * pos(Va), b = pos(Mb) * nonneg(Vb), V = Va + Vb;
      if(b === 0) return -log10(acidH(Ma, Ka));
      if(Math.abs(b - a) < 1e-9 * a) return 14 + log10(acidH(a / V, KW / pos(Ka)));
      return b < a ? -log10(pos(Ka)) + log10(b / (a - b)) : 14 + log10((b - a) / V);
    },
    ksp: function(s, m, n){ return Math.pow(pos(m) * pos(s), m) * Math.pow(pos(n) * s, n); },
    solubility: function(K, m, n){ return Math.pow(pos(K) / (Math.pow(pos(m), m) * Math.pow(pos(n), n)), 1 / (m + n)); },
    /* energy */
    gibbs: function(h, s, T){ return num(h) - pos(T) * num(s); },
    dG0: function(K, T){ return -R / 1000 * kelvin(T) * Math.log(pos(K)); },
    kFromG: function(g, T){ return Math.exp(-num(g) * 1000 / (R * kelvin(T))); },
    dGq: function(g, Q, T){ return num(g) + R / 1000 * kelvin(T) * Math.log(pos(Q)); },
    cellG: function(n, E){ return -pos(n) * FAR * num(E) / 1000; },
    cellK: function(n, E, T){ return Math.exp(pos(n) * FAR * num(E) / (R * kelvin(T))); },
    nernst: function(E0, n, Q, T){ return num(E0) - R * kelvin(T) / (pos(n) * FAR) * Math.log(pos(Q)); },
    plated: function(amps, s, n, M){ return pos(amps) * pos(s) / FAR / pos(n) * pos(M); },
    /* nuclei */
    decay: function(N, half, t){ return pos(N) * Math.pow(0.5, nonneg(t) / pos(half)); },
    age: function(N0, N, half){ return pos(half) * Math.log(pos(N0) / pos(N)) / Math.LN2; },
    defect: defect,
    binding: function(Z, A, m){ return defect(Z, A, m) * 931.49410; },
    /* arithmetic, for nesting */
    add: function(){ return total(nums(arguments)); },
    sub: function(a, b){ return num(a) - num(b); },
    mul: function(){ return nums(arguments).reduce(function(a, x){ return a * x; }, 1); },
    div: function(a, b){ if(num(b) === 0) fail('div: division by 0'); return num(a) / b; },
    pow: function(a, b){ return Math.pow(num(a), num(b)); },
    sqrt: function(a){ return Math.sqrt(nonneg(a)); },
    abs: function(a){ return Math.abs(num(a)); },
    exp: function(a){ return Math.exp(num(a)); },
    ln: function(a){ return Math.log(pos(a)); },
    log10: log10,
    quad: function(a, b, c){ var d = num(b) * b - 4 * num(a) * num(c); if(d < 0) fail('quad: no real root'); var r = [(-b + Math.sqrt(d)) / (2 * a), (-b - Math.sqrt(d)) / (2 * a)]; return Math.max(r[0], r[1]); },
    round: function(a, d){ var k = Math.pow(10, d || 0); return Math.round(num(a) * k) / k; },
    min: function(){ return Math.min.apply(null, nums(arguments)); },
    max: function(){ return Math.max.apply(null, nums(arguments)); },
    mean: function(){ var a = nums(arguments); return total(a) / a.length; },
    pct: function(a, b){ return 100 * num(a) / pos(b); }
  };
  var FNS = Object.keys(F);

  function isRecipe(x){ return x && typeof x === 'object' && !Array.isArray(x) && typeof x.fn === 'string'; }
  function run(recipe){
    if(!isRecipe(recipe)) fail('a recipe is { fn, args, pick? }');
    var f = Object.prototype.hasOwnProperty.call(F, recipe.fn) ? F[recipe.fn] : null;
    if(!f) fail('unknown recipe "' + recipe.fn + '" (one of ' + FNS.join(', ') + ')');
    // "3/4" is the number.
    var args = (recipe.args || []).map(function a(x){
      if(isRecipe(x)) return evaluate(x);
      if(Array.isArray(x)) return x.map(a);
      var m = typeof x === 'string' && /^\s*(\d+)\s*\/\s*([1-9]\d*)\s*$/.exec(x);
      return m ? +m[1] / +m[2] : x;
    });
    var v = f.apply(null, args);
    if(recipe.pick != null && recipe.pick !== ''){
      // A dotted path.
      var key = String(recipe.pick), path = v && Object.prototype.hasOwnProperty.call(Object(v), key) ? [key] : key.split('.');
      path.forEach(function(k){ if(v == null || !Object.prototype.hasOwnProperty.call(Object(v), k)) fail('pick "' + recipe.pick + '" is not in the result of ' + recipe.fn); v = v[k]; });
    }
    return v;
  }
  function evaluate(recipe){
    var v = run(recipe);
    if(typeof v !== 'number' || !isFinite(v)) fail('recipe ' + recipe.fn + ' does not give a number' + (v && typeof v === 'object' ? ' (use pick)' : ''));
    return v === 0 ? 0 : Number(v.toPrecision(12));
  }

  root.GchCalc = { FNS: FNS, evaluate: evaluate, run: run, isRecipe: isRecipe };
  FNS.forEach(function(k){ root.GchCalc[k] = F[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
