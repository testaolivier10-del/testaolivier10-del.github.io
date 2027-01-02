/* College Physics calculations: CphCalc (docs/collegephysics-spec.md). Pure, no DOM: it runs in the browser
   (questions, tools) and in node (the generator, the content check and the tests load this very file), so every
   numeric key and every written problem's "check my number" is recomputed by the same code from a recipe.

   A recipe is { fn, args, pick? }: fn names one of the functions below, args its arguments (an argument may itself
   be a recipe, and a fraction may be typed "3/4"), pick a path into an object result.

   SI units throughout, angles in DEGREES, g = 9.80 m/s2 unless a recipe is given another g.

     Trig        sin cos tan asin acos atan (degrees)   hyp(x, y) = length   angle(x, y) = direction from +x, -180 to 180
                 lawSum(a, angleA, b, angleB, "size"|"angle") adds two vectors
     Motion      fall(h, g) s   range(v, angle, g) m on level ground   apex(v, angle, g) m
     Forces      weight(m) grav(m1, m2, r) N   orbitV(M, r) orbitT(M, r) s   centripetal(m, v, r)
     Energy      ke(m, v) pe(m, h) spring(k, x) J   elastic(m1, v1, m2, v2, 1|2) = final velocity of body 1 or 2
     Fluids      poiseuille(dP, r, visc, L) m3/s
     Waves       springT(m, k) pendulumT(L, g) waveV(T, mu) decibels(I) intensity(dB) doppler(f, v, vObs, vSrc): + is toward
     Heat        blackbody(e, A, T) W   rms(T, M) m/s, M in g/mol   carnot(Tc, Th) as a fraction
     Electricity coulomb(q1, q2, r) N, signed   field(q, r) potential(q, r) parallel(...) series(...) (sums)
                 capacitance(k, A, d) charging(V, R, C, t) decaying(V, R, C, t) impedance(R, XL, XC)
     Magnetism   wireB(I, r) solenoidB(turnsPerM, I) loopB(N, I, r) cyclotronR(m, v, q, B)
     Light       snell(n1, angle, n2) deg   critical(n1, n2) deg   image(f, do) = di (mirror or thin lens)   mag(f, do) = m
                 slit(m, nm, d) deg, bright fringe or grating line   airy(nm, D) rad = 1.22 L/D
     Modern      gamma(beta) photonEV(nm) photonNm(eV) deBroglie(kg, m/s) m   hydrogen(n, Z) eV   line(nHigh, nLow, Z) nm
                 binding(Z, A, atomicMass) MeV   decay(N0, half, t) age(N0, N, half) activity(N, half) per unit of half
     Constants   k(name): g G c h hbar e me mp kB NA R sigma ke eps0 mu0 u
     Arithmetic  add sub mul div pow sqrt abs exp ln log10 quad(a, b, c) = larger root   round min max mean pct(part, whole) */
(function(root){
  'use strict';

  function fail(m){ throw new Error('CphCalc: ' + m); }
  function num(x, name){ if(typeof x !== 'number' || !isFinite(x)) fail((name || 'argument') + ' must be a finite number, got ' + JSON.stringify(x)); return x; }
  function pos(x, name){ if(!(num(x, name) > 0)) fail((name || 'argument') + ' must be above 0, got ' + x); return x; }
  function nonneg(x, name){ if(num(x, name) < 0) fail((name || 'argument') + ' cannot be negative, got ' + x); return x; }
  function total(a){ return a.reduce(function(s, v){ return s + v; }, 0); }
  function flat(args){ return args.length === 1 && Array.isArray(args[0]) ? args[0] : [].slice.call(args); }
  function nums(args){ var a = flat(args); if(!a.length) fail('no numbers given'); return a.map(function(x){ return num(x); }); }
  function log10(x){ return Math.log(pos(x, 'the number in the log')) / Math.LN10; }

  var K = { g: 9.80, G: 6.67430e-11, c: 2.99792458e8, h: 6.62607015e-34, hbar: 1.054571817e-34, e: 1.602176634e-19, me: 9.1093837e-31, mp: 1.67262192e-27,
    kB: 1.380649e-23, NA: 6.02214076e23, R: 8.314462618, sigma: 5.670374419e-8, ke: 8.9875517923e9, eps0: 8.8541878128e-12, mu0: 1.25663706212e-6, u: 1.66053907e-27 };
  var D = Math.PI / 180;
  function gee(g){ return g == null ? K.g : pos(g, 'g'); }
  function unit(x, name){ if(Math.abs(num(x)) > 1) fail(name + ': no such angle, the ratio is ' + x); return x; }
  function image(f, d){ if(num(d) === num(f)) fail('image: an object at the focal point has its image at infinity'); return f * d / (d - f); }
  function hydrogen(n, Z){ var z = Z == null ? 1 : Z; return -13.605693 * z * z / (pos(n) * n); }

  var F = {
    k: function(name){ if(!Object.prototype.hasOwnProperty.call(K, name)) fail('no constant "' + name + '"'); return K[name]; },
    sin: function(a){ return Math.sin(num(a) * D); }, cos: function(a){ return Math.cos(num(a) * D); }, tan: function(a){ return Math.tan(num(a) * D); },
    asin: function(x){ return Math.asin(unit(x, 'asin')) / D; }, acos: function(x){ return Math.acos(unit(x, 'acos')) / D; }, atan: function(x){ return Math.atan(num(x)) / D; },
    hyp: function(x, y){ return Math.sqrt(num(x) * x + num(y) * y); },
    angle: function(x, y){ return Math.atan2(num(y), num(x)) / D; },
    lawSum: function(a, ta, b, tb, what){ var x = num(a) * Math.cos(num(ta) * D) + num(b) * Math.cos(num(tb) * D), y = a * Math.sin(ta * D) + b * Math.sin(tb * D); return what === 'angle' ? Math.atan2(y, x) / D : Math.sqrt(x * x + y * y); },
    /* motion, forces, energy */
    fall: function(h, g){ return Math.sqrt(2 * nonneg(h) / gee(g)); },
    range: function(v, a, g){ return pos(v) * v * Math.sin(2 * num(a) * D) / gee(g); },
    apex: function(v, a, g){ var y = pos(v) * Math.sin(num(a) * D); return y * y / (2 * gee(g)); },
    weight: function(m, g){ return pos(m) * gee(g); },
    grav: function(a, b, r){ return K.G * pos(a) * pos(b) / (pos(r) * r); },
    orbitV: function(M, r){ return Math.sqrt(K.G * pos(M) / pos(r)); },
    orbitT: function(M, r){ return 2 * Math.PI * Math.sqrt(Math.pow(pos(r), 3) / (K.G * pos(M))); },
    centripetal: function(m, v, r){ return pos(m) * num(v) * v / pos(r); },
    ke: function(m, v){ return 0.5 * pos(m) * num(v) * v; },
    pe: function(m, h, g){ return pos(m) * gee(g) * num(h); },
    spring: function(k, x){ return 0.5 * pos(k) * num(x) * x; },
    elastic: function(m1, v1, m2, v2, which){ var M = pos(m1) + pos(m2); return which === 2 ? (2 * m1 * num(v1) + (m2 - m1) * num(v2)) / M : ((m1 - m2) * num(v1) + 2 * m2 * num(v2)) / M; },
    poiseuille: function(dP, r, eta, L){ return Math.PI * num(dP) * Math.pow(pos(r), 4) / (8 * pos(eta) * pos(L)); },
    /* waves, heat */
    springT: function(m, k){ return 2 * Math.PI * Math.sqrt(pos(m) / pos(k)); },
    pendulumT: function(L, g){ return 2 * Math.PI * Math.sqrt(pos(L) / gee(g)); },
    waveV: function(T, mu){ return Math.sqrt(pos(T) / pos(mu)); },
    decibels: function(I){ return 10 * log10(pos(I) / 1e-12); },
    intensity: function(b){ return 1e-12 * Math.pow(10, num(b) / 10); },
    doppler: function(f, v, vo, vs){ return pos(f) * (pos(v) + num(vo)) / pos(v - num(vs), 'the speed of sound minus the source'); },
    blackbody: function(e, A, T){ return pos(e) * K.sigma * pos(A) * Math.pow(pos(T), 4); },
    rms: function(T, M){ return Math.sqrt(3 * K.R * pos(T) / (pos(M) / 1000)); },
    carnot: function(Tc, Th){ if(!(pos(Tc) < pos(Th))) fail('carnot: the cold temperature comes first'); return 1 - Tc / Th; },
    /* electricity and magnetism */
    coulomb: function(a, b, r){ return K.ke * num(a) * num(b) / (pos(r) * r); },
    field: function(q, r){ return K.ke * num(q) / (pos(r) * r); },
    potential: function(q, r){ return K.ke * num(q) / pos(r); },
    parallel: function(){ return 1 / total(nums(arguments).map(function(x){ return 1 / pos(x); })); },
    series: function(){ return total(nums(arguments).map(function(x){ return pos(x); })); },
    capacitance: function(k, A, d){ return pos(k) * K.eps0 * pos(A) / pos(d); },
    charging: function(V, R, C, t){ return num(V) * (1 - Math.exp(-nonneg(t) / (pos(R) * pos(C)))); },
    decaying: function(V, R, C, t){ return num(V) * Math.exp(-nonneg(t) / (pos(R) * pos(C))); },
    impedance: function(R, L, C){ var x = nonneg(L) - nonneg(C); return Math.sqrt(nonneg(R) * R + x * x); },
    wireB: function(I, r){ return K.mu0 * pos(I) / (2 * Math.PI * pos(r)); },
    solenoidB: function(n, I){ return K.mu0 * pos(n) * pos(I); },
    loopB: function(N, I, r){ return K.mu0 * pos(N) * pos(I) / (2 * pos(r)); },
    cyclotronR: function(m, v, q, B){ return pos(m) * pos(v) / (pos(Math.abs(q)) * pos(B)); },
    /* light */
    snell: function(n1, a, n2){ return Math.asin(unit(pos(n1) * Math.sin(num(a) * D) / pos(n2), 'snell')) / D; },
    critical: function(n1, n2){ return Math.asin(unit(pos(n2) / pos(n1), 'critical')) / D; },
    image: image,
    mag: function(f, d){ return -image(f, d) / d; },
    slit: function(m, nm, d){ return Math.asin(unit(num(m) * pos(nm) * 1e-9 / pos(d), 'slit')) / D; },
    airy: function(nm, w){ return 1.22 * pos(nm) * 1e-9 / pos(w); },
    /* modern */
    gamma: function(b){ if(num(b) < 0 || b >= 1) fail('gamma: speed as a fraction of c, below 1'); return 1 / Math.sqrt(1 - b * b); },
    photonEV: function(nm){ return K.h * K.c / (pos(nm) * 1e-9) / K.e; },
    photonNm: function(ev){ return K.h * K.c / (pos(ev) * K.e) * 1e9; },
    deBroglie: function(m, v){ return K.h / (pos(m) * pos(v)); },
    hydrogen: hydrogen,
    line: function(hi, lo, Z){ if(!(pos(hi) > pos(lo))) fail('line: the upper level comes first'); return K.h * K.c / ((hydrogen(hi, Z) - hydrogen(lo, Z)) * K.e) * 1e9; },
    binding: function(Z, A, m){ return (num(Z) * 1.00782503 + (num(A) - Z) * 1.00866492 - pos(m)) * 931.49410; },
    decay: function(N, half, t){ return pos(N) * Math.pow(0.5, nonneg(t) / pos(half)); },
    age: function(N0, N, half){ return pos(half) * Math.log(pos(N0) / pos(N)) / Math.LN2; },
    activity: function(N, half){ return pos(N) * Math.LN2 / pos(half); },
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

  root.CphCalc = { FNS: FNS, evaluate: evaluate, run: run, isRecipe: isRecipe };
  FNS.forEach(function(k){ root.CphCalc[k] = F[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
